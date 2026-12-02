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
import { Icons } from "./Illustrations";

/**
 * The rest of the comparison, after age + ZIP (which happen on the landing page and fire
 * comparison_started). One question per screen, grouped into five sections.
 *
 * Design rule: things you ANSWER (choice tiles with a radio dot, dropdowns, text fields) look
 * nothing like things that MOVE you through the form (the gradient "Continue" pill and the
 * "Back" text link). Choice tiles are real radio buttons, so arrow keys work.
 */

type StepId =
  | "vyear"
  | "vmake"
  | "vmodel"
  | "vmore"
  | "insured"
  | "insuredLength"
  | "record"
  | "home"
  | "drivers"
  | "contact";

interface Position {
  id: StepId;
  vehicle: number;
}

const SECTIONS = ["About you", "Vehicle", "Coverage", "Driver", "Contact"];
const SECTION_OF: Record<StepId, number> = {
  vyear: 1,
  vmake: 1,
  vmodel: 1,
  vmore: 1,
  insured: 2,
  insuredLength: 2,
  record: 3,
  home: 3,
  drivers: 3,
  contact: 4,
};
const MAX_VEHICLES = 3;
const YEARS = Array.from({ length: 2027 - 1995 + 1 }, (_, i) => String(2027 - i)).concat("1994 or older");
const MAKES = ["Chevrolet", "Ford", "Honda", "Hyundai", "Jeep", "Kia", "Nissan", "Subaru", "Toyota", "Other"];

interface Option {
  value: string;
  label: string;
  hint?: string;
}

