/**
 * Safe GA4 event helper. Never throws if gtag is blocked or not loaded.
 * Do not pass names, emails, phones, or message text.
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type TrackEventParams = Record<
  string,
  string | number | boolean | undefined | null
>;

export function trackEvent(
  name: string,
  params: TrackEventParams = {},
): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;

  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    cleaned[key] = value;
  }

  try {
    window.gtag("event", name, cleaned);
  } catch {
    // Ad blockers / privacy tools — ignore
  }
}

/** Current path without query/hash; safe for GA params. */
export function getPagePath(): string {
  if (typeof window === "undefined") return "";
  return window.location.pathname || "/";
}

/**
 * Trip slug when on /india-women-trips/<slug> or /international-women-trips/<slug>.
 * Also accepts the previous /india-trips and /international-trips paths.
 * Ignores listing roots and nested non-trip paths.
 */
export function getTripSlugFromPath(pathname?: string): string | undefined {
  const path =
    pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "");
  const match = path.match(
    /^\/(india-trips|india-women-trips|international-trips|international-women-trips)\/([^/]+)\/?$/,
  );
  if (!match) return undefined;
  const slug = match[2];
  if (!slug || slug === "page") return undefined;
  return slug;
}

export function leadEventParams(formName: string, tripSlug?: string) {
  const page_path = getPagePath();
  const slug = tripSlug || getTripSlugFromPath(page_path);
  return {
    form_name: formName,
    page_path,
    ...(slug ? { trip_slug: slug } : {}),
  };
}
