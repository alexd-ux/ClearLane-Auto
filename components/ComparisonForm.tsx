"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { AGE_RANGES, LOWEST_EXAMPLE_RATE, type AgeRangeId } from "@/lib/content";
import { submitComparison } from "@/lib/mockSubmit";
import { useAttribution } from "@/lib/useAttribution";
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
      focusNext.current = "result";
      setStatus("success");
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

  if (status === "success") {
    return (
      <div className="form-card" id="start">
        <div className="form-result" ref={resultRef} tabIndex={-1} aria-live="polite">
          <div className="form-result__icon" aria-hidden="true">
            <Icons.check />
          </div>
          <h2 className="form-card__title">Your comparison has started</h2>
          <p>
            Thanks! We’re matching options for drivers aged <strong>{ageLabel}</strong> near <strong>{zip}</strong>. Next,
            you’ll see a short list of options to review at your own pace.
          </p>
          <dl className="form-result__meta">
            <div>
              <dt>Reference</dt>
              <dd>{requestId}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn--ghost" onClick={startOver}>
            Start a new comparison
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-card" id="start">
      <div className="form-card__progress" aria-hidden="true">
        <span className={`form-card__dot${step === "age" ? " is-active" : " is-done"}`} />
        <span className={`form-card__dot${step === "zip" ? " is-active" : ""}`} />
      </div>
      <p className="form-card__step">Step {step === "age" ? 1 : 2} of 2</p>

      {step === "age" ? (
        <div role="group" aria-labelledby={ids.age}>
          <p className="form-card__kicker">Compare auto insurance by age</p>
          <h2 className="form-card__title" id={ids.age} ref={ageHeadingRef} tabIndex={-1}>
            What’s your age range?
          </h2>
          <p className="form-card__price">
            Example rates from <strong>${LOWEST_EXAMPLE_RATE}/mo</strong>
            <a href="#example-rates" className="form-card__asterisk" aria-label="About these illustrative example rates">
              *
            </a>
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
                <span className="age-option__label">{range.label}</span>
                <span className="age-option__arrow" aria-hidden="true">
                  <Icons.arrow />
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
          <p className="form-card__kicker">Last step</p>
          <h2 className="form-card__title">
            <label htmlFor={ids.zip}>Where do you keep your car?</label>
          </h2>
          <p className="form-card__hint" id={ids.zipHint}>
            Enter your 5-digit ZIP code. Prices and options vary by location.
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

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" /> Finding your options…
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
            <Icons.lock /> Free to compare. No phone number or email needed to start.
          </p>
        </form>
      )}
    </div>
  );
}
