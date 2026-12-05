import { notFound } from "next/navigation";
import { getBlogById } from "@/app/lib/data/blogs";
import { getTrips } from "@/app/lib/data/trips";
import BlogForm from "../../BlogForm";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditBlogPage({ params }: PageProps) {
  const { id } = await params;
  const [blog, trips] = await Promise.all([getBlogById(id), getTrips()]);
  if (!blog) {
    notFound();
  }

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

  return <BlogForm mode="edit" initial={blog} trips={tripOptions} />;
}
