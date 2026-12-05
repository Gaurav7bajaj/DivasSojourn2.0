"use client";

import { useEffect } from "react";
import { captureFirstTouchAttribution } from "@/app/lib/attribution";

/** Captures first-touch UTMs / referrer once per visitor (30-day window). */
export default function AttributionCapture() {
  useEffect(() => {
    captureFirstTouchAttribution();
  }, []);

  return null;
}
