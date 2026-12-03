"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { track } from "@/lib/analytics";
import { clearAnswers, loadAnswers, saveAnswers, type Answers, type Vehicle } from "@/lib/answers";
import { withAttribution } from "@/lib/attribution";
import { AGE_RANGES, ROUTES } from "@/lib/content";
import { submitDetails } from "@/lib/mockSubmit";
import { useAttribution } from "@/lib/useAttribution";
import { FlowProgress, FLOW_SECTIONS } from "./FlowProgress";
import { PlaceholderLink } from "./PlaceholderLink";
import { Icons } from "./Illustrations";

/**
 * The rest of the comparison, after age + ZIP (which happen on the landing page and fire
 * comparison_started). One question per screen, trimmed to the questions that qualify a lead:
 * vehicle (year, make, model), whether they're insured now, driving record, home ownership, contact.
 *
 * Design rule: things you ANSWER (choice tiles with a radio dot, dropdowns, text fields) look
 * nothing like things that MOVE you through the form (the gradient "Continue" pill and the
 * "Back" text link). Choice tiles are real radio buttons, so arrow keys work.
 */

type StepId = "vyear" | "vmake" | "vmodel" | "insured" | "record" | "home" | "contact";

interface Position {
  id: StepId;
  vehicle: number;
}

/** Question order and the progress-bar section each belongs to (0 = About you, done on the landing page). */
const ORDER: StepId[] = ["vyear", "vmake", "vmodel", "insured", "record", "home", "contact"];
const SECTION_OF: Record<StepId, number> = { vyear: 1, vmake: 1, vmodel: 1, insured: 2, record: 3, home: 3, contact: 4 };

function progressFills(step: StepId | "done"): number[] {
  const fills = [1, 0, 0, 0, 0];
  if (step === "done") return [1, 1, 1, 1, 1];
  const idx = ORDER.indexOf(step);
  for (let sec = 1; sec < FLOW_SECTIONS.length; sec++) {
    const inSec = ORDER.filter((id) => SECTION_OF[id] === sec);
    const answered = inSec.filter((id) => ORDER.indexOf(id) < idx).length;
    fills[sec] = answered / inSec.length;
  }
  return fills;
}

const YEARS = Array.from({ length: 2027 - 1995 + 1 }, (_, i) => String(2027 - i)).concat("1994 or older");
const MAKES = ["Chevrolet", "Ford", "Honda", "Hyundai", "Jeep", "Kia", "Nissan", "Subaru", "Toyota", "Other"];

/** Popular models per make, so most people can tap instead of type. "Other" opens a text field. */
const MODELS: Record<string, string[]> = {
  Chevrolet: ["Equinox", "Malibu", "Silverado", "Tahoe", "Traverse", "Trax"],
  Ford: ["Escape", "Explorer", "F-150", "Focus", "Fusion", "Mustang"],
  Honda: ["Accord", "Civic", "CR-V", "HR-V", "Odyssey", "Pilot"],
  Hyundai: ["Elantra", "Kona", "Santa Fe", "Sonata", "Tucson"],
  Jeep: ["Cherokee", "Compass", "Grand Cherokee", "Wrangler"],
  Kia: ["Forte", "Optima / K5", "Sorento", "Soul", "Sportage", "Telluride"],
  Nissan: ["Altima", "Frontier", "Pathfinder", "Rogue", "Sentra"],
  Subaru: ["Crosstrek", "Forester", "Impreza", "Outback"],
  Toyota: ["Camry", "Corolla", "Highlander", "RAV4", "Tacoma", "Tundra"],
};
const OTHER_MODEL = "__other__";

interface Option {
  value: string;
  label: string;
  hint?: string;
}

const CHOICES: Partial<Record<StepId, Option[]>> = {
  insured: [
    { value: "yes", label: "Yes, I’m insured now" },
    { value: "no", label: "No, not right now" },
  ],
  record: [
    { value: "none", label: "None" },
    { value: "one", label: "One" },
    { value: "two-plus", label: "Two or more" },
  ],
  home: [
    { value: "own", label: "I own my home" },
    { value: "rent", label: "I rent" },
    { value: "other", label: "Something else" },
  ],
};

/** Formats as the visitor types: digits only (a leading US 1 is dropped), max 10, shown as (555) 555-0123. */
function formatPhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("1")) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length === 0) return "";
  if (d.length < 4) return `(${d}`;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ---------- Small building blocks ----------

