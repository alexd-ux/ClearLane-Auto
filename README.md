# ClearLane Auto

Three connected pages for **ClearLane Auto**, a fictional auto insurance comparison and referral service:
a campaign landing page, a brand homepage, and a blog article. Built with **Next.js (App Router) + TypeScript**,
exported as a fully static site.

> ClearLane Auto is fictional. It is a comparison and referral service, not an insurer. No real data is sent anywhere.

## Setup and run

Requires Node 20+.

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

Try the landing page with campaign parameters:
`/compare/age/?utm_source=demo_ads&utm_campaign=age_test&click_id=abc123`

## Screenshots

| | Mobile (375 px) | Desktop (1440 px) |
| --- | --- | --- |
| Homepage | [home-mobile.png](docs/screenshots/home-mobile.png) | [home-desktop.png](docs/screenshots/home-desktop.png) |
| Campaign landing | [landing-mobile.png](docs/screenshots/landing-mobile.png) | [landing-desktop.png](docs/screenshots/landing-desktop.png) |
| Article | [article-mobile.png](docs/screenshots/article-mobile.png) | [article-desktop.png](docs/screenshots/article-desktop.png) |

Form states (mobile): [ZIP validation](docs/screenshots/landing-mobile-zip-error.png) ·
[request error](docs/screenshots/landing-mobile-request-error.png) ·
[success + event log](docs/screenshots/landing-mobile-success.png)

## Project structure

```
app/
  page.tsx                                   Homepage
  compare/age/page.tsx                       Campaign landing page
  blog/what-affects-your-car-insurance-rate/ Article
  globals.css                                Design tokens + component styles
components/
  ComparisonForm.tsx   Age → ZIP → mock submit (loading / success / error)
  CompareLink.tsx      Link into the flow that carries utm_source, utm_campaign, click_id
  SiteHeader.tsx       Desktop nav + keyboard-accessible mobile menu
  CoverageExplorer.tsx Tabs pattern with arrow-key support
  Accordion.tsx        FAQ accordion (shared by homepage and landing page)
  ArticleCards.tsx     Editorial cards (links or labelled previews)
  DebugPanel.tsx       On-page event log + "make next submission fail" toggle
  StickyCta.tsx, Footer.tsx, Wordmark.tsx, Illustrations.tsx
lib/
  attribution.ts       Capture / persist / append campaign params
  analytics.ts         Mock event tracking (console + in-memory)
  mockSubmit.ts        Simulated async request with error triggers
  content.ts           Routes, age ranges, FAQs, coverage examples, articles
```

## How the key behaviours work

### Age → ZIP flow
- Six non-overlapping ranges: 18–24, 25–34, 35–44, 45–54, 55–64, 65+.
- Choosing a range moves to the ZIP step, moves focus to the ZIP field, and shows the chosen range in a chip with a
  **Change** button. Going back keeps the choice highlighted (`aria-pressed`) and the ZIP value is kept too.
- ZIP is a text input with `inputMode="numeric"` so leading zeros (e.g. `02134`) are preserved. Validation runs on
  submit and on blur, with specific messages for empty, non-numeric and wrong-length input, wired with
  `aria-invalid` and `aria-describedby`. Enter submits.

### Mock submission
- `submitComparison()` waits ~1.4 s, then resolves or rejects.
- While pending, the button is disabled, shows a spinner, the form is `aria-busy`, and a ref guard blocks repeated
  clicks or Enter presses.
- On error, an alert explains that answers are saved; the button becomes **Try again** and resubmits the same answers.

### How to trigger the mock error
Any of these:
1. Add `?mock_error=1` to the landing page URL. The **first** submission fails; **Try again** succeeds.
2. Tick **Make next submission fail** in the **Event log** panel (bottom-left on desktop; add `?debug=1` to show it on mobile).
3. Enter ZIP `00000`, which always fails (simulates a service outage).

### Attribution
`utm_source`, `utm_campaign` and `click_id` are read from the entry URL, stored in `sessionStorage` for the visit,
and appended to every comparison link (`CompareLink`) on all three pages, including the footer. They are included in
the mock submission payload (`attribution` field) and in every analytics event. URL values override stored ones.

### Events
- `age_selected` fires each time a range is chosen (`is_change` tells first choice from a change).
- `comparison_started` fires **only** after a successful mock submission. Validation failures and request errors do not fire it.
- Events go to the browser console (`[analytics] …`) and the on-page Event log.
- **Privacy:** events never include the age range or ZIP. They carry page, attribution params, step, and request id only.
  The answers appear only in the mock submission payload (logged as `[mock submit] payload`).

## Task 1: Conversion hypothesis

