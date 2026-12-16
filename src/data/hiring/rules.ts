// pickTop3: pure, deterministic rules that choose three places for one opening. See PLAN section 3.1.
import { CHANNELS } from "./channels";
import { SOURCES } from "./sources";
import { VENUES } from "./venues";
import type { Entry, Pick, PickInput } from "./types";

const ALL: Entry[] = [...CHANNELS, ...VENUES, ...SOURCES];
/** LinkedIn Jobs and Indeed always appear together (feature 29): picks use the combined entry, tables list the two rows. */
const COMBINED_ID = "linkedin-indeed";
const SPLIT_IDS = ["linkedin-jobs", "indeed"];
const PICKABLE: Entry[] = ALL.filter((e) => !SPLIT_IDS.includes(e.id));

export const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware",
  DC: "Washington, DC", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas",
  KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island",
  SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

/** Kinds that count as "not a board" for the diversity rule, and as "channels" for the post-side cap. */
const NON_BOARD = new Set(["network", "search"]);
const isChannel = (e: Entry) => NON_BOARD.has(e.kind);
const isLocal = (e: Entry) => e.kind === "bar" || e.kind === "state-society" || e.reach === "state" || e.local === true;

function stateOf(input: PickInput): string | null {
  return input.arrangement === "remote" ? null : input.state;
}

function practiceMatch(e: Entry, input: PickInput): boolean {
  if (!e.practices) return false;
  const role = (input.role ?? "").toLowerCase();
  return e.practices.some((p) => role.includes(p));
}

/** Step 1: every entry that may be shown for this input. */
export function eligibleEntries(input: PickInput): Entry[] {
  const state = stateOf(input);
  return PICKABLE.filter(
    (e) =>
      e.side.includes(input.side) &&
      e.industries.includes(input.industry) &&
      (e.families === "*" || e.families.includes(input.family)) &&
      e.seniority.includes(input.seniority) &&
      (e.familySeniority?.[input.family] ?? e.seniority).includes(input.seniority) &&
      (!e.practices || practiceMatch(e, input)) &&
      (!e.metros || (input.arrangement !== "remote" && !!input.city && e.metros.includes(input.city))) &&
      (e.reach !== "state" || (state !== null && (e.states ?? []).includes(state))),
  );
}

function score(e: Entry, input: PickInput): number {
  let s = 0;
  if (e.families !== "*") s += 40;
  else if (e.industries.length < 3) s += 25;
  else s += 10;
  if (practiceMatch(e, input)) s += 10;
  if (input.timeline === "asap") {
    if (e.speed === "fast") s += 15;
    if (e.speed === "pipeline") s -= 20;
  } else if (input.timeline === "planning") {
    if (e.speed === "pipeline") s += 15;
  }
  if (input.arrangement === "remote") {
    if (e.remoteFriendly) s += 10;
  } else if (e.reach === "state") {
    s += 12;
  }
  return s;
}

/** Scores with the rule that a matching practice-area entry always outranks a state or local bar. */
function ranked(input: PickInput): Entry[] {
  const elig = eligibleEntries(input);
  const raw = new Map(elig.map((e) => [e.id, score(e, input)]));
  const matched = elig.filter((e) => practiceMatch(e, input)).map((e) => raw.get(e.id)!);
  const ceiling = matched.length ? Math.min(...matched) - 0.5 : Infinity;
  const adj = (e: Entry) => (isLocal(e) && !practiceMatch(e, input) ? Math.min(raw.get(e.id)!, ceiling) : raw.get(e.id)!);
  return elig.sort((a, b) => adj(b) - adj(a) || a.rank - b.rank || a.name.localeCompare(b.name));
}

function needsNonBoard(input: PickInput): boolean {
  if (input.industry !== "executive") return false;
  return input.side === "hire" || input.seniority === "senior";
}

