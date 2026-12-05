"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import type { ToolData } from "@/components/leadtool/toolData";
import { cityLabel } from "@/components/leadtool/toolData";
import { LeadForm } from "@/components/leadtool/LeadForm";
import { SelectField, RadioField, TextField } from "@/components/leadtool/Fields";
import { useResult } from "@/components/leadtool/ResultContext";
import { ResultSection } from "@/components/leadtool/ResultSection";
import { ResultCtas } from "@/components/leadtool/ResultCtas";
import { CopyButton } from "@/components/leadtool/CopyButton";
import { pickParam } from "@/components/leadtool/validate";
import { buildKit, scorecardCsv, weighted, PAY_RULES_NOTE, type ScoreRow } from "./kitBuild";

export const KIT_FORM_CELLS = [true, true, false, false, true, true, false, false, true];

const INDUSTRIES = [
  { value: "legal", label: "Legal" },
  { value: "finance", label: "Finance" },
  { value: "executives", label: "Executives" },
];

type KitResult =
  | { mode: "kit"; role: string; seniority: string; arrangement: "on-site" | "hybrid" | "remote"; city: string; firm: string }
  | { mode: "request"; industry: string };

/** Re-keyed on the query string so a link to the same page with new ?role=&city= values prefills again. */
export function HiringKitForm({ data }: { data: ToolData }) {
  const sp = useSearchParams();
  return <HiringKitFormInner key={sp.toString()} sp={sp} data={data} />;
}

function HiringKitFormInner({ data, sp }: { data: ToolData; sp: URLSearchParams | ReadonlyURLSearchParams }) {
  const { set } = useResult<KitResult>();
  const [industry, setIndustry] = useState(() => pickParam(sp.get("industry"), INDUSTRIES.map((i) => i.value)) || "legal");
  const [role, setRole] = useState(() => pickParam(sp.get("role"), data.roles.map((r) => r.slug)));
  const [seniority, setSeniority] = useState(() => pickParam(sp.get("seniority") || sp.get("exp"), data.expBands.map((b) => b.key)));
  const [arrangement, setArrangement] = useState<"on-site" | "hybrid" | "remote">("on-site");
  const [city, setCity] = useState(() => pickParam(sp.get("city"), data.cities.map((c) => c.slug)));
  const [roleText, setRoleText] = useState("");
  const legal = industry === "legal";

  return (
    <LeadForm
      kind={legal ? "kit" : "kit-request"}
      label="Hiring kit: build my kit"
      submitLabel={legal ? "Build my hiring kit" : "Send my request"}
      doneMessage={legal ? "Your hiring kit is ready in the section below." : "Thanks, our team will send your kit."}
      validate={() => {
        const e: Record<string, string> = {};
        if (legal) {
          if (!role) e.role = "Please choose a role.";
          if (!seniority) e.seniority = "Please choose a seniority.";
        } else if (!roleText.trim()) e.roleText = "Please tell us the role you're hiring.";
        else if (roleText.trim().length > 200) e.roleText = "Please keep this under 200 characters.";
        return e;
      }}
      getDetails={() => (legal ? { industry, role, seniority, arrangement, city: city || undefined } : { industry, roleText: roleText.trim() })}
      onDone={(c) =>
        set(legal ? { mode: "kit", role, seniority, arrangement, city, firm: c.firm } : { mode: "request", industry })
      }
    >
      {({ errors, clear }) => (
        <>
          <RadioField name="industry" legend="Industry" value={industry} onChange={setIndustry} options={INDUSTRIES} />
          {legal ? (
            <>
              <SelectField name="role" label="Role" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose a role" options={data.roles.map((r) => ({ value: r.slug, label: r.name }))} error={errors.role} />
              <SelectField name="seniority" label="Seniority" value={seniority} onChange={(v) => { setSeniority(v); clear("seniority"); }} placeholder="Choose years" options={data.expBands.map((b) => ({ value: b.key, label: b.label }))} error={errors.seniority} />
              <SelectField name="city" label="City" optional value={city} onChange={setCity} placeholder="Not sure yet" options={data.cities.map((c) => ({ value: c.slug, label: cityLabel(c) }))} hint="Used for the pay range line." />
              <RadioField
                name="arrangement"
                legend="Work arrangement"
                value={arrangement}
                onChange={(v) => setArrangement(v as typeof arrangement)}
                options={[
                  { value: "on-site", label: "On-site" },
                  { value: "hybrid", label: "Hybrid" },
                  { value: "remote", label: "Remote" },
                ]}
              />
            </>
          ) : (
            <>
              <p className="lt-note-box">We&apos;re putting finance and executive kits together. Tell us the role and we&apos;ll send you one.</p>
              <TextField name="roleText" label="Role you're hiring" wide maxLength={200} value={roleText} onChange={(v) => { setRoleText(v); clear("roleText"); }} error={errors.roleText} />
            </>
          )}
        </>
      )}
    </LeadForm>
  );
}

