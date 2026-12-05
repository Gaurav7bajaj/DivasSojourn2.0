import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/data/prisma";
import { isValidPhone, normalizePhone } from "@/app/lib/phone";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";
import {
  ITINERARY_UNLOCK_COOKIE,
  createItineraryUnlockToken,
  itineraryUnlockCookieOptions,
} from "@/app/lib/itineraryUnlock";
import {
  TRAVELER_COOKIE_NAME,
  createTravelerToken,
  travelerCookieOptions,
} from "@/app/lib/travelerSession";
import { parseEnquiryAttribution } from "@/app/lib/parseEnquiryAttribution";
import { sendEnquiryNotificationEmail } from "@/app/lib/sendEnquiryEmail";
import { validateOtp } from "@/app/lib/smsalert";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = String(body.phone || "").trim();
    const code = String(body.code || body.otp || "").trim();
    const fullName = String(body.fullName || body.name || "").trim();
    const tripName = String(body.tripName || "").trim();
    const tripSlug = String(body.tripSlug || "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Enter your full name." },
        { status: 400 },
      );
    }
    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "Enter a valid phone number (at least 10 digits)." },
        { status: 400 },
      );
    }
    if (code.replace(/\D/g, "").length < 3) {
      return NextResponse.json(
        { error: "Enter the OTP sent to your phone." },
        { status: 400 },
      );
    }

    const digits = normalizePhone(phone);
    const phone10 = digits.slice(-10);
    const ip = getClientIp(request);

    const verifyLimit = await checkRateLimit(
      `itinerary-otp-verify:${digits}`,
      10,
      15 * 60 * 1000,
    );
    if (!verifyLimit.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please try again later." },
        { status: 429 },
      );
    }

    const ipLimit = await checkRateLimit(
      `itinerary-otp-verify-ip:${ip}`,
      20,
      15 * 60 * 1000,
    );
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please try again later." },
        { status: 429 },
      );
    }

    const otpResult = await validateOtp(digits, code);
    if (!otpResult.ok) {
      return NextResponse.json(
        { error: otpResult.message || "Invalid OTP. Please try again." },
        { status: 400 },
      );
    }

    // Create / update traveler account — itinerary unlock = signed in.
    const traveler = await prisma.traveler.upsert({
      where: { phone: phone10 },
      create: {
        phone: phone10,
        fullName,
        email: "",
      },
      update: { fullName },
    });

    await prisma.booking.updateMany({
      where: { phone: phone10, travelerId: null },
      data: { travelerId: traveler.id },
    });

    // Save verified lead so the team can call knowing the person's name.
    try {
      const pageLabel = tripName || tripSlug || "Itinerary unlock";
      const message = tripSlug
        ? `Unlocked itinerary for trip: ${tripSlug}`
        : "Unlocked trip itinerary via phone OTP";
      const attribution = parseEnquiryAttribution(body);
      const enquiry = await prisma.enquiry.create({
        data: {
          name: fullName,
          email: `itinerary.${digits}@leads.divassojourn.local`,
          phone: phone10,
          message,
          page: pageLabel,
          interestedIn: tripName || tripSlug || "",
          formType: "itinerary",
          source: attribution.source,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          gclid: attribution.gclid,
          referrer: attribution.referrer,
          landingPage: attribution.landingPage,
        },
      });
      void sendEnquiryNotificationEmail({
        id: enquiry.id,
        name: fullName,
        email: "",
        phone: phone10,
        message,
        page: pageLabel,
        interestedIn: tripName || tripSlug || "",
        formType: "itinerary",
      });
    } catch (leadError) {
      console.error("Failed to save itinerary unlock lead", leadError);
    }

    const travelerToken = createTravelerToken({
      travelerId: traveler.id,
      phone: traveler.phone,
      fullName: traveler.fullName,
    });
    const unlockToken = createItineraryUnlockToken(digits);

    const response = NextResponse.json({
      ok: true,
      unlocked: true,
      traveler: {
        id: traveler.id,
        fullName: traveler.fullName,
        phone: traveler.phone,
      },
    });
    response.cookies.set(TRAVELER_COOKIE_NAME, travelerToken, travelerCookieOptions());
    response.cookies.set(
      ITINERARY_UNLOCK_COOKIE,
      unlockToken,
      itineraryUnlockCookieOptions(),
    );
    return response;
  } catch (error) {
    console.error("itinerary verify failed", error);
    return NextResponse.json({ error: "Unable to verify OTP." }, { status: 500 });
  }
}
