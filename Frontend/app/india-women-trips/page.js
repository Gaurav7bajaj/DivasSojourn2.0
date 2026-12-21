import { Suspense } from "react";
import { BlogsSection, TravelerReviews } from "../components/international";
import ShortContactForm from "../components/international/ShortContactForm";
import IndiaTripsHeader from "../components/india/IndiaTripsHeader";
import IndiaTripsClient from "../components/india/IndiaTripsClient";
import WhyDivasSection from "../components/home/WhyDivasSection";
import GoogleReviewsWithYouTube from "../components/shared/GoogleReviewsWithYouTube";
import { indiaReviews } from "../data/indiaTrips";
import { buildIndiaHeroSlides } from "../data/indiaHeroSlides";
import { getPublishedBlogs } from "../lib/data/blogs";
import { toPublicBlogCard } from "../lib/data/mappers";
import { buildMonthsFromTrips } from "../lib/data/tripMappers";
import { getTripNavItems, getUpcomingTripsByDestination } from "../lib/data/trips";
import { INDIA_TRIPS_PATH, SITE_ORIGIN, tripPublicUrl } from "../lib/seoUrls";

export const revalidate = 3600;

const pageUrl = `${SITE_ORIGIN}${INDIA_TRIPS_PATH}`;
const heroImage =
  "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80";

export const metadata = {
  title: "India Trip Packages for Solo Female Travelers",
  description:
    "Explore the best India tour packages for women travelers. Safe, curated trips across Tawang, Jyotirlingas, Coorg, South India, Northeast, and more. Book your dream Indian adventure with Divas Sojourn.",
  keywords: [
    "India trips for women",
    "solo female travel packages",
    "women only tours India",
    "Tawang Dirang",
    "Jyotirlingas",
    "Coorg Mysore",
    "South India tours",
    "Northeast trips",
    "Indian destinations",
    "women travel groups",
  ],
  alternates: {
    canonical: INDIA_TRIPS_PATH,
  },
  openGraph: {
    title: "India Trip Packages for Solo Female Travelers | Divas Sojourn",
    description:
      "Discover incredible destinations across India designed for female travelers. Safe, inclusive, and unforgettable experiences. Book your trip today.",
    url: pageUrl,
    type: "website",
    images: [
      {
        url: heroImage,
        width: 1200,
        height: 630,
        alt: "India trip packages for female travelers with Divas Sojourn",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "India Trip Packages for Solo Female Travelers | Divas Sojourn",
    description:
      "Safe, curated women-only India trips across mountains, temples, backwaters and cultural routes.",
    images: [heroImage],
  },
};

export default async function IndiaTripsPage() {
  const [indiaBlogs, trips, indiaNav] = await Promise.all([
    getPublishedBlogs(),
    getUpcomingTripsByDestination("India"),
    getTripNavItems("India"),
  ]);

  const blogCards = indiaBlogs
    .filter((blog) => blog.destination === "India" || blog.categories?.includes("India"))
    .slice(0, 6)
    .map(toPublicBlogCard);

  const months = buildMonthsFromTrips(trips);
  const heroSlides = buildIndiaHeroSlides(indiaNav);
  const prices = trips
    .map((trip) => Number(trip.currentPrice) || 0)
    .filter((price) => price > 0);
  const lowestPrice = prices.length ? Math.min(...prices) : 0;
  const startingPriceLabel = lowestPrice
    ? `₹${new Intl.NumberFormat("en-IN").format(lowestPrice)}`
    : "₹—";

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://divassojourn.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "India Trips",
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "India Trips for Female Travelers",
      itemListElement: indiaNav.map((trip, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "TouristAttraction",
          name: `${trip.shortName} India Trip`,
          description: trip.description,
          url: tripPublicUrl("India", trip.slug),
          image: trip.image,
        },
      })),
    },
    ...blogCards.map((blog) => ({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      image: blog.image,
      datePublished: blog.datePublished,
      author: {
        "@type": "Organization",
        name: blog.author,
      },
      description: blog.excerpt,
      url: `https://divassojourn.com/blogs/${blog.slug}`,
    })),
  ];

  return (
    <main className="bg-[#0B0B0C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <IndiaTripsHeader
        slides={heroSlides}
        upcomingCount={trips.length}
        startingPriceLabel={startingPriceLabel}
      />

      <div
        id="departures"
        className="scroll-mt-28 bg-[#0B0B0C] px-5 pt-14 md:px-12 xl:px-24"
      >
        <div className="mx-auto max-w-none text-center md:text-left">
          <h2 className="font-[family-name:var(--font-playfair)] text-[36px] font-semibold text-[#FBF8F1] md:text-[44px]">
            India{" "}
            <em className="font-[family-name:var(--font-playfair)] font-medium italic text-[#E2BB4D]">
              departures
            </em>
          </h2>
          <p className="mt-2 font-[family-name:var(--font-dm-sans)] text-[16px] text-[#C9C3B6]">
            Filter by region, month, duration or budget.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="border-t border-white/8 px-5 py-16 text-[#C9C3B6] md:px-12 xl:px-24">
            Loading trips…
          </div>
        }
      >
        <IndiaTripsClient trips={trips} months={months} />
      </Suspense>

      <GoogleReviewsWithYouTube title="Divas on" titleAccent="our India trips" suffix="" />

      {indiaReviews.length > 0 ? <TravelerReviews reviews={indiaReviews} /> : null}
      {blogCards.length > 0 ? (
        <BlogsSection
          posts={blogCards}
          title="Latest India Travel Stories"
          subtitle="Tips, Stories & Inspiration From India Trips"
        />
      ) : null}
      <WhyDivasSection />
      <ShortContactForm pageLabel="India Trips" storageKey="divasIndiaLeads" />
    </main>
  );
}
