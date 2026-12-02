import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCards } from "@/components/ArticleCards";
import { CompareLink } from "@/components/CompareLink";
import { Footer } from "@/components/Footer";
import { Icons } from "@/components/Illustrations";
import { Photo } from "@/components/Photo";
import { SiteHeader } from "@/components/SiteHeader";
import { ARTICLES, ROUTES } from "@/lib/content";

export const metadata: Metadata = {
  title: "What affects your car insurance rate?",
  description:
    "A plain-language guide to the factors insurers commonly consider when pricing car insurance, from driving record and vehicle to location, age and coverage choices.",
};

const TOC = [
  { id: "driving-record", label: "Your driving record" },
  { id: "vehicle", label: "The car you drive" },
  { id: "location", label: "Where and how much you drive" },
  { id: "age", label: "Age and driving experience" },
  { id: "coverage", label: "The coverage you choose" },
  { id: "at-a-glance", label: "At a glance" },
  { id: "next-steps", label: "What you can do next" },
];

function TocList() {
  return (
    <ol className="toc__list">
      {TOC.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>{item.label}</a>
        </li>
      ))}
    </ol>
  );
}

export default function ArticlePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <article className="article">
          <header className="photo-hero photo-hero--article">
            <Photo
              name="article-hero"
              alt="A smiling couple driving with the window down on a sunny day"
              sizes="100vw"
              brief="driver at the wheel, road ahead"
              className="photo-hero__media"
              priority
            />
            <div className="photo-hero__body">
              <div className="container">
                <div className="photo-hero__copy">
                  <nav aria-label="Breadcrumb" className="breadcrumb">
                    <Link href={ROUTES.home}>Home</Link> <span aria-hidden="true">/</span> <span>Learn</span>
                  </nav>
                  <p className="eyebrow eyebrow--light">Rates · 4 min read</p>
                  <h1 className="display display--article">What affects your car insurance rate?</h1>
                  <p className="lead">
                    Two drivers on the same street can pay very different amounts for car insurance. Here’s a plain-language
                    look at the factors insurers commonly consider, and which ones are within your control.
                  </p>
                  <p className="byline">By the ClearLane editorial team · Updated December 2026</p>
                </div>
              </div>
            </div>
          </header>

          <div className="container article__layout">
            <aside className="article__sidebar" aria-label="Article tools">
              <nav className="toc toc--desktop" aria-labelledby="toc-heading-desktop">
                <h2 className="toc__title" id="toc-heading-desktop">
                  In this article
                </h2>
                <TocList />
              </nav>
              <div className="sidebar-cta">
                <p className="sidebar-cta__title">Curious what’s available to you?</p>
                <p>Start with your age range and ZIP code.</p>
                <CompareLink className="btn btn--primary btn--block">Compare my options</CompareLink>
              </div>
            </aside>

            <div className="prose">
              <details className="toc toc--mobile">
                <summary>In this article</summary>
                <TocList />
              </details>

              <p>
                Insurance pricing can feel like a black box. In reality, most insurers look at a similar set of factors,
                then weigh them using their own formulas. That’s why understanding the factors helps, and why comparing
                more than one option is worth the effort. Exactly which factors are allowed, and how much they count,
                also depends on your state.
              </p>

              <h2 id="driving-record">Your driving record</h2>
              <p>
                Your history behind the wheel is one of the clearest signals an insurer has. At-fault accidents, speeding
                tickets and more serious violations can lead to higher prices, usually for several years after they
                happen. A clean record works in your favor.
              </p>
              <p>
                The good news: this is a factor you can influence over time. Driving carefully today shapes the options
                you’ll see at future renewals, and some insurers offer discounts for completing a defensive driving course.
              </p>

              <h2 id="vehicle">The car you drive</h2>
              <p>
                Insurers consider what it might cost to repair or replace your car, how often that model is stolen, and
                how well it protects the people inside. A car with expensive parts or a high theft rate may cost more to
                insure than a modest, well-rated one.
              </p>
              <p>
                If you’re shopping for a car, it can be worth checking insurance options for a few models before you
                decide. Safety and anti-theft features may also qualify you for discounts with some insurers.
              </p>

              <h2 id="location">Where and how much you drive</h2>
              <p>
                Your ZIP code matters because claims patterns differ by area. Traffic density, local repair costs, weather
                and theft rates can all play a part. Where you park overnight, such as a garage versus the street, may
                also be considered.
              </p>
              <p>
                How much you drive counts too. Fewer miles generally means less time on the road and fewer chances for
                something to go wrong. If your commute has changed, let your insurer know.
              </p>

              <h2 id="age">Age and driving experience</h2>
              <p>
                Many insurers factor in age and years of driving experience, because these tend to correlate with claim
                patterns. Newer drivers often see higher prices, while prices may shift again later in life. Each insurer
                weighs age differently, which is one reason comparing by age range can be useful.
              </p>
              <p>
                Experience matters as well as age. A driver who was first licensed later in life may be treated more like
                a newer driver, while years of continuous coverage can work in your favor with some insurers.
              </p>

              <h2 id="coverage">The coverage you choose</h2>
              <p>
                Your own choices have a direct effect. Adding collision and comprehensive coverage gives you more
                protection, and usually a higher premium. Choosing a higher deductible typically lowers your premium, but
                means paying more yourself if you make a claim.
              </p>
              <div className="callout callout--inline" role="note">
                <p className="callout__label">Tip</p>
                <p className="callout__body">
                  Pick a deductible you could comfortably pay on a bad day. Saving on the premium only helps if the
                  deductible won’t become a hardship.
                </p>
              </div>

              <h2 id="at-a-glance">At a glance</h2>
              <div className="table-wrap" role="region" aria-labelledby="factors-caption" tabIndex={0}>
                <table className="table">
                  <caption id="factors-caption">Common rating factors and how much control you have over them</caption>
                  <thead>
                    <tr>
                      <th scope="col">Factor</th>
                      <th scope="col">Why it can matter</th>
                      <th scope="col">Can you influence it?</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Driving record</th>
                      <td>Signals likelihood of future claims</td>
                      <td>
                        <span className="pill pill--yes">Over time</span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Vehicle</th>
                      <td>Repair cost, theft risk, safety</td>
                      <td>
                        <span className="pill pill--yes">When you buy</span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Location</th>
                      <td>Local traffic, weather and claims patterns</td>
                      <td>
                        <span className="pill">Rarely</span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Mileage</th>
                      <td>Time spent on the road</td>
                      <td>
                        <span className="pill pill--yes">Sometimes</span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Age and experience</th>
                      <td>Tends to correlate with claim patterns</td>
                      <td>
                        <span className="pill">No</span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Coverage and deductible</th>
                      <td>How much the insurer may pay out</td>
                      <td>
                        <span className="pill pill--yes">Yes, directly</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h2 id="next-steps">What you can do next</h2>
              <p>
                You can’t change every factor, but you can control how you shop. Because insurers weigh these factors
                differently, comparing options is one of the most practical ways to find coverage that fits your budget
                and your needs.
              </p>
              <ul>
                <li>Review your coverage and deductible each year, not only when something changes.</li>
                <li>Ask insurers which discounts you might qualify for, such as bundling or safe-driving programs.</li>
                <li>Compare options when your policy is up for renewal or after a move, a new car or a new driver.</li>
              </ul>

              <aside className="inline-cta" aria-labelledby="inline-cta-title">
                <div>
                  <p className="inline-cta__title" id="inline-cta-title">
                    See how options compare for your age
                  </p>
                  <p>Two quick details to start. Free, with no obligation to switch.</p>
                </div>
                <CompareLink className="btn btn--primary">
                  Compare my options <Icons.arrow />
                </CompareLink>
              </aside>

              <p className="fine-print">
                This article is general information, not insurance advice. Rating factors and how they’re used vary by
                insurer and state.
              </p>
            </div>
          </div>
        </article>

        <section className="section section--tint" aria-labelledby="related-heading">
          <div className="container">
            <h2 className="section-title" id="related-heading">
              Related articles
            </h2>
            <ArticleCards items={ARTICLES.slice(1)} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
