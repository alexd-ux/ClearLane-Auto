# ClearLane Auto

Three connected pages for **ClearLane Auto**, a fictional auto insurance comparison and referral service:
a campaign landing page, a brand homepage, and a blog article. Built with **Next.js (App Router) + TypeScript**,
exported as a fully static site.

> ClearLane Auto is a fictional brand created for this exercise. No real data is sent anywhere.

- **Live preview:** https://alexd-ux.github.io/ClearLane-Auto/
- **Changelog:** every revision, with what it optimizes and why, is in [CHANGELOG.md](CHANGELOG.md).

## Setup and run

Requires Node 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build (static files in `out/`):

```bash
npm run build
npx serve out        # or any static file server
```

To build for GitHub Pages under a project path:

```bash
NEXT_PUBLIC_BASE_PATH=/ClearLane-Auto npm run build
```

## Routes

| Page | Route |
| --- | --- |
| Homepage (Task 2) | `/` |
| Campaign landing page (Task 1) | `/compare/age/` |
| Blog article (Task 3) | `/blog/what-affects-your-car-insurance-rate/` |
| Comparison details (after age + ZIP) | `/compare/details/` |

Try the landing page with campaign parameters and the event log panel:
`/compare/age/?utm_source=demo_ads&utm_campaign=age_test&click_id=abc123&debug=1`

## Screenshots

| | Mobile (375 px) | Desktop (1440 px) |
| --- | --- | --- |
| Homepage | <img src="docs/screenshots/home-mobile.png" width="180" alt="Homepage on mobile"> | <img src="docs/screenshots/home-desktop.png" width="360" alt="Homepage on desktop"> |
| Campaign landing | <img src="docs/screenshots/landing-mobile.png" width="180" alt="Landing page on mobile"> | <img src="docs/screenshots/landing-desktop.png" width="360" alt="Landing page on desktop"> |
| Article | <img src="docs/screenshots/article-mobile.png" width="180" alt="Article on mobile"> | <img src="docs/screenshots/article-desktop.png" width="360" alt="Article on desktop"> |

Form states (mobile): [ZIP validation](docs/screenshots/landing-mobile-zip-error.png) ·
[request error](docs/screenshots/landing-mobile-request-error.png) ·
[success ("Your comparison has started")](docs/screenshots/landing-mobile-success.png)

Details flow: [make step (mobile)](docs/screenshots/details-mobile-make.png) ·
[contact step (mobile)](docs/screenshots/details-mobile-contact.png) ·
[results (desktop)](docs/screenshots/details-desktop-results.png)

Full-page screenshots; click any image to open it at full size.

## Project structure

```
app/
  page.tsx                                   Homepage
  compare/age/page.tsx                       Campaign landing page
  compare/details/page.tsx                   Rest of the comparison (after age + ZIP)
  blog/what-affects-your-car-insurance-rate/ Article
  globals.css                                Design tokens + component styles
components/
  ComparisonForm.tsx   Age → ZIP → mock submit (loading / error; success shows on the next screen)
  DetailsWizard.tsx    One-question-per-screen details flow, contact step and results
  CtaAgePicker.tsx     Age tiles inside the final calls to action
  FlowProgress.tsx     Labelled progress bar shared by the flow
  FormHeader.tsx       Focused header on the form page (logo + Exit)
  ComparisonChart.tsx  "A simpler way to compare" table
  CompareLink.tsx      Link into the flow that carries utm_source, utm_campaign, click_id
  SiteHeader.tsx       Desktop nav + keyboard-accessible mobile menu
  CoverageExplorer.tsx Tabs pattern with arrow-key support
  Accordion.tsx        FAQ accordion (shared by homepage and landing page)
  ArticleCards.tsx     Editorial cards (linked, or labelled "Coming soon")
  Photo.tsx            Responsive <picture> from public/images/manifest.json, or a placeholder
  DebugPanel.tsx       On-page event log + "make next submission fail" toggle (shown with ?debug=1)
  StickyCta.tsx, Footer.tsx, Wordmark.tsx, PlaceholderLink.tsx, Illustrations.tsx (icon set)
lib/
  attribution.ts       Capture / persist / append campaign params
  answers.ts           The visitor's answers, kept in sessionStorage for the visit
  analytics.ts         Mock event tracking (console + in-memory)
  mockSubmit.ts        Simulated async requests with error triggers
  content.ts           Routes, age ranges, example rates, FAQs, coverage examples, articles
scripts/
  optimize-images.mjs  npm run images: crops and resizes photos into public/images/
```

