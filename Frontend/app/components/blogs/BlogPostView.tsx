"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import BlogContent from "./BlogContent";
import type { BlogEditorial } from "../../data/blogEditorial";
import type { PublicBlogCard } from "../../lib/data/types";

const WHATSAPP_NUMBER = "919990022835";

type RelatedItem = Pick<PublicBlogCard, "slug" | "title">;

type BlogPostViewProps = {
  blog: PublicBlogCard;
  editorial?: BlogEditorial | null;
  related?: RelatedItem[];
  fontClassName?: string;
};

function FeatureIcon({ name }: { name: NonNullable<BlogEditorial["features"]>[number]["icon"] }) {
  const common = "h-7 w-7 stroke-[#E0B13F] stroke-[1.6] fill-none";
  if (name === "chat") {
    return (
      <svg viewBox="0 0 24 24" className={common} aria-hidden="true">
        <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z" />
        <path d="M8 9h8M8 12h5" />
      </svg>
    );
  }
  if (name === "women") {
    return (
      <svg viewBox="0 0 24 24" className={common} aria-hidden="true">
        <circle cx="9" cy="8" r="2.4" />
        <circle cx="15.5" cy="8.5" r="2.1" />
        <path d="M5.5 18c.4-2.6 2.2-4 4.5-4s4.1 1.4 4.5 4" />
        <path d="M13.2 14.2c1 .6 1.9 1.6 2.3 3.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={common} aria-hidden="true">
      <path d="M4 17.5 9.5 6.5l4 7 2.2-3.8L20 17.5" />
      <path d="M3.5 17.5h17" />
    </svg>
  );
}

function titleWithBrand(title: string) {
  const marker = "Divas Sojourn";
  const idx = title.indexOf(marker);
  if (idx === -1) return title;
  return (
    <>
      {title.slice(0, idx)}
      <em className="font-[family-name:var(--font-fraunces)] font-medium italic text-[#E0B13F]">
        {marker}
      </em>
      {title.slice(idx + marker.length)}
    </>
  );
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`blog-reveal ${visible ? "is-visible" : ""} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export default function BlogPostView({
  blog,
  editorial = null,
  related = [],
  fontClassName = "",
}: BlogPostViewProps) {
  const ed = editorial;
  const hasFaqs = Boolean(ed?.faqs?.length);
  const hasFeatures = Boolean(ed?.features?.length);
  const hasTabs = Boolean(ed?.tabs?.length);
  const hasPersonas = Boolean(ed?.personas?.length);
  const hasTrip = Boolean(ed?.showTripCard !== false && ed?.trip);
  const showEngagement = ed?.showEngagementCard !== false;
  const hasQuickFacts = Boolean(ed?.quickFacts?.length);

  const jumpLinks = useMemo(() => {
    const links: { id: string; label: string }[] = [];
    if (hasFaqs) links.push({ id: "questions", label: "Your questions" });
    if (hasFeatures) links.push({ id: "why", label: "Why us" });
    if (hasTabs) links.push({ id: "trip", label: "The trip" });
    if (hasPersonas) links.push({ id: "you", label: "Who it's for" });
    return links;
  }, [hasFaqs, hasFeatures, hasTabs, hasPersonas]);

  const [activeJump, setActiveJump] = useState(jumpLinks[0]?.id || "");
  const [openFaq, setOpenFaq] = useState(0);
  const [activeTab, setActiveTab] = useState(ed?.defaultTab || ed?.tabs?.[0]?.label || "");
  const [activePersona, setActivePersona] = useState(
    ed?.defaultPersona || ed?.personas?.[0]?.label || "",
  );
  const [progress, setProgress] = useState(0);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const storageKey = `divas-blog:${blog.slug}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { likes?: number; liked?: boolean; saved?: boolean };
      if (typeof parsed.likes === "number") setLikes(parsed.likes);
      if (parsed.liked) setLiked(true);
      if (parsed.saved) setSaved(true);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const persist = useCallback(
    (next: { likes: number; liked: boolean; saved: boolean }) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [storageKey],
  );

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!jumpLinks.length) return;
    const nodes = jumpLinks
      .map((link) => document.getElementById(link.id))
      .filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveJump(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [jumpLinks]);

  const heroPrimary = ed?.heroImages?.[0]?.src || blog.image;
  const heroPrimaryAlt = ed?.heroImages?.[0]?.alt || blog.title;
  const heroSecondary = ed?.heroImages?.[1];
  const personaLine =
    ed?.personas?.find((p) => p.label === activePersona)?.line || ed?.personas?.[0]?.line || "";
  const tabText = ed?.tabs?.find((t) => t.label === activeTab)?.text || ed?.tabs?.[0]?.text || "";
  const pageUrl = `https://divassojourn.com/blogs/${blog.slug}`;
  const waShare = `https://wa.me/?text=${encodeURIComponent(`${blog.title} ${pageUrl}`)}`;
  const fbShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`;
  const tripWa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Divas Sojourn, I'm interested in ${ed?.trip?.name || blog.title}.`,
  )}`;

  const toggleLike = () => {
    const nextLiked = !liked;
    const nextLikes = Math.max(0, likes + (nextLiked ? 1 : -1));
    setLiked(nextLiked);
    setLikes(nextLikes);
    persist({ likes: nextLikes, liked: nextLiked, saved });
  };

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    persist({ likes, liked, saved: next });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        typeof window !== "undefined" ? window.location.href : pageUrl,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className={`blog-post-editorial ${fontClassName}`.trim()}
      style={
        {
          ["--bp-bg" as string]: "#0E0D0C",
          ["--bp-card" as string]: "#151311",
          ["--bp-border" as string]: "#2A2621",
          ["--bp-border-strong" as string]: "#3A352D",
          ["--bp-gold" as string]: "#E0B13F",
          ["--bp-gold-hover" as string]: "#F2CF73",
          ["--bp-ink" as string]: "#14110C",
          ["--bp-text" as string]: "#F4EFE6",
          ["--bp-body" as string]: "#D6CFC3",
          ["--bp-muted" as string]: "#B9B2A6",
          ["--bp-green" as string]: "#7FB89A",
          ["--bp-panel" as string]: "#1A2420",
          ["--bp-panel-text" as string]: "#E4F0E9",
          ["--bp-cream" as string]: "#F4EFE6",
          ["--bp-cream-line" as string]: "#DDD5C6",
        } as CSSProperties
      }
    >
      <style>{`
        .blog-post-editorial {
          background: var(--bp-bg);
          color: var(--bp-text);
          font-family: var(--font-inter), system-ui, sans-serif;
        }
        .blog-post-editorial .font-display {
          font-family: var(--font-fraunces), Georgia, serif;
        }
        .blog-post-editorial .focus-gold:focus-visible {
          outline: 2px solid var(--bp-gold);
          outline-offset: 3px;
        }
        .blog-reveal {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity .7s ease, transform .7s ease;
        }
        .blog-reveal.is-visible {
          opacity: 1;
          transform: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .blog-reveal { opacity: 1; transform: none; transition: none; }
        }
        .blog-post-editorial .blog-prose {
          color: var(--bp-body);
          font-size: 18px;
          line-height: 1.75;
        }
        .blog-post-editorial .blog-prose > p:first-of-type {
          font-family: var(--font-fraunces), Georgia, serif;
          font-size: clamp(1.25rem, 2.2vw, 1.625rem);
          line-height: 1.55;
          color: var(--bp-text);
          margin-bottom: 1.35rem;
        }
        .blog-post-editorial .blog-prose h2 {
          font-family: var(--font-fraunces), Georgia, serif;
          font-size: clamp(1.5rem, 2.5vw, 2rem);
          font-weight: 600;
          color: var(--bp-text);
          margin: 2rem 0 0.85rem;
        }
        .blog-post-editorial .blog-prose h3 {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--bp-text);
          margin: 1.4rem 0 0.55rem;
        }
        .blog-post-editorial .blog-prose a {
          color: var(--bp-gold);
        }
        .blog-post-editorial .blog-prose blockquote {
          border-left-color: var(--bp-gold);
          color: var(--bp-body);
        }
        .blog-card-lift {
          transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
        }
        .blog-card-lift:hover {
          transform: translateY(-2px);
        }
        .blog-faq-panel {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows .35s ease;
        }
        .blog-faq-panel.is-open {
          grid-template-rows: 1fr;
        }
        .blog-faq-panel > div {
          overflow: hidden;
        }
        .blog-tab-panel {
          animation: blog-tab-in .35s ease;
        }
        @keyframes blog-tab-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .blog-tab-panel { animation: none; }
          .blog-faq-panel { transition: none; }
        }
      `}</style>

      <div
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[3px] bg-[var(--bp-gold)] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />

      <article>
        {/* HERO */}
        <section className="mx-auto grid max-w-[1240px] gap-10 px-5 pb-12 pt-10 md:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:pb-16 lg:pt-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--bp-gold)] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--bp-ink)]">
                {blog.category || blog.destination || "Travel"}
              </span>
              <span className="rounded-full border border-[var(--bp-border-strong)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bp-muted)]">
                {blog.readingTime?.includes("read")
                  ? blog.readingTime
                  : `${blog.readingTime || "5 min"} read`}
              </span>
              <span className="rounded-full border border-[var(--bp-border-strong)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bp-muted)]">
                {blog.date}
              </span>
            </div>

            <h1 className="font-display mt-6 text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--bp-text)]">
              {titleWithBrand(blog.title)}
            </h1>

            <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.65] text-[var(--bp-body)] md:text-[18px]">
              {blog.excerpt}
            </p>

            {(ed?.ctaPrimary || ed?.ctaSecondary) && (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {ed.ctaPrimary ? (
                  <a
                    href={ed.ctaPrimary.href}
                    className="focus-gold inline-flex h-12 items-center justify-center rounded-full bg-[var(--bp-gold)] px-6 text-[14px] font-bold text-[var(--bp-ink)] transition hover:bg-[var(--bp-gold-hover)]"
                  >
                    {ed.ctaPrimary.label}
                  </a>
                ) : null}
                {ed.ctaSecondary ? (
                  <a
                    href={ed.ctaSecondary.href}
                    className="focus-gold inline-flex h-12 items-center justify-center rounded-full border border-[var(--bp-cream)]/70 px-6 text-[14px] font-semibold text-[var(--bp-cream)] transition hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                  >
                    {ed.ctaSecondary.label}
                  </a>
                ) : null}
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-[var(--bp-border)] bg-[var(--bp-card)]">
              {heroPrimary ? (
                <Image
                  src={heroPrimary}
                  alt={heroPrimaryAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-[linear-gradient(145deg,#1a1814,#0E0D0C)]" />
              )}
            </div>

            {heroSecondary ? (
              <div className="absolute -bottom-4 right-3 w-[46%] overflow-hidden rounded-[22px] border-[6px] border-[var(--bp-bg)] shadow-2xl sm:right-6 sm:w-[42%]">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={heroSecondary.src}
                    alt={heroSecondary.alt}
                    fill
                    sizes="(max-width: 1024px) 45vw, 220px"
                    className="object-cover"
                  />
                </div>
              </div>
            ) : null}

            {ed?.heroBadge ? (
              <div className="absolute right-3 top-3 max-w-[11.5rem] rounded-[18px] bg-[var(--bp-cream)] px-3.5 py-3 text-[var(--bp-ink)] shadow-lg sm:right-5 sm:top-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--bp-ink)]/70">
                  {ed.heroBadge.kicker}
                </p>
                <p className="font-display mt-1 text-[18px] font-semibold leading-tight">
                  {ed.heroBadge.line}
                </p>
                <p className="mt-1 text-[12px] text-[var(--bp-ink)]/70">{ed.heroBadge.note}</p>
              </div>
            ) : null}
          </div>
        </section>

        {/* QUICK FACTS */}
        {hasQuickFacts ? (
          <Reveal>
            <section
              aria-label="Quick facts"
              className="border-y border-[var(--bp-border)] bg-[var(--bp-bg)]"
            >
              <div className="mx-auto grid max-w-[1240px] [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
                {ed!.quickFacts!.map((fact) => (
                  <div
                    key={fact.title}
                    className="border-b border-[var(--bp-border)] px-6 py-7 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:last:border-r-0"
                  >
                    <p className="font-display text-[28px] font-semibold leading-tight text-[var(--bp-gold)] md:text-[32px]">
                      {fact.title}
                    </p>
                    <p className="mt-2 text-[14px] leading-snug text-[var(--bp-muted)]">{fact.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        ) : null}

        {/* BODY + SIDEBAR */}
        <section className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-14 xl:gap-16">
          <div className="min-w-0 lg:min-w-[min(100%,560px)]">
            {jumpLinks.length > 0 ? (
              <nav aria-label="Jump to sections" className="mb-8 flex flex-wrap gap-2">
                <span className="mr-1 self-center text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--bp-muted)]">
                  Jump to
                </span>
                {jumpLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    className={`focus-gold rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                      activeJump === link.id
                        ? "border-[var(--bp-gold)] text-[var(--bp-gold)]"
                        : "border-[var(--bp-border-strong)] text-[var(--bp-body)] hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            ) : null}

            <BlogContent content={blog.content} className="blog-prose" />

            {hasFaqs ? (
              <Reveal className="mt-14">
                <section id="questions" className="scroll-mt-28">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--bp-green)]">
                    Tap a worry
                  </p>
                  <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.375rem)] font-semibold leading-tight text-[var(--bp-text)]">
                    The questions holding you back
                  </h2>
                  <div className="mt-6 border-t border-[var(--bp-border)]">
                    {ed!.faqs!.map((item, index) => {
                      const open = openFaq === index;
                      return (
                        <div key={item.q} className="border-b border-[var(--bp-border)]">
                          <button
                            type="button"
                            className="focus-gold flex w-full items-start justify-between gap-4 py-5 text-left"
                            aria-expanded={open}
                            onClick={() => setOpenFaq(open ? -1 : index)}
                          >
                            <span className="text-[16px] font-semibold leading-snug text-[var(--bp-text)] md:text-[17px]">
                              {item.q}
                            </span>
                            <span
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center text-[22px] font-light text-[var(--bp-gold)] transition-transform duration-300 ${
                                open ? "rotate-45" : ""
                              }`}
                              aria-hidden="true"
                            >
                              +
                            </span>
                          </button>
                          <div className={`blog-faq-panel ${open ? "is-open" : ""}`}>
                            <div>
                              <p className="pb-5 pr-10 text-[15px] leading-[1.7] text-[var(--bp-body)] md:text-[16px]">
                                {item.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </Reveal>
            ) : null}

            {hasFeatures ? (
              <Reveal>
                <section id="why" className="mt-14 scroll-mt-28">
                  <h2 className="font-display text-[clamp(1.75rem,3vw,2.375rem)] font-semibold leading-tight text-[var(--bp-text)]">
                    Why choose an India-based women&apos;s travel company
                  </h2>
                  <p className="mt-4 max-w-[40rem] text-[16px] leading-[1.7] text-[var(--bp-body)] md:text-[17px]">
                    Choosing the right travel partner matters as much as the destination — especially
                    when you want organised support from home and a women-only group abroad.
                  </p>
                  <div className="mt-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
                    {ed!.features!.map((feature) => (
                      <div
                        key={feature.title}
                        className="blog-card-lift rounded-[22px] border border-[var(--bp-border)] bg-[var(--bp-card)] p-5"
                      >
                        <FeatureIcon name={feature.icon} />
                        <h3 className="mt-4 text-[16px] font-bold text-[var(--bp-text)]">
                          {feature.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-[var(--bp-muted)]">
                          {feature.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </Reveal>
            ) : null}

            {ed?.pullQuote ? (
              <Reveal>
                <blockquote className="font-display mt-12 rounded-[28px] bg-[var(--bp-gold)] px-7 py-8 text-[clamp(1.35rem,2.5vw,2rem)] font-medium leading-[1.35] text-[var(--bp-ink)] md:px-10 md:py-10">
                  {ed.pullQuote}
                </blockquote>
              </Reveal>
            ) : null}

            {hasTabs ? (
              <Reveal>
                <section id="trip" className="mt-14 scroll-mt-28">
                  {ed?.tabsEyebrow ? (
                    <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--bp-green)]">
                      {ed.tabsEyebrow}
                    </p>
                  ) : null}
                  <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.375rem)] font-semibold leading-tight text-[var(--bp-text)]">
                    What you&apos;ll experience
                  </h2>
                  <div
                    role="tablist"
                    aria-label="Trip experiences"
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    {ed!.tabs!.map((tab) => {
                      const selected = activeTab === tab.label;
                      return (
                        <button
                          key={tab.label}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          className={`focus-gold rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                            selected
                              ? "bg-[var(--bp-gold)] text-[var(--bp-ink)]"
                              : "border border-[var(--bp-border-strong)] text-[var(--bp-body)] hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                          }`}
                          onClick={() => setActiveTab(tab.label)}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <div
                    role="tabpanel"
                    key={activeTab}
                    className="blog-tab-panel blog-card-lift mt-5 rounded-[24px] border border-[var(--bp-border)] bg-[var(--bp-card)] p-6 md:p-7"
                  >
                    <h3 className="font-display text-[24px] font-semibold text-[var(--bp-gold)]">
                      {activeTab}
                    </h3>
                    <p className="mt-3 text-[16px] leading-[1.7] text-[var(--bp-body)]">{tabText}</p>
                  </div>
                </section>
              </Reveal>
            ) : null}

            {hasPersonas ? (
              <Reveal>
                <section id="you" className="mt-14 scroll-mt-28">
                  <h2 className="font-display text-[clamp(1.75rem,3vw,2.375rem)] font-semibold leading-tight text-[var(--bp-text)]">
                    You deserve the opportunity to travel
                  </h2>
                  <p className="mt-3 text-[15px] text-[var(--bp-muted)]">
                    Pick the one that sounds like you
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Traveller personas">
                    {ed!.personas!.map((persona) => {
                      const pressed = activePersona === persona.label;
                      return (
                        <button
                          key={persona.label}
                          type="button"
                          aria-pressed={pressed}
                          className={`focus-gold rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                            pressed
                              ? "bg-[var(--bp-gold)] text-[var(--bp-ink)]"
                              : "border border-[var(--bp-border-strong)] text-[var(--bp-body)] hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                          }`}
                          onClick={() => setActivePersona(persona.label)}
                        >
                          {persona.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-5 rounded-[22px] border border-[#2A3A34] bg-[var(--bp-panel)] px-5 py-5 text-[15px] leading-[1.7] text-[var(--bp-panel-text)] md:px-6">
                    {personaLine}
                  </div>
                </section>
              </Reveal>
            ) : null}

            <div className="mt-12">
              <Link
                href="/blogs"
                className="focus-gold inline-flex rounded-full border border-[var(--bp-border-strong)] px-5 py-2.5 text-[13px] font-semibold text-[var(--bp-body)] transition hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
              >
                ← Back to blogs
              </Link>
            </div>

            {related.length > 0 ? (
              <div className="mt-12 border-t border-[var(--bp-border)] pt-8">
                <h2 className="font-display text-[24px] font-semibold text-[var(--bp-text)]">
                  More stories
                </h2>
                <ul className="mt-4 space-y-3">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/blogs/${item.slug}`}
                        className="focus-gold text-[15px] font-semibold text-[var(--bp-gold)] transition hover:text-[var(--bp-gold-hover)]"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* SIDEBAR */}
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-28">
            {hasTrip ? (
              <div className="blog-card-lift rounded-[24px] bg-[var(--bp-cream)] p-6 text-[var(--bp-ink)] shadow-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--bp-ink)]/55">
                  Upcoming group tour
                </p>
                <h2 className="font-display mt-2 text-[28px] font-semibold leading-tight">
                  {ed!.trip!.name}
                </h2>
                <dl className="mt-5 space-y-0 text-[14px]">
                  {[
                    ["Dates", ed!.trip!.dates],
                    ["Duration", ed!.trip!.duration],
                    ["From", ed!.trip!.price],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between gap-3 border-b border-[var(--bp-cream-line)] py-3"
                    >
                      <dt className="text-[var(--bp-ink)]/55">{label}</dt>
                      <dd className="text-right font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[13px] font-medium text-[var(--bp-ink)]/70">
                  Seats left: {ed!.trip!.seatsLeft}
                </p>
                <Link
                  href={ed!.trip!.bookUrl}
                  className="focus-gold mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#14110C] text-[14px] font-bold text-[#F4EFE6] no-underline transition hover:bg-black hover:text-[#F4EFE6]"
                  style={{ color: "#F4EFE6" }}
                >
                  {ed!.trip!.bookLabel || "Book this trip"}
                </Link>
                <a
                  href={tripWa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-gold mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-[14px] font-bold text-white transition hover:brightness-105"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.85 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Chat on WhatsApp
                </a>
              </div>
            ) : null}

            {showEngagement ? (
              <div className="blog-card-lift rounded-[24px] border border-[var(--bp-border)] bg-[var(--bp-card)] p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleLike}
                    className="focus-gold inline-flex items-center gap-2 rounded-full border border-[var(--bp-border-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--bp-text)] transition hover:border-[var(--bp-gold)]"
                    aria-pressed={liked}
                    aria-label={liked ? "Unlike this post" : "Like this post"}
                  >
                    <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
                    {likes}
                  </button>
                  <button
                    type="button"
                    onClick={toggleSave}
                    className={`focus-gold inline-flex items-center rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                      saved
                        ? "bg-[var(--bp-gold)] text-[var(--bp-ink)]"
                        : "border border-[var(--bp-border-strong)] text-[var(--bp-text)] hover:border-[var(--bp-gold)]"
                    }`}
                    aria-pressed={saved}
                  >
                    {saved ? "Saved" : "Save for later"}
                  </button>
                </div>
                <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--bp-muted)]">
                  Share on
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={waShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-gold rounded-full border border-[var(--bp-border-strong)] px-3 py-1.5 text-[12px] font-semibold text-[var(--bp-body)] transition hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={fbShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-gold rounded-full border border-[var(--bp-border-strong)] px-3 py-1.5 text-[12px] font-semibold text-[var(--bp-body)] transition hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                  >
                    Facebook
                  </a>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="focus-gold rounded-full border border-[var(--bp-border-strong)] px-3 py-1.5 text-[12px] font-semibold text-[var(--bp-body)] transition hover:border-[var(--bp-gold)] hover:text-[var(--bp-gold)]"
                  >
                    {copied ? "Copied!" : "Copy link"}
                  </button>
                </div>
              </div>
            ) : null}
          </aside>
        </section>
      </article>
    </div>
  );
}
