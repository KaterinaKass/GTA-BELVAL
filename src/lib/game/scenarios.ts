// Scenario data taken from the four original Belval Digital presentations.
// Packages, services, budgets and example goals must stay as written in the decks.
import { asset, type AssetKey } from "./assets";

export type CrewId = "ekaterina" | "anabelle" | "denis" | "anastasia";
export type CharacterId = "sophie" | "marco" | "lea" | "nadia";

/** Desktop framing on the character-select slide only; all other photos keep their original crop. */
export const selectPortraitZoom: Record<CharacterId, number> = {
  sophie: 1.1,
  marco: 1.04,
  lea: 1.12,
  nadia: 1.04,
};

/** Small vertical corrections keep all four eye lines together on desktop. Never positive, and zoom never below 1: either leaves an empty band on the card. */
export const selectPortraitOffsetY: Record<CharacterId, string> = {
  sophie: "0rem",
  marco: "-1.25rem",
  lea: "0rem",
  nadia: "-0.25rem",
};

export type CrewMember = {
  id: CrewId;
  name: string;
  role: string;
  about: string;
  photo: string;
  /** Short clip played once when the player ticks this person. */
  motion?: string;
};

export const crew: CrewMember[] = [
  {
    id: "ekaterina",
    name: "Ekaterina",
    role: "Product designer",
    about: "Designs your website: clear pages, booking, every screen size.",
    photo: asset("team-ekaterina"),
    motion: asset("team-ekaterina-motion"),
  },
  {
    id: "anabelle",
    name: "Anabelle",
    role: "Communication Manager",
    about: "Your one contact. Plans the project with you and books our partner photographers and studios.",
    photo: asset("team-anabelle"),
    motion: asset("team-anabelle-motion"),
  },
  {
    id: "denis",
    name: "Denis",
    role: "Software engineer",
    about: "Registers your domain, sets up hosting and keeps the site fast.",
    photo: asset("team-denis"),
    motion: asset("team-denis-motion"),
  },
  {
    id: "anastasia",
    name: "Anastasia",
    role: "SEO and ads",
    about: "Puts you on page one of Google and runs your Google and Meta ads.",
    photo: asset("team-anastasia"),
    motion: asset("team-anastasia-motion"),
  },
];

// The manager is a separate person from the four crew members.
export const manager = {
  name: "Anabelle",
  role: "Communication Manager",
  photo: asset("office-manager"),
  // Looping clip of her chatting across the desk; the photo is its poster.
  motion: asset("office-manager-talk"),
};

export type Service = { title: string; by: string; image: string };
// `solved` is what the client has at the end, shown next to the problem on the last screen.
export type Problem = { short: string; full: string; solved: string; reply: string };
export type Stat = { label: string; value: string };
export type Metric = { label: string; before: number; after: number };
export type SearchResult = { url: string; title: string; text?: string };

export type Scenario = {
  id: CharacterId;
  name: string;
  firstName: string;
  type: string;
  role: string;
  business: string;
  stats: Stat[];
  budget: string;
  extra: Stat;
  problems: Problem[];
  quote: string;
  packageName: string;
  packageAddOn: string;
  services: Service[];
  website: { text: string; tasks: string[] };
  search: { query: string; results: SearchResult[] };
  results: { titleEnd: string; metrics: Metric[] };
  city: { domain: string; tasks: string[] };
  badges: string[];
  images: {
    portrait: string;
    /** Outdoors in Belval, facing forward: shown on the "Enter Belval Digital" slide. */
    arrival: string;
    /** Close rear view, walking toward the office in the automatic transition. */
    approach: string;
    /** Two-second clip of that walk; `approach` is its first frame. */
    approachWalk: string;
    problem: string;
    website: string;
    google: string;
    results: string;
    city: string;
    complete: string;
  };
};

