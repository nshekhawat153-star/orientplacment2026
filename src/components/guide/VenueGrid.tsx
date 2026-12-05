import { Rich } from "./Rich";
import type { Venue } from "./types";

export function VenueGrid({ venues, cols = 3 }: { venues: Venue[]; cols?: 2 | 3 }) {
  return (
    <ul className={`guide-venues is-${cols}`}>
      {venues.map((v) => (
        <li key={v.name} className="guide-venue">
          <h3 className="rs-h3">{v.name}</h3>
          <p>
            <Rich text={v.text} />
          </p>
          {v.bestFor && (
            <p className="guide-best">
              <strong>Best for:</strong> {v.bestFor}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
