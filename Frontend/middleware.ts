import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import redirects from "./redirects.json";
import gone from "./gone.json";
import { canonicalizePublicPath, UPCOMING_TRIPS_PATH } from "./app/lib/seoUrls";

/* ------------------------------------------------------------------ */
/* Old WordPress URL redirects (SEO migration, Nov 2026)               */
/* ------------------------------------------------------------------ */

// "/old-path" -> "/new-path". Keys are lowercase, decoded, no trailing slash.
const OLD_URL_REDIRECTS = redirects as Record<string, string>;
// Old theme/junk URLs that should return 410 Gone.
const GONE_PATHS = new Set(gone as string[]);

/**
 * Handles old WordPress URLs. Returns a response if the request was handled,
 * or null to let the request continue.
 * Runs only for public (non-admin, non-API) paths.
 */
function handleOldUrls(request: NextRequest): NextResponse | null {
  const url = request.nextUrl;

  // Old WordPress links like /?post_type=tour&p=11761
  if (url.pathname === "/" && url.searchParams.get("post_type") === "tour") {
    return NextResponse.redirect(new URL(UPCOMING_TRIPS_PATH, request.url), 308);
  }

  let decoded = url.pathname;
  try {
    decoded = decodeURIComponent(decoded); // old slugs contain ₹
  } catch {
    // keep the raw path if it can't be decoded
  }
  const key = (decoded.replace(/\/+$/, "") || "/").toLowerCase();

  const target = OLD_URL_REDIRECTS[key];
  if (target) {
    // One permanent redirect, straight to the final page (no chains).
    return NextResponse.redirect(
      new URL(canonicalizePublicPath(target), request.url),
      308,
    );
  }

  if (GONE_PATHS.has(key)) {
    return new NextResponse("This page no longer exists.", { status: 410 });
  }

  const canonical = canonicalizePublicPath(key);
  const hadTrailingSlash = url.pathname.length > 1 && url.pathname.endsWith("/");
  // Legacy trip URLs and trailing slashes redirect in a single hop.
  if (canonical !== key || hadTrailingSlash) {
    const clean = new URL(canonical, request.url);
    clean.search = url.search;
    return NextResponse.redirect(clean, 308);
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Admin auth (unchanged)                                              */
/* ------------------------------------------------------------------ */

const ADMIN_COOKIE_NAME = "divasAdminSession";
/** Keep in sync with SESSION_MAX_AGE_SECONDS in app/lib/admin/session.ts */
const SESSION_MAX_AGE_MS = 60 * 60 * 24 * 1000; // 24 hours

// Kept in sync with app/lib/admin/session.ts's DEV_FALLBACK_SECRET — this
// file runs on the Edge runtime, which can't use Node's `crypto` module, so
// the HMAC logic is duplicated here using Web Crypto instead of importing
// the Node version.
const DEV_FALLBACK_SECRET = "divas-admin-dev-secret-change-in-production";

function getSecret(): string | undefined {
  const secret = process.env.ADMIN_AUTH_SECRET || process.env.AUTH_SECRET;
  if (secret) return secret;
  return process.env.NODE_ENV === "production" ? undefined : DEV_FALLBACK_SECRET;
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLength);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64Url(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < view.length; i += 1) {
    binary += String.fromCharCode(view[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function isValidAdminToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const secret = getSecret();
  if (!secret) {
    return false;
  }

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
    const expected = bytesToBase64Url(signed);
    if (expected.length !== signature.length) return false;

    let mismatch = 0;
    for (let i = 0; i < expected.length; i += 1) {
      mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    }
    if (mismatch !== 0) return false;

    const json = new TextDecoder().decode(base64UrlToBytes(payload));
    const session = JSON.parse(json) as { email?: string; iat?: number };
    if (!session?.email || typeof session.iat !== "number") return false;
    const ageMs = Date.now() - session.iat;
    if (ageMs < 0 || ageMs > SESSION_MAX_AGE_MS) return false;
    return true;
  } catch {
    return false;
  }
}

function normalizeHost(host: string | null | undefined): string {
  return String(host || "")
    .split(",")[0]
    ?.trim()
    .replace(/^\[|\]$/g, "")
    .replace(/:\d+$/, "")
    .toLowerCase();
}

/** Hosts this deploy is allowed to accept admin mutations from. */
function allowedAdminHosts(request: NextRequest): Set<string> {
  const hosts = new Set<string>();

  const nextHost = normalizeHost(request.nextUrl.host);
  if (nextHost) hosts.add(nextHost);

  const forwarded = normalizeHost(request.headers.get("x-forwarded-host"));
  if (forwarded) hosts.add(forwarded);

  const headerHost = normalizeHost(request.headers.get("host"));
  if (headerHost) hosts.add(headerHost);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      const siteHost = normalizeHost(new URL(siteUrl).host);
      if (siteHost) hosts.add(siteHost);
    } catch {
      // ignore invalid env
    }
  }

  return hosts;
}

/**
 * Reject cross-site state-changing admin API calls (CSRF defense-in-depth).
 * Same-origin browser fetches send Origin matching the public host.
 * On Railway/proxies, compare against X-Forwarded-Host as well as nextUrl.host.
 */
function isSameOriginMutation(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const allowed = allowedAdminHosts(request);

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return allowed.has(normalizeHost(new URL(origin).host));
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(normalizeHost(new URL(referer).host));
    } catch {
      return false;
    }
  }

  // No Origin/Referer on a mutating request — reject (typical of cross-site form posts).
  return false;
}

async function handleAdminAuth(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authenticated = await isValidAdminToken(token);

  const isAdminPage = pathname.startsWith("/admin");
  const isLoginPage = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");
  const isLoginApi = pathname === "/api/admin/login";

  if (isAdminApi && !isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  if (isAdminPage && !isLoginPage && !authenticated) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPage && authenticated) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (isAdminApi && !isLoginApi && !authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin pages and admin API: exactly the same behaviour as before.
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/api/admin")
  ) {
    return handleAdminAuth(request);
  }

  // Everything else that reaches here is a public page: check old WordPress URLs.
  return handleOldUrls(request) ?? NextResponse.next();
}

export const config = {
  matcher: [
    // Admin-only. Public Easebuzz callback/webhook live under /api/payments/*
    // and are intentionally NOT matched (Easebuzz POSTs without admin cookies).
    "/admin/:path*",
    "/api/admin/:path*",
    // Public pages, for old-URL redirects. Excludes all /api routes, admin,
    // Next.js internals and static files.
    "/((?!api/|admin|_next/|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|map|txt|xml|woff2?|ttf|pdf|mp4)$).*)",
  ],
};
