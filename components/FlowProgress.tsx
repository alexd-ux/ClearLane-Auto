/**
 * Progress bar for the whole comparison flow, shared by the landing form and the details page.
 * Each section is labelled on the bar itself and fills smoothly as its questions are answered,
 * so the bar moves on every screen (no "Step 2 of 5" text that stays put across several questions).
 */

export const FLOW_SECTIONS = ["About you", "Vehicle", "Coverage", "Driver", "Contact"] as const;

/** `fills` = 0–1 per section. `current` = index of the section being answered. */
export function FlowProgress({ fills, current }: { fills: number[]; current: number }) {
  const done = fills.reduce((a, b) => a + b, 0);
  const pct = Math.round((done / FLOW_SECTIONS.length) * 100);
  return (
    <div className="flow-progress">
      <ol className="flow-progress__list" aria-hidden="true">
        {FLOW_SECTIONS.map((label, i) => (
          <li key={label} className={i === current ? "is-current" : i < current ? "is-done" : undefined}>
            <span className="flow-progress__track">
              <span className="flow-progress__fill" style={{ width: `${Math.round((fills[i] ?? 0) * 100)}%` }} />
            </span>
            <span className="flow-progress__label">{label}</span>
          </li>
        ))}
      </ol>
      <p className="visually-hidden">
        {FLOW_SECTIONS[current]}, {pct}% complete
      </p>
    </div>
  );
}
