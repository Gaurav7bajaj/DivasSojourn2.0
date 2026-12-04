"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * One-photo-at-a-time trip gallery slideshow.
 * @param {{ src: string, alt?: string, caption?: string }[]} photos
 */
export default function TripPhotoSlideshow({
  photos = [],
  autoplay = true,
  interval = 5000,
  onPhotoClick,
}) {
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef(null);
  const touchStartX = useRef(null);
  const single = count <= 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(Boolean(mq.matches));
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  const goTo = useCallback(
    (next) => {
      if (count < 2) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);

  // Autoplay — pauses on hover/focus; skips ticks while the tab is hidden.
  // `index` in deps resets the timer after any manual navigation.
  useEffect(() => {
    if (!autoplay || single || paused || reducedMotion) return undefined;

    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((current) => (current + 1) % count);
    }, interval);

    return () => window.clearInterval(id);
  }, [autoplay, count, index, interval, paused, reducedMotion, single]);

  const onKeyDown = (event) => {
    if (single) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  const onTouchStart = (event) => {
    touchStartX.current = event.changedTouches?.[0]?.clientX ?? null;
  };

  const onTouchEnd = (event) => {
    if (touchStartX.current == null || single) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  if (!count) return null;

  const current = photos[index];
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
  const fadeMs = reducedMotion ? 200 : 900;
  const zoomMs = reducedMotion ? 0 : 5200;

  return (
    <section
      ref={rootRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Trip photos"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget)) setPaused(false);
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="outline-none"
    >
      <div className="relative w-full overflow-hidden rounded-[20px] bg-[#18181C] shadow-[0_24px_60px_rgba(0,0,0,0.5)] aspect-[4/5] sm:aspect-[16/9] lg:aspect-auto lg:h-[470px]">
        {photos.map((photo, photoIndex) => {
          const active = photoIndex === index;
          const label = photo.caption || photo.alt || `Photo ${photoIndex + 1}`;
          return (
            <div
              key={`${photo.src}-${photoIndex}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${photoIndex + 1} of ${count}`}
              aria-hidden={active ? undefined : "true"}
              className="absolute inset-0"
              style={{
                opacity: active ? 1 : 0,
                transition: `opacity ${fadeMs}ms ease`,
                pointerEvents: active ? "auto" : "none",
                zIndex: active ? 2 : 1,
              }}
            >
              <button
                type="button"
                className="absolute inset-0 block h-full w-full cursor-zoom-in overflow-hidden text-left"
                onClick={() => onPhotoClick?.(photoIndex)}
                aria-label={label}
                tabIndex={active ? 0 : -1}
              >
                <Image
                  src={photo.src}
                  alt={label}
                  fill
                  priority={photoIndex === 0}
                  loading={photoIndex === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 1024px) 100vw, min(720px, 55vw)"
                  className="object-cover object-center will-change-transform"
                  style={{
                    transform: reducedMotion
                      ? "scale(1)"
                      : active
                        ? "scale(1)"
                        : "scale(1.08)",
                    transition:
                      !reducedMotion && active
                        ? `transform ${zoomMs}ms ease-out`
                        : "none",
                  }}
                />
              </button>
            </div>
          );
        })}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[55%]"
          style={{
            background: "linear-gradient(to top, rgba(0,0,0,0.78), transparent)",
          }}
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between gap-4 p-5 sm:p-6 lg:p-7">
          <div className="min-w-0 max-w-[70%]">
            {!single ? (
              <p className="font-[family-name:var(--font-dm-sans)] text-[13px] font-bold uppercase tracking-[0.22em] text-[#E3BC4A]">
                {counter}
              </p>
            ) : null}
            {current?.caption || current?.alt ? (
              <p className="mt-2 font-[family-name:var(--font-playfair)] text-[22px] font-bold leading-tight text-white sm:text-[28px] lg:text-[34px]">
                {current.caption || current.alt}
              </p>
            ) : null}
          </div>

          {!single ? (
            <div className="pointer-events-auto flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(255,255,255,0.35)] bg-[rgba(11,11,11,0.45)] text-white transition hover:border-white/60 sm:h-[52px] sm:w-[52px]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3BC4A] text-[#1A1406] transition hover:bg-[#E6BF4C] sm:h-[52px] sm:w-[52px]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {!single ? (
        <div
          className="mt-4 flex items-center justify-center gap-1"
          role="tablist"
          aria-label="Photo slides"
        >
          {photos.map((photo, photoIndex) => {
            const active = photoIndex === index;
            const label = photo.caption || photo.alt || `Photo ${photoIndex + 1}`;
            return (
              <button
                key={`dot-${photo.src}-${photoIndex}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${label}`}
                onClick={() => goTo(photoIndex)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span
                  className="block h-[6px] rounded-full"
                  style={{
                    width: active ? 32 : 10,
                    backgroundColor: active ? "#E3BC4A" : "#4A4436",
                    transition: "width 400ms ease, background-color 400ms ease",
                  }}
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
