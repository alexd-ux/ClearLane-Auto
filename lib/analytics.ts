// Mock analytics. Events are logged to the console and kept in memory so the
// on-page debug panel can show them. Nothing leaves the browser.
//
// Privacy rule: events never carry the visitor's answers (age range, ZIP code).
// They carry only the event name, attribution params and non-personal metadata.

import type { Attribution } from "./attribution";

export type EventName = "age_selected" | "comparison_started" | "details_step_completed" | "details_completed";

export interface TrackedEvent {
  name: EventName;
  timestamp: string;
  properties: Record<string, string | number | boolean | undefined>;
}

const EVENT_BUS = "clearlane:analytics";
const log: TrackedEvent[] = [];

export function track(name: EventName, attribution: Attribution, extra: Record<string, string | number | boolean> = {}) {
  const event: TrackedEvent = {
    name,
    timestamp: new Date().toISOString(),
    properties: { page: typeof window !== "undefined" ? window.location.pathname : "", ...attribution, ...extra },
  };
  log.push(event);
  // eslint-disable-next-line no-console
  console.log(`[analytics] ${name}`, event.properties);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<TrackedEvent>(EVENT_BUS, { detail: event }));
  }
}

export function getEvents(): TrackedEvent[] {
  return [...log];
}

export function subscribe(listener: (event: TrackedEvent) => void): () => void {
  const handler = (e: Event) => listener((e as CustomEvent<TrackedEvent>).detail);
  window.addEventListener(EVENT_BUS, handler);
  return () => window.removeEventListener(EVENT_BUS, handler);
}
