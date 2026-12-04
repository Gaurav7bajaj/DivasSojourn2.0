/** Shared helpers for trip detail redesign (data-driven, no hardcoding). */

export function splitTitleForHighlight(title, highlightWords) {
  const full = String(title || "").trim();
  if (!full) return { lead: "", emphasis: "" };

  const words = Array.isArray(highlightWords)
    ? highlightWords.map((w) => String(w).trim()).filter(Boolean)
    : [];

  if (words.length) {
    const needle = words.join(" ");
    const idx = full.toLowerCase().lastIndexOf(needle.toLowerCase());
    if (idx >= 0) {
      return {
        lead: full.slice(0, idx).trimEnd(),
        emphasis: full.slice(idx).trim(),
      };
    }
  }

  const parts = full.split(/\s+/);
  if (parts.length === 1) return { lead: "", emphasis: full };
  return {
    lead: parts.slice(0, -1).join(" "),
    emphasis: parts[parts.length - 1],
  };
}

export function formatInr(amount) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(amount) || 0,
  );
}

export function formatUsdApprox(amountInr) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Math.round((Number(amountInr) || 0) / 100),
  );
}

export function formatDepartureRange(startDate, endDate, fallbackDates) {
  if (!startDate || !endDate) return fallbackDates || "";
  try {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    const fmt = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    return `${fmt.format(start)} – ${fmt.format(end)}`;
  } catch {
    return fallbackDates || `${startDate} – ${endDate}`;
  }
}

export function getTripCategoryLabel(trip) {
  return trip?.destination === "International" ? "International" : "India";
}

export function getTripPlaceLabel(trip) {
  if (trip?.destination === "International") {
    return trip.country || trip.shortName || "Abroad";
  }
  return trip.region || "India";
}

export { resolveEarlyBird as getEarlyBirdState } from "@/app/lib/earlyBird";

export function getDisplayPrice(trip) {
  const listPrice = Number(trip?.price) || 0;
  const earlyBirdPrice =
    trip?.earlyBirdPrice != null && Number(trip.earlyBirdPrice) > 0
      ? Number(trip.earlyBirdPrice)
      : null;
  const totalSlots = Math.max(0, Number(trip?.earlyBirdSlots ?? 3) || 0);
  const usedSlots = Math.max(0, Number(trip?.earlyBirdSlotsUsed ?? 0) || 0);
  const remainingSlots = Math.max(0, totalSlots - usedSlots);
  const isAvailable =
    earlyBirdPrice != null && earlyBirdPrice < listPrice && remainingSlots > 0;
  return isAvailable ? earlyBirdPrice : listPrice;
}

export function getTripGalleryPhotos(trip) {
  const rawGallery = Array.isArray(trip?.galleryImages) ? trip.galleryImages : [];
  const galleryItems = rawGallery
    .map((entry) => {
      if (typeof entry === "string") {
        const url = entry.trim();
        return url ? { url, caption: "" } : null;
      }
      if (!entry || typeof entry !== "object") return null;
      const url = String(entry.url || entry.src || "").trim();
      if (!url) return null;
      return { url, caption: String(entry.caption || "").trim() };
    })
    .filter(Boolean);

  const seen = new Set();
  const ordered = [];
  for (const item of galleryItems) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    ordered.push(item);
  }
  if (trip?.image && !seen.has(trip.image)) {
    ordered.push({ url: trip.image, caption: "" });
  }

  return ordered.map((item, index) => ({
    id: `${trip.slug || "trip"}-photo-${index}`,
    src: item.url,
    alt: item.caption || `${trip.title} photo ${index + 1}`,
    destination: getTripPlaceLabel(trip),
    // Captions are per-photo only — never fall back to trip highlights.
    caption: item.caption,
  }));
}

export function getDepartures(trip) {
  const seatsLeft =
    typeof trip?.seatsLeft === "number"
      ? trip.seatsLeft
      : typeof trip?.seatsRemaining === "number"
        ? trip.seatsRemaining
        : null;

  return [
    {
      id: `${trip.slug}-dep-1`,
      startDate: trip.startDate,
      endDate: trip.endDate,
      label: formatDepartureRange(trip.startDate, trip.endDate, trip.dates),
      soldOut: Boolean(trip.soldOut),
      seatsLeft,
    },
  ];
}
