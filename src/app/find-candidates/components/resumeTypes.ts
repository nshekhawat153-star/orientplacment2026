/*
  Resume format. This is the same shape the Orion Resume API returns in `resume`
  (see docs/website-api.md, section 6), so a real API resume can be rendered by
  ResumeDocument with no changes.
*/
export interface ResumeEntry {
  title: string;
  /** Work experience: "<employer> | <Month YYYY - Month YYYY or Present>". Education: "<school> | <Month YYYY>". */
  subtitle: string;
  bullets: string[];
}

export interface ResumeSection {
  heading: string;
  type: "text" | "bullet_list" | "detailed_list";
  content?: string;
  items?: string[];
  entries?: ResumeEntry[];
}

export interface ResumeDoc {
  title: string;
  location: string;
  sections: ResumeSection[];
}
