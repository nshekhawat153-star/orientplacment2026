import { GMark } from "@/components/icons";

/** The Google rating pill from the /hire-attorneys hero (5.0 from 60 Google reviews, shown as "60+ reviews" there too). */
export function GoogleBadge() {
  return (
    <div className="hp-badge">
      <GMark />
      <span className="hp-badge-stars" aria-hidden="true">
        ★★★★★
      </span>
      <span className="hp-badge-sep" aria-hidden="true" />
      <span>
        <strong>
          5.0 <span className="hp-gword">Google </span>Rating
        </strong>
        <span className="hp-badge-muted"> · 60+ reviews</span>
      </span>
    </div>
  );
}
