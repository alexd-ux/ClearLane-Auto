"use client";

import { useRouter } from "next/navigation";
import { track } from "@/lib/analytics";
import { saveAnswers } from "@/lib/answers";
import { withAttribution } from "@/lib/attribution";
import { AGE_PICK_EVENT, AGE_RANGES, ROUTES, type AgeRangeId } from "@/lib/content";
import { useAttribution } from "@/lib/useAttribution";

/**
 * Age range tiles inside a final call to action. Answering a question commits the visitor more than
 * clicking a jump link. On the landing page the pick opens the form's ZIP step; elsewhere it
 * continues to the landing form with the age already chosen.
 */
export function CtaAgePicker({ onLanding = false }: { onLanding?: boolean }) {
  const attribution = useAttribution();
  const router = useRouter();

  const pick = (id: AgeRangeId) => {
    // Same privacy rule as the main form: the event records that a range was picked, not which one.
    track("age_selected", attribution, { step: 1, is_change: false, source: "final_cta" });
    saveAnswers({ age: id });
    if (onLanding) {
      window.dispatchEvent(new CustomEvent<AgeRangeId>(AGE_PICK_EVENT, { detail: id }));
      document.getElementById("start")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      router.push(withAttribution(`${ROUTES.compare}#start`, attribution));
    }
  };

  return (
    <div className="cta-ages" role="group" aria-labelledby="cta-ages-label">
      <p className="cta-ages__label" id="cta-ages-label">
        What’s your age range?
      </p>
      <div className="cta-ages__grid">
        {AGE_RANGES.map((r) => (
          <button key={r.id} type="button" className="cta-age" onClick={() => pick(r.id)}>
            {r.label} <span className="age-option__unit">years</span>
          </button>
        ))}
      </div>
    </div>
  );
}
