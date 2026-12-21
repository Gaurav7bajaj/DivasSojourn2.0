import "./globals.css";
import { unstable_cache } from "next/cache";
import { DM_Sans, Playfair_Display } from "next/font/google";
import AppShell from "./components/AppShell";
import AttributionCapture from "./components/analytics/AttributionCapture";
import LeadClickTracker from "./components/analytics/LeadClickTracker";
import SiteAnalytics from "./components/analytics/SiteAnalytics";
import { getTripNavItems } from "./lib/data/trips";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const getCachedTripNav = unstable_cache(
  async (destination) => getTripNavItems(destination),
  ["trip-nav-items"],
  { revalidate: 300 },
);

export const viewport = {
  width: "device-width",
  initialScale: 1,
  /**
   * Android Chrome sizes the layout viewport to fit document bounds unless
   * minimum-scale is set — a wide child (reviews marquee, carousels) then
   * makes media queries match desktop and the whole site looks shrunk.
   */
  minimumScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  metadataBase: new URL("https://divassojourn.com"),
  title: {
    default: "Divas Sojourn | Women-Only Group Trips in India & Abroad",
    template: "%s | Divas Sojourn",
  },
  description:
    "Join Divas Sojourn, a global women's community of travelers offering curated women-only group trips across India and international destinations.",
  keywords: [
    "Divas Sojourn",
    "women only trips",
    "women travel community",
    "India group trips",
    "international group trips",
    "curated escapes",
    "luxury women travel",
  ],
  authors: [{ name: "Divas Sojourn" }],
  creator: "Divas Sojourn",
  publisher: "Divas Sojourn",
  icons: {
    // Square circular mark only (no wordmark). Google prefers a clear square >48px.
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "Divas Sojourn | Global Women's Community of Travelers",
    description:
      "Curated women-only travel experiences across India and the world with trusted in-house operations.",
    url: "https://divassojourn.com",
    siteName: "Divas Sojourn",
    images: [
      {
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Women travelers exploring a beach destination",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Divas Sojourn | Women-Only Group Trips",
    description:
      "Explore secure, curated and community-led women-only trips across India and abroad.",
    images: ["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"],
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "ZGRmuArrXMTwxv6m8DEY0KWLIh2UxQChr3YUhqZsYLM",
  },
};

export default async function RootLayout({ children }) {
  const [indiaTrips, internationalTrips] = await Promise.all([
    getCachedTripNav("India"),
    getCachedTripNav("International"),
  ]);

  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${dmSans.variable}`}
    >
      <body>
        <AppShell indiaTrips={indiaTrips} internationalTrips={internationalTrips}>
          {children}
        </AppShell>
        <AttributionCapture />
        <LeadClickTracker />
        <SiteAnalytics />
      </body>
    </html>
  );
}
