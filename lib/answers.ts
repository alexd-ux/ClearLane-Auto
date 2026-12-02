// The visitor's answers, kept in sessionStorage for this visit only so the flow can move
// from the landing page (age + ZIP) to the details page and back without losing anything.
// Answers never go into analytics events.

import type { AgeRangeId } from "./content";

export interface Vehicle {
  year: string;
  make: string;
  model: string;
}

export interface Answers {
  age?: AgeRangeId;
  zip?: string;
  requestId?: string;
  /** Set when age + ZIP were just submitted; the details page shows the success message once, then clears it. */
  justStarted?: boolean;
  vehicles?: Vehicle[];
  /** "yes"/"no" answer to "add another vehicle?" asked after each vehicle. */
  moreVehicles?: string[];
  insured?: "yes" | "no";
  insuredLength?: string;
  record?: string;
  home?: string;
  drivers?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  consent?: boolean;
}

const KEY = "clearlane:answers";

export function loadAnswers(): Answers {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) || "{}") as Answers;
  } catch {
    return {};
  }
}

export function saveAnswers(patch: Partial<Answers>): Answers {
  const next = { ...loadAnswers(), ...patch };
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: the flow still works within the page */
  }
  return next;
}

export function clearAnswers() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
