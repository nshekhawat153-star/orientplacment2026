"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import "./job-apply-modal.css";
import { type Job, people } from "@/data";
import { OrionApiError, friendlyError, postApplication, resumeFileProblem } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { payText, paySub, staticJobToView, yearlyMidK, type JobView } from "@/lib/job-view";

/* Confidential application popup for an open position.
   Same flow as before (resume → contact → pay & bar → privacy → review → done),
   redesigned: dark open-position summary + stepper on the left, form on the right,
   sticky footer with Back / Continue. Full screen on phones. */

interface JobApplyModalProps {
  /** A live/static JobView. A static `Job` of src/data is accepted too (legacy callers) and adapted. */
  job: JobView | Job | null;
  isOpen: boolean;
  onClose: () => void;
}

type ApplyStep = "resume" | "contact" | "compensation" | "agreement" | "review" | "success";

const STEPS: Array<{ id: Exclude<ApplyStep, "success">; label: string }> = [
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact details" },
  { id: "compensation", label: "Pay & bar status" },
  { id: "agreement", label: "Privacy" },
  { id: "review", label: "Review & send" },
];

const BAR_OPTIONS = ["Active & In Good Standing", "Pending Bar Admission / UBE Transfer", "Licensed in Another State", "Not applicable (not an attorney)"];
const NOTICE_OPTIONS = ["Immediate (Under 2 weeks)", "Standard 2 weeks notice", "30 days (Case transition)", "Flexible / Exploring"];

const Check = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const Lock = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function JobApplyModal({ job, isOpen, onClose }: JobApplyModalProps) {
  // Mounted fresh on every open, so each application starts clean.
  if (!isOpen || !job || typeof document === "undefined") return null;
  const view: JobView = "band" in job ? staticJobToView(job) : job;
  return createPortal(<ApplyDialog job={view} onClose={onClose} />, document.body);
}

/** "Houston, TX" -> city + state. Anything else is sent as the city only. */
function splitMarket(v: string): { city: string; state: string } {
  const m = v.trim().match(/^(.+?),\s*([A-Za-z]{2})$/);
  return m ? { city: m[1].trim(), state: m[2].toUpperCase() } : { city: v.trim(), state: "" };
}

const FIELD_STEP: Record<string, Exclude<ApplyStep, "success">> = {
  name: "contact",
  email: "contact",
  phone: "contact",
  city: "contact",
  state: "contact",
  current_company: "contact",
  expected_salary: "compensation",
  resume: "resume",
};

