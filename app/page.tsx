import type { Metadata } from "next";
import { Accordion } from "@/components/Accordion";
import { ArticleCards } from "@/components/ArticleCards";
import { CompareLink } from "@/components/CompareLink";
import { CtaAgePicker } from "@/components/CtaAgePicker";
import { CoverageExplorer } from "@/components/CoverageExplorer";
import { Footer } from "@/components/Footer";
import { Icons } from "@/components/Illustrations";
import { Photo } from "@/components/Photo";
import { SiteHeader } from "@/components/SiteHeader";
import { ARTICLES, HOME_FAQS } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "ClearLane Auto: a clearer road to your next policy" },
  description:
    "Explore auto insurance options in plain language. Learn how coverage works, then compare options for your situation. ClearLane is a comparison and referral service, not an insurer.",
};

const STEPS = [
  { icon: Icons.details, title: "Share a few details", body: "Start with your age range and ZIP code. No phone number or email needed to begin." },
  { icon: Icons.explore, title: "Explore your options", body: "Explore options that may be available where you live, with coverage explained in everyday words." },
  { icon: Icons.choose, title: "Choose what fits", body: "Take your time. If something fits, you buy directly from the insurer. If not, nothing changes." },
];

// "Why compare?" angles: all about the act of comparing, never about a policy or savings promise.
const REASONS = [
  { icon: Icons.refresh, title: "Your rate drifts even when you don’t", body: "Insurers update their rates over time. A price that was competitive when you signed up may not be now, and renewal notices rarely say so." },
  { icon: Icons.clock, title: "Life changes move the number", body: "A move, a new car, a shorter commute, a birthday or a new driver can each change which option fits you best." },
  { icon: Icons.shield, title: "Discounts aren’t automatic", body: "Bundling, safe-driving, low-mileage and paid-in-full discounts often depend on asking. Comparing shows you what to ask about." },
  { icon: Icons.scale, title: "Answer once, compare more", body: "Answer a few questions once instead of filling in the same form on several different sites." },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="photo-hero photo-hero--home">
          <Photo
            name="home-hero"
            alt="A smiling couple in their forties loading bags into their SUV before a road trip"
            sizes="100vw"
            brief="relaxed driver aged 35–65 smiling in or beside their car, natural light"
            className="photo-hero__media"
            priority
          />
          <div className="photo-hero__body">
            <div className="container">
              <div className="photo-hero__copy">
                <p className="eyebrow eyebrow--light">Auto insurance, explained</p>
                <h1 className="display">A clearer road to your next policy.</h1>
                <p className="lead">
                  Some drivers find a lower price when they compare at renewal. ClearLane helps you explore your options in plain language, so you can choose what fits.
                </p>
                <div className="hero__actions">
                  <CompareLink className="btn btn--primary btn--lg">Compare my options</CompareLink>
                  <a href="#how-it-works" className="btn btn--outline-light btn--lg">
                    See how it works
                  </a>
                </div>
                <p className="photo-hero__note">Compare options in about 2 minutes. Free to use. We’re a comparison service, not an insurer.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="how-it-works" aria-labelledby="how-heading">
          <div className="container">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title" id="how-heading">
              Three steps, at your pace
            </h2>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li className="step" key={s.title}>
                  <span className="step__number" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section section--tint" id="coverage" aria-labelledby="coverage-heading">
          <div className="container">
            <p className="eyebrow">Before you compare</p>
            <h2 className="section-title" id="coverage-heading">
              Know what you have before you compare
            </h2>
            <p className="section-intro">
              Find your coverage on your policy’s declarations page, usually the first page of your policy documents. Then
              pick the closest match to see its gaps, signs it may be worth comparing, and how to compare like for like.
            </p>
            <CoverageExplorer />
          </div>
        </section>

        <section className="section" aria-labelledby="why-heading">
          <div className="container">
            <p className="eyebrow">Why compare?</p>
            <h2 className="section-title" id="why-heading">
              Same driver, same car, different prices.
            </h2>
            <p className="section-intro">
              Each insurer weighs things like age, vehicle and location in its own way, so a single quote can’t tell you
              what you could be paying. Good reasons to look around:
            </p>
            <ul className="reasons">
              {REASONS.map((r) => (
                <li key={r.title} className="reason">
                  <span className="reason__icon">
                    <r.icon />
                  </span>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section--tint" aria-labelledby="resources-heading">
          <div className="container">
            <p className="eyebrow">Resources</p>
            <h2 className="section-title" id="resources-heading">
              Learn before you compare
            </h2>
            <ArticleCards items={ARTICLES} />
          </div>
        </section>

        <section className="section" aria-labelledby="faq-heading">
          <div className="container narrow">
            <h2 className="section-title" id="faq-heading">
              Frequently asked questions
            </h2>
            <Accordion items={HOME_FAQS} />
          </div>
        </section>

        <section className="section" aria-labelledby="final-heading">
          <div className="container">
            <div className="cta-band cta-band--photo">
              <Photo name="cta-home" alt="" decorative sizes="(min-width: 1200px) 1150px, 100vw" brief="couple by their car" className="cta-band__photo" />
              <h2 id="final-heading">Could you be paying less?</h2>
              <p>Comparing is often the quickest way to find out. Pick your age range to start, with no obligation to switch.</p>
              <CtaAgePicker />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
