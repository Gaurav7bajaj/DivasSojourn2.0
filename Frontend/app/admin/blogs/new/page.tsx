import { getTrips } from "@/app/lib/data/trips";
import BlogForm from "../BlogForm";

export default async function NewBlogPage() {
  const trips = await getTrips();
  const tripOptions = trips.map((trip) => ({
    id: trip.id,
    title: trip.title,
    shortName: trip.shortName,
    slug: trip.slug,
    destination: trip.destination,
    dates: trip.dates,
    startDate: trip.startDate,
    endDate: trip.endDate,
    nights: trip.nights,
    days: trip.days,
    price: trip.price,
    earlyBirdPrice: trip.earlyBirdPrice,
  }));

  return <BlogForm mode="create" trips={tripOptions} />;
}
