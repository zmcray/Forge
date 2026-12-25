import { getScoreChipClass } from "../../utils/format";

const base = "shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full";

/**
 * How far a Learn item has got: opened, attempted, and the grade once there is
 * one. Attempted counts as complete; the score says how it went.
 */
export default function ItemStatus({ opened, attempted, score }) {
  if (attempted) {
    return (
      <span className="flex gap-1 shrink-0">
        <span className={`${base} bg-tertiary-container text-on-tertiary-container`}>Attempted</span>
        {score != null && (
          <span className={`${base} ${getScoreChipClass(score)}`}>{score}/5</span>
        )}
      </span>
    );
  }
  return (
    <span className={`${base} border border-outline-variant text-on-surface-variant`}>
      {opened ? "Opened" : "Not started"}
    </span>
  );
}
