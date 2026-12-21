"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navLinks, tripMenus } from "../data/mockData";
import {
  TRAVELER_AUTH_EVENT,
} from "../lib/travelerAuthEvents";
import { initialsFromTraveler } from "../lib/travelerInitials";
import {
  INDIA_TRIPS_PATH,
  INTERNATIONAL_TRIPS_PATH,
  tripPublicPath,
} from "../lib/seoUrls";

const signInPillClass =
  "inline-flex items-center justify-center gap-[7px] rounded-full border border-[#D4AF37] bg-transparent px-3 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#D4AF37] hover:text-[#0F0F0F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] sm:px-4 sm:text-[14px]";

const avatarClass =
  "hidden h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#D4AF37] text-[13px] font-bold tracking-wide text-[#D4AF37] transition hover:bg-[rgba(212,175,55,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] lg:flex";

export default function Navbar({ indiaTrips = [], internationalTrips = [] }) {
  const pathname = usePathname() || "/";
  const [isOpen, setIsOpen] = useState(false);
  const [isInternationalOpen, setIsInternationalOpen] = useState(false);
  const [isIndiaOpen, setIsIndiaOpen] = useState(false);
  /** "loading" | "guest" | "signed-in" */
  const [sessionStatus, setSessionStatus] = useState("loading");
  const [accountInitials, setAccountInitials] = useState("");

  const signInHref = `/account?next=${encodeURIComponent(pathname)}`;

  useEffect(() => {
    let cancelled = false;

    async function applySession(detail) {
      if (detail?.signedOut) {
        if (!cancelled) {
          setAccountInitials("");
          setSessionStatus("guest");
        }
        return;
      }
      if (detail?.traveler) {
        if (!cancelled) {
          setAccountInitials(initialsFromTraveler(detail.traveler));
          setSessionStatus("signed-in");
        }
        return;
      }

      try {
        const res = await fetch("/api/account/me", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!res.ok) {
          if (!cancelled) {
            setAccountInitials("");
            setSessionStatus("guest");
          }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setAccountInitials(initialsFromTraveler(data?.traveler));
          setSessionStatus("signed-in");
        }
      } catch {
        if (!cancelled) {
          setAccountInitials("");
          setSessionStatus("guest");
        }
      }
    }

    void applySession();

    const onAuth = (event) => {
      void applySession(event.detail || {});
    };
    window.addEventListener(TRAVELER_AUTH_EVENT, onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener(TRAVELER_AUTH_EVENT, onAuth);
    };
  }, [pathname]);

  // Close drawer on navigation.
  useEffect(() => {
    setIsOpen(false);
    setIsInternationalOpen(false);
    setIsIndiaOpen(false);
  }, [pathname]);

  // Lock background scroll while the mobile menu is open.
  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    document.body.classList.add("nav-menu-open");
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.body.classList.remove("nav-menu-open");
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <header
      className="sticky top-0 z-50 w-full max-w-[100vw] overflow-x-clip overflow-y-visible border-b border-white/10 bg-[#000000] text-white shadow-xl"
      style={{ backgroundColor: "#000000" }}
    >
      <nav
        className="mx-auto flex w-full max-w-7xl min-w-0 items-center gap-2 py-3 pl-3 pr-3 sm:gap-3 sm:pl-4 sm:pr-4 lg:pl-5 lg:pr-6"
        aria-label="Primary navigation"
        style={{ backgroundColor: "#000000" }}
      >
        <Link
          href="/"
          className="flex min-w-0 shrink items-center"
          aria-label="Divas Sojourn home"
          onClick={closeMenu}
        >
          <Image
            src="/divas-sojourn-logo.png"
            alt="Divas Sojourn"
            width={220}
            height={54}
            priority
            className="h-9 w-auto max-w-[min(58vw,180px)] object-contain sm:h-11 sm:max-w-[200px] lg:h-12 lg:max-w-none"
            style={{ width: "auto" }}
          />
        </Link>

        <div
          className="hidden min-w-0 flex-1 items-center justify-between px-4 text-sm font-medium xl:flex lg:px-6"
          style={{ color: "#FFFFFF" }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap transition hover:text-[#D4AF37]"
              style={{ color: "#FFFFFF" }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:ml-0">
          <Link
            href="tel:+919990022835"
            className="hidden items-center gap-2 rounded-full bg-[#D4AF37] px-4 py-2 text-sm font-bold text-[#0F0F0F] transition-all duration-300 hover:bg-[#E8C547] hover:shadow-[0_8px_20px_rgba(212,175,55,0.3)] lg:flex"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            +91-99900 22835
          </Link>

          {sessionStatus === "loading" ? (
            <span
              className="hidden h-10 w-[108px] shrink-0 lg:block"
              aria-hidden="true"
            />
          ) : sessionStatus === "signed-in" ? (
            <Link
              href="/account"
              className={avatarClass}
              aria-label={
                accountInitials ? `Account (${accountInitials})` : "My account"
              }
              title="My account"
            >
              {accountInitials || "·"}
            </Link>
          ) : (
            <Link
              href={signInHref}
              className={`hidden lg:inline-flex ${signInPillClass}`}
              aria-label="Sign in"
            >
              <User className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            className="inline-flex shrink-0 rounded-full border border-white/15 p-2 text-white xl:hidden"
            aria-expanded={isOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <nav
        className="hidden overflow-visible border-t border-[#D4AF37]/20 bg-[#000000] px-4 py-3 xl:block"
        aria-label="Trip categories"
        style={{ backgroundColor: "#000000" }}
      >
        <div className="relative z-40 mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:gap-x-10" style={{ color: "#FFFFFF" }}>
          {tripMenus.map((item) =>
            item.href === INTERNATIONAL_TRIPS_PATH ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className="relative flex items-center gap-1 py-1 text-sm font-semibold text-white transition hover:text-[#D4AF37]"
                  style={{ color: "#FFFFFF" }}
                >
                  {item.label}
                  <ChevronDown
                    className="h-4 w-4 transition group-hover:rotate-180"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#D4AF37] transition-all group-hover:w-full" />
                </Link>

                {/* pt-3 keeps hover continuous into the panel (no dead gap). */}
                <div className="invisible absolute left-1/2 top-full z-50 w-[min(620px,calc(100vw-2rem))] -translate-x-1/2 pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100">
                  <div className="rounded-3xl border-l-4 border-t-4 border-[#D4AF37] bg-[#F9F9F9] p-4 text-[#333333] shadow-2xl">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {internationalTrips.map((destination) => (
                        <Link
                          key={destination.slug}
                          href={tripPublicPath("International", destination.slug)}
                          className="rounded-2xl px-4 py-3 text-sm font-semibold transition hover:bg-[#F5E6D3] hover:text-[#1A1A1A]"
                        >
                          {destination.name || destination.shortName}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : item.href === INDIA_TRIPS_PATH ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className="relative flex items-center gap-1 py-1 text-sm font-semibold text-white transition hover:text-[#D4AF37]"
                  style={{ color: "#FFFFFF" }}
                >
                  {item.label}
                  <ChevronDown
                    className="h-4 w-4 transition group-hover:rotate-180"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#D4AF37] transition-all group-hover:w-full" />
                </Link>

                <div className="invisible absolute left-1/2 top-full z-50 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100">
                  <div className="rounded-3xl border-l-4 border-t-4 border-[#D4AF37] bg-[#F9F9F9] p-4 text-[#333333] shadow-2xl">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {indiaTrips.map((trip) => (
                        <Link
                          key={trip.slug}
                          href={tripPublicPath("India", trip.slug)}
                          className="rounded-2xl px-4 py-3 text-sm font-semibold transition hover:bg-[#F5E6D3] hover:text-[#1A1A1A]"
                        >
                          {trip.shortName}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex items-center gap-1 py-1 text-sm font-semibold text-white transition hover:text-[#D4AF37]"
                style={{ color: "#FFFFFF" }}
              >
                {item.label}
                <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#D4AF37] transition-all group-hover:w-full" />
              </Link>
            ),
          )}
        </div>
      </nav>

      {isOpen ? (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-0 z-[60] flex flex-col bg-[#000000] xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          style={{ backgroundColor: "#000000" }}
        >
          <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-3 sm:px-4">
            <Link
              href="/"
              className="flex min-w-0 shrink items-center"
              aria-label="Divas Sojourn home"
              onClick={closeMenu}
            >
              <Image
                src="/divas-sojourn-logo.png"
                alt="Divas Sojourn"
                width={220}
                height={54}
                className="h-9 w-auto max-w-[min(58vw,180px)] object-contain"
                style={{ width: "auto" }}
              />
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              className="ml-auto inline-flex shrink-0 rounded-full border border-white/15 p-2 text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 [-webkit-overflow-scrolling:touch]">
            <div className="grid gap-3 text-sm font-medium text-white">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="rounded-xl border border-white/10 px-4 py-3 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                >
                  {link.label}
                </Link>
              ))}

              {tripMenus.map((link) =>
                link.href === INTERNATIONAL_TRIPS_PATH ? (
                  <div key={link.href} className="rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setIsInternationalOpen((value) => !value)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:text-[#D4AF37]"
                      aria-expanded={isInternationalOpen}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition ${isInternationalOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {isInternationalOpen && (
                      <div className="grid gap-2 border-t border-white/10 bg-black p-3 sm:grid-cols-2">
                        <Link
                          href={link.href}
                          onClick={closeMenu}
                          className="rounded-xl px-3 py-2 text-[#D4AF37]"
                        >
                          View all International Trips
                        </Link>
                        {internationalTrips.map((destination) => (
                          <Link
                            key={destination.slug}
                            href={tripPublicPath("International", destination.slug)}
                            onClick={closeMenu}
                            className="rounded-xl px-3 py-2 transition hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]"
                          >
                            {destination.name || destination.shortName}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : link.href === INDIA_TRIPS_PATH ? (
                  <div key={link.href} className="rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setIsIndiaOpen((value) => !value)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:text-[#D4AF37]"
                      aria-expanded={isIndiaOpen}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition ${isIndiaOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {isIndiaOpen && (
                      <div className="grid gap-2 border-t border-white/10 bg-black p-3 sm:grid-cols-2">
                        <Link
                          href={link.href}
                          onClick={closeMenu}
                          className="rounded-xl px-3 py-2 text-[#D4AF37]"
                        >
                          View all India Trips
                        </Link>
                        {indiaTrips.map((trip) => (
                          <Link
                            key={trip.slug}
                            href={tripPublicPath("India", trip.slug)}
                            onClick={closeMenu}
                            className="rounded-xl px-3 py-2 transition hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]"
                          >
                            {trip.shortName}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-xl border border-white/10 px-4 py-3 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </div>

            <div className="mt-5 space-y-3 pb-8">
              <Link
                href="tel:+919990022835"
                className="flex items-center justify-center gap-2 rounded-full bg-[#D4AF37] px-4 py-3 text-sm font-bold text-[#0F0F0F]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                +91-99900 22835
              </Link>

              {sessionStatus === "loading" ? (
                <div className="h-12 w-full" aria-hidden="true" />
              ) : sessionStatus === "signed-in" ? (
                <Link
                  href="/account"
                  onClick={closeMenu}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#D4AF37] px-4 py-3 text-sm font-bold text-[#D4AF37]"
                  aria-label={
                    accountInitials ? `Account (${accountInitials})` : "My account"
                  }
                >
                  {accountInitials ? `${accountInitials} · My account` : "My account"}
                </Link>
              ) : (
                <Link
                  href={signInHref}
                  onClick={closeMenu}
                  className={`w-full ${signInPillClass} py-3`}
                  aria-label="Sign in"
                >
                  <User className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