/** Step 5: one plain sentence from the entry's bestFor plus at most one context clause. Our guidance, never a statistic. */
export function whyFor(e: Entry, input: PickInput): string {
  const base = `Best for ${e.bestFor}.`;
  const state = stateOf(input);
  let clause = "";
  if (e.reach === "state" && state) {
    const audience = e.audience ?? (input.industry === "legal" ? "lawyers" : input.industry === "finance" ? "CPAs" : "professionals");
    const name = STATE_NAMES[state] ?? state;
    clause = /^[A-Z][a-z]/.test(e.audience ?? "") ? `Read by ${e.audience}.` : `Read by ${name} ${audience}.`;
  } else if (input.timeline === "asap" && e.speed === "fast") {
    clause = "Quick to set up, so replies can start this week.";
  } else if (input.timeline === "planning" && e.speed === "pipeline") {
    clause = "Builds a pool you can draw on when you're ready.";
  } else if (input.arrangement === "remote" && e.remoteFriendly) {
    clause = "Reaches people outside your city.";
  }
  return clause ? `${base} ${clause}` : base;
}

export type Top3Detail = { picks: Pick[]; relaxed: string[] };

function build(list: Entry[], input: PickInput, caps: { channel: boolean; local: boolean }): Entry[] {
  const channelCap = input.industry === "executive" && input.seniority === "senior" ? 2 : 1;
  const chosen: Entry[] = [];
  const ok = (e: Entry, current: Entry[]) => {
    if (current.includes(e)) return false;
    if (e.kind === "general-board" && current.some((x) => x.kind === "general-board")) return false;
    if (caps.local && isLocal(e) && current.some(isLocal)) return false;
    if (caps.channel && input.side === "post" && isChannel(e) && current.filter(isChannel).length >= channelCap) return false;
    return true;
  };
  for (const e of list) {
    if (chosen.length === 3) break;
    if (ok(e, chosen)) chosen.push(e);
  }
  if (chosen.length === 3 && needsNonBoard(input) && !chosen.some((e) => NON_BOARD.has(e.kind))) {
    const base = chosen.slice(0, 2);
    const candidate = list.find((e) => NON_BOARD.has(e.kind) && ok(e, base));
    if (candidate) chosen[2] = candidate;
  }
  return chosen;
}

export function pickTop3Detailed(input: PickInput): Top3Detail {
  const list = ranked(input);
  const relaxed: string[] = [];
  let chosen = build(list, input, { channel: true, local: true });
  if (chosen.length < 3) { relaxed.push("channel cap"); chosen = build(list, input, { channel: false, local: true }); }
  if (chosen.length < 3) { relaxed.push("local cap"); chosen = build(list, input, { channel: false, local: false }); }
  if (chosen.length < 3) throw new Error(`pickTop3: only ${chosen.length} eligible entries for ${JSON.stringify(input)}`);
  return { picks: chosen.map((entry) => ({ entry, why: whyFor(entry, input) })), relaxed };
}

export function pickTop3(input: PickInput): Pick[] {
  return pickTop3Detailed(input).picks;
}

export const rankedEntries = ranked;
export const isLocalEntry = isLocal;
export const isChannelEntry = isChannel;
export const matchesPractice = practiceMatch;

/** Rows for a guide section: entries that name the family, plus LinkedIn Jobs and Indeed together (post side). 3 to 6 rows. */
export function tableFor(side: "post" | "hire", industry: string, family: string): Entry[] {
  const list = ALL.filter((e) => e.side.includes(side) && e.industries.includes(industry as never) && e.id !== COMBINED_ID);
  const specific = list
    .filter((e) => Array.isArray(e.families) && e.families.includes(family) && e.reach === "national" && e.kind !== "general-board")
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  const rows = specific.slice(0, side === "post" ? 4 : 5);
  if (side === "post") {
    for (const id of SPLIT_IDS) {
      const general = list.find((e) => e.id === id);
      if (general && !rows.includes(general)) rows.push(general);
    }
  }
  return rows.slice(0, 6);
}
