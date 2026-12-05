"use client";

import { useState } from "react";
import { useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import type { SalaryBand } from "@/data";
import type { ToolData } from "@/components/leadtool/toolData";
import { cityLabel } from "@/components/leadtool/toolData";
import { LeadForm } from "@/components/leadtool/LeadForm";
import { SelectField, RadioField, TextField } from "@/components/leadtool/Fields";
import { useResult } from "@/components/leadtool/ResultContext";
import { ResultSection } from "@/components/leadtool/ResultSection";
import { ResultCtas } from "@/components/leadtool/ResultCtas";
import { pickParam } from "@/components/leadtool/validate";
import { k, range, money } from "@/components/leadtool/format";

export const SALARY_FORM_CELLS = [true, false, false, true, false, false, true];

type SalaryResult = { role: string; city: string; exp: string; audience: "firm" | "candidate"; currentBase: number | null };

/** "125000", "$125,000", "125k" and "125" (thousands) all read as dollars. Returns NaN when it isn't a number. */
export function parseBase(s: string): number {
  const t = s.trim().toLowerCase().replace(/[$,\s]/g, "");
  if (!t) return NaN;
  const m = /^(\d+(?:\.\d+)?)(k?)$/.exec(t);
  if (!m) return NaN;
  const n = parseFloat(m[1]) * (m[2] ? 1000 : 1);
  return n < 1000 ? n * 1000 : n;
}

/** Re-keyed on the query string so a link to the same page with new ?role=&city= values prefills again. */
export function SalaryForm({ data }: { data: ToolData }) {
  const sp = useSearchParams();
  return <SalaryFormInner key={sp.toString()} sp={sp} data={data} />;
}

function SalaryFormInner({ data, sp }: { data: ToolData; sp: URLSearchParams | ReadonlyURLSearchParams }) {
  const { set } = useResult<SalaryResult>();
  const [role, setRole] = useState(() => pickParam(sp.get("role"), data.roles.map((r) => r.slug)));
  const [city, setCity] = useState(() => pickParam(sp.get("city"), data.cities.map((c) => c.slug)));
  const [exp, setExp] = useState(() => pickParam(sp.get("exp"), data.expBands.map((b) => b.key)));
  const [audience, setAudience] = useState<"firm" | "candidate">("firm");
  const [base, setBase] = useState("");

  return (
    <LeadForm
      kind="salary"
      label="Salary guide: show the pay band"
      submitLabel="Show the pay band"
      doneMessage="Your pay band is ready in the results section below."
      validate={() => {
        const e: Record<string, string> = {};
        if (!role) e.role = "Please choose a role.";
        if (!city) e.city = "Please choose a city.";
        if (!exp) e.exp = "Please choose the years of experience.";
        if (audience === "candidate" && base.trim()) {
          const n = parseBase(base);
          if (!Number.isFinite(n) || n < 20000 || n > 5000000) e.base = "Enter your base salary as a number, for example 125000.";
        }
        return e;
      }}
      getDetails={() => ({
        role,
        city,
        exp,
        audience,
        currentBase: audience === "candidate" && base.trim() ? Math.round(parseBase(base)) : undefined,
      })}
      onDone={() => set({ role, city, exp, audience, currentBase: audience === "candidate" && base.trim() ? parseBase(base) : null })}
    >
      {({ errors, clear }) => (
        <>
          <SelectField name="role" label="Role" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose a role" options={data.roles.map((r) => ({ value: r.slug, label: r.name }))} error={errors.role} />
          <SelectField name="city" label="City" value={city} onChange={(v) => { setCity(v); clear("city"); }} placeholder="Choose a city" options={data.cities.map((c) => ({ value: c.slug, label: cityLabel(c) }))} error={errors.city} />
          <SelectField name="exp" label="Years of experience" value={exp} onChange={(v) => { setExp(v); clear("exp"); }} placeholder="Choose years" options={data.expBands.map((b) => ({ value: b.key, label: b.label }))} error={errors.exp} />
          <RadioField
            name="audience"
            legend="I'm a..."
            value={audience}
            onChange={(v) => setAudience(v as "firm" | "candidate")}
            options={[
              { value: "firm", label: "Firm hiring" },
              { value: "candidate", label: "Candidate checking my pay" },
            ]}
          />
          {audience === "candidate" && (
            <TextField name="base" label="Current base salary" optional wide value={base} onChange={(v) => { setBase(v); clear("base"); }} inputMode="numeric" placeholder="For example 125000" hint="Base pay per year, before bonus." error={errors.base} autoComplete="off" />
          )}
        </>
      )}
    </LeadForm>
  );
}

function BandTable({ band, expBands, caption, mark, markLabel }: { band: SalaryBand; expBands: ToolData["expBands"]; caption: string; mark?: string; markLabel?: string }) {
  const all = expBands.flatMap((b) => band[b.key as "b1"]);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pct = (n: number) => ((n - lo) / (hi - lo)) * 100;
  return (
    <div className="lt-scroll">
      <table className="lt-table">
        <caption className="lt-sr">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Experience</th>
            <th scope="col">Base pay</th>
            <th scope="col">
              <span className="lt-sr">Where the range sits</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {expBands.map((b) => {
            const r = band[b.key as "b1"] as [number, number];
            const on = mark === b.key;
            return (
              <tr key={b.key} className={on ? "is-you" : undefined}>
                <th scope="row">
                  {b.label}
                  {on && <span className="lt-you">{markLabel}</span>}
                </th>
                <td className="lt-range">{range(r)}</td>
                <td className="lt-barcell" aria-hidden="true">
                  <span className="lt-bar">
                    <span className="lt-bar-fill" style={{ left: `${pct(r[0])}%`, width: `${Math.max(pct(r[1]) - pct(r[0]), 4)}%` }} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function comparison(base: number, band: [number, number]): "below" | "inside" | "above" {
  const kk = base / 1000;
  return kk < band[0] ? "below" : kk > band[1] ? "above" : "inside";
}

export function SalaryResults({ data }: { data: ToolData }) {
  const { value: r, seq, set } = useResult<SalaryResult>();
  if (!r) return null;
  const role = data.roles.find((x) => x.slug === r.role);
  const city = data.cities.find((x) => x.slug === r.city);
  const exp = data.expBands.find((x) => x.key === r.exp);
  if (!role || !city || !exp) return null;
  const band = data.bands[city.slug]?.[role.slug];
  const houston = city.slug !== "houston-tx" ? data.bands["houston-tx"]?.[role.slug] : undefined;
  const others = data.cities.filter((c) => c.slug !== city.slug && data.bands[c.slug]?.[role.slug]);
  const markLabel = r.audience === "firm" ? "Your candidate's level" : "You're here";

  return (
    <ResultSection
      id="results"
      seq={seq}
      title={`${role.name} pay in ${city.name}`}
      sub={
        band ? (
          <p>
            <span className="lt-median">Median {k(band.median)}</span>
            <span className="lt-dot" aria-hidden="true">
              {" "}
              ·{" "}
            </span>
            <span>Typical experience: {band.typical}</span>
          </p>
        ) : undefined
      }
    >
      {band ? (
        <div className="lt-panel">
          <BandTable band={band} expBands={data.expBands} caption={`Base pay by years of experience, ${role.name} in ${cityLabel(city)}`} mark={r.exp} markLabel={markLabel} />
          {r.audience === "firm" ? (
            <p className="lt-reading">An offer inside this range is in line with the market for this level.</p>
          ) : r.currentBase ? (
            (() => {
              const c = comparison(r.currentBase, band[r.exp as "b1"] as [number, number]);
              return (
                <p className="lt-reading">
                  Your pay compared with this range: <strong>{c}</strong>. At {money(r.currentBase)}, your current base sits {c === "inside" ? "inside" : c === "below" ? "below" : "above"} the {range(band[r.exp as "b1"] as [number, number])} range for {exp.label}.
                </p>
              );
            })()
          ) : (
            <p className="lt-reading">Add your current base salary above and show the pay band again to see how it compares with this range.</p>
          )}
        </div>
      ) : (
        <div className="lt-panel">
          <p className="lt-reading lt-reading-lead">
            We don&apos;t have a verified band for {role.name.toLowerCase()} in {cityLabel(city)} yet. Our team will email you figures for your search.
          </p>
          {houston && (
            <>
              <h3 className="rs-h3 lt-sub-h">Houston, for reference</h3>
              <BandTable band={houston} expBands={data.expBands} caption={`Houston base pay by years of experience for ${role.name}, shown for reference only`} />
              <p className="lt-reading lt-note">This is the Houston band for the same role. It is not the band for {city.name}.</p>
            </>
          )}
        </div>
      )}

      {band && others.length > 0 && (
        <div className="lt-others">
          <h3 className="rs-h3 lt-sub-h">{role.name} in other cities</h3>
          <ul className="rs-chips">
            {others.map((c) => (
              <li key={c.slug}>
                <button type="button" className="rs-chip lt-chip" onClick={() => set({ ...r, city: c.slug })}>
                  {cityLabel(c)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="lt-footline">Pay bands from Orion placement data and verified market records, {data.asOf}. Base pay only; bonuses and equity are separate.</p>

      <ResultCtas
        primary={{ label: "Request Candidates", href: "/find-candidates" }}
        others={[
          { label: "Check your own salary", href: "/salary-check" },
          { label: "Book a call", href: data.calendly, external: true },
        ]}
      />
    </ResultSection>
  );
}