**Primary metric:** successful comparison starts ÷ campaign landing-page visits.

| # | Change | Friction it addresses | Expected effect |
| --- | --- | --- | --- |
| 1 | **The form is the hero.** Headline matches the ad ("Compare auto insurance options for your age."), and the age picker sits beside it on desktop and directly under it on mobile, with large one-tap buttons. | Visitors arriving from the ad have to hunt for where to start, and small dropdowns are fiddly on phones. | More visitors make a first selection. Expect the biggest lift in age-selection rate on mobile. |
| 2 | **One question at a time, with a visible 2-step progress bar** and the chosen age kept in an editable chip. | An unknown-length form feels like effort. Fear of making a mistake causes hesitation. | Higher completion from age selection to ZIP submit, because the end is visible and errors are easy to fix. |
| 3 | **Reassurance and honest recovery at the point of action.** "Free, no phone number or email needed to start," clear ZIP error messages, and a retry that keeps answers. | Worry about spam calls and cost; losing input on an error causes drop-off. | Fewer abandons at the ZIP step and after errors. |

**How I would test it:** a 50/50 A/B split of paid traffic from the same ad set between the current page and this
variation, randomised per visitor and held for a pre-set sample size (calculated from the baseline rate and a minimum
detectable effect) instead of stopping when results look good. Segment by device, since most of the effect is expected on mobile.
Watch the funnel steps (visit → age_selected → comparison_started) to see where the lift comes from.

**Downstream quality metric:** the share of started comparisons that go on to a **completed quote request with an
insurer** (or a referral accepted). This guards against a variation that only produces more low-intent starts.

## Task 2: Reference choices

Two ideas adapted from the approachable-insurance references (adapted to ClearLane's own colours, wordmark and copy):

1. **One question at a time, with big friendly answer buttons** (the conversational sign-up style Lemonade is known
   for). ClearLane's audience is 35–65 and may find insurance confusing. One question per step with large tap targets
   lowers the reading and dexterity load and makes progress feel quick.
2. **"What's covered / what's not" in plain words with clear check and cross marks** (the plain-language coverage
   explanations both brands use). In the coverage explorer, each example lists what it typically pays for, what it
   usually doesn't, who often considers it, and the trade-off. This builds understanding without pretending to be a quote.

**How the homepage and landing page differ:** the landing page serves visitors who already clicked an ad with a single
intent, so it uses a minimal header with no navigation, puts the form first, and keeps every section pointed back to the
form. The homepage serves visitors who don't know ClearLane yet. It has full navigation and puts explanation first
(how it works, coverage explorer, reasons to compare, resources), with "Compare my options" always available but not forced.

## Design notes

- **Palette:** warm white `#FBF8F3`, navy `#14213D` text, teal `#0F7B7D` for actions (meets WCAG AA on white and warm
  white), a brighter teal and a soft sun yellow for illustration only.
- **Type:** Figtree, a rounded geometric sans that feels friendly without being childish. One type scale for all pages.
- **Illustrations:** original inline SVGs (a road splitting into three lanes, dials for rating factors), so they scale
  cleanly and need no image hosting.
- **Reused components:** `CompareLink`, `Accordion`, `ArticleCards`, `Footer`, `Wordmark`, the step cards, buttons, callouts.

## Verification notes

Checked with a headless Chrome script (Playwright) against the static build, plus visual review of screenshots:

- 375 px and 1440 px: no horizontal overflow on any page; illustrations scale to their containers.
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
- Article: unique `<title>` and meta description, one `<h1>`, h2 sections, ~580 words of body copy.
- Visible focus rings on all interactive elements; skip link on every page; all inputs have labels.

## AI usage

This project was built with Claude Code (an AI coding assistant) working from the brief. It scaffolded the
project, wrote the components, copy and styles, and wrote this README.
Verification: the build was compiled with TypeScript strict mode, the interactive behaviour was tested with an
automated browser script (results above), and screenshots at both breakpoints were reviewed by eye. Copy was checked
against the brief's rules: no customer counts, partners, testimonials, savings figures, or author credentials.

## Time spent

_To fill in._

## Known limitations and next steps

- No real results screen after a successful start. Next: a results step with clearly labelled illustrative options.
- Answers are kept in memory only; a page refresh resets the form. Next: persist answers in `sessionStorage`.
- No automated test suite in the repo. Next: move the verification script into Playwright tests and add unit tests for
  `withAttribution` and ZIP validation.
- No analytics provider. `track()` is the single place to connect one.
- The "Event log" panel is for review and should be removed or gated before real traffic.
- Article related cards are previews without pages, as the brief allows.