## How the key behaviours work

### Age → ZIP flow
- Six non-overlapping ranges: 18–24, 25–34, 35–44, 45–54, 55–64, 65+ (shown as "18–24 years" and so on).
- The same age tiles appear in the final call to action on the landing page and homepage.
- Choosing a range moves to the ZIP step, moves focus to the ZIP field, and shows the chosen range in a chip with a
  **Change** button. Going back keeps the choice highlighted (`aria-pressed`) and the ZIP value is kept too.
- ZIP is a text input with `inputMode="numeric"` so leading zeros (e.g. `02134`) are preserved. Validation runs on
  submit and on blur, with specific messages for empty, non-numeric and wrong-length input, wired with
  `aria-invalid` and `aria-describedby`. Enter submits.

### The rest of the comparison (`/compare/details/`)
After a successful age + ZIP submission (which fires `comparison_started`), the page goes straight to the next
screen, where the **success state** is a "Your comparison has started" confirmation (with the reference) above the
first question. There's no in-between screen. The details page uses a focused header: the logo (links home) and a
clear "Exit" button back to the compare page, with no site navigation. The flow is one question per screen, trimmed to the questions that qualify a lead: vehicle year, make,
model (picked from a list of popular models per make, or typed after choosing Other), whether they're insured now,
at-fault accidents or tickets in the last 3 years, own or rent, and contact details (name, email, optional phone,
consent). It ends with a summary and illustrative coverage ranges, clearly labelled as not quotes.

A shared progress bar labels the five sections (About you, Vehicle, Coverage, Driver, Contact) and fills a little on
every question, so there's no "Step 2 of 5" text that stays put across several screens.

- **Answers vs navigation look different on purpose.** Choice tiles (real radio buttons with a dot, arrow-key
  navigation), dropdowns and text fields are white with square-ish corners. Continue is the teal gradient pill; Back is a
  text link that sits right beside it. Tiles never navigate on their own in this flow; the age tiles on the landing page do, as the brief requires.
- **Back always works**, including from the first details step back to the landing page, where age and ZIP are restored.
- Answers live in `sessionStorage` for the visit only. Name, email and phone are removed after the final submit.
- Extra events: `details_step_completed` (step id only) and `details_completed` (request id only). No answers are logged.
- To test the final submit's error state, add `?debug=1` and tick **Make next submission fail** before **See my comparison**.

### Mock submission
- `submitComparison()` waits ~1.4 s, then resolves or rejects.
- While pending, the button is disabled, shows a spinner, the form is `aria-busy`, and a ref guard blocks repeated
  clicks or Enter presses.
- On error, an alert explains that answers are saved; the button becomes **Try again** and resubmits the same answers.

### How to trigger the mock error
Any of these:
1. Add `?mock_error=1` to the landing page URL. The **first** submission fails; **Try again** succeeds.
2. Add `?debug=1` to the URL to show the **Event log** panel (bottom-left), then tick **Make next submission fail**.
3. Enter ZIP `00000`, which always fails (simulates a service outage).

### Attribution
`utm_source`, `utm_campaign` and `click_id` are read from the entry URL, stored in `sessionStorage` for the visit,
and appended to every comparison link (`CompareLink`) on all three pages, including the footer. They are included in
the mock submission payload (`attribution` field) and in every analytics event. URL values override stored ones.

### Events
- `age_selected` fires each time a range is chosen (`is_change` tells first choice from a change).
- `comparison_started` fires **only** after a successful mock submission. Validation failures and request errors do not fire it.
- Events go to the browser console (`[analytics] …`) and to the on-page Event log when `?debug=1` is in the URL.
- **Privacy:** events never include the age range or ZIP. They carry page, attribution params, step, and request id only.
  The answers appear only in the mock submission payload (logged as `[mock submit] payload`).

## Task 1: Conversion hypothesis

