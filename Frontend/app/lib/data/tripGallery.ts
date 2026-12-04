import type { Prisma } from "@prisma/client";
import type { TripGalleryImage } from "./types";

/** Normalize legacy string[] or object[] gallery JSON into { url, caption }[]. */
export function normalizeGalleryImages(
  value: Prisma.JsonValue | TripGalleryImage[] | string[] | null | undefined,
): TripGalleryImage[] {
  if (!Array.isArray(value)) return [];

  const items: TripGalleryImage[] = [];
  for (const entry of value) {
    if (typeof entry === "string") {
      const url = entry.trim();
      if (url) items.push({ url, caption: "" });
      continue;
    }
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    const url = String(record.url || record.src || record.imageUrl || "").trim();
    if (!url) continue;
    items.push({
      url,
      caption: String(record.caption || "").trim(),
    });
  }
  return items;
}

export function parseGalleryImagesInput(value: unknown): TripGalleryImage[] | undefined {
  if (value === undefined) return undefined;
  return normalizeGalleryImages(value as Prisma.JsonValue);
}

export function galleryImageUrls(items: TripGalleryImage[] | string[] | null | undefined): string[] {
  return normalizeGalleryImages(items).map((item) => item.url);
}
