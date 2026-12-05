"use client";

import { useEffect } from "react";

const SENT_KEY_PREFIX = "ds_ga_purchase_sent:";

type Props = {
  txnid: string;
  value: number;
  tripSlug?: string;
  tripTitle?: string;
};

/**
 * Fires GA4 purchase once per transaction_id (sessionStorage + localStorage).
 * Mount only on confirmed successful payment pages.
 */
export default function PurchaseTracker({
  txnid,
  value,
  tripSlug = "",
  tripTitle = "",
}: Props) {
  useEffect(() => {
    const id = txnid.trim();
    if (!id) return;
    if (!Number.isFinite(value) || value < 0) return;

    const key = `${SENT_KEY_PREFIX}${id}`;
    try {
      if (
        window.sessionStorage.getItem(key) === "1" ||
        window.localStorage.getItem(key) === "1"
      ) {
        return;
      }
    } catch {
      // continue — still attempt once this mount
    }

    const itemId = tripSlug || "trip";
    const itemName = tripTitle || tripSlug || "Trip booking";
    let cancelled = false;
    let attempts = 0;

    const fire = () => {
      if (cancelled) return;
      if (typeof window.gtag !== "function") {
        attempts += 1;
        if (attempts < 40) {
          window.setTimeout(fire, 250);
        }
        return;
      }

      try {
        window.gtag("event", "purchase", {
          transaction_id: id,
          value: Number(value),
          currency: "INR",
          items: [
            {
              item_id: itemId,
              item_name: itemName,
            },
          ],
        });
      } catch {
        return;
      }

      try {
        window.sessionStorage.setItem(key, "1");
        window.localStorage.setItem(key, "1");
      } catch {
        // ignore
      }
    };

    fire();
    return () => {
      cancelled = true;
    };
  }, [txnid, value, tripSlug, tripTitle]);

  return null;
}