function ApplyDialog({ job, onClose }: { job: JobView; onClose: () => void }) {
  const [step, setStep] = useState<ApplyStep>("resume");

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isReading, setIsReading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(() => [job.city, job.state].filter(Boolean).join(", "));
  const [currentFirm, setCurrentFirm] = useState("");

  // Default is the middle of the yearly pay range (dollars); empty when the pay is unknown or not yearly
  const [targetSalary, setTargetSalary] = useState<string>(() => {
    const mid = yearlyMidK(job.pay);
    return mid ? String(mid * 1000) : "";
  });
  const isAttorneyJob = /attorney|counsel|lawyer|associate|partner/i.test(`${job.title} ${job.practice}`);
  // Non-attorney jobs start with no bar status chosen, so nothing is written unless the visitor picks one
  const [barStatus, setBarStatus] = useState(isAttorneyJob ? BAR_OPTIONS[0] : "");
  const [availability, setAvailability] = useState(NOTICE_OPTIONS[1]);

  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [honeypot, setHoneypot] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [closedPrompt, setClosedPrompt] = useState(false);

  // Lock page scroll, close on Escape
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Scroll the form back to the top on every step
  useEffect(() => {
    document.querySelector(".jam-main")?.scrollTo({ top: 0 });
  }, [step]);

  const justin = people.find((p) => p.id === "justin") || people[0];
  const stepIndex = step === "success" ? STEPS.length : STEPS.findIndex((s) => s.id === step);
  const percent = step === "success" ? 100 : Math.round(((stepIndex + 1) / (STEPS.length + 1)) * 100);
  const emailOk = isLeadEmail(email);
  const contactOk = !!(fullName.trim() && emailOk && phone.trim());

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const problem = resumeFileProblem(file);
    if (problem) {
      setResumeError(
        problem === "size"
          ? "That file is over 10 MB. Please choose a smaller PDF, DOC or DOCX."
          : problem === "empty"
            ? "That file looks empty. Please choose your resume as a PDF, DOC or DOCX."
            : "Please choose a PDF, DOC or DOCX file. Other formats can't be accepted."
      );
      return;
    }
    setResumeError("");
    setResumeFile(file);
    setIsReading(true);
    window.setTimeout(() => setIsReading(false), 700);
  };

  const handleBack = () => {
    setSubmitError("");
    setClosedPrompt(false);
    if (step === "contact") setStep("resume");
    else if (step === "compensation") setStep("contact");
    else if (step === "agreement") setStep("compensation");
    else if (step === "review") setStep("agreement");
  };

  const submit = async (withJob: boolean) => {
    if (submittingRef.current || !resumeFile) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    setClosedPrompt(false);
    try {
      const fd = new FormData();
      const mk = splitMarket(city);
      fd.set("name", fullName.trim());
      fd.set("email", email.trim());
      if (phone.trim()) fd.set("phone", phone.trim());
      if (mk.city) fd.set("city", mk.city);
      if (mk.state) fd.set("state", mk.state);
      if (currentFirm.trim()) fd.set("current_company", currentFirm.trim());
      const sal = Number(targetSalary);
      if (Number.isFinite(sal) && sal > 0) fd.set("expected_salary", String(Math.round(sal)));
      fd.set("resume", resumeFile);
      if (withJob && job.source === "api") fd.set("job_id", job.id);
      fd.set(
        "message",
        [
          barStatus && (isAttorneyJob || barStatus !== BAR_OPTIONS[3]) ? `Bar status: ${barStatus}` : "",
          `Earliest start: ${availability}`,
          `Position: ${job.title}${withJob && job.source === "api" ? ` (job ${job.id})` : " (general application)"}`,
        ].filter(Boolean).join("\n")
      );
      fd.set("honeypot", honeypot);
      await postApplication(fd); // 201 for "saved" and "pending" alike: both are a success for the visitor
      setStep("success");
    } catch (err) {
      if (err instanceof OrionApiError && err.code === "invalid_resume") {
        setResumeFile(null);
        setResumeError("We couldn't accept that file. Please attach your resume as a PDF, DOC or DOCX up to 10 MB.");
        setStep("resume");
      } else if (err instanceof OrionApiError && err.code === "invalid_application") {
        const field = (err.fields || []).find((f) => FIELD_STEP[f]);
        if (field) setStep(FIELD_STEP[field]);
        setSubmitError("Please check the details on this step and try again.");
      } else if (err instanceof OrionApiError && err.status === 404 && err.code === "job_not_found") {
        setClosedPrompt(true);
        setSubmitError("This position just closed. Send your resume to our team instead?");
      } else if (err instanceof OrionApiError && err.status === 429) {
        setSubmitError(friendlyError(err, "form"));
      } else if ((err instanceof DOMException && err.name === "AbortError") || err instanceof TypeError) {
        setSubmitError("Couldn't send. Try again.");
      } else {
        setSubmitError(friendlyError(err, "form"));
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (step === "resume" && resumeFile) setStep("contact");
    else if (step === "contact" && contactOk) setStep("compensation");
    else if (step === "compensation") setStep("agreement");
    else if (step === "agreement" && agreedToPrivacy) setStep("review");
    else if (step === "review") void submit(true);
  };

  const nextDisabled =
    (step === "resume" && !resumeFile) || (step === "contact" && !contactOk) || (step === "agreement" && !agreedToPrivacy) || (step === "review" && submitting);

  const nextLabel =
    step === "agreement" ? "Review application" : step === "review" ? (submitting ? "Sending…" : "Send confidentially") : "Continue";

  const editLink = (to: ApplyStep, label = "Edit") => (
    <button type="button" className="jam-edit" onClick={() => setStep(to)}>
      {label}
    </button>
  );

  return (
    <div
      className="jam-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="jam-card">
        {/* LEFT: open-position summary + stepper */}
        <aside className="jam-side">
          <span className="jam-side-k">Applying for</span>
          <p className="jam-side-title">{job.title}</p>
          <p className="jam-side-firm">
            <Lock /> {job.employer}
          </p>
          <p className="jam-side-pay">
            {payText(job.pay)}
            {job.pay && job.pay.period === "year" && <small>base</small>}
          </p>
          <div className="jam-side-chips">
            {job.years && <span>{job.years}</span>}
            <span>{job.mode}</span>
            <span>{job.location}</span>
          </div>

          <ol className="jam-steps" aria-label="Application steps">
            {STEPS.map((s, i) => {
              const state = i < stepIndex ? "done" : i === stepIndex ? "now" : "todo";
              return (
                <li key={s.id} className={`is-${state}`} aria-current={state === "now" ? "step" : undefined}>
                  <span className="jam-dot">{state === "done" ? <Check size={12} /> : i + 1}</span>
                  {s.label}
                </li>
              );
            })}
          </ol>

          <div className="jam-side-justin">
            <Image src={justin.photo} alt="Orion Placement" width={40} height={40} />
            <p>
              <b>Our team</b> reads every application. Nothing goes to the firm without your yes.
            </p>
          </div>
        </aside>

        {/* RIGHT: form */}
        <div className="jam-panel">
          <header className="jam-head">
            <div className="jam-head-l">
              {step !== "success" ? (
                <span className="jam-stepno">
                  Step {stepIndex + 1} of {STEPS.length}
                </span>
              ) : (
                <span className="jam-stepno is-done">Sent</span>
              )}
              {/* compact open-position line for phones (sidebar is hidden there) */}
              <span className="jam-head-seat">
                <b>{job.title}</b>
                <small>{payText(job.pay)}</small>
              </span>
            </div>
            <button type="button" className="jam-close" onClick={onClose} aria-label="Close application">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <div className="jam-progress" aria-hidden="true">
              <span style={{ width: `${percent}%` }} />
            </div>
          </header>

          <main className="jam-main">
            {/* 1. RESUME */}
            {step === "resume" && (
              <section className="jam-step">
                <h2 id="apply-modal-title" className="jam-h2">
                  Add your <em>resume</em>
                </h2>
                <p className="jam-sub">Our team reads it before we get in touch, so we can talk specifics about this open position. A resume is needed to apply.</p>

                {!resumeFile ? (
                  <div className="jam-drop">
                    <input
                      type="file"
                      id="resume-file-input"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFile(e.target.files?.[0])}
                      aria-label="Upload resume"
                    />
                    <span className="jam-drop-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="18" x2="12" y2="12" />
                        <polyline points="9 15 12 12 15 15" />
                      </svg>
                    </span>
                    <b>Drop your resume here, or browse</b>
                    <span>PDF, DOC or DOCX · up to 10 MB</span>
                    {resumeError && (
                      <p className="jam-error" role="alert">
                        {resumeError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className={`jam-file${isReading ? " is-reading" : ""}`}>
                    <span className="jam-file-ico" aria-hidden="true">
                      {isReading ? <span className="jam-spin" /> : <Check size={16} />}
                    </span>
                    <div>
                      <b>{resumeFile.name}</b>
                      <span>{isReading ? "Attaching…" : `${fileSize(resumeFile.size)} · attached`}</span>
                    </div>
                    {resumeError && (
                      <p className="jam-error" role="alert">
                        {resumeError}
                      </p>
                    )}
                    <label className="jam-file-replace">
                      Replace
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                        aria-label="Replace resume"
                      />
                    </label>
                  </div>
                )}

                <p className="jam-note">
                  <Lock />
                  <span>
                    <b>Your name stays private.</b> Orion never shares your identity with a firm without your written
                    approval.
                  </span>
                </p>

              </section>
            )}

            {/* 2. CONTACT */}
            {step === "contact" && (
              <section className="jam-step">
                <h2 id="apply-modal-title" className="jam-h2">
                  How can our team <em>reach you?</em>
                </h2>
                <p className="jam-sub">Use personal details. Our team contacts you privately, never at your current firm.</p>

                <div className="jam-grid">
                  <label className="jam-field">
                    <span>
                      Full name <i>*</i>
                    </span>
                    <input type="text" required autoComplete="name" placeholder="e.g. Rachel Adams" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </label>
                  <label className="jam-field">
                    <span>
                      Personal email <i>*</i>
                    </span>
                    <input type="email" required autoComplete="email" placeholder="you@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <small>{email.trim() && !emailOk ? "Please enter a valid email address." : "Not your current firm’s email."}</small>
                  </label>
                  <label className="jam-field">
                    <span>
                      Mobile number <i>*</i>
                    </span>
                    <input type="tel" required autoComplete="tel" placeholder="(713) 555-0142" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </label>
                  <label className="jam-field">
                    <span>
                      Target market <i>*</i>
                    </span>
                    <input type="text" required placeholder="e.g. Houston, TX" value={city} onChange={(e) => setCity(e.target.value)} />
                  </label>
                  <label className="jam-field is-wide">
                    <span>
                      Current firm <em>optional · kept private</em>
                    </span>
                    <input type="text" placeholder="e.g. Texas boutique, AmLaw 200 firm" value={currentFirm} onChange={(e) => setCurrentFirm(e.target.value)} />
                  </label>
                </div>
              </section>
            )}

            {/* 3. PAY & BAR */}
            {step === "compensation" && (
              <section className="jam-step">
                <h2 id="apply-modal-title" className="jam-h2">
                  Pay, bar status and <em>notice</em>
                </h2>
                <p className="jam-sub">So our team knows whether this open position is a real fit before we reach out.</p>

                <div className="jam-band">
                  <span>This open position pays</span>
                  <b>{payText(job.pay)}</b>
                  <small>
                    {job.pay ? `base ${paySub(job.pay)} · ` : ""}
                    {job.mode}
                  </small>
                </div>

                <label className="jam-field is-wide">
                  <span>
                    Your target base salary <i>*</i>
                  </span>
                  <span className="jam-money">
                    <b>$</b>
                    <input
                      id="app-salary"
                      type="number"
                      min={50000}
                      max={600000}
                      step={5000}
                      value={targetSalary}
                      placeholder="e.g. 150000"
                      onChange={(e) => setTargetSalary(e.target.value)}
                    />
                    <em>a year</em>
                  </span>
                </label>

                <fieldset className="jam-choices">
                  <legend>
                    Bar status <i>*</i>
                  </legend>
                  <div>
                    {BAR_OPTIONS.map((o) => (
                      <button key={o} type="button" className={barStatus === o ? "is-on" : ""} aria-pressed={barStatus === o} onClick={() => setBarStatus(o)}>
                        <span className="jam-radio" aria-hidden="true" />
                        {o}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="jam-choices">
                  <legend>
                    Earliest start <i>*</i>
                  </legend>
                  <div>
                    {NOTICE_OPTIONS.map((o) => (
                      <button key={o} type="button" className={availability === o ? "is-on" : ""} aria-pressed={availability === o} onClick={() => setAvailability(o)}>
                        <span className="jam-radio" aria-hidden="true" />
                        {o}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </section>
            )}

            {/* 4. PRIVACY */}
            {step === "agreement" && (
              <section className="jam-step">
                <h2 id="apply-modal-title" className="jam-h2">
                  Your privacy, <em>in writing</em>
                </h2>
                <p className="jam-sub">How Orion handles your application.</p>

                <ul className="jam-promises">
                  <li>
                    <Check /> Your name and resume go to a firm only after you say yes to that firm.
                  </li>
                  <li>
                    <Check /> Your current firm is never contacted.
                  </li>
                  <li>
                    <Check /> Orion is paid by the hiring firm. It costs you nothing.
                  </li>
                </ul>

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agreedToPrivacy}
                  className={`jam-agree${agreedToPrivacy ? " is-on" : ""}`}
                  onClick={() => setAgreedToPrivacy(!agreedToPrivacy)}
                >
                  <span className="jam-box" aria-hidden="true">
                    {agreedToPrivacy && <Check size={13} />}
                  </span>
                  <span>
                    I agree that Orion Placement can keep my details to represent me confidentially for this and similar
                    open positions. <i>*</i>
                  </span>
                </button>
              </section>
            )}

            {/* 5. REVIEW */}
            {step === "review" && (
              <section className="jam-step">
                <h2 id="apply-modal-title" className="jam-h2">
                  Check it, then <em>send</em>
                </h2>
                <p className="jam-sub">This goes to our team only, not to the firm.</p>

                <div className="jam-review">
                  <div className="jam-rv">
                    <div className="jam-rv-h">
                      <b>Contact</b>
                      {editLink("contact")}
                    </div>
                    <dl>
                      <div>
                        <dt>Name</dt>
                        <dd>{fullName}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>{email}</dd>
                      </div>
                      <div>
                        <dt>Phone</dt>
                        <dd>{phone}</dd>
                      </div>
                      <div>
                        <dt>Market</dt>
                        <dd>{city}</dd>
                      </div>
                      {currentFirm && (
                        <div>
                          <dt>Current firm</dt>
                          <dd>{currentFirm}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  <div className="jam-rv">
                    <div className="jam-rv-h">
                      <b>Resume &amp; bar</b>
                      {editLink("resume", "Change")}
                    </div>
                    <dl>
                      <div>
                        <dt>Resume</dt>
                        <dd>{resumeFile ? resumeFile.name : "Not attached"}</dd>
                      </div>
                      <div>
                        <dt>Bar status</dt>
                        <dd>{barStatus || "Not given"}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="jam-rv">
                    <div className="jam-rv-h">
                      <b>Pay &amp; start</b>
                      {editLink("compensation")}
                    </div>
                    <dl>
                      <div>
                        <dt>Target base</dt>
                        <dd>{Number(targetSalary) > 0 ? `$${Number(targetSalary).toLocaleString("en-US")} a year` : "Not given"}</dd>
                      </div>
                      <div>
                        <dt>Earliest start</dt>
                        <dd>{availability}</dd>
                      </div>
                    </dl>
                  </div>
                  <p className="jam-note is-ok">
                    <Check /> <span>Privacy agreed. No contact with your current firm.</span>
                  </p>
                </div>
              </section>
            )}

            {/* DONE */}
            {step === "success" && (
              <section className="jam-step jam-done">
                <span className="jam-done-ico" aria-hidden="true">
                  <Check size={30} />
                </span>
                <h2 id="apply-modal-title" className="jam-h2">
                  Sent, <em>confidentially.</em>
                </h2>
                <p className="jam-sub">
                  Thanks{fullName ? `, ${fullName.split(" ")[0]}` : ""}. Your application for <b>{job.title}</b> is with Orion
                  Placement.
                </p>
                <ol className="jam-next">
                  <li>
                    <span>1</span>
                    <div>
                      <b>Our team reviews it</b>
                      <p>We check your background against what this firm needs.</p>
                    </div>
                  </li>
                  <li>
                    <span>2</span>
                    <div>
                      <b>A private chat</b>
                      <p>
                        We&apos;ll reach out to you at <b>{email || "your email"}</b> to talk through pay, the team and the firm.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>3</span>
                    <div>
                      <b>You decide</b>
                      <p>Your name goes to the firm only with your written OK.</p>
                    </div>
                  </li>
                </ol>
              </section>
            )}
            {step !== "success" && submitError && (
              <div className="jam-error-box" role="alert">
                <p className="jam-error">{submitError}</p>
                {closedPrompt && (
                  <button type="button" className="jam-error-btn" disabled={submitting} onClick={() => void submit(false)}>
                    Send my resume without this position
                  </button>
                )}
              </div>
            )}
            <input
              type="text"
              name="honeypot"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />
          </main>

          <footer className="jam-foot">
            {step === "success" ? (
              <button type="button" className="jam-next-btn" onClick={onClose}>
                Back to jobs
              </button>
            ) : (
              <>
                {step !== "resume" ? (
                  <button type="button" className="jam-back" onClick={handleBack}>
                    ← Back
                  </button>
                ) : (
                  <span className="jam-foot-note">
                    <Lock /> Confidential
                  </span>
                )}
                <button type="button" className="jam-next-btn" disabled={nextDisabled} onClick={handleNext}>
                  {step === "review" && submitting && <span className="jam-spin is-white" aria-hidden="true" />}
                  {nextLabel}
                  {!(step === "review" && submitting) && <Arrow />}
                </button>
              </>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
