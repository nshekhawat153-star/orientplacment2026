"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ToolData } from "@/components/leadtool/toolData";
import { cityLabel } from "@/components/leadtool/toolData";
import { LeadForm } from "@/components/leadtool/LeadForm";
import { RadioField, SelectField, TextField } from "@/components/leadtool/Fields";
import { pickParam } from "@/components/leadtool/validate";
import type { LeadOutcome, LeadPayload } from "@/components/leadtool/submitLead";
import type { Contact } from "@/components/leadtool/validate";
import { RESOURCES, type ResourceId } from "./resourceConfig";

type Props = {
  id: ResourceId;
  data: ToolData;
  /** Prefill from ?role=&city=&exp= (resource pages only; the popup starts empty) */
  readParams?: boolean;
};

/** emailed: the resource reached the inbox. failed: the request did not get through (network, rate limit), so ask to try again. */
type Done = { contact: Contact; emailed: boolean; failed: boolean };

/** The resource request form: a few questions about what they need, then name and email. On success it shows "check your inbox". */
export function ResourceRequestForm(props: Props) {
  return props.readParams ? <WithParams {...props} /> : <Request {...props} params={null} />;
}

function WithParams(props: Props) {
  const sp = useSearchParams();
  return <Request key={sp.toString()} {...props} params={sp} />;
}

function Request({ id, data, params }: Props & { params: URLSearchParams | ReturnType<typeof useSearchParams> | null }) {
  const [done, setDone] = useState<Done | null>(null);
  const [round, setRound] = useState(0);
  const res = RESOURCES[id];
  if (done) return <Sent id={id} done={done} onAgain={() => { setDone(null); setRound((n) => n + 1); }} />;
  const onDone = (contact: Contact, outcome: LeadOutcome) =>
    setDone({ contact, emailed: outcome.status === "sent" && outcome.emailed, failed: outcome.status !== "sent" });
  const common = { data, params, submit: res.submit, onDone };
  return (
    <div className="rr" key={round}>
      {id === "salary" && <SalaryFields {...common} />}
      {id === "kit" && <KitFields {...common} />}
      {id === "post" && <PostFields {...common} />}
      {id === "hire" && <HireFields {...common} />}
      {id === "firms" && <FirmsFields {...common} />}
    </div>
  );
}

type FieldsProps = {
  data: ToolData;
  params: URLSearchParams | ReturnType<typeof useSearchParams> | null;
  submit: string;
  onDone: (c: Contact, o: LeadOutcome) => void;
};

const roleOptions = (d: ToolData) => d.roles.map((r) => ({ value: r.slug, label: r.name }));
const cityOptions = (d: ToolData) => d.cities.map((c) => ({ value: c.slug, label: cityLabel(c) }));
const expOptions = (d: ToolData) => d.expBands.map((b) => ({ value: b.key, label: b.label }));
const param = (p: FieldsProps["params"], key: string, allowed: string[]) => pickParam(p?.get(key), allowed);

function Shell({ kind, submit, onDone, emailLabel = "Work email", showFirm = true, validate, getDetails, children }: {
  kind: LeadPayload["kind"];
  submit: string;
  onDone: FieldsProps["onDone"];
  emailLabel?: string;
  showFirm?: boolean;
  validate: () => Record<string, string>;
  getDetails: () => Record<string, string | number | undefined>;
  children: (api: { errors: Record<string, string>; clear: (k: string) => void }) => React.ReactNode;
}) {
  return (
    <LeadForm
      kind={kind}
      label={submit}
      submitLabel={submit}
      emailLabel={emailLabel}
      showFirm={showFirm}
      doneMessage="Sent. Check your inbox."
      validate={validate}
      getDetails={getDetails}
      onDone={onDone}
    >
      {children}
    </LeadForm>
  );
}

/* ---------------- Salary guide ---------------- */
function SalaryFields({ data, params, submit, onDone }: FieldsProps) {
  const [role, setRole] = useState(() => param(params, "role", data.roles.map((r) => r.slug)));
  const [city, setCity] = useState(() => param(params, "city", data.cities.map((c) => c.slug)));
  const [exp, setExp] = useState(() => param(params, "exp", data.expBands.map((b) => b.key)));
  const [audience, setAudience] = useState<"firm" | "candidate">(() => (params?.get("for") === "me" ? "candidate" : "firm"));
  return (
    <Shell
      kind="salary"
      submit={submit}
      onDone={onDone}
      emailLabel="Email"
      validate={() => {
        const e: Record<string, string> = {};
        if (!role) e.role = "Please choose a role.";
        if (!city) e.city = "Please choose a city.";
        if (!exp) e.exp = "Please choose the years of experience.";
        return e;
      }}
      getDetails={() => ({ role, city, exp, audience })}
    >
      {({ errors, clear }) => (
        <>
          <RadioField
            name="audience"
            legend="This is for"
            value={audience}
            onChange={(v) => setAudience(v as "firm" | "candidate")}
            options={[
              { value: "firm", label: "A hire at my firm" },
              { value: "candidate", label: "Checking my own pay" },
            ]}
          />
          <SelectField name="role" label="Role" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose a role" options={roleOptions(data)} error={errors.role} />
          <SelectField name="city" label="City" value={city} onChange={(v) => { setCity(v); clear("city"); }} placeholder="Choose a city" options={cityOptions(data)} error={errors.city} />
          <SelectField name="exp" label="Experience" value={exp} onChange={(v) => { setExp(v); clear("exp"); }} placeholder="Choose years" options={expOptions(data)} error={errors.exp} />
        </>
      )}
    </Shell>
  );
}

