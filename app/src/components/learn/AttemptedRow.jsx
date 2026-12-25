import { getScoreChipClass } from "../../utils/format";

/** Collapsed row for an exercise the learner has already attempted. */
export default function AttemptedRow({ label, score, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left border border-outline-variant/40 bg-surface-container-low rounded-lg p-3 my-3 flex items-center gap-3 hover:bg-surface-container transition-colors"
    >
      <span className="shrink-0 text-xs font-semibold text-on-tertiary-container">Attempted</span>
      {score != null && (
        <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded ${getScoreChipClass(score)}`}>
          {score}/5
        </span>
      )}
      <span className="flex-1 min-w-0 text-sm font-medium text-on-surface line-clamp-2">{label}</span>
      <span className="shrink-0 text-xs font-medium text-primary">Open</span>
    </button>
  );
}
