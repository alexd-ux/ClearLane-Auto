"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { COVERAGE_EXAMPLES } from "@/lib/content";
import { Icons } from "./Illustrations";

/**
 * Tabs pattern (WAI-ARIA): arrow keys move between options, Home/End jump,
 * the selected option is marked with aria-selected and a visible checked style.
 */
/** Pie that fills a third, two thirds or all the way: how much of the picture each example covers. */
function ProtectionPie({ level }: { level: 1 | 2 | 3 }) {
  const r = 10;
  const angle = (level / 3) * 2 * Math.PI;
  const x = 12 + r * Math.sin(angle);
  const y = 12 - r * Math.cos(angle);
  const large = level / 3 > 0.5 ? 1 : 0;
  return (
    <svg className="pie" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <circle cx="12" cy="12" r={r} className="pie__bg" />
      {level === 3 ? (
        <circle cx="12" cy="12" r={r} className="pie__fill" />
      ) : (
        <path d={`M12 12 L12 2 A${r} ${r} 0 ${large} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`} className="pie__fill" />
      )}
      <circle cx="12" cy="12" r={r} className="pie__ring" />
    </svg>
  );
}

export function CoverageExplorer() {
  const [selected, setSelected] = useState(1);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = COVERAGE_EXAMPLES[selected];

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = COVERAGE_EXAMPLES.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = selected === last ? 0 : selected + 1;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = selected === 0 ? last : selected - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      setSelected(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div className="explorer">
      <div className="explorer__tabs" role="tablist" aria-label="Coverage examples" aria-orientation="vertical">
        {COVERAGE_EXAMPLES.map((c, i) => {
          const isSelected = i === selected;
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`cov-tab-${c.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls="cov-panel"
              tabIndex={isSelected ? 0 : -1}
              className="explorer__tab"
              onClick={() => setSelected(i)}
              onKeyDown={onKeyDown}
            >
              <span className="explorer__radio" aria-hidden="true" />
              <span>
                <span className="explorer__name">{c.name}</span>
                <span className="explorer__tagline">{c.tagline}</span>
              </span>
              <span className="visually-hidden">Protection level {c.protection} of 3</span>
              <ProtectionPie level={c.protection} />
            </button>
          );
        })}
      </div>

      <div className="explorer__panel" id="cov-panel" role="tabpanel" aria-labelledby={`cov-tab-${current.id}`} tabIndex={0}>
        <p className="explorer__badge">Educational example, not a policy</p>
        <h3>{current.name}</h3>
        <div className="explorer__cols">
          <div>
            <h4>Typically helps pay for</h4>
            <ul className="icon-list icon-list--yes">
              {current.covers.map((t) => (
                <li key={t}>
                  <Icons.check /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Usually doesn’t cover</h4>
            <ul className="icon-list icon-list--no">
              {current.doesntCover.map((t) => (
                <li key={t}>
                  <Icons.cross /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <dl className="explorer__facts">
          <div>
            <dt>Often considered by</dt>
            <dd>{current.oftenConsideredBy}</dd>
          </div>
          <div>
            <dt>The trade-off</dt>
            <dd>{current.tradeOff}</dd>
          </div>
        </dl>
        <p className="fine-print">
          Coverage names, limits and requirements vary by insurer and state. Most states require a minimum amount of
          liability coverage.
        </p>
      </div>
    </div>
  );
}