/* ---------------- Hiring kit ---------------- */
const INDUSTRIES = [
  { value: "legal", label: "Legal" },
  { value: "finance", label: "Finance" },
  { value: "executives", label: "Executives" },
];
function KitFields({ data, params, submit, onDone }: FieldsProps) {
  const [industry, setIndustry] = useState(() => param(params, "industry", INDUSTRIES.map((i) => i.value)) || "legal");
  const [role, setRole] = useState(() => param(params, "role", data.roles.map((r) => r.slug)));
  const [seniority, setSeniority] = useState(() => param(params, "seniority", data.expBands.map((b) => b.key)) || param(params, "exp", data.expBands.map((b) => b.key)));
  const [arrangement, setArrangement] = useState<"on-site" | "hybrid" | "remote">("on-site");
  const [city, setCity] = useState(() => param(params, "city", data.cities.map((c) => c.slug)));
  const [roleText, setRoleText] = useState("");
  const legal = industry === "legal";
  return (
    <Shell
      kind={legal ? "kit" : "kit-request"}
      submit={submit}
      onDone={onDone}
      validate={() => {
        const e: Record<string, string> = {};
        if (legal) {
          if (!role) e.role = "Please choose a role.";
          if (!seniority) e.seniority = "Please choose the experience level.";
        } else if (!roleText.trim()) e.roleText = "Please tell us the role you're hiring.";
        else if (roleText.trim().length > 200) e.roleText = "Please keep this under 200 characters.";
        return e;
      }}
      getDetails={() => (legal ? { industry, role, seniority, arrangement, city: city || undefined } : { industry, roleText: roleText.trim() })}
    >
      {({ errors, clear }) => (
        <>
          <RadioField name="industry" legend="Industry" value={industry} onChange={setIndustry} options={INDUSTRIES} />
          {legal ? (
            <>
              <SelectField name="role" label="Role" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose a role" options={roleOptions(data)} error={errors.role} />
              <SelectField name="seniority" label="Experience" value={seniority} onChange={(v) => { setSeniority(v); clear("seniority"); }} placeholder="Choose years" options={expOptions(data)} error={errors.seniority} />
              <SelectField name="city" label="City" optional value={city} onChange={setCity} placeholder="Not sure yet" options={cityOptions(data)} />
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
            <TextField name="roleText" label="Role you're hiring" wide value={roleText} onChange={(v) => { setRoleText(v); clear("roleText"); }} maxLength={200} placeholder={industry === "finance" ? "For example, staff accountant" : "For example, chief operating officer"} error={errors.roleText} />
          )}
        </>
      )}
    </Shell>
  );
}

/* ---------------- Where to post a job ---------------- */
const POST_TYPES = [
  { value: "attorney", label: "Experienced attorney" },
  { value: "new", label: "Law clerk or new attorney" },
  { value: "paralegal", label: "Paralegal or legal assistant" },
];
function PostFields({ data, params, submit, onDone }: FieldsProps) {
  const [roleType, setRoleType] = useState(() => param(params, "for", POST_TYPES.map((t) => t.value)) || "attorney");
  const [city, setCity] = useState(() => param(params, "city", data.cities.map((c) => c.slug)));
  return (
    <Shell kind="post" submit={submit} onDone={onDone} validate={() => ({})} getDetails={() => ({ roleType, city: city || undefined })}>
      {() => (
        <>
          <RadioField name="roleType" legend="You're hiring" value={roleType} onChange={setRoleType} options={POST_TYPES} />
          <SelectField name="city" label="City" optional wide value={city} onChange={setCity} placeholder="Anywhere in the US" options={cityOptions(data)} hint="We put the bar boards for your state first." />
        </>
      )}
    </Shell>
  );
}