const CHOICES: Partial<Record<StepId, Option[]>> = {
  vmore: [
    { value: "yes", label: "Yes, add another vehicle" },
    { value: "no", label: "No, just this one" },
  ],
  insured: [
    { value: "yes", label: "Yes, I’m insured now" },
    { value: "no", label: "No, not right now" },
  ],
  insuredLength: [
    { value: "under-1", label: "Less than 1 year" },
    { value: "1-3", label: "1 to 3 years" },
    { value: "3-plus", label: "More than 3 years" },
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
  drivers: [
    { value: "1", label: "Just me" },
    { value: "2", label: "2 drivers" },
    { value: "3-plus", label: "3 or more" },
  ],
};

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
  const pending = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const uid = useId();

  useEffect(() => {
    setAnswers(loadAnswers());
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
        return { id: "vmake", vehicle: pos.vehicle };
      case "vmake":
        if (!vehicle.make) return need("vmake", "Choose a make, or pick Other and type it in.");
        return { id: "vmodel", vehicle: pos.vehicle };
      case "vmodel":
        if (!vehicle.model.trim()) return need("vmodel", "Enter the model, for example Civic or F-150.");
        if (vehicles.length >= MAX_VEHICLES) return { id: "insured", vehicle: pos.vehicle };
        return { id: "vmore", vehicle: pos.vehicle };
      case "vmore": {
        const more = answers.moreVehicles?.[pos.vehicle];
        if (!more) return need("vmore", "Choose one option to continue.");
        if (more === "yes") return { id: "vyear", vehicle: pos.vehicle + 1 };
        // Answering "no" drops any extra vehicles entered earlier and then removed.
        if (vehicles.length > pos.vehicle + 1) update({ vehicles: vehicles.slice(0, pos.vehicle + 1) });
        return { id: "insured", vehicle: pos.vehicle };
      }
      case "insured":
        if (!answers.insured) return need("insured", "Choose one option to continue.");
        return { id: answers.insured === "yes" ? "insuredLength" : "record", vehicle: pos.vehicle };
      case "insuredLength":
        if (!answers.insuredLength) return need("insuredLength", "Choose one option to continue.");
        return { id: "record", vehicle: pos.vehicle };
      case "record":
        if (!answers.record) return need("record", "Choose one option to continue.");
        return { id: "home", vehicle: pos.vehicle };
      case "home":
        if (!answers.home) return need("home", "Choose one option to continue.");
        return { id: "drivers", vehicle: pos.vehicle };
      case "drivers":
        if (!answers.drivers) return need("drivers", "Choose one option to continue.");
        return { id: "contact", vehicle: pos.vehicle };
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
    if (digits && digits.length !== 10) e.phone = "Enter a 10-digit US phone number, or leave it blank.";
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

  if (!ready) return <div className="wizard wizard--loading" aria-busy="true" />;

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
  const headingId = `${uid}-q`;
  const vLabel = vehicles.length > 1 || pos.vehicle > 0 ? `Vehicle ${pos.vehicle + 1}: ` : "";
  const submitting = status === "submitting";

  let title = "";
  let lead: string | undefined;
  let body: ReactNode = null;

  switch (pos.id) {
    case "vyear":
      title = `${vLabel}What year is your vehicle?`;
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
      title = `${vLabel}What make is it?`;
      body = (
        <>
          <ChoiceTiles
            name="vmake"
            labelledBy={headingId}
            options={MAKES.map((m) => ({ value: m, label: m }))}
            value={vehicle.make || undefined}
            onChange={(v) => setVehicle({ make: v })}
            error={error.vmake}
          />
        </>
      );
      break;
    case "vmodel":
      title = `${vLabel}Which model?`;
      lead = vehicle.make && vehicle.make !== "Other" ? `${vehicle.year} ${vehicle.make}` : undefined;
      body = (
        <Field
          id={`${uid}-model`}
          label={vehicle.make === "Other" ? "Make and model" : "Model"}
          hint={vehicle.make === "Other" ? "For example: Volkswagen Jetta" : "For example: Civic, Camry or F-150"}
          error={error.vmodel}
        >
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
      );
      break;
    case "vmore":
      title = "Do you want to add another vehicle?";
      lead = "Some insurers offer a discount for insuring more than one vehicle.";
      body = (
        <ChoiceTiles
          name="vmore"
          labelledBy={headingId}
          options={CHOICES.vmore!}
          value={answers.moreVehicles?.[pos.vehicle]}
          onChange={(v) => {
            const more = [...(answers.moreVehicles ?? [])];
            more[pos.vehicle] = v;
            update({ moreVehicles: more });
          }}
          error={error.vmore}
        />
      );
      break;
    case "insured":
      title = "Do you have car insurance right now?";
      lead = "Either answer is fine. It helps show which options may apply.";
      body = (
        <ChoiceTiles name="insured" labelledBy={headingId} options={CHOICES.insured!} value={answers.insured} onChange={(v) => update({ insured: v as "yes" | "no" })} error={error.insured} />
      );
      break;
    case "insuredLength":
      title = "How long have you been continuously insured?";
      lead = "Some insurers take continuous coverage into account.";
      body = (
        <ChoiceTiles name="insuredLength" labelledBy={headingId} options={CHOICES.insuredLength!} value={answers.insuredLength} onChange={(v) => update({ insuredLength: v })} error={error.insuredLength} />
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
    case "drivers":
      title = "How many drivers are in your household?";
      body = <ChoiceTiles name="drivers" labelledBy={headingId} options={CHOICES.drivers!} value={answers.drivers} onChange={(v) => update({ drivers: v })} error={error.drivers} />;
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
          <Field id={`${uid}-phone`} label="Phone" optional hint="Only if you’d like a call back." error={error.phone}>
            <input id={`${uid}-phone`} type="tel" className={`input input--text${error.phone ? " input--error" : ""}`} autoComplete="tel-national" inputMode="tel" value={answers.phone ?? ""} onChange={(e) => update({ phone: e.target.value })} aria-invalid={!!error.phone} aria-describedby={describedBy(`${uid}-phone`, "hint", error.phone)} disabled={submitting} />
          </Field>
          <div className="field field--full">
            <label className={`check${error.consent ? " check--error" : ""}`}>
              <input type="checkbox" checked={!!answers.consent} onChange={(e) => update({ consent: e.target.checked })} aria-invalid={!!error.consent} aria-describedby={error.consent ? `${uid}-consent-error` : undefined} disabled={submitting} />
              <span>
                I agree that ClearLane may share my answers with insurers or licensed agents so they can contact me about
                coverage. ClearLane is a comparison and referral service, not an insurer. I’m not required to buy anything.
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
      <ol className="wizard__progress" aria-label={`Section ${section + 1} of ${SECTIONS.length}: ${SECTIONS[section]}`}>
        {SECTIONS.map((s, i) => (
          <li key={s} className={i < section ? "is-done" : i === section ? "is-current" : undefined} aria-hidden="true">
            <span className="wizard__bar" />
            <span className="wizard__label">{s}</span>
          </li>
        ))}
      </ol>

      <form onSubmit={onContinue} noValidate aria-busy={submitting} className="wizard__form">
        <button type="button" className="wizard__back" onClick={back} disabled={submitting}>
          <span aria-hidden="true">←</span> Back
        </button>

        <p className="wizard__step">
          Step {section + 1} of {SECTIONS.length} · {SECTIONS[section]}
        </p>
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
      <div className="form-result__icon" aria-hidden="true">
        <Icons.check />
      </div>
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
