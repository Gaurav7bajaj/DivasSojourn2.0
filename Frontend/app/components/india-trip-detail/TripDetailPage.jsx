"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ShortContactForm from "../international/ShortContactForm";
import GoogleReviewsWithYouTube from "../shared/GoogleReviewsWithYouTube";
import { deriveCountryLabel } from "../../lib/data/tripCountry";
import { deriveRegionLabel } from "../../lib/data/tripRegion";
import ItineraryUnlockModal from "./ItineraryUnlockModal";
import TripBookingCard from "./TripBookingCard";
import {
  TripInclusionsSection,
  TripItinerarySection,
  TripOverviewSection,
  TripWhoGoingSection,
} from "./TripContentSections";
import TripDetailHero from "./TripDetailHero";
import TripMomentsGallery from "./TripMomentsGallery";
import TripStickyNav from "./TripStickyNav";
import SimilarTrips from "./SimilarTrips";
import { isTripBookable, isTripCompleted } from "@/app/lib/data/tripMappers";
import { getDepartures, getTripGalleryPhotos } from "./tripDetailUtils";

export default function TripDetailPage({
  trip,
  similarTrips = [],
  basePath = "/india-women-trips",
  baseLabel = "India Women Trips",
  itineraryUnlocked = false,
  hasItinerary = false,
}) {
  const router = useRouter();
  const [unlockOpen, setUnlockOpen] = useState(false);

  const enrichedTrip = useMemo(() => {
    const country =
      trip.destination === "International" ? deriveCountryLabel(trip) : undefined;
    const region = trip.destination === "India" ? deriveRegionLabel(trip) : undefined;
    return { ...trip, country, region };
  }, [trip]);

  const locked = hasItinerary && !itineraryUnlocked;

  const sections = useMemo(() => {
    const list = [{ id: "overview", label: "Overview" }];
    if (hasItinerary || (Array.isArray(enrichedTrip.itinerary) && enrichedTrip.itinerary.length)) {
      list.push({ id: "itinerary", label: "Itinerary" });
    }
    if (
      (Array.isArray(enrichedTrip.inclusions) && enrichedTrip.inclusions.length) ||
      (Array.isArray(enrichedTrip.exclusions) && enrichedTrip.exclusions.length)
    ) {
      list.push({ id: "inclusions", label: "Inclusions" });
    }
    if (
      Array.isArray(enrichedTrip.womenJoiningFrom) &&
      enrichedTrip.womenJoiningFrom.some((w) => w?.name || w?.location)
    ) {
      list.push({ id: "who", label: "Who's going" });
    }
    if (getTripGalleryPhotos(enrichedTrip).length >= 1) {
      list.push({ id: "gallery", label: "Gallery" });
    }
    return list;
  }, [enrichedTrip, hasItinerary]);

  const completed = isTripCompleted(enrichedTrip.endDate);
  const bookable = isTripBookable(enrichedTrip.startDate) && !enrichedTrip.soldOut;
  const firstDeparture = getDepartures(enrichedTrip).find((d) => !d.soldOut);
  const paymentsPath = `/payments?trip=${encodeURIComponent(enrichedTrip.slug)}${
    firstDeparture?.startDate
      ? `&date=${encodeURIComponent(firstDeparture.startDate)}`
      : ""
  }`;
  const bookHref = bookable
    ? `/account?next=${encodeURIComponent(paymentsPath)}`
    : basePath;

  const similar = useMemo(
    () =>
      similarTrips.map((item) => ({
        ...item,
        country:
          item.destination === "International" ? deriveCountryLabel(item) : item.country,
        region: item.destination === "India" ? deriveRegionLabel(item) : item.region,
      })),
    [similarTrips],
  );

  const openUnlock = () => setUnlockOpen(true);

  const handleSectionClick = (id) => {
    if (id === "itinerary" && locked) {
      openUnlock();
    }
  };

  const handleUnlocked = () => {
    setUnlockOpen(false);
    router.refresh();
  };

  return (
    <main className="bg-[#0B0B0C] pb-24 text-[#FBF8F1] md:pb-0">
      <TripDetailHero trip={enrichedTrip} basePath={basePath} baseLabel={baseLabel} />
      <TripStickyNav
        sections={sections}
        trip={enrichedTrip}
        bookHref={bookHref}
        bookLabel={bookable ? "Book now" : "See upcoming trips"}
        onSectionClick={handleSectionClick}
      />

      {completed ? (
        <div className="border-b border-[rgba(214,174,60,0.25)] bg-[rgba(214,174,60,0.08)] px-5 py-4 md:px-12 xl:px-24">
          <p className="font-[family-name:var(--font-dm-sans)] text-sm leading-6 text-[#FBF8F1] md:text-[15px]">
            This departure has completed. The page stays live for travellers discovering it —
            explore similar upcoming trips below or leave your details and we&apos;ll help you
            book the next one.
          </p>
        </div>
      ) : null}

      <div className="px-5 pt-14 md:px-12 xl:px-24">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-[72px]">
            <TripOverviewSection trip={enrichedTrip} />
            <TripItinerarySection
              trip={enrichedTrip}
              locked={locked}
              onRequestUnlock={openUnlock}
            />
            <TripInclusionsSection trip={enrichedTrip} />
            <TripWhoGoingSection trip={enrichedTrip} />
            <TripMomentsGallery trip={enrichedTrip} />
          </div>

          <TripBookingCard trip={enrichedTrip} exploreHref={basePath} />
        </div>
      </div>

      <GoogleReviewsWithYouTube title="What our Divas" titleAccent="say" suffix="" />

      <div className="mt-16">
        <SimilarTrips
          trips={similar}
          basePath={basePath}
          currentTrip={enrichedTrip}
        />
      </div>

      <ShortContactForm
        pageLabel={enrichedTrip.shortName || enrichedTrip.title}
        storageKey="divasTripDetailLeads"
        formName="trip_contact"
        tripSlug={enrichedTrip.slug || ""}
        eyebrow={completed ? "Loved this itinerary?" : "Planning this trip?"}
        titleLead={completed ? "We’ll match you" : "Reach out"}
        titleEm={completed ? "to the next trip" : "to us"}
      />

      <ItineraryUnlockModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        onUnlocked={handleUnlocked}
        tripName={enrichedTrip.shortName || enrichedTrip.title}
        tripSlug={enrichedTrip.slug}
      />
    </main>
  );
}
