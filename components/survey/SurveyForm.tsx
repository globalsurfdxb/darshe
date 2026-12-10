"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/ui/Logo";
import { PrivacyLink } from "@/components/ui/PrivacyLink";
import {
  CONTACT,
  OTHER_MAX_LENGTH,
  RANT,
  RANT_MAX_LENGTH,
  RANT_MIN_LENGTH,
  RANT_PHONE_MAX_LENGTH,
  SURVEY_SECTIONS,
  isOtherSelected,
  otherKey,
  sectionFieldKeys,
  validateSection,
  type Answers,
  type Question,
} from "@/lib/survey";
import { siteConfig } from "@/lib/site-config";

const DRAFT_KEY = "darshe-survey-draft-v1";
const TOTAL = SURVEY_SECTIONS.length;

type Status = "idle" | "submitting" | "success" | "error" | "rate-limited";

/** The closing consent box always starts unticked: it is never saved to or restored from the draft. */
function withoutConsent(answers: Answers): Answers {
  const { [RANT.consent]: _consent, ...rest } = answers;
  return rest;
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3 text-card opacity-0 group-has-[:checked]:opacity-100" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.8" />
    </svg>
  );
}

function OptionRow({
  type,
  name,
  value,
  checked,
  disabled,
  onChange,
}: {
  type: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`group flex min-h-[48px] items-center gap-3 rounded-xl border border-input-border bg-white px-4 py-3 text-[0.95rem] leading-snug text-ink transition-colors has-[:checked]:border-terracotta has-[:checked]:bg-terracotta/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta-dark ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-terracotta"
      }`}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      {type === "radio" ? (
        <span
          aria-hidden="true"
          className="h-5 w-5 shrink-0 rounded-full border border-input-border bg-white group-has-[:checked]:border-terracotta group-has-[:checked]:bg-terracotta group-has-[:checked]:shadow-[inset_0_0_0_3px_#FFFBF5]"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-input-border bg-white group-has-[:checked]:border-terracotta group-has-[:checked]:bg-terracotta"
        >
          <Check />
        </span>
      )}
      <span>{value}</span>
    </label>
  );
}

