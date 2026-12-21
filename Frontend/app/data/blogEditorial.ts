/**
 * Optional editorial blocks for the blog post template.
 * Posts without an entry render hero + article body + related links only.
 *
 * To enrich a future post, add a keyed object under `blogEditorialBySlug`
 * using the post's `slug` from the admin/CMS.
 */

export type BlogHeroImage = {
  src: string;
  alt: string;
};

export type BlogQuickFact = {
  title: string;
  text: string;
};

export type BlogFaqItem = {
  q: string;
  a: string;
};

export type BlogFeature = {
  icon: "chat" | "women" | "route";
  title: string;
  text: string;
};

export type BlogTab = {
  label: string;
  text: string;
};

export type BlogPersona = {
  label: string;
  line: string;
};

export type BlogTripCard = {
  name: string;
  dates: string;
  duration: string;
  price: string;
  seatsLeft: string;
  bookUrl: string;
  bookLabel?: string;
  badgeLine?: string;
};

export type BlogEditorial = {
  heroImages?: BlogHeroImage[];
  heroBadge?: { kicker: string; line: string; note: string };
  ctaPrimary?: { label: string; href: string };
  ctaSecondary?: { label: string; href: string };
  quickFacts?: BlogQuickFact[];
  faqs?: BlogFaqItem[];
  features?: BlogFeature[];
  pullQuote?: string;
  tabsEyebrow?: string;
  tabs?: BlogTab[];
  defaultTab?: string;
  personas?: BlogPersona[];
  defaultPersona?: string;
  /** When true (and trip fields filled), show the cream “Upcoming group tour” sidebar card */
  showTripCard?: boolean;
  trip?: BlogTripCard;
  /** Like / save / share card — defaults to on when undefined */
  showEngagementCard?: boolean;
};

export const blogEditorialBySlug: Record<string, BlogEditorial> = {
  "india-based-travel-agency-for-sri-lanka-women-tours-with-divas-sojourn": {
    heroImages: [
      {
        src: "/uploads/blogs/8e078de0-71d9-4850-afab-507e4effb7be.jpg",
        alt: "Women travellers exploring lush green hills on a Divas Sojourn journey",
      },
      {
        src: "https://images.unsplash.com/photo-1653959699604-1eb000740b57?auto=format&fit=crop&w=1200&q=85",
        alt: "Scenic Sri Lanka railway cutting through green hills",
      },
    ],
    heroBadge: {
      kicker: "NEXT DEPARTURE",
      line: "January 2027",
      note: "Women-only group",
    },
    ctaPrimary: {
      label: "See the Sri Lanka Soul trip",
      href: "#trip",
    },
    ctaSecondary: {
      label: "Your questions, answered",
      href: "#questions",
    },
    quickFacts: [
      { title: "Women only", text: "Travel with like-minded women." },
      { title: "India-based team", text: "Support before you fly." },
      { title: "Register solo", text: "No travel partner needed." },
      { title: "Fully organised", text: "A carefully coordinated journey." },
    ],
    faqs: [
      {
        q: "Will the travel company understand Indian women travellers?",
        a: "Divas Sojourn is an India-based women-only travel company headquartered in New Delhi. You can discuss requirements, payments and pre-departure questions with a familiar team in India while enjoying an organised international holiday.",
      },
      {
        q: "Can I join without a friend or travel partner?",
        a: "Yes. You can register independently for the Sri Lanka Soul tour. You do not need to bring your own travel companion — the group is designed so women can meet and explore together.",
      },
      {
        q: "How do booking and payments work from India?",
        a: "The Sri Lanka Soul package is displayed in Indian rupees. Divas Sojourn’s website lists payment options including UPI, bank transfer and online gateway payments. Confirm the payment schedule and any gateway charges before you pay.",
      },
      {
        q: "Does the package include international flights?",
        a: "No. International return airfare is not listed among the package inclusions. The tour starts and ends at Colombo International Airport — coordinate arrival and departure timings with Divas Sojourn before buying tickets.",
      },
      {
        q: "Will a tour leader accompany the group?",
        a: "Yes. An accompanying Divas Sojourn tour leader is listed among the package inclusions. The trip page also advertises 24/7 ground support.",
      },
    ],
    features: [
      {
        icon: "chat",
        title: "Convenient Indian support",
        text: "Discuss the itinerary, payments and preparations with a team operating from India before you fly.",
      },
      {
        icon: "women",
        title: "Exclusive women-only group",
        text: "Join alone or with family — the Sri Lanka Soul departure is designed around women travellers.",
      },
      {
        icon: "route",
        title: "Organised ground arrangements",
        text: "Transfers, hotels, sightseeing entrance charges, safari jeeps and the scenic train are coordinated into one journey.",
      },
    ],
    pullQuote:
      "Your travel dreams should not depend on someone else's availability. Let us make your next international holiday happen!",
    tabsEyebrow: "SRI LANKA SOUL — WOMEN-ONLY GROUP TOUR",
    defaultTab: "Scenic railway",
    tabs: [
      {
        label: "Ancient heritage",
        text: "Explore Sigiriya Lion Rock, Dambulla Cave Temple, Nalanda Gedige and the Temple of the Tooth — UNESCO sites and living cultural landmarks across Sri Lanka’s cultural heart.",
      },
      {
        label: "Tea plantations",
        text: "Visit a Ceylon tea plantation and factory in the central highlands, then continue through Nuwara Eliya’s green gardens and cooler hill-country air.",
      },
      {
        label: "Scenic railway",
        text: "Ride the planned Nanu Oya to Ella train through tea gardens and mountain valleys, then visit the Nine Arches Bridge — one of Ella’s most photographed landmarks.",
      },
      {
        label: "Wildlife",
        text: "Enjoy planned jeep safaris at Minneriya and Yala. Sightings depend on natural conditions; exploring these reserves is a highlight of the journey.",
      },
      {
        label: "Coastal towns",
        text: "Walk Galle Fort’s colonial streets and ocean views, then continue toward Bentota with a turtle hatchery visit and Madu Ganga river experience before the airport departure.",
      },
    ],
    defaultPersona: "First trip abroad",
    personas: [
      {
        label: "Working professional",
        line: "Take a planned break with transfers, hotels and sightseeing already coordinated — so your leave days feel like a holiday, not another project.",
      },
      {
        label: "Homemaker",
        line: "Travel with other women on a paced itinerary, with an India-based team to help you prepare documents, payments and packing before you leave home.",
      },
      {
        label: "Entrepreneur",
        line: "Step away from the hustle into a women-only group that balances iconic sights with breathing room — and a clear package you can confirm in INR.",
      },
      {
        label: "Mother",
        line: "Join alone or with your daughter, sister or mother. The group is built for women who want companionship without waiting for everyone else’s calendar.",
      },
      {
        label: "Retired",
        line: "Enjoy organised transport and a tour leader, while still choosing experiences that match your comfort — discuss mobility needs with the team before booking.",
      },
      {
        label: "First trip abroad",
        line: "Start with a compact 5N/6D island itinerary, Indian booking support and a women-only group — so your first international holiday feels guided, not overwhelming.",
      },
    ],
    trip: {
      name: "Sri Lanka Soul",
      dates: "12 – 17 January 2027",
      duration: "5 Nights / 6 Days",
      price: "From ₹1,13,000",
      seatsLeft: "3 early-bird slots (confirm before booking)",
      bookUrl: "/international-women-trips/sri-lanka-women-trip-soul-2027",
      bookLabel: "Book January 2027",
      badgeLine: "January 2027",
    },
  },
};

