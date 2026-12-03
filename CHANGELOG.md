# Changelog

Every change to the ClearLane Auto build, newest first. Each entry says what changed, what it optimizes, and why.

Live site: https://alexd-ux.github.io/ClearLane-Auto/

## Revision 23 — Final time spent (Dec 3, 2026)

- **What changed:** README "Time spent" updated to the final total: about 6 hours (3 on Dec 1, 3 on Dec 2).
- **Optimizes:** Submission accuracy.
- **Why:** The earlier figure (about 3 of 6 hours) was a mid-project count.

## Revision 22 — README refresh (Dec 3, 2026)

- **What changed:** Screenshots now show inline in the README; the live link and changelog sit as a list at the top;
  the project structure lists every current file; the time-callout wording and verification notes match the site;
  Node requirement set to 20.9+ (Next.js 16's minimum); conversion change 2 reworded (the progress bar starts after
  ZIP); "How I would test it" and the quality metric rewritten in plain language; screenshots re-taken.
- **Optimizes:** Reviewer experience.
- **Why:** A fresh-clone check found the README accurate to run but partly behind the latest revisions.

## Revision 21 — Mobile results and phone formatting (Dec 3, 2026)

- **What changed:** The results screen shows "Completed" in green beside the checkmark. The results buttons stack on
  phones, so "Start a new comparison" no longer runs off the screen. The phone field formats as you type to
  (555) 555-0123, keeps digits only (max 10, a leading US "1" is dropped), opens the phone keypad, shows a format hint,
  and explains any error ("Enter all 10 digits, like (555) 555-0123, or leave it blank.").
- **Optimizes:** Clarity on completion, mobile usability, valid lead data.
- **Why:** The checkmark alone didn't say what happened; the results buttons were forced onto one line and overflowed;
  the phone field accepted any text.

## Revision 20 — Exit goes to the compare page (Dec 2, 2026)

- **What changed:** The form header's "Exit" button returns to the compare landing page (`/compare/age/`), keeping
  `utm_source`, `utm_campaign` and `click_id`, instead of the homepage. The logo still links home.
- **Optimizes:** Recovery and attribution.
- **Why:** People leaving the form are still in the comparison journey; sending them home drops that context.

## Revision 19 — "Coming soon" on unbuilt articles (Dec 2, 2026)

- **What changed:** The two resource cards without an article page are tagged "Coming soon" instead of "Preview".
- **Optimizes:** Reads naturally to visitors while still telling reviewers the article isn't built.
- **Why:** "Preview" looked odd; the brief allows extra articles as labelled previews, and "Coming soon" is that label.

## Revision 18 — Full brief re-check (Dec 2, 2026)

- **What changed:** Re-ran every brief requirement as 30 automated checks against the current build; all pass. README
  verification notes and the age-flow section updated (photos, final-CTA age tiles, re-check date).
- **Optimizes:** Submission confidence.
- **Why:** Many changes since the last check; the README must describe the site as it is.

## Revision 17 — Comparison angles and FAQ (Dec 2, 2026)

- **What changed:** The homepage "Why compare?" section is now headed "Same driver, same car, different prices." with
  four new cards: "Your rate drifts even when you don't", "Life changes move the number", "Discounts aren't automatic"
  and "Answer once, compare more". The landing FAQ is renamed "Straight answers before you start" and adds "How long
  does it take?" and "What happens to my information?". The change log moved into this file.
- **Optimizes:** The reason to compare at all; trust right before people start.
- **Why:** These angles from the reference sites are about the act of comparing, so they fit a comparison service.
  "Many carriers" was rephrased to avoid implying a carrier network we can't claim.

## Revision 16 — Simpler landing form, age tiles in the final CTAs (Dec 2, 2026)

- **What changed:** The ad headline "Compare auto insurance options for your age." is the form's title and the page's
  main heading. "Rates starting at $109/mo" moved above the form card with "*Illustrative example, not a quote" beside
  it. Age tiles read "18–24 years". No eyebrow or progress bar in the first phase. The ZIP step is just "Enter your ZIP
  code" / "Options may vary by location." The time line reads "About 2 mins to complete". Final calls to action on the
  landing page and homepage show the six age tiles instead of a button.
- **Optimizes:** Message match with the ad, focus, age-selection rate.
- **Why:** Less text inside the form, and answering a question at the bottom of the page commits people more than a
  jump link. "Rates" rather than "plans", because "plans" sounds like policies we sell.

## Revision 15 — Focused form header, no in-between frame (Dec 2, 2026)

- **What changed:** The form page uses a logo-plus-"Exit" header with no navigation. After submitting age and ZIP, the
  page goes straight to the first vehicle question, where a "Your comparison has started" banner is the success state.
  The empty card that flashed while answers loaded is gone.
- **Optimizes:** Form completion, smoothness.
- **Why:** Nav links invite people to leave mid-form, and the 1.2-second success card plus the empty loading card read
  as a glitch. The brief still gets its success state.

