/*
  Placeholder text for redacted parts of a resume. It is made up (never the real name or
  firm) and the same for the same seed, so the page does not change between renders.
  It is shown blurred and faded so it feels like something is there and is hidden.
*/
const FIRST = ["Marcus", "Elena", "Daniel", "Priya", "Gregory", "Sofia", "Nathan", "Camille", "Victor", "Hannah", "Adrian", "Lucia", "Peter", "Naomi", "Julian", "Renee", "Omar", "Claire", "Theo", "Maya"];
const LAST = ["Whitfield", "Okafor", "Delgado", "Hartwell", "Navarro", "Prescott", "Lindqvist", "Abernathy", "Castellano", "Thornton", "Beaumont", "Raventhal", "Kessler", "Montague", "Ellington", "Varga", "Sutherland", "Pemberton", "Ardizzone", "Calloway"];

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick(list: string[], h: number, salt: number): string {
  return list[(Math.imul(h ^ salt, 2654435761) >>> 0) % list.length];
}

export function fakeName(seed: string): string {
  const h = hash(seed);
  return `${pick(FIRST, h, 1)} ${pick(LAST, h, 2)}`;
}

export function fakeFirm(seed: string): string {
  const h = hash(seed);
  const a = pick(LAST, h, 3);
  const b = pick(LAST, h, 4);
  const style = h % 3;
  if (style === 0) return `${a} & ${b} LLP`;
  if (style === 1) return `${a}, ${b} & Associates`;
  return `The ${a} Law Group`;
}
