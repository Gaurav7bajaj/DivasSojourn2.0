"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical } from "lucide-react";
import { normalizeGalleryImages } from "@/app/lib/data/tripGallery";
import type {
  Trip,
  TripAccommodation,
  TripGalleryImage,
  TripItineraryDay,
  TripWomanJoining,
} from "@/app/lib/data/types";
import { slugify } from "@/app/lib/slugify";

const fileButtonClass =
  "inline-flex cursor-pointer items-center justify-center rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-[#1D4ED8]";

type TripFormProps = {
  mode: "create" | "edit";
  initial?: Trip | null;
};

function newClientId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `k-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type DayRow = TripItineraryDay & { clientId: string };
type StayRow = TripAccommodation & { clientId: string };
type WomanRow = TripWomanJoining & { clientId: string };

const emptyDay = (): DayRow => ({
  clientId: newClientId(),
  day: 1,
  date: "",
  title: "",
  location: "",
  hotel: "",
  meals: "",
  description: "",
});

const emptyStay = (): StayRow => ({
  clientId: newClientId(),
  destination: "",
  hotel: "",
  category: "",
  nights: 1,
});

const emptyWomanJoining = (): WomanRow => ({
  clientId: newClientId(),
  name: "",
  location: "",
});

function withClientIds<T extends object>(rows: T[]): (T & { clientId: string })[] {
  return rows.map((row) =>
    "clientId" in row && typeof (row as { clientId?: string }).clientId === "string"
      ? (row as T & { clientId: string })
      : { ...row, clientId: newClientId() },
  );
}

function stripClientId<T extends { clientId: string }>({
  clientId: _clientId,
  ...rest
}: T): Omit<T, "clientId"> {
  return rest;
}

/** Keep day numbers in sync with visual order after drag / remove. */
function renumberDays(rows: DayRow[]): DayRow[] {
  return rows.map((row, index) => ({ ...row, day: index + 1 }));
}

function reorderDays(rows: DayRow[], fromIndex: number, toIndex: number): DayRow[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= rows.length ||
    toIndex >= rows.length
  ) {
    return rows;
  }
  const next = [...rows];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return renumberDays(next);
}

function linesToArray(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function TripForm({ mode, initial }: TripFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [shortName, setShortName] = useState(initial?.shortName || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [destination, setDestination] = useState<"India" | "International">(
    initial?.destination || "India",
  );
  const [published, setPublished] = useState(initial?.published ?? true);
  const [showInMenu, setShowInMenu] = useState(initial?.showInMenu ?? true);
  const [soldOut, setSoldOut] = useState(initial?.soldOut ?? false);
  const [image, setImage] = useState(initial?.image || "");
  const [galleryImages, setGalleryImages] = useState<TripGalleryImage[]>(() =>
    normalizeGalleryImages(initial?.galleryImages),
  );
  const [pdfPath, setPdfPath] = useState(initial?.pdfPath || "");
  const [sourcePdf, setSourcePdf] = useState(initial?.sourcePdf || "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryPending, setGalleryPending] = useState<
    { id: string; file: File; caption: string }[]
  >([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [dates, setDates] = useState(initial?.dates || "");
  const [startDate, setStartDate] = useState(initial?.startDate || "");
  const [endDate, setEndDate] = useState(initial?.endDate || "");
  const [duration, setDuration] = useState(initial?.duration || "");
  const [nights, setNights] = useState(String(initial?.nights ?? ""));
  const [days, setDays] = useState(String(initial?.days ?? ""));
  const [pickupLocation, setPickupLocation] = useState(initial?.pickupLocation || "");
  const [dropLocation, setDropLocation] = useState(initial?.dropLocation || "");
  const [route, setRoute] = useState(initial?.route || "");
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [earlyBirdPrice, setEarlyBirdPrice] = useState(
    initial?.earlyBirdPrice != null ? String(initial.earlyBirdPrice) : "",
  );
  const [earlyBirdSlots, setEarlyBirdSlots] = useState(
    String(initial?.earlyBirdSlots ?? 3),
  );
  const [earlyBirdSlotsUsed, setEarlyBirdSlotsUsed] = useState(
    String(initial?.earlyBirdSlotsUsed ?? 0),
  );
  const [singleSupplement, setSingleSupplement] = useState(
    initial?.singleSupplement != null ? String(initial.singleSupplement) : "",
  );
  const [singleOccupancyPrice, setSingleOccupancyPrice] = useState(
    initial?.singleOccupancyPrice != null ? String(initial.singleOccupancyPrice) : "",
  );
  const [currency, setCurrency] = useState(initial?.currency || "INR");
  const [overview, setOverview] = useState(initial?.overview || "");
  const [highlightsText, setHighlightsText] = useState((initial?.highlights || []).join("\n"));
  const [inclusionsText, setInclusionsText] = useState((initial?.inclusions || []).join("\n"));
  const [exclusionsText, setExclusionsText] = useState((initial?.exclusions || []).join("\n"));
  const [notesText, setNotesText] = useState((initial?.notes || []).join("\n"));
  const [cancellationText, setCancellationText] = useState(
    (initial?.cancellationLinks || []).join("\n"),
  );
  const [paymentConditions, setPaymentConditions] = useState(initial?.paymentConditions || "");
  const [itinerary, setItinerary] = useState<DayRow[]>(
    initial?.itinerary?.length ? withClientIds(initial.itinerary) : [emptyDay()],
  );
  const [dragDayIndex, setDragDayIndex] = useState<number | null>(null);
  const [dragOverDayIndex, setDragOverDayIndex] = useState<number | null>(null);
  const [accommodations, setAccommodations] = useState<StayRow[]>(
    initial?.accommodations?.length ? withClientIds(initial.accommodations) : [emptyStay()],
  );
  const [womenJoiningFrom, setWomenJoiningFrom] = useState<WomanRow[]>(
    initial?.womenJoiningFrom?.length
      ? withClientIds(initial.womenJoiningFrom)
      : [emptyWomanJoining()],
  );
  const [financial, setFinancial] = useState({
    company: initial?.financialDetails?.company || "",
    accountNo: initial?.financialDetails?.accountNo || "",
    bankName: initial?.financialDetails?.bankName || "",
    ifsc: initial?.financialDetails?.ifsc || "",
    phonePay: initial?.financialDetails?.phonePay || "",
    upi: initial?.financialDetails?.upi || "",
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Derived at render/submit time instead of synced via a useEffect+setState
  // (calling setState synchronously inside an effect is flagged by
  // react-hooks/set-state-in-effect and fails `next build`'s lint step).
  const displaySlug = slugTouched ? slug : slugify(title);

  const coverPreviewUrl = useMemo(() => {
    if (coverFile) return URL.createObjectURL(coverFile);
    return image || "";
  }, [coverFile, image]);

  const galleryPendingPreviews = useMemo(
    () =>
      galleryPending.map((item) => ({
        ...item,
        url: URL.createObjectURL(item.file),
      })),
    [galleryPending],
  );

  useEffect(() => {
    return () => {
      if (coverFile && coverPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
      galleryPendingPreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [coverFile, coverPreviewUrl, galleryPendingPreviews]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setStatus("");
    setLoading(true);

    try {
      const payload = {
        title,
        shortName,
        slug: displaySlug,
        destination,
        published,
        showInMenu,
        soldOut,
        image,
        galleryImages,
        pdfPath,
        sourcePdf,
        dates,
        startDate,
        endDate,
        duration,
        nights: nights === "" ? undefined : Number(nights),
        days: days === "" ? undefined : Number(days),
        pickupLocation,
        dropLocation,
        route,
        price: price === "" ? 0 : Number(price),
        currency,
        earlyBirdPrice: earlyBirdPrice === "" ? null : Number(earlyBirdPrice),
        earlyBirdSlots: earlyBirdSlots === "" ? 3 : Math.max(0, Number(earlyBirdSlots) || 0),
        earlyBirdSlotsUsed:
          earlyBirdSlotsUsed === "" ? 0 : Math.max(0, Number(earlyBirdSlotsUsed) || 0),
        singleSupplement: singleSupplement === "" ? null : Number(singleSupplement),
        singleOccupancyPrice: singleOccupancyPrice === "" ? null : Number(singleOccupancyPrice),
        overview,
        highlights: linesToArray(highlightsText),
        inclusions: linesToArray(inclusionsText),
        exclusions: linesToArray(exclusionsText),
        notes: linesToArray(notesText),
        cancellationLinks: linesToArray(cancellationText),
        paymentConditions,
        itinerary: itinerary.map(stripClientId),
        accommodations: accommodations.map(stripClientId),
        womenJoiningFrom: womenJoiningFrom
          .filter((entry) => entry.name.trim() || entry.location.trim())
          .map(stripClientId),
        financialDetails: financial,
      };

      const formData = new FormData();
      formData.set("payload", JSON.stringify(payload));
      if (coverFile) formData.set("coverImage", coverFile);
      galleryPending.forEach((item) => formData.append("galleryImages", item.file));
      formData.set(
        "galleryCaptions",
        JSON.stringify(galleryPending.map((item) => item.caption.trim())),
      );
      if (pdfFile) formData.set("pdf", pdfFile);

      const response = await fetch(
        mode === "create" ? "/api/admin/trips" : `/api/admin/trips/${initial?.id}`,
        { method: mode === "create" ? "POST" : "PUT", body: formData },
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to save trip.");
        return;
      }

      setStatus(mode === "create" ? "Trip created." : "Trip updated.");
      router.push("/admin/trips");
      router.refresh();
    } catch {
      setError("Unable to save trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[#0F9B9B]";

  return (
    <form onSubmit={handleSubmit} className="space-y-8 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">{mode === "create" ? "Add Trip" : "Edit Trip"}</h1>
        <Link href="/admin/trips" className="text-sm font-bold text-[#0F9B9B] hover:underline">
          Back to list
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-black">Basics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            Destination*
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value as "India" | "International")}
              className={inputClass}
            >
              <option value="India">India</option>
              <option value="International">International</option>
            </select>
          </label>
          <label className="block text-sm font-bold">
            Short name*
            <input required value={shortName} onChange={(e) => setShortName(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-bold sm:col-span-2">
            Title*
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-bold sm:col-span-2">
            Slug*
            <input
              required
              value={displaySlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              className={inputClass}
            />
          </label>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-bold">Visibility</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setPublished(true)}
              className={`rounded-full px-4 py-2 text-sm font-black transition ${
                published
                  ? "bg-teal-600 text-white"
                  : "border border-black/15 bg-white text-black/70 hover:border-teal-500"
              }`}
            >
              Live
            </button>
            <button
              type="button"
              onClick={() => setPublished(false)}
              className={`rounded-full px-4 py-2 text-sm font-black transition ${
                !published
                  ? "bg-amber-500 text-white"
                  : "border border-black/15 bg-white text-black/70 hover:border-amber-500"
              }`}
            >
              Draft
            </button>
          </div>
          <p className="text-xs font-normal text-black/50">
            Draft hides the trip everywhere (including its URL). Keep completed trips{" "}
            <span className="font-semibold text-black/70">Live</span> so Google SEO and old links
            still open the page — they drop off the menu / listings / calendar automatically after
            departure, while the detail URL stays available for leads.
          </p>
          <label className="inline-flex items-start gap-2 text-sm font-bold">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={showInMenu}
              onChange={(e) => setShowInMenu(e.target.checked)}
              disabled={!published}
            />
            <span>
              Show in menu
              <span className="mt-0.5 block text-xs font-normal text-black/50">
                Header / India & International dropdowns. Turn off to keep the trip Live (URL,
                listings, calendar) without listing it in the nav. Draft trips never appear in the
                menu.
              </span>
            </span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={soldOut} onChange={(e) => setSoldOut(e.target.checked)} />
            Sold out
          </label>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-black">Media</h2>

        <div className="space-y-3">
          <p className="text-sm font-bold">Cover image</p>
          {coverPreviewUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#FAFAFA]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPreviewUrl}
                alt="Cover preview"
                className="h-52 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-black/55 px-3 py-2 text-xs text-white">
                <span className="truncate font-semibold">
                  {coverFile ? `New: ${coverFile.name}` : "Current cover"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCoverFile(null);
                    setImage("");
                  }}
                  className="rounded-full bg-red-600 px-3 py-1 font-bold hover:bg-red-500"
                >
                  Remove cover
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-black/15 bg-[#FAFAFA] text-sm text-[#777777]">
              No cover image selected
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label className={fileButtonClass}>
              {coverPreviewUrl ? "Change cover photo" : "Choose cover photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              />
            </label>
            {coverFile ? (
              <span className="text-xs font-semibold text-[#2563EB]">Ready to upload on save</span>
            ) : null}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-bold">Gallery images</p>
            <p className="mt-1 text-xs font-medium text-[#777777]">
              Optional caption under each photo (shown on the trip page). Captions are separate from
              Highlights.
            </p>
          </div>
          {galleryImages.length || galleryPendingPreviews.length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((item) => (
                <div
                  key={item.url}
                  className="overflow-hidden rounded-xl border border-black/10 bg-[#FAFAFA]"
                >
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.caption || "Gallery"} className="h-36 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryImages((prev) => prev.filter((row) => row.url !== item.url))
                      }
                      className="absolute right-2 top-2 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white opacity-95 shadow hover:bg-red-500"
                      title="Remove from gallery"
                    >
                      Remove
                    </button>
                  </div>
                  <label className="block px-3 py-2 text-[11px] font-bold text-[#555555]">
                    Caption
                    <input
                      type="text"
                      value={item.caption}
                      placeholder="e.g. Sigiriya Lion Rock"
                      onChange={(e) =>
                        setGalleryImages((prev) =>
                          prev.map((row) =>
                            row.url === item.url ? { ...row, caption: e.target.value } : row,
                          ),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-normal text-black outline-none focus:border-[#0F9B9B]"
                    />
                  </label>
                </div>
              ))}
              {galleryPendingPreviews.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border-2 border-[#2563EB] bg-[#FAFAFA]"
                >
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.file.name} className="h-36 w-full object-cover" />
                    <div className="absolute inset-x-0 top-0 bg-[#2563EB]/90 px-2 py-1 text-[10px] font-bold text-white">
                      New · {item.file.name}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryPending((prev) => prev.filter((row) => row.id !== item.id))
                      }
                      className="absolute right-2 top-8 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow hover:bg-red-500"
                    >
                      Remove
                    </button>
                  </div>
                  <label className="block px-3 py-2 text-[11px] font-bold text-[#555555]">
                    Caption
                    <input
                      type="text"
                      value={item.caption}
                      placeholder="e.g. Sigiriya Lion Rock"
                      onChange={(e) =>
                        setGalleryPending((prev) =>
                          prev.map((row) =>
                            row.id === item.id ? { ...row, caption: e.target.value } : row,
                          ),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-normal text-black outline-none focus:border-[#0F9B9B]"
                    />
                  </label>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-28 items-center justify-center rounded-2xl border border-dashed border-black/15 bg-[#FAFAFA] text-sm text-[#777777]">
              No gallery photos yet
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label className={fileButtonClass}>
              Add gallery photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  setGalleryPending((prev) => [
                    ...prev,
                    ...files.map((file) => ({
                      id: newClientId(),
                      file,
                      caption: "",
                    })),
                  ]);
                  e.target.value = "";
                }}
              />
            </label>
            {galleryPendingPreviews.length ? (
              <span className="text-xs font-semibold text-[#2563EB]">
                {galleryPendingPreviews.length} new photo
                {galleryPendingPreviews.length === 1 ? "" : "s"} will upload on save
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold">Trip PDF (optional)</p>
          <label className={fileButtonClass}>
            {pdfFile || pdfPath ? "Change PDF" : "Choose PDF"}
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            />
          </label>
          {pdfFile ? (
            <p className="text-xs font-semibold text-[#2563EB]">New PDF: {pdfFile.name}</p>
          ) : pdfPath ? (
            <p className="text-xs text-[#666666]">Current PDF: {sourcePdf || pdfPath}</p>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-black">Schedule & logistics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">Start date*<input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">End date*<input required type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Dates label<input value={dates} onChange={(e) => setDates(e.target.value)} className={inputClass} placeholder="15 Jul – 20 Jul 2026" /></label>
          <label className="block text-sm font-bold">Duration label<input value={duration} onChange={(e) => setDuration(e.target.value)} className={inputClass} placeholder="05 Nights / 06 Days" /></label>
          <label className="block text-sm font-bold">Nights<input type="number" min="0" value={nights} onChange={(e) => setNights(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Days<input type="number" min="0" value={days} onChange={(e) => setDays(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Pickup<input value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Drop<input value={dropLocation} onChange={(e) => setDropLocation(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold sm:col-span-2">Route<input value={route} onChange={(e) => setRoute(e.target.value)} className={inputClass} /></label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-black">Pricing</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">Price (INR)<input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Early bird price (INR)<input type="number" value={earlyBirdPrice} onChange={(e) => setEarlyBirdPrice(e.target.value)} className={inputClass} placeholder="Leave blank for none" /></label>
          <label className="block text-sm font-bold">
            Early bird slots
            <input
              type="number"
              min="0"
              value={earlyBirdSlots}
              onChange={(e) => setEarlyBirdSlots(e.target.value)}
              className={inputClass}
            />
            <span className="mt-1 block text-xs font-normal text-black/50">
              Default 3. First bookers get the early bird price until these are used.
            </span>
          </label>
          <label className="block text-sm font-bold">
            Early bird slots used
            <input
              type="number"
              min="0"
              value={earlyBirdSlotsUsed}
              onChange={(e) => setEarlyBirdSlotsUsed(e.target.value)}
              className={inputClass}
            />
            <span className="mt-1 block text-xs font-normal text-black/50">
              Auto-updates on booking/cancel. Adjust manually only to correct.
            </span>
          </label>
          <label className="block text-sm font-bold">Single supplement<input type="number" value={singleSupplement} onChange={(e) => setSingleSupplement(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Single occupancy<input type="number" value={singleOccupancyPrice} onChange={(e) => setSingleOccupancyPrice(e.target.value)} className={inputClass} /></label>
          <label className="block text-sm font-bold">Currency<input value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass} /></label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-black">Overview & lists</h2>
        <label className="block text-sm font-bold">Overview<textarea rows={4} value={overview} onChange={(e) => setOverview(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Highlights (one per line)<textarea rows={4} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Inclusions (one per line)<textarea rows={4} value={inclusionsText} onChange={(e) => setInclusionsText(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Exclusions (one per line)<textarea rows={4} value={exclusionsText} onChange={(e) => setExclusionsText(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Notes (one per line)<textarea rows={3} value={notesText} onChange={(e) => setNotesText(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Payment conditions<textarea rows={2} value={paymentConditions} onChange={(e) => setPaymentConditions(e.target.value)} className={inputClass} /></label>
        <label className="block text-sm font-bold">Cancellation links (one per line)<textarea rows={2} value={cancellationText} onChange={(e) => setCancellationText(e.target.value)} className={inputClass} /></label>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black">Itinerary</h2>
            <p className="mt-0.5 text-xs text-black/50">
              Drag the handle to reorder days. Day numbers update automatically.
            </p>
          </div>
          <button
            type="button"
            className="text-sm font-bold text-[#0F9B9B]"
            onClick={() =>
              setItinerary((prev) => [...prev, { ...emptyDay(), day: prev.length + 1 }])
            }
          >
            Add day
          </button>
        </div>
        {itinerary.map((day, index) => (
          <div
            key={day.clientId}
            draggable={false}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragDayIndex === null || dragDayIndex === index) return;
              setDragOverDayIndex(index);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragDayIndex === null) return;
              setItinerary((prev) => reorderDays(prev, dragDayIndex, index));
              setDragDayIndex(null);
              setDragOverDayIndex(null);
            }}
            className={`space-y-3 rounded-xl border p-4 transition ${
              dragOverDayIndex === index && dragDayIndex !== index
                ? "border-[#0F9B9B] bg-[#0F9B9B]/5 ring-2 ring-[#0F9B9B]/25"
                : "border-black/10"
            } ${dragDayIndex === index ? "opacity-60" : ""}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  draggable
                  aria-label={`Drag to reorder day ${index + 1}`}
                  title="Drag to reorder"
                  onDragStart={(e) => {
                    setDragDayIndex(index);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(index));
                  }}
                  onDragEnd={() => {
                    setDragDayIndex(null);
                    setDragOverDayIndex(null);
                  }}
                  className="inline-flex cursor-grab touch-none items-center justify-center rounded-lg border border-black/10 bg-white px-1.5 py-2 text-[#555555] hover:bg-black/5 active:cursor-grabbing"
                >
                  <GripVertical className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="text-sm font-black">Day {index + 1}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={index === 0}
                  className="rounded-full border border-black/10 px-2.5 py-1 text-xs font-semibold disabled:opacity-40"
                  onClick={() => setItinerary((prev) => reorderDays(prev, index, index - 1))}
                >
                  Move up
                </button>
                <button
                  type="button"
                  disabled={index === itinerary.length - 1}
                  className="rounded-full border border-black/10 px-2.5 py-1 text-xs font-semibold disabled:opacity-40"
                  onClick={() => setItinerary((prev) => reorderDays(prev, index, index + 1))}
                >
                  Move down
                </button>
                <button
                  type="button"
                  className="text-xs font-bold text-red-600"
                  onClick={() =>
                    setItinerary((prev) => renumberDays(prev.filter((_, i) => i !== index)))
                  }
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Day number"
                type="number"
                value={day.day}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, day: Number(e.target.value) } : item,
                    ),
                  )
                }
                className={inputClass}
              />
              <input
                placeholder="Date label"
                value={day.date}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, date: e.target.value } : item)),
                  )
                }
                className={inputClass}
              />
              <input
                placeholder="Title"
                value={day.title}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)),
                  )
                }
                className={`${inputClass} sm:col-span-2`}
              />
              <input
                placeholder="Location"
                value={day.location || ""}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, location: e.target.value } : item,
                    ),
                  )
                }
                className={inputClass}
              />
              <input
                placeholder="Hotel"
                value={day.hotel || ""}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, hotel: e.target.value } : item)),
                  )
                }
                className={inputClass}
              />
              <input
                placeholder="Meals"
                value={day.meals || ""}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, meals: e.target.value } : item)),
                  )
                }
                className={inputClass}
              />
              <textarea
                placeholder="Description"
                rows={3}
                value={day.description || ""}
                onChange={(e) =>
                  setItinerary((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, description: e.target.value } : item,
                    ),
                  )
                }
                className={`${inputClass} sm:col-span-2`}
              />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">Women joining from</h2>
          <button
            type="button"
            className="text-sm font-bold text-[#0F9B9B]"
            onClick={() => setWomenJoiningFrom((prev) => [...prev, emptyWomanJoining()])}
          >
            Add traveler
          </button>
        </div>
        <p className="text-sm text-black/60">
          Add traveler names and the cities/locations they are joining this trip from.
        </p>
        {womenJoiningFrom.map((entry, index) => (
          <div key={entry.clientId} className="grid gap-3 rounded-xl border border-black/10 p-4 sm:grid-cols-2">
            <input
              placeholder="Traveler name"
              value={entry.name}
              onChange={(e) =>
                setWomenJoiningFrom((prev) =>
                  prev.map((item, i) => (i === index ? { ...item, name: e.target.value } : item)),
                )
              }
              className={inputClass}
            />
            <input
              placeholder="Joining from (city / location)"
              value={entry.location}
              onChange={(e) =>
                setWomenJoiningFrom((prev) =>
                  prev.map((item, i) => (i === index ? { ...item, location: e.target.value } : item)),
                )
              }
              className={inputClass}
            />
            <button
              type="button"
              className="text-left text-xs font-bold text-red-600 sm:col-span-2"
              onClick={() => setWomenJoiningFrom((prev) => prev.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">Accommodations</h2>
          <button type="button" className="text-sm font-bold text-[#0F9B9B]" onClick={() => setAccommodations((prev) => [...prev, emptyStay()])}>
            Add stay
          </button>
        </div>
        {accommodations.map((stay, index) => (
          <div key={stay.clientId} className="grid gap-3 rounded-xl border border-black/10 p-4 sm:grid-cols-2">
            <input placeholder="Destination" value={stay.destination} onChange={(e) => setAccommodations((prev) => prev.map((item, i) => (i === index ? { ...item, destination: e.target.value } : item)))} className={inputClass} />
            <input placeholder="Hotel" value={stay.hotel} onChange={(e) => setAccommodations((prev) => prev.map((item, i) => (i === index ? { ...item, hotel: e.target.value } : item)))} className={inputClass} />
            <input placeholder="Category" value={stay.category || ""} onChange={(e) => setAccommodations((prev) => prev.map((item, i) => (i === index ? { ...item, category: e.target.value } : item)))} className={inputClass} />
            <input placeholder="Nights" type="number" value={stay.nights} onChange={(e) => setAccommodations((prev) => prev.map((item, i) => (i === index ? { ...item, nights: Number(e.target.value) } : item)))} className={inputClass} />
            <button type="button" className="text-left text-xs font-bold text-red-600 sm:col-span-2" onClick={() => setAccommodations((prev) => prev.filter((_, i) => i !== index))}>
              Remove stay
            </button>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-black">Financial details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["company", "accountNo", "bankName", "ifsc", "phonePay", "upi"] as const).map((key) => (
            <label key={key} className="block text-sm font-bold capitalize">
              {key}
              <input
                value={financial[key]}
                onChange={(e) => setFinancial((prev) => ({ ...prev, [key]: e.target.value }))}
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </section>

      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
      {status ? <p className="text-sm font-semibold text-[#0F9B9B]">{status}</p> : null}

      <button type="submit" disabled={loading} className="rounded-full bg-[#0F9B9B] px-6 py-3 text-sm font-black text-white hover:bg-[#0d8585] disabled:opacity-60">
        {loading ? "Saving..." : mode === "create" ? "Create trip" : "Save changes"}
      </button>
    </form>
  );
}