function images(id: CharacterId): Scenario["images"] {
  const k = (name: string) => asset(`${id}-${name}` as AssetKey);
  return {
    portrait: k("portrait"),
    arrival: k("arrival"),
    approach: k("approach"),
    approachWalk: k("approach-walk"),
    problem: k("problem"),
    website: k("m1-website"),
    google: k("m2-google"),
    results: k("m3-results"),
    city: k("m4-city"),
    complete: k("complete"),
  };
}

function services(id: CharacterId, list: [string, string][]): Service[] {
  return list.map(([title, by], i) => ({
    title,
    by,
    image: asset(`${id}-svc${i + 1}` as AssetKey),
  }));
}

export const scenarios: Scenario[] = [
  {
    id: "sophie",
    name: "Sophie Weber",
    firstName: "Sophie",
    type: "Psychotherapist",
    role: "Psychotherapist, Esch-sur-Alzette",
    business: "her practice",
    stats: [
      { label: "Tech skills", value: "Low" },
      { label: "Free time", value: "Low" },
      { label: "Client care", value: "Max" },
    ],
    budget: "€3,000–5,000",
    extra: { label: "Current website", value: "8 years old" },
    problems: [
      {
        short: "My website looks old.",
        full: "The website looks old. My list of services changed long ago.",
        solved: "A calm new website with every service and online booking",
        reply:
          "Ekaterina will redesign it: a calm, clear site with a page for every service and online booking.",
      },
      {
        short: "Domain, hosting, SEO — I never learned it.",
        full: "Domain, hosting, SEO: I never learned it.",
        solved: "Domain, hosting, SEO and Google Ads handled for you",
        reply:
          "And you do not need to. Denis takes care of domain, hosting and data protection. Anastasia runs SEO and Google Ads.",
      },
      {
        short: "I have no time.",
        full: "I have no time. My clients come first.",
        solved: "One contact for the whole team, website live in about one week",
        reply:
          "That is why you get one contact for the whole team. A standard website is live in about one week.",
      },
      {
        short: "I need fresh photos and a new logo.",
        full: "I want fresh photos of myself and my practice, and a new logo.",
        solved: "New portrait and practice photos, new logo and brand book",
        reply:
          "Anabelle books a partner photographer for your portrait and your practice. Ekaterina creates the logo, identity and brand book.",
      },
    ],
    quote: "I just want someone who does it well, for a fair price. 🙏",
    packageName: "Business Presence",
    packageAddOn: "SEO and Google Ads",
    services: services("sophie", [
      ["Website redesign", "Ekaterina"],
      ["Logo, identity, brand book", "Ekaterina"],
      ["Domain, hosting, data protection", "Denis"],
      ["SEO and Google Ads", "Anastasia"],
      ["Instagram page", "Anastasia"],
      ["Portrait and practice photos", "Anabelle"],
    ]),
    website: {
      text: "Ekaterina opens a laptop. A calm, clear site takes shape: services, prices, online booking.",
      tasks: ["Sage-green brand colours", "A page for every service", "Online booking"],
    },
    search: {
      query: "psychotherapy cabinet in Belval",
      results: [
        {
          url: "sophieweber-therapy.lu",
          title: "Sophie Weber – Psychotherapy in Belval",
          text: "Individual and couples therapy in English, French and German. Book online.",
        },
        {
          url: "therapie-sud.lu",
          title: "Cabinet Thérapie Sud – Psychologues à Esch",
        },
        { url: "psy-annuaire.lu", title: "Find a psychotherapist in Luxembourg – Directory" },
      ],
    },
    results: {
      titleEnd: "the calendar",
      metrics: [
        { label: "Website visits / month", before: 120, after: 640 },
        { label: "Booking requests / month", before: 6, after: 22 },
      ],
    },
    city: {
      domain: "sophieweber-therapy.lu",
      tasks: [
        "New logo and brand book",
        "Google Business Profile",
        "Instagram page with her new photos",
      ],
    },
    badges: [
      "New brand",
      "New website",
      "Page one on Google",
      "Fresh photos",
      "Instagram page",
      "LinkedIn company page",
      "+300 Google Maps reviews",
      "Online booking",
    ],
    images: images("sophie"),
  },
  {
    id: "marco",
    name: "Marco Ferreira",
    firstName: "Marco",
    type: "Coffee shop",
    role: "Owner, Furnace Coffee, Belval",
    business: "Furnace Coffee",
    stats: [
      { label: "Tech skills", value: "Low" },
      { label: "Free time", value: "Low" },
      { label: "Latte art", value: "Max" },
    ],
    budget: "€2,000–4,000",
    extra: { label: "Current website", value: "none, only Facebook" },
    problems: [
      {
        short: "People walk past to the big chains.",
        full: "Students and tourists walk past to the big chains.",
        solved: "One look on logo, cups and sign that people notice from the street",
        reply:
          "Ekaterina gives Furnace Coffee one look: logo, cups and sign. People will notice you from the street.",
      },
      {
        short: "I am not on Google Maps properly.",
        full: "I am not on Google Maps properly. The menu is nowhere online.",
        solved: "On Google Maps, with a website that shows the menu and a map",
        reply:
          "Anastasia sets up Google Maps and local SEO. Ekaterina builds a website with your menu and a map.",
      },
      {
        short: "No time for marketing.",
        full: "Ten hours a day behind the counter. No time for marketing.",
        solved: "Domain, hosting, Instagram and Meta ads handled for you",
        reply:
          "Stay behind the counter. Denis handles domain and hosting, Anastasia runs the Instagram and Meta ads.",
      },
      {
        short: "My Instagram is random phone photos.",
        full: "My Instagram is random phone photos.",
        solved: "Professional food photos and short videos",
        reply: "Anabelle books a partner photographer for a food shoot: photos and short videos of your coffee.",
      },
    ],
    quote: "My coffee is the best in Belval. Nobody knows it yet. 🥲",
    packageName: "Digital Growth",
    packageAddOn: "Food Photoshoot",
    services: services("marco", [
      ["Website with menu and map", "Ekaterina"],
      ["Logo, cups and sign design", "Ekaterina"],
      ["Domain, hosting, data protection", "Denis"],
      ["Google Maps and local SEO", "Anastasia"],
      ["Instagram and Meta ads", "Anastasia"],
      ["Food photos and short videos", "Anabelle"],
    ]),
    website: {
      text: "Ekaterina opens a laptop. A warm site takes shape: menu, opening hours, map, photos.",
      tasks: ["Menu that is easy to update", "Map and opening hours", "Works great on phones"],
    },
    search: {
      query: "coffee belval",
      results: [
        {
          url: "furnace-coffee.lu",
          title: "Furnace Coffee – Specialty coffee in Belval",
          text: "Open 7:30–18:00. Fresh pastries, oat milk, terrace by the blast furnaces.",
        },
        { url: "cafe-alzette.lu", title: "Café de l'Alzette – Breakfast and coffee in Esch" },
        { url: "eat-esch.lu", title: "The best coffee in Esch – 2027 list" },
      ],
    },
    results: {
      titleEnd: "every table",
      metrics: [
        { label: "Website visits / month", before: 0, after: 900 },
        { label: "Catering requests / month", before: 2, after: 15 },
      ],
    },
    city: {
      domain: "furnace-coffee.lu",
      tasks: [
        "Logo on cups, sign and delivery bike",
        "Google Business Profile with photos",
        "Instagram plan",
      ],
    },
    badges: [
      "New brand",
      "New website",
      "Page one on Google",
      "Fresh photos",
      "Instagram page",
      "Online menu",
      "+300 Google Maps reviews",
      "Full terrace",
    ],
    images: images("marco"),
  },
  {
    id: "lea",
    name: "Léa Schmit",
    firstName: "Léa",
    type: "Conference",
    role: "Organizer, Belval Tech Days",
    business: "Belval Tech Days",
    stats: [
      { label: "Tech skills", value: "Okay" },
      { label: "Free time", value: "None" },
      { label: "Contacts", value: "Max" },
    ],
    budget: "€5,000–8,000",
    extra: { label: "Event", value: "in 8 weeks" },
    problems: [
      {
        short: "We have no event website.",
        full: "No event website. Tickets live in a spreadsheet and an inbox.",
        solved: "An event website, a mobile application and ticket sales",
        reply:
          "Ekaterina builds the event website and mobile application. Denis sets up tickets, domain and hosting.",
      },
      {
        short: "The schedule changes every day.",
        full: "Speakers and the schedule change every day.",
        solved: "Schedule and speaker pages, every change in one place",
        reply: "The site gets schedule and speaker pages, so every change is in one place.",
      },
      {
        short: "Sponsors want pages. Guests speak three languages.",
        full: "Sponsors want their own pages. Guests speak EN, FR and DE.",
        solved: "Partner pages for sponsors, site in English, French and German",
        reply:
          "Sponsors get partner pages. Ekaterina prepares the site in English, French and German.",
      },
      {
        short: "I need video and photos for next year.",
        full: "I need video and photos of the event for next year.",
        solved: "Event video and photos, LinkedIn ads and press",
        reply:
          "Our video team films the event and takes photos. Anastasia runs LinkedIn ads and press.",
      },
    ],
    quote: "Eight weeks to fill 600 seats. Help. 😰",
    packageName: "Full Brand Experience",
    packageAddOn: "Event Edition",
    services: services("lea", [
      ["Event website and mobile application", "Ekaterina"],
      ["Event brand, badges, banners", "Ekaterina"],
      ["Tickets, domain, hosting", "Denis"],
      ["LinkedIn ads and press", "Anastasia"],
      ["Site in English, French, German", "Ekaterina"],
      ["Event video and photos", "Video team"],
    ]),
    website: {
      text: "Ekaterina opens a laptop. A bold site takes shape: countdown, speakers, schedule, tickets.",
      tasks: ["Schedule and speaker pages", "Ticket sales built in", "Partner pages for sponsors"],
    },
    search: {
      query: "tech conference luxembourg",
      results: [
        {
          url: "belvaltechdays.lu",
          title: "Belval Tech Days – Tech conference in Luxembourg",
          text: "Two days, 40 speakers, 600 guests. Tickets on sale now.",
        },
        { url: "lux-events.lu", title: "Tech events in Luxembourg – 2027 calendar" },
        { url: "meetup-sud.lu", title: "Meetups in the south of Luxembourg" },
      ],
    },
    results: {
      titleEnd: "every seat",
      metrics: [
        { label: "Website visits / month", before: 0, after: 4000 },
        { label: "Tickets sold", before: 80, after: 600 },
      ],
    },
    city: {
      domain: "belvaltechdays.lu",
      tasks: [
        "Event identity on banners and badges",
        "Press articles in local media",
        "Aftermovie and photo gallery",
      ],
    },
    badges: [
      "New brand",
      "New website",
      "Page one on Google",
      "Aftermovie",
      "Instagram page",
      "LinkedIn company page",
      "Press in local media",
      "Sold out",
    ],
    images: images("lea"),
  },
  {
    id: "nadia",
    name: "Nadia Hoffmann",
    firstName: "Nadia",
    type: "Beauty salon",
    role: "Owner, Glow Studio, Esch-sur-Alzette",
    business: "Glow Studio",
    stats: [
      { label: "Tech skills", value: "Low" },
      { label: "Free time", value: "Low" },
      { label: "Style", value: "Max" },
    ],
    budget: "€3,000–5,000",
    extra: { label: "Current website", value: "a 2016 template" },
    problems: [
      {
        short: "I cannot answer the phone while I work.",
        full: "Bookings come by phone and DM. I cannot answer while I work.",
        solved: "A website with online booking, day and night",
        reply:
          "Ekaterina builds a website with online booking. Denis connects the booking system, domain and hosting.",
      },
      {
        short: "Clients forget appointments.",
        full: "Clients forget appointments. Empty chairs cost money.",
        solved: "Booking reminders, so chairs stay full",
        reply: "Online booking comes with reminders, so clients remember their appointment.",
      },
      {
        short: "Competitors look more premium.",
        full: "My Instagram is not regular. Competitors look more premium.",
        solved: "A refreshed brand, social templates and ads on Instagram, Meta and TikTok",
        reply:
          "Ekaterina refreshes the brand and makes social templates. Anastasia runs Instagram, Meta and TikTok ads.",
      },
      {
        short: "No good photos of the team.",
        full: "I have no good photos of the team and their work.",
        solved: "Team photos and short videos from a studio photoshoot",
        reply: "Anabelle books a partner studio for your team: photos and short videos.",
      },
    ],
    quote: "I want clients to book me at 2 a.m., not call me at 2 p.m. 😭",
    packageName: "Digital Growth",
    packageAddOn: "Studio Photoshoot",
    services: services("nadia", [
      ["Website with online booking", "Ekaterina"],
      ["Brand refresh, social templates", "Ekaterina"],
      ["Booking system, domain, hosting", "Denis"],
      ["Instagram, Meta and TikTok ads", "Anastasia"],
      ["Google Maps and local SEO", "Anastasia"],
      ["Team photos and short videos", "Anabelle"],
    ]),
    website: {
      text: "Ekaterina opens a laptop. An elegant site takes shape: services, prices, booking in two taps.",
      tasks: ["Online booking with reminders", "Services and prices", "Instagram gallery"],
    },
    search: {
      query: "hair salon in Belval",
      results: [
        {
          url: "glowstudio-esch.lu",
          title: "Glow Studio – Hair and beauty in Belval",
          text: "Cuts, colour, styling. See free times and book online in two taps.",
        },
        { url: "salon-lumiere.lu", title: "Salon Lumière – Coiffure et beauté, Esch" },
        { url: "beauty-guide.lu", title: "Best beauty salons in the south of Luxembourg" },
      ],
    },
    results: {
      titleEnd: "every chair",
      metrics: [
        { label: "Website visits / month", before: 150, after: 800 },
        { label: "Online bookings / month", before: 0, after: 180 },
      ],
    },
    city: {
      domain: "glowstudio-esch.lu",
      tasks: ["New logo on sign and billboard", "Google Business Profile", "Reels every week"],
    },
    badges: [
      "New brand",
      "New website",
      "Page one on Google",
      "Fresh photos",
      "Instagram page",
      "TikTok page",
      "+300 Google Maps reviews",
      "Online booking",
    ],
    images: images("nadia"),
  },
];

