// Simulated comparison request. No network call is made.
//
// How to trigger the error state (documented in the README):
//   1. Add ?mock_error=1 to the landing page URL. The FIRST submission fails,
//      and pressing "Try again" succeeds, so you can test recovery.
//   2. Or tick "Make next submission fail" in the event-log panel.
//   3. Or enter ZIP code 00000, which always fails (a "service unavailable" case).

import type { Attribution } from "./attribution";
import type { AgeRangeId } from "./content";

export interface ComparisonPayload {
  age_range: AgeRangeId;
  zip: string;
  attribution: Attribution;
  submitted_at: string;
}

export interface ComparisonResponse {
  request_id: string;
}

export class MockSubmitError extends Error {}

let forceNextFailure = false;
let urlFailureConsumed = false;

export function setForceNextFailure(value: boolean) {
  forceNextFailure = value;
}
export function getForceNextFailure() {
  return forceNextFailure;
}

function shouldFail(payload: ComparisonPayload): boolean {
  if (payload.zip === "00000") return true;
  if (forceNextFailure) {
    forceNextFailure = false;
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get("mock_error") === "1" && !urlFailureConsumed) {
    urlFailureConsumed = true;
    return true;
  }
  return false;
}

export async function submitComparison(payload: ComparisonPayload, delayMs = 1400): Promise<ComparisonResponse> {
  // eslint-disable-next-line no-console
  console.log("[mock submit] payload", payload);
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  if (shouldFail(payload)) {
    throw new MockSubmitError("We couldn't reach our comparison service.");
  }
  return { request_id: `CL-${Math.random().toString(36).slice(2, 8).toUpperCase()}` };
}

export interface DetailsPayload {
  request_id?: string;
  answers: Record<string, unknown>;
  attribution: Attribution;
  submitted_at: string;
}

/** Simulated final submission of the details flow. To test the error state, tick "Make next submission fail" in the ?debug=1 panel. */
export async function submitDetails(payload: DetailsPayload, delayMs = 1400): Promise<ComparisonResponse> {
  // eslint-disable-next-line no-console
  console.log("[mock submit] details payload", payload);
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  if (forceNextFailure) {
    forceNextFailure = false;
    throw new MockSubmitError("We couldn't reach our comparison service.");
  }
  return { request_id: payload.request_id ?? `CL-${Math.random().toString(36).slice(2, 8).toUpperCase()}` };
}
