"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/app/jobs/jobs-redesign.css";
import "./upload-resume.css";
import { roles, cities, jobs, findRole, findCity, parseResume, Job } from "@/data";
import { JobListCard } from "@/app/jobs/components/JobListCard";
import { useLiveJobs } from "@/app/jobs/components/useLiveJobs";
import { roleCityQuery } from "@/lib/job-view";
import { OrionApiError, friendlyError, isValidResumeFile, postApplication, type JobsQuery } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { CandidatePrivacy } from "@/components/CandidatePrivacy";
import { PkHero, PkSection, PkFaq, PkCallCard, PkCheck, PkArrow } from "@/components/PageKit";

type Mode = "any" | "on-site" | "hybrid";

const FAQ = [
  {
    q: "Who reads my resume?",
    a: "Our team, personally. It is never added to public databases, never indexed by search engines and never shared with a firm without your OK.",
  },
  {
    q: "Can my current firm find out?",
    a: "No. There is no public candidate directory, and Orion never contacts your current firm for references. Everything goes through your personal email or phone.",
  },
  {
    q: "Does it cost me anything?",
    a: "No. It is free for candidates. The hiring firm pays Orion, and nothing comes out of your salary or bonus.",
  },
  {
    q: "What happens when I like an open role?",
    a: "Our team calls you with the firm’s name, the partners, the culture, billable expectations and the full pay. Your resume goes to the firm only if you say yes.",
  },
];


