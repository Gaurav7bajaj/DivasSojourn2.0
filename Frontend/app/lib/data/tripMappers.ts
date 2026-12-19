import type { Prisma } from "@prisma/client";
import {
  earlyBirdOfferLine,
  earlyBirdRemainingLine,
  resolveEarlyBird,
} from "../earlyBird";
import type {
  Trip,
  TripAccommodation,
  TripDestination,
  TripFinancialDetails,
  TripItineraryDay,
  TripWomanJoining,
  UpcomingTripCard,
  TripNavItem,
} from "./types";
import { normalizeGalleryImages } from "./tripGallery";
import { deriveCountryLabel } from "./tripCountry";
import { deriveRegionLabel } from "./tripRegion";
import { tripIncludesFlights } from "../flightsIncluded";

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * End of the public listing window: last day of the same calendar month next year.
 * Example: in September 2026 → "2027-09-30".
 */
export function rollingYearEndIsoDate(now = new Date()): string {
  const year = now.getUTCFullYear() + 1;
  const monthIndex = now.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const month = String(monthIndex + 1).padStart(2, "0");
  const day = String(lastDay).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Public site: not departed yet, and within ~12 months through the same month next year. */
export function isWithinPublicListingWindow(startDate: string, now = new Date()): boolean {
  const today = now.toISOString().slice(0, 10);
  return startDate >= today && startDate <= rollingYearEndIsoDate(now);
}

/**
 * Trip has finished (after end date). Keep the detail URL Live for SEO/leads,
 * but it is excluded from nav / listings / calendar via the listing window.
 */
export function isTripCompleted(endDate: string, now = new Date()): boolean {
  return endDate < now.toISOString().slice(0, 10);
}

/** New bookings only while the departure has not started yet. */
export function isTripBookable(startDate: string, now = new Date()): boolean {
  return startDate >= now.toISOString().slice(0, 10);
}

export function computeTripStatus(startDate: string): "upcoming" | "past" {
  return startDate >= todayIsoDate() ? "upcoming" : "past";
}

export function asStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function asItinerary(value: Prisma.JsonValue | null | undefined): TripItineraryDay[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Prisma.JsonObject => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .map((item) => ({
      day: Number(item.day) || 0,
      date: String(item.date || ""),
      title: String(item.title || ""),
      location: item.location ? String(item.location) : undefined,
      hotel: item.hotel ? String(item.hotel) : undefined,
      meals: item.meals ? String(item.meals) : undefined,
      description: item.description ? String(item.description) : undefined,
    }));
}

export function asAccommodations(value: Prisma.JsonValue | null | undefined): TripAccommodation[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Prisma.JsonObject => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .map((item) => ({
      destination: String(item.destination || ""),
      hotel: String(item.hotel || ""),
      category: item.category ? String(item.category) : undefined,
      nights: (item.nights as number | string) ?? 0,
    }));
}

export function asWomenJoiningFrom(value: Prisma.JsonValue | null | undefined): TripWomanJoining[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Prisma.JsonObject => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .map((item) => ({
      name: String(item.name || "").trim(),
      location: String(item.location || "").trim(),
    }))
    .filter((item) => item.name || item.location);
}

export function asFinancialDetails(
  value: Prisma.JsonValue | null | undefined,
): TripFinancialDetails {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const obj = value as Record<string, unknown>;
  return {
    company: obj.company ? String(obj.company) : undefined,
    accountNo: obj.accountNo ? String(obj.accountNo) : undefined,
    bankName: obj.bankName ? String(obj.bankName) : undefined,
    ifsc: obj.ifsc ? String(obj.ifsc) : undefined,
    phonePay: obj.phonePay ? String(obj.phonePay) : undefined,
    upi: obj.upi ? String(obj.upi) : undefined,
  };
}

type PrismaTripRow = {
  id: string;
  title: string;
  shortName: string;
  slug: string;
  destination: string;
  image: string;
  galleryImages: Prisma.JsonValue | null;
  pdfPath: string | null;
  sourcePdf: string | null;
  dates: string;
  startDate: string;
  endDate: string;
  duration: string;
  nights: number;
  days: number;
  pickupLocation: string;
  dropLocation: string;
  route: string;
  price: number;
  currency: string;
  earlyBirdPrice: number | null;
  earlyBirdSlots: number;
  earlyBirdSlotsUsed: number;
  singleSupplement: number | null;
  singleOccupancyPrice: number | null;
  soldOut: boolean;
  overview: string;
  highlights: Prisma.JsonValue | null;
  paymentConditions: string;
  notes: Prisma.JsonValue | null;
  itinerary: Prisma.JsonValue | null;
  accommodations: Prisma.JsonValue | null;
  inclusions: Prisma.JsonValue | null;
  exclusions: Prisma.JsonValue | null;
  womenJoiningFrom: Prisma.JsonValue | null;
  financialDetails: Prisma.JsonValue | null;
  cancellationLinks: Prisma.JsonValue | null;
  published: boolean;
  showInMenu: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export function toTrip(row: PrismaTripRow): Trip {
  const destination =
    row.destination === "International" ? "International" : ("India" as TripDestination);

  return {
    id: row.id,
    title: row.title,
    shortName: row.shortName,
    slug: row.slug,
    destination,
    image: row.image,
    galleryImages: normalizeGalleryImages(row.galleryImages),
    pdfPath: row.pdfPath ?? undefined,
    sourcePdf: row.sourcePdf ?? undefined,
    dates: row.dates,
    startDate: row.startDate,
    endDate: row.endDate,
    duration: row.duration,
    nights: row.nights,
    days: row.days,
    pickupLocation: row.pickupLocation,
    dropLocation: row.dropLocation,
    route: row.route,
    price: row.price,
    currency: row.currency,
    earlyBirdPrice: row.earlyBirdPrice ?? undefined,
    earlyBirdSlots: row.earlyBirdSlots ?? 3,
    earlyBirdSlotsUsed: row.earlyBirdSlotsUsed ?? 0,
    singleSupplement: row.singleSupplement ?? undefined,
    singleOccupancyPrice: row.singleOccupancyPrice ?? undefined,
    soldOut: row.soldOut,
    overview: row.overview,
    highlights: asStringArray(row.highlights),
    paymentConditions: row.paymentConditions,
    notes: asStringArray(row.notes),
    itinerary: asItinerary(row.itinerary),
    accommodations: asAccommodations(row.accommodations),
    inclusions: asStringArray(row.inclusions),
    exclusions: asStringArray(row.exclusions),
    womenJoiningFrom: asWomenJoiningFrom(row.womenJoiningFrom),
    financialDetails: asFinancialDetails(row.financialDetails),
    cancellationLinks: asStringArray(row.cancellationLinks),
    published: row.published,
    showInMenu: row.showInMenu !== false,
    status: computeTripStatus(row.startDate),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toUpcomingTripCard(trip: Trip): UpcomingTripCard {
  const pickup = (trip.pickupLocation || "").trim();
  const drop = (trip.dropLocation || "").trim();
  const earlyBird = resolveEarlyBird(trip);
  // Trip.dates is a free-text field; we cannot reliably expand multi-batch
  // departures yet, so batches stay at 1 unless we later add structured data.
  return {
    id: trip.id,
    title: trip.title,
    slug: trip.slug,
    shortName: trip.shortName,
    country: deriveCountryLabel(trip),
    region: trip.destination === "India" ? deriveRegionLabel(trip) : undefined,
    image: trip.image,
    destination: trip.destination,
    duration: { nights: trip.nights, days: trip.days },
    departure: pickup && drop ? `${pickup} / ${drop}` : pickup || drop || "",
    pickupLocation: pickup,
    dropLocation: drop,
    startDate: trip.startDate,
    endDate: trip.endDate,
    extraDates: [],
    batches: 1,
    originalPrice: earlyBird.isAvailable ? earlyBird.listPrice : null,
    currentPrice: earlyBird.displayPrice,
    description: trip.overview,
    soldOut: trip.soldOut,
    flightsIncluded: tripIncludesFlights(trip.inclusions),
    earlyBirdPrice: earlyBird.earlyBirdPrice,
    earlyBirdSlots: earlyBird.totalSlots,
    earlyBirdSlotsUsed: earlyBird.usedSlots,
    earlyBirdRemaining: earlyBird.remainingSlots,
    earlyBirdAvailable: earlyBird.isAvailable,
    earlyBirdOfferLine: earlyBirdOfferLine(earlyBird),
    earlyBirdRemainingLine: earlyBirdRemainingLine(earlyBird),
  };
}

export function toTripNavItem(trip: Trip): TripNavItem {
  const base: TripNavItem = {
    id: trip.id,
    title: trip.title,
    shortName: trip.shortName,
    slug: trip.slug,
    image: trip.image,
    dates: trip.dates,
    duration: trip.duration,
    price: trip.price,
    description: trip.overview,
    featured: trip.status === "upcoming",
    flightsIncluded: tripIncludesFlights(trip.inclusions),
  };

  if (trip.destination === "International") {
    return {
      ...base,
      name: trip.shortName,
      subtitle: trip.title,
      startingPrice: resolveEarlyBird(trip).displayPrice,
      duration: `${trip.days} days`,
      badge: trip.status === "upcoming" ? "Upcoming" : "Past",
    };
  }

  return base;
}

export function buildMonthsFromTrips(trips: UpcomingTripCard[]) {
  return Array.from(
    new Map(
      trips.map((trip) => {
        const value = trip.startDate.slice(0, 7);
        const date = new Date(`${value}-01T00:00:00`);
        const label = date.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        });
        return [value, { label: label.replace(" ", "-"), value }];
      }),
    ).values(),
  ).sort((a, b) => a.value.localeCompare(b.value));
}
