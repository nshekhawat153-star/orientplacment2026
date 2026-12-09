import { cities } from "@/data";

/**
 * Reads one plain-language job search ("Estate planning paralegal in Houston, TX, remote, $90k+")
 * into the URL filters the jobs board already understands:
 *   q      the words that must appear in the job title (GET /jobs `q`: every word must match)
 *   l      a place: "City, ST", a city, a state name or code
 *   remote true when the text asks for remote work
 *   payK   minimum yearly base in thousands
 * Filler words ("jobs", "looking for", "years of experience") are dropped so `q` stays matchable.
 */
export type ParsedJobQuery = { q: string; l: string; remote: boolean; payK: number | null };

const STATES =
  "alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|district of columbia|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming";

const STATE_CODES =
  "AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY";

const CITY_NAMES = cities.map((c) => c.name).sort((a, b) => b.length - a.length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const FILLER =
  /\b(?:i'?m|i am|looking|look|searching|search|seeking|want|wanting|need|find|show|me|open|jobs?|positions?|roles?|openings?|opportunit(?:y|ies)|work|working|for|a|an|the|with|and|or|of|at|to|up|least|over|above|minimum|min|salary|pay|base|paying|per|year|yearly|annual|experience|experienced|years?|yrs?|in|near|around|based|on-?site|hybrid|any|anywhere)\b/gi;

export function parseJobQuery(raw: string): ParsedJobQuery {
  let t = ` ${raw.replace(/\s+/g, " ").trim()} `;
  let l = "";
  let payK: number | null = null;

  // Remote
  const remote = /\b(?:fully\s+)?remote\b|\bwork from home\b|\bwfh\b/i.test(t);
  t = t.replace(/\b(?:fully\s+)?remote\b|\bwork from home\b|\bwfh\b/gi, " ");

  // Pay: "$120k", "120k+", "$120,000", "120,000" (yearly, in thousands)
  const pay = t.match(/\$\s?(\d{2,3})(?:[,.]?(\d{3}))?\s*(k)?\s*\+?|\b(\d{2,3})\s*k\b\+?|\b(\d{2,3}),(\d{3})\b/i);
  if (pay) {
    const n = Number(pay[1] ?? pay[4] ?? pay[5]);
    // "up to $145k" is a ceiling, not a minimum: the board only filters by a minimum, so leave it out
    const ceiling = /\b(?:up to|under|below|less than|max(?:imum)?)\s*$/i.test(t.slice(0, pay.index));
    if (!ceiling && n >= 20 && n <= 900) payK = n;
    t = t.replace(pay[0], " ");
  }

  // Years of experience: "3-5 years", "5+ yrs", "10 years of experience"
  t = t.replace(/\b\d{1,2}\s*(?:-|–|to)\s*\d{1,2}\s*\+?\s*(?:years?|yrs?)\b|\b\d{1,2}\s*\+?\s*(?:years?|yrs?)\b/gi, " ");

  // Place, in order of confidence
  const cityState = t.match(/\b([A-Za-z][A-Za-z .'-]{1,40}?),\s*([A-Za-z]{2})\b(?![A-Za-z])/);
  const known = CITY_NAMES.length ? t.match(new RegExp(`\\b(${CITY_NAMES.map(esc).join("|")})\\b`, "i")) : null;
  const state = t.match(new RegExp(`\\b(${STATES})\\b`, "i"));
  const code = t.match(new RegExp(`(?:^|[\\s,])(${STATE_CODES})(?=[\\s,]*$)`));
  const inPlace = t.match(/\b(?:in|near|around|based in)\s+([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2})\b/);
  if (cityState) {
    const city = cityState[1].replace(/^.*\b(?:in|near|around)\s+/i, "").trim();
    l = `${city}, ${cityState[2].toUpperCase()}`;
    t = t.replace(cityState[0], (m) => m.replace(new RegExp(`${esc(city)},\\s*${cityState[2]}`), " "));
  } else if (known) {
    l = known[1];
    t = t.replace(known[0], " ");
  } else if (state) {
    l = state[1].replace(/\b\w/g, (c) => c.toUpperCase());
    t = t.replace(state[0], " ");
  } else if (code) {
    l = code[1];
    t = t.replace(new RegExp(`${code[1]}(?=[\\s,]*$)`), " ");
  } else if (inPlace) {
    l = inPlace[1];
    t = t.replace(inPlace[1], " ");
  }

  const q = t
    .replace(FILLER, " ")
    .replace(/[,;:!?()+$|/]+/g, " ")
    .replace(/(^|\s)[-–.]+(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { q, l, remote, payK };
}

/** The search box text for a URL state, so a shared link or the back button shows what is being searched. */
export function composeJobQuery(q: string, l: string, remote: boolean, payK: number | null): string {
  const parts = [q];
  if (l) parts.push(`in ${l}`);
  let s = parts.filter(Boolean).join(" ");
  if (remote) s = s ? `${s}, remote` : "Remote";
  if (payK) s = s ? `${s}, $${payK}k+` : `$${payK}k+`;
  return s;
}
