import { getTripNavItems } from "../../lib/data/trips";
import { INDIA_TRIPS_PATH, tripPublicPath } from "../../lib/seoUrls";
import FeaturedJourneysCarousel from "./FeaturedJourneysCarousel";

export default async function IndiaTripsSection() {
  const trips = (await getTripNavItems("India")).slice(0, 8).map((trip) => ({
    id: trip.id,
    name: trip.shortName || trip.name || trip.title,
    image: trip.image,
    price: trip.price,
    href: tripPublicPath("India", trip.slug),
    badge: "India",
    flightsIncluded: Boolean(trip.flightsIncluded),
  }));

  return (
    <FeaturedJourneysCarousel
      id="india-trips"
      eyebrow="Featured India"
      title="Where will you go"
      titleEm="next?"
      blurb="A journey through time, colour and culture — from mountain valleys to coastal retreats."
      viewAllHref={INDIA_TRIPS_PATH}
      viewAllLabel="View all India trips →"
      trips={trips}
    />
  );
}