/* ---------------- Where to hire from ---------------- */
const HIRE_TYPES = [
  { value: "attorney", label: "Experienced attorney" },
  { value: "litigator", label: "Litigator with trial experience" },
  { value: "inhouse", label: "Attorney with in-house or corporate experience" },
  { value: "new", label: "First-year associate" },
  { value: "clerk", label: "Law clerk or summer associate" },
  { value: "paralegal", label: "Paralegal or legal assistant" },
];
function HireFields({ params, submit, onDone }: FieldsProps) {
  const [roleType, setRoleType] = useState(() => param(params, "for", HIRE_TYPES.map((t) => t.value)));
  return (
    <Shell
      kind="hire-from"
      submit={submit}
      onDone={onDone}
      validate={(): Record<string, string> => (roleType ? {} : { roleType: "Please choose who you're hiring." })}
      getDetails={() => ({ roleType })}
    >
      {({ errors, clear }) => (
        <SelectField name="roleType" label="You're hiring" wide value={roleType} onChange={(v) => { setRoleType(v); clear("roleType"); }} placeholder="Choose one" options={HIRE_TYPES} error={errors.roleType} />
      )}
    </Shell>
  );
}

/* ---------------- Best firms (candidates) ---------------- */
function FirmsFields({ data, params, submit, onDone }: FieldsProps) {
  const [role, setRole] = useState(() => param(params, "role", data.roles.map((r) => r.slug)));
  const [city, setCity] = useState(() => param(params, "city", data.cities.map((c) => c.slug)));
  const [cityOther, setCityOther] = useState("");
  const [exp, setExp] = useState(() => param(params, "exp", data.expBands.map((b) => b.key)));
  return (
    <Shell
      kind="firms"
      submit={submit}
      onDone={onDone}
      emailLabel="Email"
      showFirm={false}
      validate={() => {
        const e: Record<string, string> = {};
        if (!role) e.role = "Please choose your practice area.";
        if (!city) e.city = "Please choose a city.";
        else if (city === "other" && !cityOther.trim()) e.cityOther = "Please tell us the city.";
        if (!exp) e.exp = "Please choose your years of experience.";
        return e;
      }}
      getDetails={() => ({ role, city, cityOther: city === "other" ? cityOther.trim() : undefined, exp })}
    >
      {({ errors, clear }) => (
        <>
          <SelectField name="role" label="Practice area" wide value={role} onChange={(v) => { setRole(v); clear("role"); }} placeholder="Choose one" options={roleOptions(data)} error={errors.role} />
          <SelectField name="city" label="City" value={city} onChange={(v) => { setCity(v); clear("city"); }} placeholder="Choose a city" options={[...cityOptions(data), { value: "other", label: "Somewhere else" }]} error={errors.city} />
          <SelectField name="exp" label="Experience" value={exp} onChange={(v) => { setExp(v); clear("exp"); }} placeholder="Choose years" options={expOptions(data)} error={errors.exp} />
          {city === "other" && <TextField name="cityOther" label="Which city?" wide value={cityOther} onChange={(v) => { setCityOther(v); clear("cityOther"); }} error={errors.cityOther} autoComplete="address-level2" />}
        </>
      )}
    </Shell>
  );
}

/* ---------------- Sent ---------------- */
function Sent({ id, done, onAgain }: { id: ResourceId; done: Done; onAgain: () => void }) {
  const res = RESOURCES[id];
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => h.current?.focus(), []);
  const name = done.contact.name.split(/\s+/)[0] || "";
  const candidate = res.audience === "candidate";
  if (done.failed) {
    return (
      <div className="rr-sent" role="alert">
        <h3 className="rr-sent-h" tabIndex={-1} ref={h}>
          That didn&apos;t go through
        </h3>
        <p className="rr-sent-p">We couldn&apos;t send your request just now. Please wait a minute and try again.</p>
        <div className="rr-sent-actions">
          <button type="button" className="rs-btn" onClick={onAgain}>
            Try again
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="rr-sent" role="status" aria-live="polite">
      <span className="rr-sent-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
      </span>
      <h3 className="rr-sent-h" tabIndex={-1} ref={h}>
        {done.emailed ? "Check your inbox" : `Thanks${name ? `, ${name}` : ""}. We've got it.`}
      </h3>
      <p className="rr-sent-p">
        {done.emailed ? (
          <>
            We&apos;ve sent your {res.title.toLowerCase()} to <b>{done.contact.email}</b>. It can take a minute to arrive. If you don&apos;t see it, check your spam folder.
          </>
        ) : (
          <>
            Our team will email your {res.title.toLowerCase()} to <b>{done.contact.email}</b> shortly.
          </>
        )}
      </p>
      {id === "firms" && done.emailed && <p className="rr-sent-note">Your list of firms follows from our team, after they&apos;ve looked at what fits.</p>}
      <div className="rr-sent-actions">
        {candidate ? (
          <Link href="/jobs" className="rs-btn">
            See open jobs
          </Link>
        ) : (
          <Link href="/find-candidates" className="rs-btn">
            Find candidates
          </Link>
        )}
        <button type="button" className="lt-btn-ghost" onClick={onAgain}>
          Request another
        </button>
      </div>
    </div>
  );
}
