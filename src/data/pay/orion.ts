// Orion's own placement bands (legal), re-exported unchanged. Values are $K ranges per city, role and experience band.
// Label on the page: "Orion placement bands, October 2026" (source line: "Orion placement and verified market records").
export { bands, roles, cities, expBands, asOf, source } from "../index";
import { asOf } from "../index";

export const ORION_LABEL = `Orion placement bands, ${asOf}`;
/** Seniority (feature 26) to Orion experience band key. */
export const SENIORITY_TO_BAND = { entry: "b1", mid: "b2", senior: "b3" } as const;
