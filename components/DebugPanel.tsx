"use client";

import { useEffect, useState } from "react";
import { getEvents, subscribe, type TrackedEvent } from "@/lib/analytics";
import { getForceNextFailure, setForceNextFailure } from "@/lib/mockSubmit";
import { useAttribution } from "@/lib/useAttribution";

/** Collapsible on-page event log for reviewers: shows attribution, fired events and an error toggle. */
export function DebugPanel() {
  const attribution = useAttribution();
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  const [open, setOpen] = useState(false);
  const [failNext, setFailNext] = useState(false);
  const [forced, setForced] = useState(false); // ?debug=1 shows the panel on small screens too

  useEffect(() => {
    setEvents(getEvents());
    setFailNext(getForceNextFailure());
    setForced(new URLSearchParams(window.location.search).get("debug") === "1");
    return subscribe(() => {
      setEvents(getEvents());
      setFailNext(getForceNextFailure());
    });
  }, []);

  const keys = Object.keys(attribution) as (keyof typeof attribution)[];

  return (
    <aside className={`debug${open ? " is-open" : ""}${forced ? " is-forced" : ""}`} aria-label="Demo event log">
      <button type="button" className="debug__toggle" aria-expanded={open} aria-controls="debug-body" onClick={() => setOpen((v) => !v)}>
        Event log ({events.length})
      </button>
      <div id="debug-body" className="debug__body" hidden={!open}>
        <p className="debug__label">Attribution carried</p>
        {keys.length ? (
          <ul className="debug__list">
            {keys.map((k) => (
              <li key={k}>
                <code>{k}</code> = {attribution[k]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="debug__empty">None. Try ?utm_source=demo&amp;utm_campaign=age&amp;click_id=abc123</p>
        )}
        <label className="debug__check">
          <input
            type="checkbox"
            checked={failNext}
            onChange={(e) => {
              setForceNextFailure(e.target.checked);
              setFailNext(e.target.checked);
            }}
          />
          Make next submission fail
        </label>
        <p className="debug__label">Events</p>
        {events.length ? (
          <ol className="debug__list">
            {events.map((ev, i) => (
              <li key={i}>
                <strong>{ev.name}</strong> <span className="debug__time">{ev.timestamp.slice(11, 19)}</span>
                <pre>{JSON.stringify(ev.properties, null, 1)}</pre>
              </li>
            ))}
          </ol>
        ) : (
          <p className="debug__empty">No events yet.</p>
        )}
      </div>
    </aside>
  );
}
