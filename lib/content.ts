// Shared content and routes. Copy is original and avoids invented proof,
// savings figures, partner claims or testimonials.

export const ROUTES = {
  home: "/",
  compare: "/compare/age/",
  details: "/compare/details/",
  article: "/blog/what-affects-your-car-insurance-rate/",
} as const;

// exampleMonthly = ILLUSTRATIVE example monthly premiums used only to show how
// pricing can vary by age. They are not quotes, averages or offers, and are labelled as such everywhere they appear.
export const AGE_RANGES = [
  { id: "18-24", label: "18–24", exampleMonthly: 189 },
  { id: "25-34", label: "25–34", exampleMonthly: 132 },
  { id: "35-44", label: "35–44", exampleMonthly: 118 },
  { id: "45-54", label: "45–54", exampleMonthly: 112 },
  { id: "55-64", label: "55–64", exampleMonthly: 109 },
  { id: "65-plus", label: "65+", exampleMonthly: 121 },
] as const;

export const LOWEST_EXAMPLE_RATE = Math.min(...AGE_RANGES.map((a) => a.exampleMonthly));
export const RATE_DISCLAIMER =
  "Illustrative example rates for a single driver with a clean record and one vehicle. Not a quote or an offer. Your actual rate depends on your details and the insurer.";

export type AgeRangeId = (typeof AGE_RANGES)[number]["id"];

export interface Faq {
  q: string;
  a: string;
}

export const LANDING_FAQS: Faq[] = [
  {
    q: "Why do you ask for my age range?",
    a: "Age is one of several factors insurers commonly consider when pricing auto coverage. Choosing a range, rather than a birth date, lets us point you toward relevant options without asking for more than we need at this step.",
  },
  {
    q: "Why do you need my ZIP code?",
    a: "Coverage availability and pricing vary by location, and some options are only offered in certain states. Your ZIP code helps us show options that actually apply where you live.",
  },
  {
    q: "Does it cost anything to compare?",
    a: "No. Comparing options through ClearLane is free. If you choose to buy a policy, you’ll do that directly with the insurer and pay them, not us.",
  },
  {
    q: "Is ClearLane an insurance company?",
    a: "No. ClearLane is a comparison and referral service. We help you explore options and may refer you to insurers or agents. We don’t issue policies, set rates, or handle claims.",
  },
  {
    q: "Will comparing affect my current policy?",
    a: "No. Looking at options doesn’t change or cancel anything. Your current coverage stays exactly as it is unless you decide to switch.",
  },
];

export const HOME_FAQS: Faq[] = [
  LANDING_FAQS[3],
  {
    q: "How does ClearLane make money?",
    a: "Like many comparison services, ClearLane may receive a referral fee from an insurer or agent when you connect with them. That fee doesn’t change the price you’re quoted.",
  },
  LANDING_FAQS[2],
  {
    q: "What information will I need?",
    a: "To start, just your age range and ZIP code. If you continue with an insurer, they’ll typically ask about your vehicle, driving history and the coverage you want.",
  },
  LANDING_FAQS[4],
];

export interface CoverageExample {
  id: string;
  name: string;
  tagline: string;
  covers: string[];
  doesntCover: string[];
  oftenConsideredBy: string;
  tradeOff: string;
  protection: 1 | 2 | 3;
}

export const COVERAGE_EXAMPLES: CoverageExample[] = [
  {
    id: "liability",
    name: "Liability-focused",
    tagline: "Covers what you might owe others",
    covers: [
      "Injuries to other people when you’re at fault",
      "Damage you cause to someone else’s car or property",
    ],
    doesntCover: ["Repairs to your own car", "Theft, weather or animal damage to your car"],
    oftenConsideredBy: "Drivers with an older, paid-off car they could afford to replace.",
    tradeOff: "Typically the lowest premium, but you pay for your own repairs out of pocket.",
    protection: 1,
  },
  {
    id: "collision",
    name: "Liability + collision",
    tagline: "Adds repairs to your own car after a crash",
    covers: [
      "Everything in a liability-focused example",
      "Repairs to your car after a collision, minus your deductible",
    ],
    doesntCover: ["Theft, hail, flooding or fire", "Hitting an animal (usually)"],
    oftenConsideredBy: "Drivers whose car would be costly to repair after an accident.",
    tradeOff: "More protection than liability alone. You choose a deductible, which affects your premium.",
    protection: 2,
  },
  {
    id: "comprehensive",
    name: "Liability + collision + comprehensive",
    tagline: "Often called “full coverage”",
    covers: [
      "Everything in the collision example",
      "Theft, vandalism, weather, falling objects and animal strikes",
    ],
    doesntCover: ["Normal wear and tear", "Mechanical breakdowns"],
    oftenConsideredBy: "Drivers with a newer or financed car. Lenders often require it.",
    tradeOff: "The broadest protection of the three, usually with the highest premium.",
    protection: 3,
  },
];

export interface ArticleCard {
  id: string;
  title: string;
  summary: string;
  readTime: string;
  href?: string;
  tag: string;
  photo: { name: string; alt: string; brief: string };
}

export const ARTICLES: ArticleCard[] = [
  {
    id: "rate-factors",
    photo: { name: "card-rate-factors", alt: "Aerial view of a car on a straight road through a forest", brief: "driver at the wheel, dashboard in view" },
    title: "What affects your car insurance rate?",
    summary: "The common factors insurers look at, and which ones you can actually influence.",
    readTime: "4 min read",
    href: ROUTES.article,
    tag: "Rates",
  },
  {
    id: "deductibles",
    photo: { name: "card-deductibles", alt: "A car on a waterfront road at sunset", brief: "person reviewing bills at a kitchen table" },
    title: "Choosing a deductible you can live with",
    summary: "How deductibles and premiums trade off, and a simple way to pick yours.",
    readTime: "3 min read",
    tag: "Coverage",
  },
  {
    id: "shopping-around",
    photo: { name: "card-shopping-around", alt: "A car parked at a bend in a sunny country road", brief: "couple or family loading a car" },
    title: "When is it worth shopping around?",
    summary: "Life changes that make it a good moment to compare your options again.",
    readTime: "4 min read",
    tag: "Shopping",
  },
];
