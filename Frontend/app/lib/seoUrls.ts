import { canonicalBlogPath } from "./blogRedirects";

/**
 * Public SEO paths for Divas Sojourn.
 * Trip URLs follow the China pattern: destination + women-trip.
 * Example: /international-trips/china-unveiled-2027
 *       → /international-women-trips/china-women-trip-unveiled-2027
 */

export const INDIA_TRIPS_PATH = "/india-women-trips";
export const INTERNATIONAL_TRIPS_PATH = "/international-women-trips";
export const UPCOMING_TRIPS_PATH = "/upcoming-women-trips";
export const TAILORED_TRIPS_PATH = "/tailored-women-trips";
export const PERSONALIZE_TRIP_PATH = "/personalize-women-trip";

export const SITE_ORIGIN = "https://divassojourn.com";

const LEGACY_PREFIXES: Array<[string, string]> = [
  ["/india-trips", INDIA_TRIPS_PATH],
  ["/international-trips", INTERNATIONAL_TRIPS_PATH],
  ["/upcoming-trips", UPCOMING_TRIPS_PATH],
  ["/tailored-trips", TAILORED_TRIPS_PATH],
  ["/personalize-trip", PERSONALIZE_TRIP_PATH],
];

/** Longest prefixes first so south-korea wins over south. */
const DESTINATION_PREFIXES = [
  "guwahati-shillong-cherrapunji",
  "pondicherry-mahabalipuram",
  "yoga-by-the-backwaters",
  "gateway-to-ladakh",
  "wonders-of-ladakh",
  "singapore-malaysia",
  "croatia-slovenia",
  "georgia-armenia",
  "dwarka-somnath",
  "jagannath-puri",
  "rann-of-kutch",
  "tripura-mizoram",
  "tawang-dirang",
  "south-africa",
  "south-korea",
  "sri-lanka",
  "north-east",
  "jyotirlingas",
  "rameshwaram",
  "mauritius",
  "seychelles",
  "scotland",
  "vietnam",
  "varanasi",
  "taiwan",
  "russia",
  "greece",
  "turkey",
  "kenya",
  "china",
  "japan",
  "spiti",
  "coorg",
  "ujjain",
  "bali",
  "balkan",
].sort((a, b) => b.length - a.length);

function normalizeSlug(slug: string): string {
  return String(slug || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");
}

/** Public trip slug with women-trip inserted after the destination. */
export function toSeoTripSlug(slug: string): string {
  const value = normalizeSlug(slug);
  if (!value) return value;
  if (value.includes("women-trip")) return value;
  if (value.endsWith("-trip")) {
    return `${value.slice(0, -"-trip".length)}-women-trip`;
  }

  for (const prefix of DESTINATION_PREFIXES) {
    if (value === prefix) return `${prefix}-women-trip`;
    if (value.startsWith(`${prefix}-`)) {
      return `${prefix}-women-trip-${value.slice(prefix.length + 1)}`;
    }
  }

  return `${value}-women-trip`;
}

/** Recover the stored/legacy slug from a public SEO slug. */
export function fromSeoTripSlug(slug: string): string {
  const value = normalizeSlug(slug);
  if (!value) return value;
  if (value.includes("-women-trip-")) {
    return value.replace("-women-trip-", "-");
  }
  if (value.endsWith("-women-trip")) {
    return value.slice(0, -"-women-trip".length);
  }
  return value;
}

export function tripListingPath(destination?: string | null): string {
  return destination === "India" ? INDIA_TRIPS_PATH : INTERNATIONAL_TRIPS_PATH;
}

export function tripPublicPath(
  destination: string | null | undefined,
  slug: string,
): string {
  return `${tripListingPath(destination)}/${toSeoTripSlug(slug)}`;
}

export function tripPublicUrl(
  destination: string | null | undefined,
  slug: string,
): string {
  return `${SITE_ORIGIN}${tripPublicPath(destination, slug)}`;
}

function rewriteLegacyPrefix(pathname: string): string {
  for (const [legacy, next] of LEGACY_PREFIXES) {
    if (pathname === legacy) return next;
    if (pathname.startsWith(`${legacy}/`)) {
      return `${next}${pathname.slice(legacy.length)}`;
    }
  }
  return pathname;
}

function canonicalizeTripDetailPath(pathname: string): string {
  const indiaPrefix = `${INDIA_TRIPS_PATH}/`;
  const internationalPrefix = `${INTERNATIONAL_TRIPS_PATH}/`;
  if (pathname.startsWith(indiaPrefix)) {
    const slug = pathname.slice(indiaPrefix.length);
    if (!slug || slug.includes("/")) return pathname;
    return `${INDIA_TRIPS_PATH}/${toSeoTripSlug(slug)}`;
  }
  if (pathname.startsWith(internationalPrefix)) {
    const slug = pathname.slice(internationalPrefix.length);
    if (!slug || slug.includes("/")) return pathname;
    return `${INTERNATIONAL_TRIPS_PATH}/${toSeoTripSlug(slug)}`;
  }
  return pathname;
}

/** Map any legacy or non-canonical public path onto the SEO URL. */
export function canonicalizePublicPath(pathname: string): string {
  const raw = String(pathname || "") || "/";
  const trimmed = raw.length > 1 ? raw.replace(/\/+$/, "") : raw;
  const withNewPrefix = rewriteLegacyPrefix(trimmed);
  return canonicalBlogPath(canonicalizeTripDetailPath(withNewPrefix));
}

/** Rewrite in-page links so blogs and CTAs point at canonical URLs. */
export function rewritePublicLinksInHtml(html: string): string {
  if (!html) return html;
  return html.replace(
    /(href|src)=("|')([^"']+)\2/gi,
    (full, attr: string, quote: string, value: string) => {
      const rewritten = rewritePublicHref(value);
      return `${attr}=${quote}${rewritten}${quote}`;
    },
  );
}

export function rewritePublicHref(href: string): string {
  const value = String(href || "");
  if (!value) return value;

  try {
    if (value.startsWith("https://divassojourn.com") || value.startsWith("https://www.divassojourn.com") || value.startsWith("http://divassojourn.com") || value.startsWith("http://www.divassojourn.com")) {
      const url = new URL(value);
      const nextPath = canonicalizePublicPath(url.pathname);
      if (nextPath === url.pathname) return value;
      url.pathname = nextPath;
      return url.toString();
    }
  } catch {
    return value;
  }

  if (value.startsWith("/")) {
    const [path, hash = ""] = value.split("#");
    const [pathname, query = ""] = path.split("?");
    const nextPath = canonicalizePublicPath(pathname);
    if (nextPath === pathname) return value;
    return `${nextPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
  }

  return value;
}