export function getBlogEditorial(slug: string): BlogEditorial | null {
  return blogEditorialBySlug[slug] || null;
}

export function parseBlogTripCard(value: unknown): BlogTripCard | undefined {
  if (!value || typeof value !== "object") return undefined;
  const t = value as Record<string, unknown>;
  const name = String(t.name || "").trim();
  const dates = String(t.dates || "").trim();
  const duration = String(t.duration || "").trim();
  const price = String(t.price || "").trim();
  const seatsLeft = String(t.seatsLeft || "").trim();
  const bookUrl = String(t.bookUrl || "").trim();
  if (!name || !dates || !duration || !price || !bookUrl) return undefined;
  return {
    name,
    dates,
    duration,
    price,
    seatsLeft: seatsLeft || "Confirm with team",
    bookUrl,
    bookLabel: String(t.bookLabel || "").trim() || undefined,
    badgeLine: String(t.badgeLine || "").trim() || undefined,
  };
}

/** Parse CMS `Blog.editorial` JSON into a partial editorial overlay. */
export function parseBlogEditorialJson(value: unknown): BlogEditorial | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const trip = parseBlogTripCard(raw.trip);
  const showTripCard =
    typeof raw.showTripCard === "boolean" ? raw.showTripCard : Boolean(trip);
  const showEngagementCard =
    typeof raw.showEngagementCard === "boolean" ? raw.showEngagementCard : undefined;

  const out: BlogEditorial = {};
  if (typeof showTripCard === "boolean") out.showTripCard = showTripCard;
  if (trip) out.trip = trip;
  if (typeof showEngagementCard === "boolean") out.showEngagementCard = showEngagementCard;

  return Object.keys(out).length ? out : null;
}

/**
 * Merge static slug overlays with CMS editorial.
 * Admin trip card settings override the static map when present.
 */
export function resolveBlogEditorial(
  slug: string,
  fromDb?: BlogEditorial | null,
): BlogEditorial | null {
  const fromCode = getBlogEditorial(slug);
  if (!fromCode && !fromDb) return null;

  const merged: BlogEditorial = { ...(fromCode || {}), ...(fromDb || {}) };

  if (fromDb?.trip) {
    merged.trip = fromDb.trip;
  }
  if (typeof fromDb?.showTripCard === "boolean") {
    merged.showTripCard = fromDb.showTripCard;
  } else if (merged.trip && merged.showTripCard === undefined) {
    merged.showTripCard = true;
  }
  if (typeof fromDb?.showEngagementCard === "boolean") {
    merged.showEngagementCard = fromDb.showEngagementCard;
  }

  if (merged.showTripCard === false) {
    delete merged.trip;
  }

  return merged;
}