**Primary metric:** successful comparison starts ÷ campaign landing-page visits.

| # | Change | Friction it addresses | Expected effect |
| --- | --- | --- | --- |
| 1 | **The form is the hero, with an example price.** The form's own title matches the ad exactly ("Compare auto insurance options for your age.") and is the page's main heading. Above the card sits "Rates starting at $109/mo*" with "*Illustrative example, not a quote" right beside it, and the age tiles ("18–24 years") are one tap each. The final call to action repeats the age tiles instead of a jump link, so people answer rather than just scroll. | Visitors arriving from the ad have to hunt for where to start, don't know roughly what to expect to pay, and small dropdowns are fiddly on phones. | More visitors make a first selection. A concrete, clearly labelled example price gives a reason to continue, and answering at the bottom of the page commits people more than clicking a link. Expect the biggest lift in age-selection rate on mobile. |
| 2 | **One question at a time.** Age, then ZIP, each on its own screen with the chosen age kept in an editable chip. After ZIP, a labelled progress bar (About you, Vehicle, Coverage, Driver, Contact) shows how much is left; the first phase has none, to keep it as light as possible. | An unknown-length form feels like effort. Fear of making a mistake causes hesitation. | Higher completion from age selection to ZIP submit, because each step is small and easy to undo, and steadier completion afterwards because the remaining length is visible. |
| 3 | **Reassurance, a side-by-side comparison chart, and honest recovery.** A "simpler way to compare" table sets ClearLane against going to one insurer's site and typical quote sites (generic categories, no named companies), on points ClearLane's flow actually delivers. "Free, no phone number or email needed to start," clear ZIP error messages, and a retry that keeps answers. | Worry about spam calls and cost, doubt about why to use a comparison service at all, and losing input on an error. | Fewer abandons at the ZIP step and after errors. |

**How I would test it (an A/B test):**
- Send half of the people who click the ad to the current page and half to this new one, chosen at random.
- Count which page gets more comparison starts per visit.
- Decide in advance how many visitors each page needs (the *sample size*) and don't stop the test early just because
  one page looks ahead.
- Look at phones and desktops separately, since most of the improvement is expected on phones.
- Check each step of the funnel (visit → age chosen → comparison started) to see where any lift comes from.

**Next test idea (not built): email verification before results.** Borrowed from Corgi's sign-in step: after the
contact step, send a 6-digit code to the email address and ask for it before showing the comparison.
- *Friction it addresses:* bots, typos and fake emails reaching insurers or agents as junk leads.
- *Expected effect:* fewer but better leads. The completion rate (`details_completed ÷ comparison_started`) will
  likely drop, so the test only wins if lead acceptance by insurers or agents rises enough to offset it.
- *How to test:* 50/50 split of visitors who reach the contact step. The primary metric is accepted leads per
  comparison started, with completion rate as the guardrail. It needs a real email service, so it can't run in this
  mock build.

