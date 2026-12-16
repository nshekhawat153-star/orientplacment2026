import { CHANNELS } from "./channels";
import { SOURCES } from "./sources";
import { VENUES } from "./venues";
import type { Entry, Side } from "./types";

export * from "./types";
export * from "./families";
export { CHANNELS } from "./channels";
export { VENUES } from "./venues";
export { SOURCES } from "./sources";
export { PAY_LAWS, PAY_LAW_LINE, payLawFor } from "./payLaws";
export { STATS } from "./stats";
export { pickTop3, pickTop3Detailed, eligibleEntries, rankedEntries, tableFor, isLocalEntry, isChannelEntry, matchesPractice, STATE_NAMES } from "./rules";

/** Every entry in one list. Channels serve both sides; venues are post only; sources are hire only. */
export const ENTRIES: Entry[] = [...CHANNELS, ...VENUES, ...SOURCES];
export const entriesFor = (side: Side) => ENTRIES.filter((e) => e.side.includes(side));
export const ENTRY_BY_ID: Record<string, Entry> = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));
export * from "./emailModel";
export * from "./guides";
export * from "./plan";