function ChoiceTiles({
  name,
  options,
  value,
  onChange,
  labelledBy,
  error,
}: {
  name: string;
  options: Option[];
  value?: string;
  onChange: (v: string) => void;
  labelledBy: string;
  error?: string;
}) {
  const errId = `${name}-error`;
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={error ? errId : undefined} className="choices">
      {options.map((o) => (
        <label key={o.value} className={`choice${value === o.value ? " is-selected" : ""}`}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span className="choice__dot" aria-hidden="true" />
          <span className="choice__text">
            {o.label}
            {o.hint && <span className="choice__hint">{o.hint}</span>}
          </span>
        </label>
      ))}
      {error && (
        <p className="field-error" id={errId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

// ---------- Wizard ----------

export function DetailsWizard() {
  const attribution = useAttribution();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [pos, setPos] = useState<Position>({ id: "vyear", vehicle: 0 });
  const [history, setHistory] = useState<Position[]>([]);
  const [error, setError] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "done">("idle");
  const [requestId, setRequestId] = useState<string | undefined>();
  const [otherModel, setOtherModel] = useState(false);
  const pending = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const uid = useId();

  const [started, setStarted] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadAnswers();
    if (saved.justStarted) {
      setStarted(saved.requestId ?? "");
      saveAnswers({ justStarted: false });
    }
    setAnswers({ ...saved, justStarted: false });
    setReady(true);
  }, []);

  // Move focus to the new question so screen reader and keyboard users land in the right place.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [pos, status]);

  const update = (patch: Partial<Answers>) => {
    setError({});
    setAnswers((a) => saveAnswers({ ...a, ...patch }));
  };

  const vehicles: Vehicle[] = answers.vehicles ?? [];
  const vehicle: Vehicle = vehicles[pos.vehicle] ?? { year: "", make: "", model: "" };
  const setVehicle = (patch: Partial<Vehicle>) => {
    const next = [...vehicles];
    next[pos.vehicle] = { ...vehicle, ...patch };
    update({ vehicles: next });
  };

  const go = (next: Position) => {
    track("details_step_completed", attribution, { step: pos.id });
    setHistory((h) => [...h, pos]);
    setPos(next);
  };

  const back = () => {
    setError({});
    if (status === "error") setStatus("idle");
    const prev = history[history.length - 1];
    if (!prev) {
      router.push(withAttribution(`${ROUTES.compare}#start`, attribution));
      return;
    }
    setHistory((h) => h.slice(0, -1));
    setPos(prev);
  };

  // Validates the current step and returns the next position, or null with an error shown.
  const nextPosition = (): Position | null => {
    const need = (key: string, msg: string) => {
      setError({ [key]: msg });
      return null;
    };
    switch (pos.id) {
      case "vyear":
        if (!vehicle.year) return need("vyear", "Choose the year your vehicle was made.");
        return { id: "vmake", vehicle: 0 };
      case "vmake":
        if (!vehicle.make) return need("vmake", "Choose a make, or pick Other.");
        return { id: "vmodel", vehicle: 0 };
      case "vmodel":
        if (!vehicle.model.trim()) return need("vmodel", otherModel || !MODELS[vehicle.make] ? "Type the model, for example Jetta." : "Choose a model, or pick Other and type it in.");
        return { id: "insured", vehicle: 0 };
      case "insured":
        if (!answers.insured) return need("insured", "Choose one option to continue.");
        return { id: "record", vehicle: 0 };
      case "record":
        if (!answers.record) return need("record", "Choose one option to continue.");
        return { id: "home", vehicle: 0 };
      case "home":
        if (!answers.home) return need("home", "Choose one option to continue.");
        return { id: "contact", vehicle: 0 };
      default:
        return null;
    }
  };

  const validateContact = () => {
    const e: Record<string, string> = {};
    if (!answers.firstName?.trim()) e.firstName = "Enter your first name.";
    if (!answers.lastName?.trim()) e.lastName = "Enter your last name.";
    if (!answers.email?.trim()) e.email = "Enter your email address.";
    else if (!EMAIL.test(answers.email.trim())) e.email = "Check your email address, for example name@example.com.";
    const digits = (answers.phone ?? "").replace(/\D/g, "");
    if (digits && digits.length !== 10) e.phone = "Enter all 10 digits, like (555) 555-0123, or leave it blank.";
    if (!answers.consent) e.consent = "Please confirm so we can share your details with insurers or agents.";
    setError(e);
    return Object.keys(e).length === 0;
  };

  const onContinue = async (ev?: FormEvent) => {
    ev?.preventDefault();
    if (pos.id !== "contact") {
      const next = nextPosition();
      if (next) go(next);
      return;
    }
    if (pending.current || !validateContact()) return;
    pending.current = true;
    setStatus("submitting");
    try {
      const res = await submitDetails({
        request_id: answers.requestId,
        answers: { ...answers },
        attribution,
        submitted_at: new Date().toISOString(),
      });
      setRequestId(res.request_id);
      track("details_completed", attribution, { request_id: res.request_id });
      // Keep non-personal answers for the summary; drop name, email and phone from storage.
      setAnswers((a) =>
        saveAnswers({ ...a, firstName: undefined, lastName: undefined, email: undefined, phone: undefined, consent: undefined }),
      );
      setStatus("done");
    } catch {
      setStatus("error");
    } finally {
      pending.current = false;
    }
  };

  const startOver = () => {
    clearAnswers();
    router.push(withAttribution(`${ROUTES.compare}#start`, attribution));
  };

  // Before session answers load, reserve the space without drawing an empty card (avoids a blank frame flashing).
  if (!ready) return <div className="wizard-placeholder" aria-busy="true" />;

  if (!answers.age || !answers.zip) {
    return (
      <div className="wizard">
        <h1 className="wizard__title">Let’s start with your age and ZIP code</h1>
        <p className="wizard__lead">Those two answers come first, then a few quick questions about your car and driving.</p>
        <Link href={withAttribution(`${ROUTES.compare}#start`, attribution)} className="btn btn--primary btn--lg">
          Start comparing <Icons.arrow />
        </Link>
      </div>
    );
  }

  const ageLabel = AGE_RANGES.find((a) => a.id === answers.age)?.label;

  if (status === "done") {
    return <Results answers={answers} ageLabel={ageLabel} requestId={requestId} onStartOver={startOver} headingRef={headingRef} />;
  }

  const section = SECTION_OF[pos.id];
  const fills = progressFills(pos.id);
  const headingId = `${uid}-q`;
  const submitting = status === "submitting";

  let title = "";
  let lead: string | undefined;
  let body: ReactNode = null;

  switch (pos.id) {
    case "vyear":
      title = "What year is your vehicle?";
      body = (
        <Field id={`${uid}-year`} label="Model year" error={error.vyear}>
          <select
            id={`${uid}-year`}
            className={`select${error.vyear ? " input--error" : ""}`}
            value={vehicle.year}
            onChange={(e) => setVehicle({ year: e.target.value })}
            aria-invalid={!!error.vyear}
            aria-describedby={describedBy(`${uid}-year`, undefined, error.vyear)}
          >
            <option value="">Select a year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Field>
      );
      break;
    case "vmake":
      title = "What make is it?";
      body = (
        <>
          <ChoiceTiles
            name="vmake"
            labelledBy={headingId}
            options={MAKES.map((m) => ({ value: m, label: m }))}
            value={vehicle.make || undefined}
            onChange={(v) => {
              if (v !== vehicle.make) {
                setOtherModel(false);
                setVehicle({ make: v, model: "" });
              }
            }}
            error={error.vmake}
          />
        </>
      );
      break;
    case "vmodel": {
      title = "Which model?";
      lead = [vehicle.year, vehicle.make !== "Other" ? vehicle.make : ""].filter(Boolean).join(" ") || undefined;
      const list = MODELS[vehicle.make];
      const customModel = !!vehicle.model && !!list && !list.includes(vehicle.model);
      const typing = !list || otherModel || customModel;
      body = (
        <>
          {list && (
            <ChoiceTiles
              name="vmodel"
              labelledBy={headingId}
              options={[...list.map((m) => ({ value: m, label: m })), { value: OTHER_MODEL, label: "Other" }]}
              value={typing ? OTHER_MODEL : list.includes(vehicle.model) ? vehicle.model : undefined}
              onChange={(v) => {
                if (v === OTHER_MODEL) {
                  setOtherModel(true);
                  setVehicle({ model: "" });
                } else {
                  setOtherModel(false);
                  setVehicle({ model: v });
                }
              }}
              error={typing ? undefined : error.vmodel}
            />
          )}
          {typing && (
            <div className={list ? "choice-followup" : undefined}>
              <Field id={`${uid}-model`} label={vehicle.make === "Other" ? "Make and model" : "Model"} hint={vehicle.make === "Other" ? "For example: Volkswagen Jetta" : "Type your model"} error={error.vmodel}>
                <input
                  id={`${uid}-model`}
                  className={`input input--text${error.vmodel ? " input--error" : ""}`}
                  value={vehicle.model}
                  autoComplete="off"
                  onChange={(e) => setVehicle({ model: e.target.value })}
                  aria-invalid={!!error.vmodel}
                  aria-describedby={describedBy(`${uid}-model`, "hint", error.vmodel)}
                />
              </Field>
            </div>
          )}
        </>
      );
      break;
    }
    case "insured":
      title = "Do you have car insurance right now?";
      lead = "Either answer is fine. It helps show which options may apply.";
      body = (
        <ChoiceTiles name="insured" labelledBy={headingId} options={CHOICES.insured!} value={answers.insured} onChange={(v) => update({ insured: v as "yes" | "no" })} error={error.insured} />
      );
      break;
    case "record":
      title = "Any at-fault accidents or tickets in the last 3 years?";
      body = <ChoiceTiles name="record" labelledBy={headingId} options={CHOICES.record!} value={answers.record} onChange={(v) => update({ record: v })} error={error.record} />;
      break;
    case "home":
      title = "Do you own or rent your home?";
      lead = "Some insurers offer discounts for homeowners or for bundling policies.";
      body = <ChoiceTiles name="home" labelledBy={headingId} options={CHOICES.home!} value={answers.home} onChange={(v) => update({ home: v })} error={error.home} />;
      break;
    case "contact":
      title = "Where should we send your options?";
      lead = "Last step. We’ll use this to share your comparison and connect you with insurers or agents if you choose.";
      body = (
        <div className="field-grid">
          <Field id={`${uid}-first`} label="First name" error={error.firstName}>
            <input id={`${uid}-first`} className={`input input--text${error.firstName ? " input--error" : ""}`} autoComplete="given-name" value={answers.firstName ?? ""} onChange={(e) => update({ firstName: e.target.value })} aria-invalid={!!error.firstName} aria-describedby={describedBy(`${uid}-first`, undefined, error.firstName)} disabled={submitting} />
          </Field>
          <Field id={`${uid}-last`} label="Last name" error={error.lastName}>
            <input id={`${uid}-last`} className={`input input--text${error.lastName ? " input--error" : ""}`} autoComplete="family-name" value={answers.lastName ?? ""} onChange={(e) => update({ lastName: e.target.value })} aria-invalid={!!error.lastName} aria-describedby={describedBy(`${uid}-last`, undefined, error.lastName)} disabled={submitting} />
          </Field>
          <Field id={`${uid}-email`} label="Email" error={error.email}>
            <input id={`${uid}-email`} type="email" className={`input input--text${error.email ? " input--error" : ""}`} autoComplete="email" inputMode="email" value={answers.email ?? ""} onChange={(e) => update({ email: e.target.value })} aria-invalid={!!error.email} aria-describedby={describedBy(`${uid}-email`, undefined, error.email)} disabled={submitting} />
          </Field>
          <Field id={`${uid}-phone`} label="Phone" optional hint="10-digit US number, for example (555) 555-0123" error={error.phone}>
            <input id={`${uid}-phone`} type="tel" className={`input input--text${error.phone ? " input--error" : ""}`} autoComplete="tel-national" inputMode="tel" maxLength={14} placeholder="(555) 555-0123" value={answers.phone ?? ""} onChange={(e) => update({ phone: formatPhone(e.target.value) })} aria-invalid={!!error.phone} aria-describedby={describedBy(`${uid}-phone`, "hint", error.phone)} disabled={submitting} />
          </Field>
          <div className="field field--full">
            <label className={`check${error.consent ? " check--error" : ""}`}>
              <input type="checkbox" checked={!!answers.consent} onChange={(e) => update({ consent: e.target.checked })} aria-invalid={!!error.consent} aria-describedby={error.consent ? `${uid}-consent-error` : undefined} disabled={submitting} />
              <span>
                I agree that ClearLane may share my answers with insurers or licensed agents so they can contact me about
                coverage. ClearLane is a comparison and referral service, not an insurer. I’m not required to buy anything. See our{" "}
                <PlaceholderLink>Privacy policy</PlaceholderLink> and <PlaceholderLink>Terms of use</PlaceholderLink>.
              </span>
            </label>
            {error.consent && (
              <p className="field-error" id={`${uid}-consent-error`} role="alert">
                {error.consent}
              </p>
            )}
          </div>
        </div>
      );
      break;
  }

  return (
    <div className="wizard">
      <FlowProgress fills={fills} current={section} />

      <form onSubmit={onContinue} noValidate aria-busy={submitting} className="wizard__form">
        {started !== null && pos.id === "vyear" && (
          <div className="wizard__started" role="status">
            <Icons.check />
            <span>
              <strong>Your comparison has started.</strong> A few quick questions about your car help narrow your options.
              {started && <span className="wizard__ref"> Ref {started}</span>}
            </span>
          </div>
        )}
        <h1 className="wizard__title" id={headingId} ref={headingRef} tabIndex={-1}>
          {title}
        </h1>
        {lead && <p className="wizard__lead">{lead}</p>}

        <div className="wizard__body">{body}</div>

        {status === "error" && (
          <div className="form-alert" role="alert">
            <strong>We couldn’t send your details.</strong>
            <span> Your answers are saved. Please try again.</span>
          </div>
        )}

        <div className="wizard__nav">
          <button type="button" className="wizard__back" onClick={back} disabled={submitting}>
            <span aria-hidden="true">←</span> Back
          </button>
          <button type="submit" className="btn btn--primary btn--lg wizard__continue" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending…
              </>
            ) : pos.id === "contact" ? (
              status === "error" ? "Try again" : "See my comparison"
            ) : (
              <>
                Continue <Icons.arrow />
              </>
            )}
          </button>
        </div>
        <p className="visually-hidden" aria-live="polite">
          {submitting ? "Sending, please wait." : ""}
        </p>

        <p className="wizard__summary">
          Age {ageLabel} · ZIP {answers.zip}
        </p>
      </form>
    </div>
  );
}

