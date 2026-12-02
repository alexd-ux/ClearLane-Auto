import type { Metadata } from "next";
import { Accordion } from "@/components/Accordion";
import { ComparisonForm } from "@/components/ComparisonForm";
import { DebugPanel } from "@/components/DebugPanel";
import { Footer } from "@/components/Footer";
import { Icons } from "@/components/Illustrations";
import { StickyCta } from "@/components/StickyCta";
import { Wordmark } from "@/components/Wordmark";
import { LANDING_FAQS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Compare auto insurance options for your age",
  description:
    "Pick your age range and ZIP code to start comparing auto insurance options. Free, two quick steps, no phone number needed to start.",
};

const NEXT_STEPS = [
  { icon: Icons.details, title: "Tell us two things", body: "Your age range and ZIP code. That’s all we need to begin." },
  { icon: Icons.explore, title: "See options side by side", body: "We show options that fit your area, explained in plain language." },
  { icon: Icons.choose, title: "Decide on your terms", body: "Nothing changes unless you choose. You buy directly from the insurer." },
];

export default function CampaignLandingPage() {
  return (
    <>
      <header className="site-header site-header--minimal">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="container site-header__inner">
          <Wordmark />
          <p className="site-header__note">
            <Icons.lock /> Free · No obligation
          </p>
        </div>
      </header>

      <main id="main">
        <section className="lp-hero">
          <div className="container lp-hero__grid">
            <div className="lp-hero__copy">
              <p className="eyebrow">Auto insurance comparison</p>
              <h1 className="display">Compare auto insurance options for your age.</h1>
              <p className="lead">
                Insurers weigh age differently. Start with your age range and ZIP code, and we’ll help you see options that
                fit where you are in life.
              </p>
              <ul className="checklist">
                <li>
                  <Icons.check /> Two quick steps to start
                </li>
                <li>
                  <Icons.check /> Plain-language explanations, no jargon
                </li>
                <li>
                  <Icons.check /> Free to compare, no obligation to switch
                </li>
              </ul>
            </div>
            <ComparisonForm />
          </div>
        </section>

        <section className="section" aria-labelledby="next-heading">
          <div className="container">
            <h2 className="section-title" id="next-heading">
              What happens next
            </h2>
            <ol className="steps">
              {NEXT_STEPS.map((s, i) => (
                <li className="step" key={s.title}>
                  <span className="step__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="step__icon">
                    <s.icon />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section section--tint" aria-labelledby="age-heading">
          <div className="container split">
            <div>
              <h2 className="section-title" id="age-heading">
                Why your age range matters
              </h2>
              <p>
                Many insurers consider age alongside your driving record, vehicle and location. Newer drivers and some older
                drivers may see different pricing than drivers in mid-life, and discounts can vary too.
              </p>
              <p>
                Because every insurer weighs these factors in its own way, comparing is often the clearest way to see what’s
                available to you.
              </p>
            </div>
            <div className="callout">
              <p className="callout__label">Illustrative example only</p>
              <p className="callout__body">
                Two drivers with the same car in the same ZIP code can receive different quotes from the same insurer if
                they’re in different age ranges. A third insurer might rank them the other way around.
              </p>
              <p className="fine-print">Not a quote or a prediction of your price.</p>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="faq-heading">
          <div className="container narrow">
            <h2 className="section-title" id="faq-heading">
              Questions, answered
            </h2>
            <Accordion items={LANDING_FAQS} />
          </div>
        </section>

        <section className="section" aria-labelledby="final-heading">
          <div className="container">
            <div className="cta-band">
              <h2 id="final-heading">Ready when you are.</h2>
              <p>Pick your age range to start. It takes about a minute.</p>
              <a href="#start" className="btn btn--light btn--lg">
                Compare my options
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer minimal />
      <StickyCta />
      <DebugPanel />
    </>
  );
}
