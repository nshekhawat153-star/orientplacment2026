import React from "react";
import Image from "next/image";
import { fakeFirm } from "./redactedText";
import type { ResumeDoc, ResumeEntry, ResumeSection } from "./resumeTypes";

interface ResumeDocumentProps {
  doc: ResumeDoc;
  /** Seed for the made-up employer text (usually the candidate id) */
  seed: string;
  /** Employer names are blurred, made-up text */
  redacted?: boolean;
  /** Name and employers are shown revealed */
  signed?: boolean;
  /** Candidate name, shown above the title once signed */
  fullName?: string;
  /** Employer name shown for a work entry once signed (falls back to the text in the data) */
  signedEmployer?: (entryIndex: number) => string;
  /** Work bullets are replaced by a short note and the later sections are hidden */
  locked?: boolean;
  lockedNote?: string;
  /** Slim facts row under the location (only fields the API returns) */
  facts?: string[];
  /** Years of experience: shown large, ahead of everything else in the header */
  years?: number | null;
  /** Average expected base pay, already formatted, e.g. "$123k" */
  avgPay?: string | null;
  /** Footer fine print for the signed state (does not reveal anything) */
  footerSigned?: boolean;
}

function splitSubtitle(subtitle: string): { first: string; last: string } {
  const parts = subtitle.split(" | ").map((p) => p.trim());
  if (parts.length < 2) return { first: parts[0] || "", last: "" };
  return { first: parts[0], last: parts[parts.length - 1] };
}

function norm(h: string): string {
  return h.trim().toLowerCase();
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="rd-bullets">
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

function Employer({
  text,
  index,
  seed,
  redacted,
  signed,
  signedEmployer,
}: {
  text: string;
  index: number;
  seed: string;
  redacted: boolean;
  signed: boolean;
  signedEmployer?: (i: number) => string;
}) {
  if (signed) {
    return <span className="fc-name-revealed">{signedEmployer ? signedEmployer(index) : text}</span>;
  }
  if (redacted) {
    return (
      <span className="fc-redact-text" role="img" aria-label="Employer name hidden">
        <span aria-hidden="true">{fakeFirm(`${seed}-${index}`)}</span>
      </span>
    );
  }
  return <span>{text}</span>;
}

function WorkEntry({ entry, index, ...rest }: { entry: ResumeEntry; index: number } & Omit<React.ComponentProps<typeof Employer>, "text" | "index"> & { locked: boolean; lockedNote: string }) {
  const { first, last } = splitSubtitle(entry.subtitle);
  const { locked, lockedNote, ...empl } = rest;
  return (
    <div className="rd-entry">
      <div className="rd-entry-head">
        <span className="rd-entry-title">{entry.title}</span>
        {last && <span className="rd-entry-dates">{last}</span>}
      </div>
      <div className="rd-employer">
        <Employer text={first} index={index} {...empl} />
      </div>
      {locked ? <p className="rd-locked">{lockedNote}</p> : <Bullets items={entry.bullets} />}
    </div>
  );
}

function GenericSection({ section }: { section: ResumeSection }) {
  return (
    <>
      {section.type === "text" && <p className="rd-summary">{section.content}</p>}
      {section.type === "bullet_list" && <Bullets items={section.items || []} />}
      {section.type === "detailed_list" &&
        (section.entries || []).map((e, i) => (
          <div className="rd-entry" key={i}>
            <div className="rd-entry-head">
              <span className="rd-entry-title">{e.title}</span>
            </div>
            {e.subtitle && <div className="rd-edu-sub">{e.subtitle}</div>}
            {e.bullets?.length > 0 && <Bullets items={e.bullets} />}
          </div>
        ))}
    </>
  );
}

export function ResumeDocument({
  doc,
  seed,
  redacted = false,
  signed = false,
  fullName,
  signedEmployer,
  locked = false,
  lockedNote = "Full caseload breakdown opens with your work email.",
  facts,
  years,
  avgPay,
  footerSigned = false,
}: ResumeDocumentProps) {
  return (
    <article className="rd-doc">
      <header className="rd-head">
        {signed && fullName && <div className="rd-name fc-name-revealed">{fullName}</div>}
        <h2 className="rd-title">{doc.title}</h2>
        <div className="rd-location">{doc.location}</div>
        {(years != null || avgPay) && (
          <div className="rd-stats">
            {years != null && (
              <div className="rd-stat is-years">
                <span>Experience</span>
                <strong>
                  {years}
                  <small>{years === 1 ? "year" : "years"}</small>
                </strong>
              </div>
            )}
            {avgPay && (
              <div className="rd-stat">
                <span>Expected base</span>
                <strong>{avgPay}</strong>
              </div>
            )}
          </div>
        )}
        {facts && facts.length > 0 && (
          <div className="rd-facts">
            {facts.map((f, i) => (
              <React.Fragment key={i}>
                {i > 0 && (
                  <span className="rd-facts-sep" aria-hidden="true">
                    {" "}
                    &middot;{" "}
                  </span>
                )}
                <span>{f}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {doc.sections.map((section, si) => {
        const h = norm(section.heading);
        const isWork = section.type === "detailed_list" && h.includes("experience");
        const isEdu = section.type === "detailed_list" && h.includes("education");
        const isSkills = section.type === "bullet_list" && h.includes("skill");
        // While locked, only the header, summary, skills and the work roles (without bullets) show
        if (locked && !isWork && section.type !== "text" && !isSkills) return null;

        let body: React.ReactNode;
        if (isWork) {
          body = (section.entries || []).map((entry, i) => (
            <WorkEntry
              key={i}
              entry={entry}
              index={i}
              seed={seed}
              redacted={redacted}
              signed={signed}
              signedEmployer={signedEmployer}
              locked={locked}
              lockedNote={lockedNote}
            />
          ));
        } else if (isEdu) {
          body = (section.entries || []).map((e, i) => (
            <div className="rd-entry" key={i}>
              <div className="rd-entry-title">{e.title}</div>
              {e.subtitle && <div className="rd-edu-sub">{e.subtitle}</div>}
              {e.bullets?.length > 0 && <Bullets items={e.bullets} />}
            </div>
          ));
        } else if (isSkills) {
          body = (
            <div className="rd-skills">
              {(section.items || []).map((s, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <span className="rd-skill-sep" aria-hidden="true">
                      {" "}
                      •{" "}
                    </span>
                  )}
                  <span className="rd-skill">{s}</span>
                </React.Fragment>
              ))}
            </div>
          );
        } else {
          body = <GenericSection section={section} />;
        }

        return (
          <section className="rd-section" key={si}>
            <h3 className="rd-heading">{section.heading}</h3>
            {body}
          </section>
        );
      })}
      <footer className="rd-foot">
        <div className="rd-foot-row">
          <span className="rd-foot-brand">
            <Image src="/images/orion-logo.png" alt="" width={22} height={22} className="rd-foot-logo" />
            Prepared by Orion Placement
          </span>
          <span className="rd-foot-label">Confidential candidate profile</span>
        </div>
        <p className="rd-foot-fine">
          {footerSigned
            ? "Fee agreement signed. We will email you the candidate\u2019s name and contact details once the candidate approves."
            : "Names, employers and contact details are withheld. We share them with the candidate\u2019s approval once the fee agreement is signed."}
        </p>
      </footer>
    </article>
  );
}
