import type { MetadataRoute } from "next";
import { getPublishedBlogs } from "@/app/lib/data/blogs";
import { getPublishedTrips } from "@/app/lib/data/trips";
import {
  INDIA_TRIPS_PATH,
  INTERNATIONAL_TRIPS_PATH,
  PERSONALIZE_TRIP_PATH,
  SITE_ORIGIN,
  TAILORED_TRIPS_PATH,
  UPCOMING_TRIPS_PATH,
  tripPublicUrl,
} from "@/app/lib/seoUrls";

const BASE = SITE_ORIGIN;

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: BASE, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
  { url: `${BASE}${UPCOMING_TRIPS_PATH}`, changeFrequency: "daily", priority: 0.9 },
  { url: `${BASE}${INDIA_TRIPS_PATH}`, changeFrequency: "daily", priority: 0.9 },
  { url: `${BASE}${INTERNATIONAL_TRIPS_PATH}`, changeFrequency: "daily", priority: 0.9 },
  { url: `${BASE}/calendar`, changeFrequency: "weekly", priority: 0.8 },
  { url: `${BASE}/blogs`, changeFrequency: "weekly", priority: 0.8 },
  { url: `${BASE}/gallery`, changeFrequency: "weekly", priority: 0.7 },
  { url: `${BASE}/about-us`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${BASE}/faqs`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${BASE}/payments`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${BASE}${TAILORED_TRIPS_PATH}`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${BASE}${PERSONALIZE_TRIP_PATH}`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${BASE}/travel-saving-plan`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${BASE}/terms-condition`, changeFrequency: "yearly", priority: 0.3 },
  { url: `${BASE}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [trips, blogs] = await Promise.all([
    getPublishedTrips().catch(() => []),
    getPublishedBlogs().catch(() => []),
  ]);

  const tripEntries: MetadataRoute.Sitemap = trips.map((trip) => ({
    url: tripPublicUrl(trip.destination, trip.slug),
    lastModified: trip.updatedAt ? new Date(trip.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${BASE}/blogs/${blog.slug}`,
    lastModified: blog.updatedAt ? new Date(blog.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...STATIC_ROUTES, ...tripEntries, ...blogEntries];
}
