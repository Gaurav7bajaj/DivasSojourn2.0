/**
 * Duplicate blog consolidation.
 * Keys are retired slugs; values are the canonical blog that should rank
 * for the same topic and keywords.
 */
export const BLOG_SLUG_REDIRECTS: Record<string, string> = {
  // Japan overview / packages / booking clones
  "book-japan-girls-solo-trip":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-girls-solo-trip-join-women-japan-tour-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-ladies-solo-trip":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-ladies-solo-trip-with-a-women-only-group-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-ladies-solo-trip-with-a-women-only-group-by-divas-sojourn-2":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-ladies-solo-trip-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "book-japan-women-solo-trip-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "girls-trip-to-japan-women-only-japan-holiday-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-solo-travel":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-solo-travel-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-solo-travel-indian-women-to-explore-japan-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-solo-travel-indian-women-to-explore-japan-with-divas-sojourn-2":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-travel-package":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-female-travel-package-women-only-holiday-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-girls-solo-trip-india-women-only-japan-travel-guide-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-ladies-special-tour-packages-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-solo-female-tour-booking-a-complete-women-only-japan-trip-guide-from-india-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-tour-packages-for-indian-women-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-travel-packages-for-women-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-only-group-tour":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-only-tour-for-indians":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-only-tour-for-indians-explore-japan-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-only-tours-for-indians":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-tour-package-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-tour-packages-explore-japan-with-a-women-only-group":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-travel-group-explore-japan-with-like-minded-women":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-trip-by-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-trip-explore-japan-with-a-group-of-like-minded-women":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "japan-women-trip-from-india-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "women-group-tour-of-japan-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",
  "women-only-japan-tour-with-divas-sojourn":
    "japan-tour-packages-for-indian-women-a-complete-women-only-japan-travel-guide-with-divas-sojourn",

  // Japan itinerary clones
  "japan-girls-solo-trip-itinerary":
    "japan-women-solo-trip-itinerary-by-divas-sojourn",
  "japan-girls-solo-trip-itinerary-explore-with-women-only-group-by-divas-sojourn":
    "japan-women-solo-trip-itinerary-by-divas-sojourn",

  // Japan first-time clones
  "japan-girls-trip-first-time":
    "first-time-women-travelling-to-japan-from-india-divas-sojourn",
  "japan-girls-trip-first-time-a-women-only-journey-with-divas-sojourn":
    "first-time-women-travelling-to-japan-from-india-divas-sojourn",
  "japan-ladies-solo-trip-first-time-everything-you-need-to-know-before-japan-with-divas-sojourn":
    "first-time-women-travelling-to-japan-from-india-divas-sojourn",
  "japan-ladies-travel-first-time":
    "first-time-women-travelling-to-japan-from-india-divas-sojourn",
  "japan-ladies-travel-first-time-guide-for-women-visiting-japan-with-divas-sojourn":
    "first-time-women-travelling-to-japan-from-india-divas-sojourn",

  // Japan safety clones
  "japan-girls-solo-trip-safety":
    "is-japan-safe-for-indian-women-travelling",
  "japan-girls-solo-trip-safety-is-japan-safe-for-girls-travelling-alone":
    "is-japan-safe-for-indian-women-travelling",
  "japan-ladies-solo-trip-safety":
    "is-japan-safe-for-indian-women-travelling",
  "japan-ladies-solo-trip-safety-guide-for-indian-women-by-divas-sojourn":
    "is-japan-safe-for-indian-women-travelling",

  // Japan cost clones
  "japan-girls-solo-trip-cost-from-india":
    "japan-girls-solo-trip-cost-from-india-by-divas-sojourn",
  "is-a-japan-women-only-group-tour-worth-the-cost":
    "japan-girls-solo-trip-cost-from-india-by-divas-sojourn",

  // Japan NRI / flights clones
  "book-japan-ladies-tour-for-nri-women":
    "why-indian-women-living-abroad-choose-japan-group-tours-with-divas-sojourn",
  "book-japan-ladies-tour-for-nri-women-divas-sojourn":
    "why-indian-women-living-abroad-choose-japan-group-tours-with-divas-sojourn",
  "book-japan-ladies-tour-for-nri-women-women-japan-holiday-with-divas-sojourn":
    "why-indian-women-living-abroad-choose-japan-group-tours-with-divas-sojourn",
  "japan-tour-package-with-flights-for-indians-living-abroad":
    "japan-tour-package-with-flights-for-indians-living-abroad-explore-japan-with-divas-sojourn",

  // Japan Christmas clones
  "japan-female-travel-in-new-year-celebrate-christmas-welcome-2027-with-divas-sojourn":
    "christmas-and-new-year-trip-packages-to-japan-celebrate-the-festive-season-with-divas-sojourn",
  "japan-girls-christmas-trips-celebrate-christmas-and-new-year-in-japan-with-divas-sojourn":
    "christmas-and-new-year-trip-packages-to-japan-celebrate-the-festive-season-with-divas-sojourn",

  // Greece overview clones
  "greece-women-group-tour-from-india": "greece-women-trip-with-divas-sojourn",
  "greece-vacation-for-girls-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-holiday-package-for-women-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-women-tour-packages-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-tour-package-for-women-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-trip-from-india-for-women-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-trip-for-solo-female-travellers-with-divas-sojourn":
    "greece-women-trip-with-divas-sojourn",
  "greece-solo-female-travel-guide-with-divas-sojourn":
    "greece-women-travel-guide",

  // Sri Lanka overview / itinerary / safety clones
  "sri-lanka-women-only-tour-from-india":
    "sri-lanka-women-trip-with-divas-sojourn",
  "sri-lanka-sightseeing-tour-for-ladies-with-divas-sojourn":
    "sri-lanka-women-trip-with-divas-sojourn",
  "sri-lanka-girls-trip-packages-with-divas-sojourn":
    "sri-lanka-women-trip-with-divas-sojourn",
  "sri-lanka-solo-female-travel-packages-with-divas-sojourn":
    "sri-lanka-women-trip-with-divas-sojourn",
  "india-based-travel-agency-for-sri-lanka-women-tours-with-divas-sojourn":
    "sri-lanka-women-trip-with-divas-sojourn",
  "sri-lanka-female-travel-itinerary-for-6-days-with-divas-sojourn":
    "sri-lanka-itinerary-for-women-with-divas-sojourn",
  "sri-lanka-safe-for-solo-female-travellers-with-divas-sojourn":
    "is-sri-lanka-safe-for-women-travelling-alone-with-divas-sojourn",

  // South Korea overview / itinerary / first-time clones
  "south-korea-girls-trip-package-from-india":
    "south-korea-women-trip-with-divas-sojourn",
  "south-korea-girls-trip-package-with-divas-sojourn":
    "south-korea-women-trip-with-divas-sojourn",
  "south-korea-group-tour-for-women-with-divas-sojourn":
    "south-korea-women-trip-with-divas-sojourn",
  "south-korea-women-solo-trips-with-divas-sojourn":
    "south-korea-women-trip-with-divas-sojourn",
  "south-korea-women-solo-trip-itinerary-the-complete-7-nights8-days-guide-for-indian-women-travellers-2":
    "south-korea-women-solo-trip-itinerary-the-complete-7-nights8-days-guide-for-indian-women-travellers",
  "south-korea-women-solo-trip-first-time-with-divas-sojourn":
    "first-time-in-south-korea-a-complete-travel-guide-for-women-travellers-with-divas-sojourn",

  // Russia overview / packing clones
  "girls-russia-trip-booking-with-divas-sojourn":
    "russia-women-trip-2027-with-divas-sojourn",
  "russia-tour-packages-for-women-by-divas-sojourn":
    "russia-women-trip-2027-with-divas-sojourn",
  "northern-lights-women-trip-to-russia-with-divas-sojourn":
    "russia-women-trip-2027-with-divas-sojourn",
  "russia-northern-lights-women-only-trip":
    "russia-women-trip-2027-with-divas-sojourn",
  "russia-trip-packing-list-for-women-what-to-pack-for-a-comfortable-trip":
    "russia-trip-packing-list-for-women-divas-sojourn",

  // Other destination package clones
  "bali-women-trip-booking-with-divas-sojourn":
    "bali-women-tour-package-with-divas-sojourn",
  "girls-trip-to-mauritius-with-divas-sojourn":
    "mauritius-women-tour-packages-with-divas-sojourn",
  "kenya-ladies-tour-packages-with-divas-sojourn":
    "kenya-women-trip-with-divas-sojourn",
  "masai-mara-women-trip-with-divas-sojourn":
    "kenya-women-trip-with-divas-sojourn",
  "south-africa-safari-for-women-with-divas-sojourn":
    "south-africa-women-trip-with-divas-sojourn",
  "ladies-trip-to-south-africa-by-divas-sojourn":
    "south-africa-women-trip-with-divas-sojourn",
  "solo-female-travel-in-georgia-with-divas-sojourn":
    "georgia-armenia-women-trip-with-divas-sojourn",
  "girls-trip-to-armenia-from-india-with-divas-sojourn":
    "georgia-armenia-women-trip-with-divas-sojourn",
  "georgia-tour-package-for-women-with-divas-sojourn":
    "georgia-armenia-women-trip-with-divas-sojourn",
  "ladies-trip-to-laos-with-divas-sojourn":
    "laos-women-trip-with-divas-sojourn",
  "turkey-women-travel-packages": "turkey-women-tour-packages-from-india",

  // City clones
  "women-travel-groups-in-mumbai-divas-sojourn":
    "women-travel-agency-in-mumbai-with-divas-sojourn",
  "women-group-trips-from-bangalore-divas-sojourn":
    "women-travel-agency-in-bangalore-divas-sojourn",
  "women-tour-packages-from-bangalore-divas-sojourn":
    "women-travel-agency-in-bangalore-divas-sojourn",
  "women-only-travel-agency-in-delhi-divas-sojourn":
    "women-travel-agency-in-delhi-divas-sojourn",
  "women-tours-from-delhi-divas-sojourn":
    "women-travel-agency-in-delhi-divas-sojourn",
  "women-tours-from-delhi-with-divas-sojourn":
    "women-travel-agency-in-delhi-divas-sojourn",

  // National agency clones
  "women-only-travel-agency-divas-sojourn":
    "best-women-travel-agency-in-india-divas-sojourn",
  "travel-agency-for-women-in-india-with-divas-sojourn":
    "best-women-travel-agency-in-india-divas-sojourn",

  // General women-trip clones
  "women-special-trips-divas-sojourn": "women-only-trips-with-divas-sojourn",
  "women-only-tour-packages-with-divas-sojourn":
    "women-only-trips-with-divas-sojourn",
  "women-travel-groups-by-divas-sojourn": "women-only-trips-with-divas-sojourn",
  "women-travel-group-india-divas-sojourn":
    "women-only-tours-india-with-divas-sojourn",
  "solo-women-travel-groups-india-with-divas-sojourn":
    "women-only-tours-india-with-divas-sojourn",
  "women-pilgrimage-travel-with-divas-sojourn":
    "spiritual-women-trips-with-divas-sojourn",
  "international-trips-for-women": "international-women-trips-divas-sojourn",
  "only-ladies-tour-packages-international-divas-sojourn":
    "international-women-trips-divas-sojourn",
  "book-women-special-international-trips-from-india-divas-sojourn":
    "international-women-trips-divas-sojourn",
  "book-international-solo-travel-for-women-from-india-with-divas-sojourn":
    "international-women-trips-divas-sojourn",
  "solo-female-trip-divas-sojourn": "solo-trip-for-women-with-divas-sojourn",
  "solo-women-group-travel-with-divas-sojourn":
    "solo-trip-for-women-with-divas-sojourn",
  "solo-travel-female-packages-divas-sojourn":
    "solo-trip-for-women-with-divas-sojourn",
  "solo-female-travel-packages-by-divas-sojourn":
    "solo-trip-for-women-with-divas-sojourn",
  "solo-female-travel-guide-to-travelling-alone-with-a-women-only-group-divas-sojourn":
    "solo-trip-for-women-with-divas-sojourn",
  "why-book-your-solo-women-trip-with-divas-sojourn":
    "solo-trip-for-women-with-divas-sojourn",
  "solo-female-travel-destinations-best-india-international-trips":
    "best-women-travel-destinations-2027-divas-sojourn",
};

export function canonicalBlogSlug(slug: string): string {
  const value = String(slug || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");
  return BLOG_SLUG_REDIRECTS[value] || value;
}

export function isRedirectedBlogSlug(slug: string): boolean {
  const value = String(slug || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");
  return Boolean(BLOG_SLUG_REDIRECTS[value]);
}

export function canonicalBlogPath(pathname: string): string {
  const match = String(pathname || "").match(/^\/blogs\/([^/]+)$/);
  if (!match) return pathname;
  return `/blogs/${canonicalBlogSlug(match[1])}`;
}