function AutoText({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = `kit-${label.toLowerCase().replace(/\s+/g, "-")}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <>
      <label className="lt-sr" htmlFor={id}>
        {label} (editable)
      </label>
      <textarea id={id} ref={ref} className="kit-edit" value={value} onChange={(e) => onChange(e.target.value)} spellCheck />
      <div className="kit-print" aria-hidden="true">
        {value}
      </div>
    </>
  );
}

function KitSection({ n, title, hint, actions, children }: { n: number; title: string; hint: string; actions: ReactNode; children: ReactNode }) {
  return (
    <section className="kit-sec" aria-labelledby={`kit-s${n}`}>
      <div className="kit-sec-head">
        <div>
          <h3 className="rs-h3" id={`kit-s${n}`}>
            {n}. {title}
          </h3>
          <p className="kit-hint">{hint}</p>
        </div>
        <div className="kit-actions lt-noprint">{actions}</div>
      </div>
      {children}
    </section>
  );
}

function KitView({ r, data }: { r: Extract<KitResult, { mode: "kit" }>; data: ToolData }) {
  const built = buildKit(r, data);
  const [jd, setJd] = useState(built.jd);
  const [qs, setQs] = useState(built.questions);
  const [offer, setOffer] = useState(built.offer);
  const [weights, setWeights] = useState(built.rows.map((x) => String(x.w)));
  const [scores, setScores] = useState<string[]>(built.rows.map(() => ""));
  const [notes, setNotes] = useState<string[]>(built.rows.map(() => ""));
  const rows: ScoreRow[] = built.rows.map((x, i) => ({ ...x, w: Math.max(0, Number(weights[i]) || 0) }));
  const total = weighted(rows, scores);
  const wsum = rows.reduce((a, x) => a + x.w, 0);
  const upd = (arr: string[], set: (a: string[]) => void, i: number, v: string) => set(arr.map((x, j) => (j === i ? v : x)));

  return (
    <>
      <div className="kit-bar lt-noprint">
        <p>Edit anything below, then copy it or print the whole kit. Bracketed text is for you to fill in.</p>
        <button type="button" className="lt-btn-ghost" onClick={() => window.print()}>
          Print the kit
        </button>
      </div>

      <KitSection n={1} title="Job description draft" hint="Edit the text, then copy it into your posting." actions={<CopyButton getText={() => jd} what="Job description" />}>
        <AutoText label="Job description" value={jd} onChange={setJd} />
      </KitSection>

      <KitSection n={2} title="Interview questions" hint="The same set for every candidate, with two questions for this role." actions={<CopyButton getText={() => qs} what="Interview questions" />}>
        <AutoText label="Interview questions" value={qs} onChange={setQs} />
        <aside className="kit-warn" aria-labelledby="kit-notask">
          <h4 id="kit-notask">What not to ask</h4>
          <ul>
            <li>Don&apos;t ask about age, race, color, religion, sex (including pregnancy), national origin, disability or genetic information. Questions about family plans, ancestry, religion or the language spoken at home belong on this list too.</li>
            <li>Before an offer, don&apos;t ask about a disability or anything likely to reveal one. You can ask candidates to describe how they would do the job&apos;s tasks.</li>
            <li>Ask every candidate the same core questions, score them on the same scorecard, and keep your interview notes.</li>
            <li>Pregnancy accommodation rules were expanded by the Pregnant Workers Fairness Act; check the current EEOC guidance and your state and local fair-chance and pay-transparency laws.</li>
          </ul>
          <p>
            Read more from the EEOC:{" "}
            <a href="https://www.eeoc.gov/what-shouldnt-i-ask-when-hiring" target="_blank" rel="noopener noreferrer">
              What shouldn&apos;t I ask when hiring?
            </a>{" "}
            and{" "}
            <a href="https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring" target="_blank" rel="noopener noreferrer">
              What can&apos;t I ask when hiring?
            </a>{" "}
            This is a general summary, not legal advice.
          </p>
        </aside>
      </KitSection>

      <KitSection n={3} title="Scorecard" hint="Rate each competency from 1 to 5 after every interview. Change the weights to fit your firm." actions={<CopyButton getText={() => scorecardCsv(rows, scores, notes)} label="Copy as CSV text" what="Scorecard" />}>
        <div className="lt-scroll kit-score">
          <table className="lt-table kit-table">
            <caption className="lt-sr">Interview scorecard</caption>
            <thead>
              <tr>
                <th scope="col">Competency</th>
                <th scope="col">Weight</th>
                <th scope="col">Score (1-5)</th>
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.k}>
                  <th scope="row">
                    {row.k}
                    <span className="kit-sub">{row.hint}</span>
                  </th>
                  <td>
                    <input className="lt-input kit-num" type="number" min={0} max={100} inputMode="numeric" aria-label={`Weight for ${row.k}`} value={weights[i]} onChange={(e) => upd(weights, setWeights, i, e.target.value)} />
                  </td>
                  <td>
                    <select className="lt-input lt-select kit-num" aria-label={`Score for ${row.k}`} value={scores[i]} onChange={(e) => upd(scores, setScores, i, e.target.value)}>
                      <option value="">-</option>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input className="lt-input" type="text" aria-label={`Notes for ${row.k}`} value={notes[i]} onChange={(e) => upd(notes, setNotes, i, e.target.value)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="kit-total" role="status" aria-live="polite">
          Weight total: {wsum}. Weighted score: {total === null ? "rate at least one competency" : `${total.toFixed(1)} out of 5`}.
        </p>
      </KitSection>

      <KitSection n={4} title="Offer outline" hint="An outline to adapt, not legal advice." actions={<CopyButton getText={() => offer} what="Offer outline" />}>
        <AutoText label="Offer outline" value={offer} onChange={setOffer} />
      </KitSection>

      <p className="kit-attrib">
        This page includes information from the{" "}
        <a href="https://www.onetcenter.org/license_db.html" target="_blank" rel="noopener noreferrer">
          O*NET 31.0 Database
        </a>{" "}
        by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license (
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          https://creativecommons.org/licenses/by/4.0/
        </a>
        ). O*NET® is a trademark of USDOL/ETA. Orion Placement has modified this information by rewording and adapting it for law firm job descriptions; USDOL/ETA has not approved, endorsed, or tested these modifications. Duties summaries also draw on the{" "}
        <a href="https://www.bls.gov/ooh/" target="_blank" rel="noopener noreferrer">
          U.S. Bureau of Labor Statistics Occupational Outlook Handbook
        </a>
        .
      </p>
      <p className="kit-attrib">{PAY_RULES_NOTE}</p>

      <div className="lt-noprint">
        <ResultCtas title="Want candidates now?" primary={{ label: "Request Candidates", href: "/find-candidates" }} others={[]} />
      </div>
    </>
  );
}

export function HiringKitResults({ data }: { data: ToolData }) {
  const { value: r, seq } = useResult<KitResult>();
  if (!r) return null;
  if (r.mode === "request") {
    return (
      <ResultSection id="kit" seq={seq} title="Thanks, our team will send your kit.">
        <ResultCtas primary={{ label: "Request Candidates", href: "/find-candidates" }} others={[]} />
      </ResultSection>
    );
  }
  const role = data.roles.find((x) => x.slug === r.role);
  const exp = data.expBands.find((x) => x.key === r.seniority);
  if (!role || !exp) return null;
  return (
    <ResultSection id="kit" seq={seq} title={`Your hiring kit: ${role.name} (${exp.label})`}>
      <KitView key={seq} r={r} data={data} />
    </ResultSection>
  );
}
