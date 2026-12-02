"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { loadAnswers, saveAnswers } from "@/lib/answers";
import { withAttribution } from "@/lib/attribution";
import { AGE_PICK_EVENT, AGE_RANGES, ROUTES, type AgeRangeId } from "@/lib/content";
import { submitComparison } from "@/lib/mockSubmit";
import { useAttribution } from "@/lib/useAttribution";
import { PlaceholderLink } from "./PlaceholderLink";
import { Icons } from "./Illustrations";

type Step = "age" | "zip";
type Status = "idle" | "submitting" | "success" | "error";

const ZIP_PATTERN = /^\d{5}$/;

function zipError(value: string): string | null {
  if (value.trim() === "") return "Enter your 5-digit ZIP code.";
  if (!/^\d*$/.test(value.trim())) return "ZIP codes use numbers only. Example: 02134.";
  if (!ZIP_PATTERN.test(value.trim())) return "ZIP codes have exactly 5 digits. Example: 02134.";
  return null;
}

export function ComparisonForm() {
  const attribution = useAttribution();
  const [step, setStep] = useState<Step>("age");
  const [age, setAge] = useState<AgeRangeId | null>(null);
  const [zip, setZip] = useState("");
  const [showZipError, setShowZipError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [requestId, setRequestId] = useState<string | null>(null);
  const pending = useRef(false);
  const router = useRouter();

  // Coming back from the details page: restore the saved age and ZIP and reopen the ZIP step.
  useEffect(() => {
    const saved = loadAnswers();
    if (saved.age) {
      setAge(saved.age);
      setZip(saved.zip ?? "");
      setStep("zip");
    }
  }, []);

  // An age picked in a final call to action further down the page opens the ZIP step here.
  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<AgeRangeId>).detail;
      setAge(id);
      setStatus("idle");
      focusNext.current = "zip";
      setStep("zip");
    };
    window.addEventListener(AGE_PICK_EVENT, onPick);
    return () => window.removeEventListener(AGE_PICK_EVENT, onPick);
  }, []);

  const zipInputRef = useRef<HTMLInputElement>(null);
  const ageHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef<"zip" | "age" | "result" | "error" | null>(null);
  const ids = { age: useId(), zip: useId(), zipHint: useId(), zipErr: useId() };

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "zip") zipInputRef.current?.focus();
    if (target === "age") ageHeadingRef.current?.focus();
    if (target === "result") resultRef.current?.focus();
    if (target === "error") errorRef.current?.focus();
  }, [step, status]);

  const selectAge = (id: AgeRangeId) => {
    const isChange = age !== null;
    setAge(id);
    // Personal answers stay out of analytics: we log that a selection happened, not which range.
    track("age_selected", attribution, { step: 1, is_change: isChange });
    focusNext.current = "zip";
    setStep("zip");
  };

  const goBack = () => {
    if (status === "submitting") return;
    setStatus("idle");
    focusNext.current = "age";
    setStep("age");
  };

  const currentZipError = zipError(zip);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (pending.current || !age) return; // blocks repeated clicks/Enter presses while a request is in flight
    if (currentZipError) {
      setShowZipError(true);
      zipInputRef.current?.focus();
      return; // validation failures never fire comparison_started
    }
    pending.current = true;
    setStatus("submitting");
    try {
      const res = await submitComparison({
        age_range: age,
        zip: zip.trim(),
        attribution,
        submitted_at: new Date().toISOString(),
      });
      setRequestId(res.request_id);
      track("comparison_started", attribution, { request_id: res.request_id });
      // justStarted tells the next page to show the success confirmation above the first question.
      saveAnswers({ age, zip: zip.trim(), requestId: res.request_id, justStarted: true });
      setStatus("success");
      // Go straight on: the success state is shown on the next screen, so there's no in-between frame.
      router.push(withAttribution(ROUTES.details, attribution));
    } catch {
      focusNext.current = "error";
      setStatus("error"); // answers stay in state so "Try again" resubmits them unchanged
    } finally {
      pending.current = false;
    }
  };

  const startOver = () => {
    setAge(null);
    setZip("");
    setShowZipError(false);
    setRequestId(null);
    setStatus("idle");
    focusNext.current = "age";
    setStep("age");
  };

  const ageLabel = AGE_RANGES.find((a) => a.id === age)?.label;
  const submitting = status === "submitting";

  return (
    <div className="form-card" id="start">
      {/* The page's main heading: matches the ad, and stays on both steps of the form. */}
      <h1 className="form-card__title form-card__title--lead" id={ids.age} ref={ageHeadingRef} tabIndex={-1}>
        Compare auto insurance options for your age.
      </h1>
      {step === "age" ? (
        <div role="group" aria-labelledby={ids.age}>
          <p className="time-chip">
            <Icons.clock /> Choose your age range. About 2 minutes in total.
          </p>
          <div className="age-grid">
            {AGE_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                className="age-option"
                aria-pressed={age === range.id}
                onClick={() => selectAge(range.id)}
              >
                <span className="choice__dot" aria-hidden="true" />
                <span className="age-option__label">
                  {range.label} <span className="age-option__unit">years</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate aria-busy={submitting}>
          <div className="answer-chip">
            <span>
              Age range: <strong>{ageLabel}</strong>
            </span>
            <button type="button" className="link-button" onClick={goBack} disabled={submitting}>
              Change<span className="visually-hidden"> age range</span>
            </button>
          </div>
          <h2 className="form-card__title form-card__title--step">
            <label htmlFor={ids.zip}>Enter your ZIP code</label>
          </h2>
          <p className="form-card__hint" id={ids.zipHint}>
            Options may vary by location.
          </p>
          <input
            ref={zipInputRef}
            id={ids.zip}
            name="zip"
            className={`input${showZipError && currentZipError ? " input--error" : ""}`}
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            placeholder="ZIP code"
            value={zip}
            disabled={submitting}
            aria-invalid={showZipError && !!currentZipError}
            aria-describedby={`${ids.zipHint}${showZipError && currentZipError ? ` ${ids.zipErr}` : ""}`}
            onChange={(e) => {
              setZip(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            onBlur={() => {
              if (zip !== "") setShowZipError(true);
            }}
          />
          {showZipError && currentZipError && (
            <p className="field-error" id={ids.zipErr} role="alert">
              {currentZipError}
            </p>
          )}

          {status === "error" && (
            <div className="form-alert" role="alert" ref={errorRef} tabIndex={-1}>
              <strong>We couldn’t start your comparison.</strong>
              <span> Your answers are saved. Please try again.</span>
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting || status === "success"}>
            {submitting || status === "success" ? (
              <>
                <span className="spinner" aria-hidden="true" /> Starting your comparison…
              </>
            ) : status === "error" ? (
              "Try again"
            ) : (
              "Compare my options"
            )}
          </button>
          <p className="visually-hidden" aria-live="polite">
            {submitting ? "Submitting, please wait." : ""}
          </p>
          <p className="fine-print form-card__privacy">
            <Icons.lock /> Free to compare. No phone or email needed to start. ClearLane is a comparison service, not an insurer.{" "}
            <PlaceholderLink>Privacy policy</PlaceholderLink>
          </p>
        </form>
      )}
    </div>
  );
}
