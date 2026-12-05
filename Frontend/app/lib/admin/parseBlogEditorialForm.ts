import type { BlogEditorialFields } from "@/app/lib/data/types";

/** Build Blog.editorial from admin multipart form fields. */
export function editorialFromBlogFormData(formData: FormData): BlogEditorialFields {
  const showTripCard = String(formData.get("showTripCard") || "") === "true";
  const showEngagementCard = String(formData.get("showEngagementCard") || "true") !== "false";

  const trip = {
    name: String(formData.get("tripName") || "").trim(),
    dates: String(formData.get("tripDates") || "").trim(),
    duration: String(formData.get("tripDuration") || "").trim(),
    price: String(formData.get("tripPrice") || "").trim(),
    seatsLeft: String(formData.get("tripSeatsLeft") || "").trim() || "Confirm with team",
    bookUrl: String(formData.get("tripBookUrl") || "").trim(),
    bookLabel: String(formData.get("tripBookLabel") || "").trim() || undefined,
  };

  const tripComplete = Boolean(
    showTripCard && trip.name && trip.dates && trip.duration && trip.price && trip.bookUrl,
  );

  return {
    showTripCard: tripComplete,
    trip: tripComplete ? trip : undefined,
    showEngagementCard,
  };
}
