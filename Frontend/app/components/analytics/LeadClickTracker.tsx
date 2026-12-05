"use client";

import { useEffect } from "react";
import {
  getPagePath,
  getTripSlugFromPath,
  trackEvent,
} from "@/app/lib/analytics";

const WHATSAPP_HOSTS = new Set([
  "wa.me",
  "api.whatsapp.com",
  "web.whatsapp.com",
]);

function isWhatsAppHref(href: string): boolean {
  const lower = href.trim().toLowerCase();
  if (lower.startsWith("whatsapp:")) return true;
  try {
    const url = new URL(href, window.location.origin);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    return WHATSAPP_HOSTS.has(host);
  } catch {
    return false;
  }
}

function resolveLinkLocation(anchor: HTMLAnchorElement): string {
  const attr = anchor
    .closest("[data-track-location]")
    ?.getAttribute("data-track-location");
  if (attr) return attr.trim().slice(0, 64);

  if (anchor.closest("header")) return "header";
  if (anchor.closest("footer")) return "footer";

  const style = window.getComputedStyle(anchor);
  if (style.position === "fixed") return "floating button";

  return "page body";
}

function trackClickOnce(anchor: HTMLAnchorElement, eventName: string) {
  if (anchor.dataset.gaTracked === "1") return;
  anchor.dataset.gaTracked = "1";
  // Allow a later click on the same node after navigation back (SPA).
  window.setTimeout(() => {
    delete anchor.dataset.gaTracked;
  }, 1500);

  const page_path = getPagePath();
  const trip_slug = getTripSlugFromPath(page_path);
  trackEvent(eventName, {
    link_location: resolveLinkLocation(anchor),
    page_path,
    ...(trip_slug ? { trip_slug } : {}),
  });
}

/**
 * One document-level click listener for WhatsApp / tel / mailto.
 * Covers current and future links via event delegation.
 */
export default function LeadClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const lower = href.trim().toLowerCase();
      if (lower.startsWith("tel:")) {
        trackClickOnce(anchor, "call_click");
        return;
      }
      if (lower.startsWith("mailto:")) {
        trackClickOnce(anchor, "email_click");
        return;
      }
      if (isWhatsAppHref(href)) {
        trackClickOnce(anchor, "whatsapp_click");
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
