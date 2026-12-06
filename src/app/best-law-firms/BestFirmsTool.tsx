"use client";

import { useState, type ReactNode } from "react";
import { useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import Link from "next/link";
import type { ToolData } from "@/components/leadtool/toolData";
import { cityLabel } from "@/components/leadtool/toolData";
import { LeadForm } from "@/components/leadtool/LeadForm";
import { SelectField, RadioField, TextField } from "@/components/leadtool/Fields";
import { useResult } from "@/components/leadtool/ResultContext";
import { ResultSection } from "@/components/leadtool/ResultSection";
import { ResultCtas } from "@/components/leadtool/ResultCtas";
import { pickParam } from "@/components/leadtool/validate";
import { questions } from "./content";

export const FIRMS_FORM_CELLS = [true, false, false, true, true, false, false];

type FirmsResult = { name: string; email: string; role: string; city: string; cityOther: string };

const ARRANGEMENTS = [
  { value: "on-site", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
  { value: "any", label: "Any" },
];
const SIZES = [
  { value: "small", label: "Small (under 10)" },
  { value: "mid", label: "Mid-size (10-50)" },
  { value: "any", label: "No preference" },
];

/** Re-keyed on the query string so a link to the same page with new ?role=&city= values prefills again. */
export function BestFirmsForm({ data }: { data: ToolData }) {
  const sp = useSearchParams();
  return <BestFirmsFormInner key={sp.toString()} sp={sp} data={data} />;
}

function BestFirmsFormInner({ data, sp }: { data: ToolData; sp: URLSearchParams | ReadonlyURLSearchParams }) {
  const { set } = useResult<FirmsResult>();
  const [role, setRole] = useState(() => pickParam(sp.get("role"), data.roles.map((r) => r.slug)));
  const [city, setCity] = useState(() => pickParam(sp.get("city"), [...data.cities.map((c) => c.slug), "other"]));
  const [cityOther, setCityOther] = useState("");
  const [exp, setExp] = useState(() => pickParam(sp.get("exp"), data.expBands.map((b) => b.key)));
  const [arrangement, setArrangement] = useState("any");
  const [firmSize, setFirmSize] = useState("any");

  return (
    <LeadForm
      kind="firms"
      label="Best law firms: get my list of firms"
      submitLabel="Get my list of firms"
      emailLabel="Email"
      showFirm={false}
      doneMessage="Thanks. Your confirmation and the questions to ask are in the section below."
      validate={() => {
        const e: Record<string, string> = {};
        if (!role) e.role = "Please choose a practice area.";
        if (!city) e.city = "Please choose a city.";
        if (city === "other" && !cityOther.trim()) e.cityOther = "Please tell us the city.";
        else if (cityOther.trim().length > 200) e.cityOther = "Please keep this under 200 characters.";
        if (!exp) e.exp = "Please choose the years of experience.";
        return e;
      }}
      getDetails={() => ({ role, city, cityOther: city === "other" ? cityOther.trim() : undefined, exp, arrangement, firmSize })}
      onDone={(c) => set({ name: c.name, email: c.email, role, city, cityOther: cityOther.trim() })}
    >
      {({ errors, clear }) => (
        <>
          <SelectField name="role" label="Practice area" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose a practice area" options={data.roles.map((r) => ({ value: r.slug, label: r.name }))} error={errors.role} />
          <SelectField name="city" label="City" value={city} onChange={(v) => { setCity(v); clear("city"); }} placeholder="Choose a city" options={[...data.cities.map((c) => ({ value: c.slug, label: cityLabel(c) })), { value: "other", label: "Another city" }]} error={errors.city} />
          <SelectField name="exp" label="Years of experience" value={exp} onChange={(v) => { setExp(v); clear("exp"); }} placeholder="Choose years" options={data.expBands.map((b) => ({ value: b.key, label: b.label }))} error={errors.exp} />
          {city === "other" && <TextField name="cityOther" label="Which city?" wide maxLength={200} value={cityOther} onChange={(v) => { setCityOther(v); clear("cityOther"); }} error={errors.cityOther} />}
          <RadioField name="arrangement" legend="Work arrangement" value={arrangement} onChange={setArrangement} options={ARRANGEMENTS} />
          <RadioField name="firmSize" legend="Firm size preference" value={firmSize} onChange={setFirmSize} options={SIZES} />
        </>
      )}
    </LeadForm>
  );
}

export function BestFirmsResults({ data, criteria }: { data: ToolData; criteria: [string, string][] }): ReactNode {
  const { value: r, seq } = useResult<FirmsResult>();
  if (!r) return null;
  const role = data.roles.find((x) => x.slug === r.role);
  const city = data.cities.find((x) => x.slug === r.city);
  if (!role) return null;
  const cityName = city ? city.name : r.cityOther;
  const jobsHref = `/jobs?q=${encodeURIComponent(role.short)}${cityName ? `&l=${encodeURIComponent(cityName)}` : ""}`;
  const salaryHref = city ? `/salaries?role=${role.slug}&city=${city.slug}` : `/salaries?role=${role.slug}`;

  return (
    <ResultSection id="results" seq={seq} title={`Thanks, ${r.name}.`} sub={<p>Our team will email a list of firms for {role.short} in {cityName} to {r.email}. Your details stay confidential until you say yes.</p>}>
      <div className="lt-panel">
        <h3 className="rs-h3 lt-sub-h">How we judge a firm</h3>
        <ul className="guide-list">
          {criteria.map(([t, d]) => (
            <li key={t}>
              <strong>{t}.</strong> {d}
            </li>
          ))}
        </ul>
        <h3 className="rs-h3 lt-sub-h">Questions to ask any firm before you join</h3>
        <ol className="lt-olist">
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <ul className="lt-links">
          <li>
            <Link href={jobsHref} className="rs-textlink">
              See open jobs for {role.short} in {cityName} <span aria-hidden="true">&rarr;</span>
            </Link>
          </li>
          <li>
            <Link href={salaryHref} className="rs-textlink">
              See the pay band for {role.short} <span aria-hidden="true">&rarr;</span>
            </Link>
          </li>
        </ul>
      </div>
      <ResultCtas primary={{ label: "Submit your resume", href: "/upload-resume" }} others={[]} />
    </ResultSection>
  );
}
