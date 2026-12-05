/** Server-side: sanitize attribution fields from enquiry / lead POST bodies. */

export type EnquiryAttributionFields = {
  source: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  gclid: string;
  referrer: string;
  landingPage: string;
};

function clip(value: unknown, max: number): string {
  return String(value || "")
    .trim()
    .slice(0, max);
}

export function parseEnquiryAttribution(
  body: Record<string, unknown> | null | undefined,
): EnquiryAttributionFields {
  const b = body || {};
  return {
    source: clip(b.source, 120),
    utmSource: clip(b.utm_source ?? b.utmSource, 200),
    utmMedium: clip(b.utm_medium ?? b.utmMedium, 200),
    utmCampaign: clip(b.utm_campaign ?? b.utmCampaign, 200),
    gclid: clip(b.gclid, 200),
    referrer: clip(b.referrer, 500),
    landingPage: clip(b.landing_page ?? b.landingPage, 500),
  };
}