function QuestionBlock({
  q,
  value,
  otherValue,
  error,
  otherError,
  onChange,
}: {
  q: Question;
  value: string | string[] | undefined;
  otherValue?: string | string[];
  error?: string;
  otherError?: string;
  onChange: (id: string, v: string | string[]) => void;
}) {
  const errId = `${q.id}-error`;
  const hintId = `${q.id}-hint`;
  const describedBy = [q.hint ? hintId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;

  if (q.type === "text") {
    return (
      <div>
        <label htmlFor={q.id} className="block font-medium text-espresso">
          <span className="mr-2 text-terracotta-dark">{q.n}.</span>
          {q.label}
          {q.hint && <span className="ml-2 text-sm font-normal text-body-muted">({q.hint})</span>}
        </label>
        <input
          id={q.id}
          name={q.id}
          type={q.input ?? "text"}
          autoComplete={q.autoComplete}
          inputMode={q.input === "tel" ? "tel" : undefined}
          placeholder={q.input === "tel" ? "+971" : undefined}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(q.id, e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className="field-input mt-3 max-w-md"
        />
        {error && (
          <p id={errId} className="field-error">
            {error}
          </p>
        )}
      </div>
    );
  }

  const options = q.options ?? [];
  const selected = Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
  const limitReached = q.type === "multi" && q.max !== undefined && selected.length >= q.max;
  const otherId = otherKey(q.id);
  const otherErrId = `${otherId}-error`;

  function toggle(option: string) {
    if (q.type === "single") {
      onChange(q.id, option);
      return;
    }
    if (selected.includes(option)) {
      onChange(q.id, selected.filter((s) => s !== option));
    } else if (q.exclusive?.includes(option)) {
      onChange(q.id, [option]);
    } else {
      onChange(q.id, [...selected.filter((s) => !q.exclusive?.includes(s)), option]);
    }
  }

  return (
    <fieldset
      className="min-w-0"
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
    >
      <legend className="font-medium leading-snug text-espresso">
        <span className="mr-2 text-terracotta-dark">{q.n}.</span>
        {q.label}
      </legend>
      {q.hint && (
        <p id={hintId} className="mt-1 text-sm text-body-muted">
          {q.hint}
          {q.type === "multi" && q.max !== undefined && (
            <span aria-live="polite"> · {selected.length} of {q.max} selected</span>
          )}
        </p>
      )}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((o) => {
          const checked = selected.includes(o);
          return (
            <OptionRow
              key={o}
              type={q.type === "single" ? "radio" : "checkbox"}
              name={q.id}
              value={o}
              checked={checked}
              disabled={q.type === "multi" && limitReached && !checked}
              onChange={() => toggle(o)}
            />
          );
        })}
      </div>
      {isOtherSelected(q, value) && (
        <div className="mt-4 max-w-md">
          <label htmlFor={otherId} className="field-label">
            Please specify
          </label>
          <input
            id={otherId}
            name={otherId}
            type="text"
            autoComplete="off"
            maxLength={OTHER_MAX_LENGTH}
            placeholder="Type your answer"
            value={typeof otherValue === "string" ? otherValue : ""}
            onChange={(e) => onChange(otherId, e.target.value)}
            aria-invalid={otherError ? true : undefined}
            aria-describedby={otherError ? otherErrId : undefined}
            className="field-input"
          />
          {otherError && (
            <p id={otherErrId} className="field-error">
              {otherError}
            </p>
          )}
        </div>
      )}
      {error && (
        <p id={errId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Points respondents to the Data Privacy page wherever the survey asks for consent. */
function PrivacyNote({ id, className = "" }: { id?: string; className?: string }) {
  return (
    <p id={id} className={`mt-2 text-sm leading-relaxed text-body-muted ${className}`}>
      We&apos;ll use your information only as described in our <PrivacyLink newTab />.
    </p>
  );
}

function Required() {
  return (
    <span aria-hidden="true" className="ml-0.5 text-[#B3261E]">
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      {message}
    </p>
  );
}

/** "Got something more to say?": required comment, phone and consent, plus an optional call request. */
function RantSection({
  answers,
  errors,
  onChange,
}: {
  answers: Answers;
  errors: Record<string, string>;
  onChange: (id: string, v: string) => void;
}) {
  const text = typeof answers[RANT.text] === "string" ? (answers[RANT.text] as string) : "";
  const phone = typeof answers[RANT.phone] === "string" ? (answers[RANT.phone] as string) : "";
  const call = answers[RANT.call] === "Yes";
  const consent = answers[RANT.consent] === "Yes";
  const err = (key: string) => `${key}-error`;
  const describe = (...ids: (string | false)[]) => ids.filter(Boolean).join(" ") || undefined;

  return (
    <div className="mt-4">
      <p className="text-sm text-body-muted">
        Fields marked <span className="text-[#B3261E]">*</span> are required.
      </p>

      {/* Option 1: write it out */}
      <div className="mt-8">
        <h3 id="rant-heading" className="flex items-center gap-2.5 font-sans text-xl font-semibold text-espresso">
          {/* <span aria-hidden="true">💬</span> */}
          Rant right here
        </h3>
        <p id="rant-help" className="mt-1.5 text-body-muted">
          Type it all out in the box below. No filter needed (just keep it kind to others).
        </p>
        <div className="relative mt-4">
          <textarea
            id={RANT.text}
            name={RANT.text}
            rows={5}
            maxLength={RANT_MAX_LENGTH}
            placeholder="Share your thoughts here..."
            value={text}
            onChange={(e) => onChange(RANT.text, e.target.value)}
            aria-labelledby="rant-heading"
            aria-describedby={describe("rant-help", "rant-count", Boolean(errors[RANT.text]) && err(RANT.text))}
            aria-invalid={errors[RANT.text] ? true : undefined}
            aria-required="true"
            className="field-input min-h-[8rem] resize-y pr-8 leading-relaxed"
          />
          <span aria-hidden="true" className="pointer-events-none absolute right-4 top-3 text-[#B3261E]">
            *
          </span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <FieldError id={err(RANT.text)} message={errors[RANT.text]} />
          <p id="rant-count" className="ml-auto mt-1.5 shrink-0 text-xs text-body-muted">
            <span className="sr-only">Minimum {RANT_MIN_LENGTH} characters. </span>
            {text.trim().length} / {RANT_MAX_LENGTH}
          </p>
        </div>
      </div>

      <hr className="my-8 border-line" />

      {/* Option 2: talk to the founder */}
      <div>
        <h3 className="flex items-center gap-2.5 font-sans text-xl font-semibold text-espresso">
          {/* <span aria-hidden="true">📞</span> */}
          Or rant with the founder
        </h3>
        <p className="mt-1.5 text-body-muted">
          Prefer to talk it out? Book a short video chat and let it all out.
        </p>
        <button
          type="button"
          aria-pressed={call}
          onClick={() => onChange(RANT.call, call ? "" : "Yes")}
          className={`mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-colors ${
            call
              ? "bg-terracotta text-card hover:bg-terracotta-dark"
              : "bg-terracotta/10 text-terracotta-dark hover:bg-terracotta/20"
          }`}
        >
          {call ? (
            <>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8.5l3.2 3.2L13 4.8" />
              </svg>
              Rant call requested
            </>
          ) : (
            "Book a Rant Call"
          )}
        </button>
        <p aria-live="polite" className="mt-2 text-sm text-body-muted">
          {call ? "We'll message you on the number below to set a time. Tap again to cancel." : ""}
        </p>
      </div>

      {/* So the team can follow up on the comment or arrange the call */}
      <div className="mt-6">
        <label htmlFor={RANT.phone} className="block font-semibold text-espresso">
          Phone number
          <Required />
        </label>
        <div
          className={`mt-2 flex max-w-md items-center rounded-xl border bg-white transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-terracotta-dark ${
            errors[RANT.phone] ? "border-[#B3261E]" : "border-input-border"
          }`}
        >
          <span aria-hidden="true" className="border-r border-input-border py-1 pl-4 pr-3 text-[0.95rem] text-ink">
            +971
          </span>
          <input
            id={RANT.phone}
            name={RANT.phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={RANT_PHONE_MAX_LENGTH}
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => onChange(RANT.phone, e.target.value)}
            aria-describedby={describe("rant-phone-help", Boolean(errors[RANT.phone]) && err(RANT.phone))}
            aria-invalid={errors[RANT.phone] ? true : undefined}
            aria-required="true"
            className="w-full min-w-0 rounded-r-xl bg-transparent px-3 py-3 text-[0.95rem] text-ink placeholder:text-body-muted/70 focus-visible:outline-none"
          />
        </div>
        <p id="rant-phone-help" className="sr-only">
          UAE numbers use the +971 prefix. For another country, start with a plus sign and the country code.
        </p>
        <FieldError id={err(RANT.phone)} message={errors[RANT.phone]} />
      </div>

      <div className="mt-6">
        <label className="group inline-flex cursor-pointer items-start gap-3 text-[0.95rem] leading-snug text-ink">
          <input
            type="checkbox"
            name={RANT.consent}
            checked={consent}
            onChange={() => onChange(RANT.consent, consent ? "" : "Yes")}
            aria-describedby={describe("rant-privacy", Boolean(errors[RANT.consent]) && err(RANT.consent))}
            aria-invalid={errors[RANT.consent] ? true : undefined}
            aria-required="true"
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md border bg-white ${
              errors[RANT.consent] ? "border-[#B3261E]" : "border-input-border"
            } group-has-[:checked]:border-terracotta group-has-[:checked]:bg-terracotta peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta-dark`}
          >
            <Check />
          </span>
          <span>
            Yes, I&apos;m happy for you to read my comment and contact me about it.
            <Required />
          </span>
        </label>
        <FieldError id={err(RANT.consent)} message={errors[RANT.consent]} />
        <PrivacyNote id="rant-privacy" className="pl-8" />
      </div>
    </div>
  );
}

export function SurveyForm() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [company, setCompany] = useState(""); // honeypot
  const [restored, setRestored] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  // Restore an unfinished survey (browser storage may be unavailable: ignore failures).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { step?: number; answers?: Answers };
        if (d.answers && typeof d.answers === "object") setAnswers(withoutConsent(d.answers));
        if (typeof d.step === "number" && d.step >= 0 && d.step < TOTAL) setStep(d.step);
      }
    } catch {
      /* ignore */
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored || status === "success") return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, answers: withoutConsent(answers) }));
    } catch {
      /* ignore */
    }
  }, [answers, step, restored, status]);

  // Move to the top of the card when the step changes.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step]);

  useEffect(() => {
    if (status === "success") {
      successRef.current?.focus();
      window.scrollTo({ top: 0 });
    }
  }, [status]);

  const section = SURVEY_SECTIONS[step];
  const isLast = step === TOTAL - 1;
  const submitting = status === "submitting";

  function setAnswer(id: string, value: string | string[]) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    // Changing a question's choice also clears any error on its "Other" text.
    const cleared = [id, otherKey(id)].filter((k) => errors[k]);
    if (cleared.length > 0) {
      setErrors((prev) => {
        const next = { ...prev };
        for (const k of cleared) delete next[k];
        return next;
      });
    }
  }

  function focusFirstError(errs: Record<string, string>, fieldKeys: string[]) {
    const name = fieldKeys.find((k) => errs[k]);
    if (!name) return;
    const el = document.querySelector<HTMLElement>(`[name="${name}"]`);
    el?.focus({ preventScroll: true });
    el?.closest("fieldset, div")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function submit() {
    setStatus("submitting");
    try {
      const source = new URLSearchParams(window.location.search).get("utm_source") ?? undefined;
      const res = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, company, source }),
      });
      if (res.ok) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
        setStatus("success");
        return;
      }
      if (res.status === 400) {
        const data = (await res.json().catch(() => null)) as { errors?: Record<string, string> } | null;
        if (data?.errors) {
          // Jump back to the first step that has a problem.
          const stepIndex = SURVEY_SECTIONS.findIndex((s) => sectionFieldKeys(s).some((k) => data.errors?.[k]));
          setErrors(data.errors);
          setStatus("idle");
          if (stepIndex >= 0) setStep(stepIndex);
          return;
        }
      }
      setStatus(res.status === 429 ? "rate-limited" : "error");
    } catch {
      setStatus("error");
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // const { errors: errs } = validateSection(section, answers);
    // setErrors(errs);
    // if (Object.keys(errs).length > 0) {
    //   focusFirstError(errs, sectionFieldKeys(section));
    //   return;
    // }
    // if (isLast) void submit();
    else setStep((s) => s + 1);
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-line bg-card p-8 text-center sm:p-14" role="status">
        <LogoMark className="mx-auto h-12 w-auto text-terracotta" />
        <h2 ref={successRef} tabIndex={-1} className="mt-6 text-3xl leading-snug outline-none sm:text-4xl">
          Thank you for taking part.
        </h2>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-body-muted">
          Your responses have been recorded. They will help shape how DarShe is planned for working
          women in Dubai.
        </p>
        <Link href="/" className="btn-primary mt-8">
          Back to DarShe
        </Link>
      </div>
    );
  }

  const percent = Math.round(((step + 1) / TOTAL) * 100);

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-card p-6 sm:p-10 lg:p-12">
      <div className="mb-8">
        <div className="flex items-baseline justify-between gap-4 text-sm font-medium text-body-muted">
          <span>
            Section {step + 1} of {TOTAL}
          </span>
          <span>{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Survey progress"
          aria-valuemin={1}
          aria-valuemax={TOTAL}
          aria-valuenow={step + 1}
          aria-valuetext={`Section ${step + 1} of ${TOTAL}: ${section.title}`}
          className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-terracotta transition-[width] duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-24 text-3xl outline-none sm:text-4xl"
      >
        {section.title}
        {/* {section.kind === "rant" && <span aria-hidden="true"> ☕</span>} */}
      </h2>
      {section.intro &&
        (section.kind === "rant" ? (
          <p className="mt-3 text-lg leading-relaxed text-body-muted">{section.intro}</p>
        ) : (
          <p className="mt-4 rounded-2xl bg-cream/70 p-5 leading-relaxed text-body-muted">{section.intro}</p>
        ))}

      {section.kind === "rant" ? (
        <RantSection answers={answers} errors={errors} onChange={setAnswer} />
      ) : (
      <div className="mt-8">
        {section.questions.map((q) => (
          <div key={q.id} className="border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0">
            <QuestionBlock
              q={q}
              value={answers[q.id]}
              otherValue={answers[otherKey(q.id)]}
              error={errors[q.id]}
              otherError={errors[otherKey(q.id)]}
              onChange={setAnswer}
            />
            {q.id === CONTACT.consent && <PrivacyNote />}
          </div>
        ))}
      </div>
      )}

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div className="sr-only-field" aria-hidden="true">
        <label htmlFor="survey-company">Company</label>
        <input
          id="survey-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div aria-live="polite" className="mt-6">
        {Object.keys(errors).length > 0 && (
          <p role="alert" className="rounded-xl border border-[#B3261E]/40 bg-[#B3261E]/5 px-4 py-3 text-sm text-[#8C1D18]">
            Please answer the highlighted questions to continue.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="mt-3 rounded-xl border border-[#B3261E]/40 bg-[#B3261E]/5 px-4 py-3 text-sm text-[#8C1D18]">
            Something went wrong. Please try again or email us at{" "}
            <a href={`mailto:${siteConfig.email}`} className="underline">
              {siteConfig.email}
            </a>
            .
          </p>
        )}
        {status === "rate-limited" && (
          <p role="alert" className="mt-3 rounded-xl border border-[#B3261E]/40 bg-[#B3261E]/5 px-4 py-3 text-sm text-[#8C1D18]">
            We&apos;ve received several submissions from this connection recently. Please try again
            later.
          </p>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setStep((s) => s - 1);
            }}
            disabled={submitting}
            className="btn-outline"
          >
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" disabled={submitting} className="btn-primary min-w-[9rem]">
          {submitting ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Sending…
            </>
          ) : isLast ? (
            "Submit survey"
          ) : (
            "Next"
          )}
        </button>
      </div>
    </form>
  );
}
