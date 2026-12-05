/**
 * First-touch marketing attribution (localStorage, 30 days).
 * Never store personal data — only UTMs, gclid, referrer, landing path.
 */

const STORAGE_KEY = "ds_first_touch_v1";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type AttributionPayload = {
  source: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  gclid: string;
  referrer: string;
  landing_page: string;
  captured_at: string;
};

type StoredAttribution = AttributionPayload & { expires_at: number };

function safeParse(raw: string | null): StoredAttribution | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as StoredAttribution;
    if (!data || typeof data !== "object") return null;
    if (typeof data.expires_at !== "number") return null;
    return data;
  } catch {
    return null;
  }
}

function readHost(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

/** Derive a simple channel label for admin display. */
export function deriveSourceLabel(input: {
  utm_source?: string;
  utm_medium?: string;
  gclid?: string;
  referrer?: string;
}): string {
  const medium = (input.utm_medium || "").toLowerCase();
  const utmSource = (input.utm_source || "").toLowerCase();
  const gclid = (input.gclid || "").trim();
  const referrer = input.referrer || "";
  const host = readHost(referrer);

  if (gclid || medium === "cpc" || medium === "ppc") {
    return "Google Ads";
  }

  if (
    utmSource.includes("instagram") ||
    host.includes("instagram.com") ||
    host.includes("l.instagram.com")
  ) {
    return "Instagram";
  }

  if (
    utmSource.includes("facebook") ||
    utmSource === "fb" ||
    utmSource === "meta" ||
    host.includes("facebook.com") ||
    host.includes("fb.com") ||
    host.includes("l.facebook.com") ||
    host.includes("m.facebook.com")
  ) {
    return "Facebook";
  }

  if (
    host.includes("chatgpt.com") ||
    host.includes("chat.openai.com") ||
    host.includes("perplexity.ai") ||
    host.includes("gemini.google.com") ||
    host.includes("claude.ai") ||
    utmSource.includes("chatgpt") ||
    utmSource.includes("perplexity") ||
    utmSource.includes("claude")
  ) {
    return "AI assistant";
  }

  if (host.includes("google.") || host === "google.com" || /^www\.google\./.test(host)) {
    return "Google Search";
  }

  if (host) {
    return "Other website";
  }

  return "Direct / WhatsApp";
}

function clip(value: string, max = 500): string {
  return value.trim().slice(0, max);
}

/**
 * On the first landing page of a session/visit window, persist attribution.
 * No-op if a non-expired record already exists.
 */
export function captureFirstTouchAttribution(): AttributionPayload | null {
  if (typeof window === "undefined") return null;

  try {
    const existing = safeParse(window.localStorage.getItem(STORAGE_KEY));
    if (existing && existing.expires_at > Date.now()) {
      return existing;
    }

    const params = new URLSearchParams(window.location.search);
    const utm_source = clip(params.get("utm_source") || "", 200);
    const utm_medium = clip(params.get("utm_medium") || "", 200);
    const utm_campaign = clip(params.get("utm_campaign") || "", 200);
    const utm_term = clip(params.get("utm_term") || "", 200);
    const gclid = clip(params.get("gclid") || "", 200);
    const referrer = clip(document.referrer || "", 500);
    const landing_page = clip(
      `${window.location.pathname}${window.location.search}` || "/",
      500,
    );
    const captured_at = new Date().toISOString();
    const source = deriveSourceLabel({
      utm_source,
      utm_medium,
      gclid,
      referrer,
    });

    const payload: StoredAttribution = {
      source,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      gclid,
      referrer,
      landing_page,
      captured_at,
      expires_at: Date.now() + TTL_MS,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

/** Read stored first-touch attribution (if still within 30 days). */
export function getStoredAttribution(): AttributionPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = safeParse(window.localStorage.getItem(STORAGE_KEY));
    if (!existing) return null;
    if (existing.expires_at <= Date.now()) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    const { expires_at: _expires, ...payload } = existing;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Fields to merge into enquiry POST bodies.
 * Keys match Prisma / API attribution columns.
 */
export function getAttributionForEnquiry(): {
  source: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  gclid: string;
  referrer: string;
  landing_page: string;
} {
  const stored = getStoredAttribution() || captureFirstTouchAttribution();
  if (!stored) {
    return {
      source: "Direct / WhatsApp",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      gclid: "",
      referrer: "",
      landing_page: "",
    };
  }
  return {
    source: stored.source || "Direct / WhatsApp",
    utm_source: stored.utm_source || "",
    utm_medium: stored.utm_medium || "",
    utm_campaign: stored.utm_campaign || "",
    gclid: stored.gclid || "",
    referrer: stored.referrer || "",
    landing_page: stored.landing_page || "",
  };
}
