"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import GalleryLightbox from "../gallery/GalleryLightbox";
import TripPhotoSlideshow from "./TripPhotoSlideshow";
import { getTripGalleryPhotos, getTripPlaceLabel } from "./tripDetailUtils";

export default function TripMomentsGallery({ trip }) {
  const photos = useMemo(() => getTripGalleryPhotos(trip), [trip]);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!photos.length) return null;

  const place = getTripPlaceLabel(trip);
  const galleryHref = `/gallery?place=${encodeURIComponent(place)}`;

  return (
    <section id="gallery" className="scroll-mt-40">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-[2px] w-9 shrink-0 bg-[#D6AE3C]" aria-hidden="true" />
            <p className="font-[family-name:var(--font-dm-sans)] text-[13px] font-bold uppercase tracking-[0.24em] text-[#E3BC4A]">
              Journey in frames
            </p>
          </div>
          <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-tight text-[#FBF8F1]">
            Moments from <em className="italic text-[#E3BC4A]">this trip</em>
          </h2>
        </div>
        <Link
          href={galleryHref}
          className="inline-flex items-center gap-1.5 font-[family-name:var(--font-dm-sans)] text-[14px] font-bold text-[#FBF8F1] transition hover:text-[#E3BC4A]"
        >
          View all photos
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <TripPhotoSlideshow
        photos={photos}
        onPhotoClick={(index) => setLightboxIndex(index)}
      />

      {lightboxIndex != null ? (
        <GalleryLightbox
          images={photos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      ) : null}
    </section>
  );
}
