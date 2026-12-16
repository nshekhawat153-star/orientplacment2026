// Shapes for the /salary-check data (feature .loop/32-salary-check). Generated data files import SocData.
/** p10, p25, median, p75, p90 annual wages in dollars. null = BLS does not publish the figure; -1 = BLS top code (wage at or above the cap). */
export type Pctls = (number | null)[];
export type SocData = {
  title: string;
  national: Pctls;
  /** keyed by two-letter state code */
  states: Record<string, Pctls>;
  /** keyed by BLS metropolitan area code */
  metros: Record<string, Pctls>;
};
