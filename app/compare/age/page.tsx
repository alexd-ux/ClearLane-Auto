import type { Metadata } from "next";
import { Accordion } from "@/components/Accordion";
import { ComparisonChart } from "@/components/ComparisonChart";
import { ComparisonForm } from "@/components/ComparisonForm";
import { CtaAgePicker } from "@/components/CtaAgePicker";
import { DebugPanel } from "@/components/DebugPanel";
import { Footer } from "@/components/Footer";
import { Icons } from "@/components/Illustrations";
import { Photo } from "@/components/Photo";
import { SiteHeader } from "@/components/SiteHeader";
import { StickyCta } from "@/components/StickyCta";
import { AGE_RANGES, LANDING_FAQS, LOWEST_EXAMPLE_RATE, RATE_DISCLAIMER } from "@/lib/content";

export const metadata: Metadata = {
  title: "Compare auto insurance options for your age",
  description:
    "Pick your age range and ZIP code to start comparing auto insurance options. Free, two quick steps, no phone number needed to start.",
};

const NEXT_STEPS = [
  { icon: Icons.details, title: "Tell us two things", body: "Your age range and ZIP code. That’s all we need to begin." },
  { icon: Icons.explore, title: "See options side by side", body: "We help you explore options that may be available where you live, in plain language." },
  { icon: Icons.choose, title: "Decide on your terms", body: "Nothing changes unless you choose. You buy directly from the insurer." },
];

export default function CampaignLandingPage() {
  return (
    <>
      <SiteHeader />

      <main id="main">
        <section className="lp-hero">
          <Photo
            name="landing-hero"
            alt=""
            decorative
            priority
            sizes="100vw"
            brief="open highway through scenery, car in the distance (wide, landscape)"
            className="lp-hero__photo"
          />
          <div className="container lp-hero__grid">
            <div className="lp-hero__copy">
              <p className="eyebrow eyebrow--light">Auto insurance comparison</p>
              <p className="display">Insurers price age differently. Comparing shows you how.</p>
              <p className="lead">
                Comparing could help you find a better price. Start with your age range and ZIP code.
              </p>
              <ul className="checklist">
                <li>
                  <Icons.check /> About 2 minutes, start to finish
                </li>
                <li>
                  <Icons.check /> Plain-language explanations, no jargon
                </li>
                <li>
                  <Icons.check /> Free to compare, no obligation to switch
                </li>
              </ul>
            </div>
            <div className="lp-hero__form">
              <p className="price-callout">
                Rates starting at <strong>${LOWEST_EXAMPLE_RATE}/mo</strong>
                <a href="#example-rates" className="price-callout__note">
                  *Illustrative example, not a quote
                </a>
              </p>
              <ComparisonForm />
            </div>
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

        <section className="section section--tint" id="example-rates" aria-labelledby="rates-heading">
          <div className="container">
            <p className="eyebrow">Illustrative examples by age</p>
            <h2 className="section-title" id="rates-heading">
              How prices can change with age
            </h2>
            <p className="section-intro">
              Many insurers consider age alongside your driving record, vehicle and location. These examples show the kind of
              difference age can make. Every insurer weighs it differently, which is why comparing helps.
            </p>
            <ul className="rates">
              {AGE_RANGES.map((a) => (
                <li key={a.id} className="rate">
                  <span className="rate__age">Age {a.label}</span>
                  <span className="rate__price">
                    ${a.exampleMonthly}
                    <span className="rate__unit">/mo*</span>
                  </span>
                  <a href="#start" className="rate__link">
                    Compare now <Icons.arrow />
                  </a>
                </li>
              ))}
            </ul>
            <p className="fine-print rates__note">*{RATE_DISCLAIMER}</p>
          </div>
        </section>

        <section className="section" aria-labelledby="why-heading">
          <div className="container">
            <p className="eyebrow">Why ClearLane</p>
            <h2 className="section-title" id="why-heading">
              A simpler way to compare
            </h2>
            <p className="section-intro">How starting with ClearLane stacks up against the other ways people usually shop.</p>
            <ComparisonChart />
            <div className="compare-chart__cta">
              <a href="#start" className="btn btn--primary btn--lg">
                Compare my options
              </a>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="faq-heading">
          <div className="container narrow">
            <h2 className="section-title" id="faq-heading">
              Straight answers before you start
            </h2>
            <Accordion items={LANDING_FAQS} />
          </div>
        </section>

        <section className="section" aria-labelledby="final-heading">
          <div className="container">
            <div className="cta-band cta-band--photo">
              <Photo name="cta-landing" alt="" decorative sizes="(min-width: 1200px) 1150px, 100vw" brief="road ahead" className="cta-band__photo" />
              <h2 id="final-heading">Ready when you are.</h2>
              <p>Pick your age range to start. It takes about 2 minutes.</p>
              <CtaAgePicker onLanding />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <StickyCta />
      <DebugPanel />
    </>
  );
}