export function UploadResumeClient() {
  const router = useRouter();

  const [fileName, setFileName] = useState("");
  // The file that will be sent (PDF, DOC or DOCX). A .txt only prefills the basics and can't be sent.
  const [attach, setAttach] = useState<File | null>(null);
  const [fileNote, setFileNote] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [ready, setReady] = useState(false); // something was uploaded or pasted

  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [years, setYears] = useState("");
  const [minPay, setMinPay] = useState("");
  const [mode, setMode] = useState<Mode>("any");
  const [jobFrom, setJobFrom] = useState<Job | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [honeypot, setHoneypot] = useState("");

  // Links from job cards arrive as /upload-resume#role=...&city=...&job=...
  useEffect(() => {
    const apply = () => {
      const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const r = h.get("role");
      const c = h.get("city");
      const j = h.get("job");
      if (r && findRole(r)) setRole(r);
      if (c && findCity(c)) setCity(c);
      if (j) setJobFrom(jobs.find((x) => x.id === j) || null);
    };
    const t = window.setTimeout(apply, 0);
    return () => window.clearTimeout(t);
  }, []);

  const fillFrom = (text: string) => {
    const p = parseResume(text);
    if (p.role) setRole(p.role);
    if (p.city) setCity(p.city);
    if (p.years != null) setYears(String(p.years));
    if (p.min) setMinPay(String(Math.round(p.min)));
    if (p.mode) setMode(p.mode);
  };

  const scrollToProfile = () =>
    window.setTimeout(() => document.getElementById("profile")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);

  const onFile = (file?: File) => {
    if (!file) return;
    const isText = /\.txt$/i.test(file.name) || file.type === "text/plain";
    if (isValidResumeFile(file)) {
      setAttach(file);
      setFileNote("");
    } else if (isText) {
      setAttach(null);
      setFileNote("We read the basics from that text file. To send your resume, please attach it as a PDF, DOC or DOCX.");
    } else {
      setFileNote("Please choose a PDF, DOC or DOCX under 10 MB.");
      return;
    }
    setFileName(file.name);
    setReady(true);
    if (isText) {
      const reader = new FileReader();
      reader.onload = () => fillFrom(String(reader.result || ""));
      reader.readAsText(file);
    }
    scrollToProfile();
  };

  const onAttach = (file?: File) => {
    if (!file) return;
    if (!isValidResumeFile(file)) {
      setAttach(null);
      setSendError("Please attach your resume as a PDF, DOC or DOCX up to 10 MB.");
      return;
    }
    setAttach(file);
    setSendError("");
  };

  const onPaste = () => {
    if (!pasteText.trim()) return;
    fillFrom(pasteText);
    setReady(true);
    scrollToProfile();
  };

  // Matches: live open positions for the role, city, minimum base and office picked (newest ones when nothing is picked)
  const matchQuery: JobsQuery = useMemo(() => {
    const q = roleCityQuery(role, city);
    if (minPay && Number(minPay) > 0) q.salary_min = Number(minPay) * 1000;
    if (mode !== "any") q.remote = false;
    return q;
  }, [role, city, minPay, mode]);
  const live = useLiveJobs(matchQuery, 4);
  const matches = live.jobs;

  const roleObj = findRole(role);
  const cityObj = findCity(city);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!name.trim() || !isLeadEmail(email)) {
      setSendError("Please add your name and a valid email.");
      return;
    }
    if (!attach) {
      setSendError("Your resume file is required. Please attach it as a PDF, DOC or DOCX.");
      return;
    }
    setSending(true);
    setSendError("");
    try {
      const fd = new FormData();
      fd.set("name", name.trim());
      fd.set("email", email.trim());
      if (phone.trim()) fd.set("phone", phone.trim());
      if (cityObj) {
        fd.set("city", cityObj.name);
        fd.set("state", cityObj.state);
      }
      if (Number(minPay) > 0) fd.set("expected_salary", String(Number(minPay) * 1000));
      fd.set("resume", attach);
      const lines = [
        roleObj ? `Practice area: ${roleObj.name}` : "",
        years ? `Years in practice: ${years}` : "",
        mode !== "any" ? `Office: ${mode === "on-site" ? "On-site" : "Hybrid"}` : "Office: On-site or hybrid",
        jobFrom ? `Came from: ${jobFrom.title}` : "",
      ].filter(Boolean);
      if (lines.length) fd.set("message", lines.join("\n"));
      fd.set("honeypot", honeypot);
      await postApplication(fd); // general upload: no job_id
      setSent(true);
    } catch (err) {
      if (err instanceof OrionApiError && err.code === "invalid_resume") {
        setAttach(null);
        setSendError("We couldn't accept that file. Please attach your resume as a PDF, DOC or DOCX up to 10 MB.");
      } else if (err instanceof OrionApiError && err.code === "invalid_application") {
        setSendError("Please check your name, email and phone, then try again.");
      } else if (err instanceof OrionApiError && err.status === 429) {
        setSendError(friendlyError(err, "form"));
      } else if ((err instanceof DOMException && err.name === "AbortError") || err instanceof TypeError) {
        setSendError("Couldn't send. Try again.");
      } else {
        setSendError(friendlyError(err, "form"));
      }
    } finally {
      setSending(false);
    }
  };

  const uploadCard = (
    <div className="pk-form ur-up">
      <span className="pk-form-k">Free · Private · Confidential</span>
      <h2 className="pk-form-h">{ready ? "Resume added" : "Add your resume"}</h2>

      {ready ? (
        <div className="ur-file">
          <span className="ur-file-ico" aria-hidden="true">
            <PkCheck size={16} />
          </span>
          <div>
            <b>{fileName || "Pasted resume text"}</b>
            <span>{fileNote || "Now check the basics below so we can match you."}</span>
          </div>
          <a href="#profile" className="ur-file-go">
            Continue <PkArrow size={14} />
          </a>
        </div>
      ) : (
        <div className="ur-drop">
          <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Upload resume" />
          <span className="ur-drop-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 12 15 15" />
            </svg>
          </span>
          <b>Drop your resume here, or browse</b>
          <span>PDF, DOC or DOCX · up to 10 MB · never posted anywhere</span>
          {fileNote && <span role="alert" style={{ color: "#B42318" }}>{fileNote}</span>}
        </div>
      )}

      {!ready &&
        (pasteOpen ? (
          <div className="ur-paste">
            <label className="pk-field is-wide">
              <span>Paste resume text</span>
              <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} rows={4} placeholder="Paste the text of your resume" />
            </label>
            <button type="button" className="pk-btn is-dark" onClick={onPaste} disabled={!pasteText.trim()}>
              Use this text
            </button>
          </div>
        ) : (
          <div className="ur-alt">
            <button type="button" onClick={() => setPasteOpen(true)}>
              Paste text instead
            </button>
            <span aria-hidden="true">·</span>
            <a href="#profile">Skip, just set my basics</a>
          </div>
        ))}

      <p className="pk-form-fine">
        <PkCheck size={12} /> No firm sees your name until you say yes.
      </p>
    </div>
  );

  return (
    <div className="ur">
      <PkHero
        eyebrow="For candidates · Free and confidential"
        title="Submit your resume."
        accent="See the open positions that fit."
        lead="Your resume is shared only as a redacted resume, also called a blind resume, until you approve. Our team matches you to lateral open positions at boutique and mid-size firms across the country, with the pay shown when the firm shares it. Your current firm never finds out."
        trustItems={["Free for candidates", "Name hidden until you say yes", "Current firm never contacted"]}
        side={uploadCard}
      >
        <p className="ur-hero-alt">
          Not ready to share it? <Link href="/salary-check">Check your pay first →</Link>
        </p>
      </PkHero>

      {/* PROFILE + MATCHES */}
      <PkSection
        tone="light"
        id="profile"
        kicker={role ? "Your matches" : "Open positions"}
        title={role ? (live.loading || live.failed ? "Open positions that fit" : `${live.total.toLocaleString("en-US")} ${live.total === 1 ? "open position fits" : "open positions fit"}`) : "Set your basics,"}
        accent={role ? "your background." : "see what fits."}
        lead={
          jobFrom
            ? `You came from “${jobFrom.title}”. Send your resume and our team will talk to you about it first.`
            : "Change anything below and the open positions update. Nothing is shared until you send it."
        }
        className="ur-match-sec"
      >
        <div className="ur-grid">
          <div className="ur-left">
            <div className="ur-card">
              <h3>Your basics</h3>
              <div className="pk-fields">
                <label className="pk-field is-wide">
                  <span>Practice area</span>
                  <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="">Select practice area</option>
                    {roles.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="pk-field">
                  <span>City</span>
                  <select value={city} onChange={(e) => setCity(e.target.value)}>
                    <option value="">Any city</option>
                    {cities.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}, {c.state}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="pk-field">
                  <span>Years in practice</span>
                  <input inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value.replace(/\D/g, "").slice(0, 2))} placeholder="e.g. 5" />
                </label>
                <label className="pk-field">
                  <span>
                    Minimum base <em>$k</em>
                  </span>
                  <input inputMode="numeric" value={minPay} onChange={(e) => setMinPay(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="e.g. 120" />
                </label>
                <label className="pk-field">
                  <span>Office</span>
                  <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                    <option value="any">On-site or hybrid</option>
                    <option value="on-site">On-site</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="ur-card is-send" id="send">
              {sent ? (
                <div className="pk-form-done" role="status">
                  <span className="pk-form-done-ico" aria-hidden="true">
                    <PkCheck size={28} />
                  </span>
                  <h3>Resume received, privately.</h3>
                  <p>
                    Our team will reach you at <b>{email}</b> to talk about the open positions that fit.
                  </p>
                </div>
              ) : (
                <form onSubmit={send}>
                  <h3>Submit it to our team</h3>
                  <p className="ur-send-sub">
                    {roleObj
                      ? `We’ll talk you through ${live.total > 1 ? "these open positions" : live.total === 1 ? "this open position" : "unlisted open positions"} for ${roleObj.name.toLowerCase()}s${cityObj ? ` in ${cityObj.name}` : ""}.`
                      : "We’ll reach out about open positions that fit, including ones that never get posted."}
                  </p>
                  <div className="pk-fields">
                    <label className="pk-field is-wide">
                      <span>Full name</span>
                      <input type="text" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Full name" />
                    </label>
                    <label className="pk-field">
                      <span>Personal email</span>
                      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@gmail.com" />
                    </label>
                    <label className="pk-field">
                      <span>
                        Mobile <em>optional</em>
                      </span>
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="(713) 555-0142" />
                    </label>
                  </div>
                  <label className="pk-field is-wide ur-attach">
                    <span>
                      Your resume file <em>PDF, DOC or DOCX</em>
                    </span>
                    {attach ? (
                      <span style={{ fontWeight: 600, fontSize: 14, color: "#08142A" }}>
                        {attach.name}
                        <button type="button" onClick={() => setAttach(null)} aria-label="Remove file" style={{ marginLeft: 10, border: 0, background: "none", color: "#1D4ED8", fontWeight: 600, cursor: "pointer" }}>
                          Change
                        </button>
                      </span>
                    ) : (
                      <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => onAttach(e.target.files?.[0])} aria-label="Attach your resume (PDF, DOC or DOCX)" />
                    )}
                  </label>
                  <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
                  {sendError && (
                    <p role="alert" style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.5, color: "#B42318", fontWeight: 500 }}>
                      {sendError}
                    </p>
                  )}
                  {!attach && !sendError && <p style={{ margin: "10px 0 0", fontSize: 13.5, color: "#475569" }}>Attach your resume (PDF, DOC or DOCX) to send it. It&apos;s required.</p>}
                  <button type="submit" className="pk-btn is-primary ur-send-btn" disabled={sending || !name.trim() || !email.trim()} aria-busy={sending}>
                    {sending ? "Sending…" : "Submit my resume confidentially"} {!sending && <PkArrow />}
                  </button>
                  <p className="pk-form-fine">Not your work email. Nothing goes to a firm without your yes.</p>
                </form>
              )}
            </div>
          </div>

          <div className="ur-right">
            {live.loading ? (
              <div className="ur-jobs" role="status" aria-busy="true" aria-label="Loading open positions">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="jb-skel" aria-hidden="true">
                    <span className="jb-skel-bar is-k" />
                    <span className="jb-skel-bar is-t" />
                    <span className="jb-skel-bar is-m" />
                    <span className="jb-skel-bar is-p" />
                  </div>
                ))}
              </div>
            ) : live.failed ? (
              <div className="ur-none" role="alert">
                <h3>We couldn’t load the open positions.</h3>
                <p>{live.errorMessage}</p>
                <button type="button" className="pk-btn is-dark" onClick={live.retry}>
                  Try again
                </button>
              </div>
            ) : matches.length === 0 ? (
              <div className="ur-none">
                <h3>No listed open position fits that yet.</h3>
                <p>Many open roles are filled before they’re ever posted. Submit your resume and our team will bring you the unlisted ones.</p>
                <a href="#send" className="pk-btn is-dark">
                  Submit my resume
                </a>
              </div>
            ) : (
              <>
                {!role && <p className="ur-right-note">Newest open positions. Pick a practice area to see your matches.</p>}
                <div className="ur-jobs">
                  {matches.slice(0, 4).map((j) => (
                    <JobListCard key={j.id} job={j} selected={false} onSelect={(x) => router.push(`/jobs?job=${encodeURIComponent(x.id)}`)} />
                  ))}
                </div>
                <Link href="/jobs" className="ur-all">
                  See all open positions <PkArrow size={14} />
                </Link>
              </>
            )}
          </div>
        </div>
      </PkSection>

      {/* WHAT A FIRM SEES */}
      <PkSection
        tone="dark"
        kicker="Your privacy"
        title="What a firm sees"
        accent="before you say yes."
        lead="Firms see a redacted resume. Your identity stays with our team until you approve a specific firm."
      >
        <CandidatePrivacy />
      </PkSection>

      {/* FAQ + CALL */}
      <PkSection tone="light">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Questions
            </span>
            <h2 className="pk-h2">
              Before you <em>submit.</em>
            </h2>
            <p className="pk-sec-lead">
              Want to know your number first? <Link href="/salary-check">Run the free salary check</Link>.
            </p>
          </div>
          <PkFaq items={FAQ} />
        </div>
        <div className="ur-call">
          <PkCallCard
            audience="candidate"
            title="Rather talk"
            accentWords="before you share?"
            text="A private call with our team. We’ll tell you what the market looks like for you right now."
          />
        </div>
      </PkSection>
    </div>
  );
}