export function getScenario(id: CharacterId): Scenario {
  const found = scenarios.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown character: ${id}`);
  return found;
}

/** What each crew member does for this client, from the package in the deck. */
export function crewTasks(scenario: Scenario, member: CrewMember): string[] {
  return scenario.services.filter((s) => s.by === member.name).map((s) => s.title);
}

// The five steps every client goes through, as on the studio website ("How it works").
export const howItWorks = [
  { name: "Call", text: "We talk about what you need." },
  { name: "Plan", text: "You get a clear scope, price and date." },
  { name: "Build", text: "We create, you review." },
  { name: "Launch", text: "Your business goes online." },
  { name: "Grow", text: "We track the results and bring you more clients." },
];

export const cityProblems = [
  { value: "17%", tag: "Still without", text: "of small businesses have no website.", source: "Clutch, 2025" },
  { value: "80%", tag: "Every week", text: "of people search online for local businesses.", source: "SOCi, 2024" },
  { value: "€10k+", tag: "Agency quote", text: "Agency websites start from €10,000.", source: "What we hear in Belval" },
  { value: "98%", tag: "Read reviews", text: "of customers read reviews before they choose.", source: "BrightLocal, 2023" },
  { value: "53%", tag: "Gone in 3 s", text: "of phone visitors leave a site that loads slowly.", source: "Google, 2016" },
  { value: "4", tag: "Languages", text: "Four languages here. Most sites speak one.", source: "Life in Luxembourg" },
];

export const statLevel: Record<string, number> = { None: 6, Low: 28, Okay: 58, Max: 100 };