## Revision 14 — What we avoided from Lemonade (Dec 2, 2026)

- **What changed:** The README notes four problems in Lemonade's questionnaire (hard to go back, no clear exit, tiny
  menu icon, overly personal questions) and how ClearLane's flow avoids each.
- **Optimizes:** Reviewer clarity.
- **Why:** Shows the references were weighed critically, not copied.

## Revision 13 — Email verification test idea (Dec 2, 2026)

- **What changed:** Corgi's 6-digit email code step is added to the README as a lead-quality test idea. It is not built.
- **Optimizes:** Lead quality.
- **Why:** It filters bots and junk emails but costs some completion, so it should be tested before it's built.

## Revision 12 — Time callout and reference credits (Dec 2, 2026)

- **What changed:** "Compare options in about 2 minutes" callouts on the form, landing hero, final CTA and homepage
  hero. The README credits two Lemonade patterns and explains why most reference persuasion doesn't transfer.
- **Optimizes:** Perceived effort; honesty.
- **Why:** Lemonade's speed promise works, but we can only promise speed of comparing.

## Revision 11 — Comparison chart width (Dec 2, 2026)

- **What changed:** "A simpler way to compare" spans the full content width with equal comparison columns.
  README "Time spent" filled in (about 3 of 6 hours).
- **Optimizes:** Visual balance.
- **Why:** The chart was capped at 980px and stopped short of the frame.

## Revision 10 — README fixes (Dec 2, 2026)

- **What changed:** Conversion hypotheses and limitations updated to match the current site; "Beyond the brief"
  section added; one chart cell softened to "Varies".
- **Optimizes:** Submission accuracy, claim safety.
- **Why:** The requirements check found outdated README lines, and one chart cell generalised about competitors.

## Revision 9 — Coverage section reframed, legal links (Dec 2, 2026)

- **What changed:** The coverage explorer became "Know what you have before you compare" (usually covers, gaps to
  watch, when it may be worth comparing, compare like for like). Placeholder Privacy policy and Terms links added.
- **Optimizes:** Relevance to a comparison service, trust.
- **Why:** ClearLane doesn't sell coverage, so the section helps people judge their own policy.

## Revision 8 — Step numbers, phone hint, coverage pies (Dec 2, 2026)

- **What changed:** Step cards show numbers instead of icons; the phone hint was removed; coverage tiles use pie icons.
- **Optimizes:** Clarity.
- **Why:** The icons added no meaning, and the signal bars looked like phone reception.

## Revision 7 — Flow trim, logo and CTA polish (Dec 2, 2026)

- **What changed:** Fewer, lead-qualifying questions; a labelled progress bar; a model picker; Back beside Continue;
  a negative-space logo; photo CTAs; a fix for the gradient seam on buttons.
- **Optimizes:** Completion rate, polish.
- **Why:** Fewer screens mean fewer drop-offs, and "Step 2 of 5" felt stuck across screens.

## Revision 6 — Full comparison flow (Dec 2, 2026)

- **What changed:** A one-question-per-screen details flow after age and ZIP, ending in a summary.
- **Optimizes:** Lead completeness.
- **Why:** A real comparison needs vehicle, coverage and contact details.

## Revision 5 — Copy pass (Dec 2, 2026)

- **What changed:** Comparison-service framing, hedged savings language, "Illustrative" next to every price.
- **Optimizes:** Trust, compliance with the brief.
- **Why:** Some lines sounded like an insurer making an offer.

## Revision 4 — Comparison chart (Dec 2, 2026)

- **What changed:** "A simpler way to compare" chart with generic competitor columns.
- **Optimizes:** Conversion (a reason to use ClearLane).
- **Why:** Comparison charts have converted well for similar clients; generic columns avoid unverified claims.

## Revision 3 — Full-bleed photo heroes (Dec 2, 2026)

- **What changed:** Photo heroes with text over flat areas and separate phone crops.
- **Optimizes:** Visual impact, readability on mobile.
- **Why:** Text over busy photo areas is hard to read.

## Revision 2 — Optimised photography (Dec 2, 2026)

- **What changed:** Stock photos processed into responsive WebP and JPEG sizes.
- **Optimizes:** Page speed, credibility.
- **Why:** Originals were 2.5–25 MB each, and a static site can't resize images on request.

## Revision 1 — First review (Dec 2, 2026)

- **What changed:** Nav scroll fix, shared header, brighter teal, button glow, form context, example rates, photo
  slots, Read more links, demo labels removed, favicon.
- **Optimizes:** Usability, visual appeal, conversion.
- **Why:** The pages felt dull, navigation opened mid-page, and the form asked for age without context.

## Initial build (Dec 1, 2026)

- Three pages (campaign landing page, homepage, blog article) in Next.js + TypeScript, static export, mock submission
  and analytics, README answers for the brief.