// ---------- Results ----------

function Results({
  answers,
  ageLabel,
  requestId,
  onStartOver,
  headingRef,
}: {
  answers: Answers;
  ageLabel?: string;
  requestId?: string;
  onStartOver: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const base = AGE_RANGES.find((a) => a.id === answers.age)?.exampleMonthly ?? 120;
  const range = (f: number) => `$${Math.round(base * f * 0.85)}–$${Math.round(base * f * 1.15)}/mo`;
  const examples = [
    { name: "Liability-focused", note: "Covers what you might owe others. Lowest price, least protection.", price: range(0.55) },
    { name: "Liability + collision", note: "Adds repairs to your own car after a crash.", price: range(0.85) },
    { name: "Liability + collision + comprehensive", note: "Adds theft, weather and animal damage. Often called “full coverage”.", price: range(1) },
  ];
  const v = answers.vehicles ?? [];

  return (
    <div className="wizard wizard--results">
      <FlowProgress fills={progressFills("done")} current={FLOW_SECTIONS.length - 1} />
      <p className="wizard__completed">
        <span className="form-result__icon" aria-hidden="true">
          <Icons.check />
        </span>
        Completed
      </p>
      <h1 className="wizard__title" ref={headingRef} tabIndex={-1}>
        Here’s how to compare your options
      </h1>
      <p className="wizard__lead">
        Thanks! Insurers or licensed agents who may offer coverage near {answers.zip} can now reach out with actual quotes.
        You’re never obligated to buy.
      </p>

      <dl className="summary">
        <div>
          <dt>Age range</dt>
          <dd>{ageLabel}</dd>
        </div>
        <div>
          <dt>ZIP code</dt>
          <dd>{answers.zip}</dd>
        </div>
        <div>
          <dt>{v.length > 1 ? "Vehicles" : "Vehicle"}</dt>
          <dd>{v.map((x) => `${x.year} ${x.make === "Other" ? "" : x.make} ${x.model}`.replace(/\s+/g, " ").trim()).join(", ")}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd>{requestId}</dd>
        </div>
      </dl>

      <h2 className="wizard__subtitle">Coverage to compare</h2>
      <ul className="results">
        {examples.map((e) => (
          <li key={e.name} className="result">
            <div>
              <h3>{e.name}</h3>
              <p>{e.note}</p>
            </div>
            <p className="result__price">
              <span className="result__label">Illustrative</span>
              {e.price}
            </p>
          </li>
        ))}
      </ul>
      <p className="fine-print">
        Illustrative ranges for drivers aged {ageLabel}, based on ClearLane’s example rates. Not quotes or offers. Actual prices
        come from insurers and depend on your full details.
      </p>

      <div className="wizard__nav wizard__nav--results">
        <Link href={ROUTES.article} className="btn btn--primary btn--lg">
          Learn what affects your rate
        </Link>
        <button type="button" className="link-button" onClick={onStartOver}>
          Start a new comparison
        </button>
      </div>
    </div>
  );
}
