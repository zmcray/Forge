import { BAND_LABELS } from "../../utils/format";

export default function SelfScore({ band, suggested, onScore }) {
  return (
    <div>
      <p className="text-sm font-medium text-on-surface-variant mb-2">
        How close was your analysis? Rate yourself:
        {suggested && (
          <span className="ml-1 font-normal">{`${BAND_LABELS[band]} suggests ${suggested}.`}</span>
        )}
      </p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onScore(n)}
            className={`w-11 h-11 rounded-lg border-2 hover:border-primary hover:bg-primary/10 font-semibold transition-colors ${n === suggested ? "border-primary bg-primary/10 text-on-surface" : "border-outline-variant text-on-surface-variant"}`}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="text-xs text-on-surface-variant mt-1.5">
        1 is completely off, 3 is the right direction, 5 nailed it.
      </p>
    </div>
  );
}