**Downstream quality metric:** of the people who start a comparison, how many go on to a **completed quote request
with an insurer** (or a referral that's accepted). This makes sure the new page doesn't just produce more starts from
people who were never going to finish. In this build, the closest thing we can measure is
`details_completed ÷ comparison_started`.

## Task 2: Reference choices

The two built ideas below come from Lemonade, adapted to ClearLane's own colours, wordmark and copy. A third idea,
from Corgi, is proposed as a test only (see the note below and the Task 1 section):

1. **One question at a time, with big friendly answer buttons** (Lemonade's conversational sign-up). ClearLane's
   audience is 35–65 and may find insurance confusing. One question per screen with large tap targets lowers the
   reading and dexterity load and makes progress feel quick.
2. **A concrete time-to-value promise** (Lemonade leads with how fast you can be covered). ClearLane doesn't sell
   coverage, so the promise is about the comparison instead: "About 2 mins to complete" on the form, "About 2 minutes, start to
   finish" in the landing hero, and "Compare options in about 2 minutes" under the homepage hero buttons. The number comes
   from the actual flow: 9 short screens (age, ZIP, year, make, model, insured now, record, home, contact).

**What we avoided from Lemonade's questionnaire.** Going back is hard, there's no clear way out, the menu icon is
small and easy to miss, and it asks personal questions such as height and weight. ClearLane's flow keeps Back
visible beside Continue on every screen, shows a labelled progress bar, uses a focused header with the logo (links home)
and a labelled "Exit" button (back to the compare page) so leaving is always one tap away, keeps answers for the visit so
people can leave and come back, and asks nothing more personal than an age range.

**A note on the references.** Lemonade and Corgi sell insurance, so most of their persuasion (coverage promises,
"covered in seconds", price guarantees, ratings, claims stories) is about the policy itself. ClearLane sells a free
comparison tool and can't make those claims, so only interaction and presentation patterns carried over. From Corgi,
the email verification step is proposed as a lead-quality test in the Task 1 section rather than built, because it
needs a real email service and trades completion for lead quality.

**How the homepage and landing page differ:** the landing page serves visitors who already clicked an ad with a single
intent, so it puts the form first, shows example prices by age, and keeps every section pointed back to the form. It
shares the site header for consistency; a header with no navigation is a good A/B test candidate, since it removes exits. The homepage serves visitors who don't know ClearLane yet. It has full navigation and puts explanation first
(how it works, coverage explorer, reasons to compare, resources), with "Compare my options" always available but not forced.

## Design notes

- **Palette:** warm white `#FBF8F3`, navy `#14213D` text, a bright, playful teal (`#14C7B4`) for fills, icons and glows,
  and a deeper teal (`#0B8583`) for links and small text so they keep WCAG AA contrast. Primary buttons use a teal
  gradient with a soft teal glow. Button text is 18px extra-bold so white on the gradient counts as large text.
- **Type:** Figtree, a rounded geometric sans that feels friendly without being childish. One type scale for all pages.
- **Photography:** real-world photos (people 35–65 and their cars, open roads) instead of illustrations, closer to what
  drivers expect from an insurance brand. See the shot list below.
- **Logo:** a negative-space mark. The road is cut out of the rounded tile (even-odd fill), so the page shows through it
  and only the lane dashes are drawn. It works on the warm header and the navy footer, and as the favicon.
- **Buttons:** the primary gradient is painted from the border edge and never repeats, so no hard seam shows on the
  left, and labels never wrap.
- **Final CTAs:** photo backgrounds under a navy scrim, with the text centred over the darkest part.
- **Coverage explorer angle:** ClearLane doesn't sell coverage, so the explorer is framed as "Know what you have before
  you compare". Each of the three examples shows what it usually covers, gaps to watch, signs it may be worth
  comparing, and what to keep the same across quotes (compare like for like), with a pie icon for how much it covers.
- **Legal links:** "Privacy policy" and "Terms of use" are placeholder links (footer, ZIP step, consent line) that go
  nowhere until real pages exist (`components/PlaceholderLink.tsx`).
- **Reused components:** `CompareLink`, `Accordion`, `ArticleCards`, `Footer`, `Wordmark`, the step cards, buttons, callouts.

## Photography

Photos go through a small build step because a static export can't use Next.js's on-the-fly image optimisation
(that needs a server).

1. Put full-size originals in `assets/photos-original/`. This folder is git-ignored, so large licensed source files
   never reach the public repo.
2. Map each page slot to a source file in `scripts/optimize-images.mjs`.
3. Run `npm run images`. It crops each photo to its slot's shape, makes several widths, and saves WebP plus a JPEG
   fallback to `public/images/` with a `manifest.json`.
4. `components/Photo.tsx` reads the manifest at build time and renders a `<picture>` with `srcset`/`sizes`
   (phones download small files), width/height (no layout jump), eager loading for heroes and lazy loading for the rest.
   A slot with no photo shows a branded placeholder.

Hero photos use **art direction**: a wide desktop crop where the text sits on a flat, quiet part of the picture, and
a separate mobile crop focused on the people, shown as a band that fades into a flat navy panel holding the text.
Crops are set by a focal point per slot in the script.

| Slot | Where | Photo | Desktop text sits on | Mobile |
| --- | --- | --- | --- | --- |
| `home-hero` | Homepage, full-bleed | Couple in their 40s loading an SUV | The white tailgate, left | Crop on the couple |
| `article-hero` | Article, full-bleed | Couple driving with the window down | The dark car interior, bottom left | Crop on the faces |
| `landing-hero` | Landing page, behind the form (decorative, empty alt) | Aerial mountain road | Forest under a near-solid navy scrim (no flat area in this photo) | Short band of the road |
| `card-rate-factors` | Resource card 1 | Aerial straight forest road | | |
| `card-deductibles` | Resource card 2 | Waterfront road at sunset | | |
| `card-shopping-around` | Resource card 3 | Couple in their 50s by their car | | |

Optimised output is about 4.8 MB across all sizes and both formats, from roughly 150 MB of originals. A visitor
downloads one size of one format per photo, typically 30–300 KB each. Every non-decorative photo has alt text.

## Verification notes

Checked with a headless Chrome script (Playwright) against the static build, plus visual review of screenshots:

- 375 px and 1440 px: no horizontal overflow on any page; photos scale to their containers; one `<h1>` per page.
- Landing flow: age choice moves focus to ZIP; "12a" and "0213" show the correct errors and do not submit;
  `02134` keeps its leading zero; button is disabled while pending and a second Enter is ignored;
  `?mock_error=1` shows the error, answers are kept, **Try again** succeeds.
- Event log after that run: one `age_selected`, exactly one `comparison_started` (none for the validation failure or
  the request error), both carrying `utm_source`, `utm_campaign`, `click_id`, neither carrying age or ZIP.
- "Change" returns to step 1 with the previous range still selected.
- Attribution: after landing with params, every comparison link on the homepage and article (including the footer)
  carries all three params.
- Mobile menu: opens with focus on the first link, closes on Escape and returns focus to the toggle.
- Coverage explorer: arrow keys, Home and End move selection, and the panel updates.
- Article: unique `<title>` and meta description, one `<h1>`, h2 sections, about 600 words of body copy.
- Navigation: moving between pages lands at the top of the new page, and header jump links (How it works, Coverage)
  land on their sections from any page.
- Visible focus rings on all interactive elements; skip link on every page; all inputs have labels.
- Final calls to action: picking an age on the landing page opens the form's ZIP step with that age set; on the
  homepage it continues to the landing form at the ZIP step.
- Phone field: formats to (555) 555-0123 as you type, digits only, and explains partial numbers.
- Last full re-check against the brief: Dec 3, 2026, 30 automated checks on the live site, all passing.

## AI usage

This project was built with Claude Code (an AI coding assistant) working from the brief. It scaffolded the
project, wrote the components, copy and styles, and wrote this README.
Verification: the build was compiled with TypeScript strict mode, the interactive behaviour was tested with an
automated browser script (results above), and screenshots at both breakpoints were reviewed by eye. Copy was checked
against the brief's rules: no customer counts, partners, testimonials, savings figures, or author credentials.

## Beyond the brief

The brief scopes Task 1 to age → ZIP → mock submission. Within the six-hour budget, this project went further in
scope on purpose, and each addition is logged with its reasoning in [CHANGELOG.md](CHANGELOG.md):

- A full multi-step comparison flow after age and ZIP (`/compare/details/`). The brief's metric and events are unchanged.
- A "simpler way to compare" chart, illustrative example rates, and a hedged-messaging pass.
- A photography pipeline with art-directed crops, and a negative-space logo.

## Time spent

About 6 hours in total, the full budget: 3 hours on Dec 1 and 3 hours on Dec 2. That covers all three pages, the
extended comparison flow, verification and this README. AI assistance (see above) is what made the extra scope fit
in that time.

## Known limitations and next steps

- The results screen shows illustrative coverage ranges, not real quotes. A live version would hand the lead to insurers
  or agents.
- Answers persist in `sessionStorage` for the visit only; closing the tab clears them.
- No automated test suite in the repo. Next: move the verification script into Playwright tests and add unit tests for
  `withAttribution` and ZIP validation.
- No analytics provider. `track()` is the single place to connect one.
- The "Event log" panel is for review and should be removed or gated before real traffic.
- Two article cards are labelled "Coming soon" and have no pages, as the brief allows. Their "Read more" links stay on the page.
- Stock photos are licensed for this project only; originals are git-ignored.
