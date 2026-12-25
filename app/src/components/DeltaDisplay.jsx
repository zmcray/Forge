import { BAND_COLORS, BAND_LABELS, formatExpected, formatValue } from "../utils/format";
import { gradeNumeric } from "../utils/expectedAnswer";

/** Percent answers differ by percentage points, not percent. */
function formatGap(delta, unit) {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${formatValue(delta, unit).replace("%", "pp")}`;
}

/** `modelExtracted` is the answer key: { value, unit, range?, bands? }. */
export default function DeltaDisplay({ committedNumeric, modelExtracted: expected }) {
  if (committedNumeric == null || !expected) return null;

  const { delta, band } = gradeNumeric(committedNumeric, expected);

  return (
    <div className="bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 mb-3">
      <div className="flex items-center gap-4 text-sm font-mono flex-wrap">
        <span className="text-on-surface-variant">Your answer: <span className="font-semibold text-on-surface">{formatValue(committedNumeric, expected.unit)}</span></span>
        <span className="text-on-surface-variant/40">|</span>
        <span className="text-on-surface-variant">Model: <span className="font-semibold text-on-surface">{formatExpected(expected)}</span></span>
        <span className="text-on-surface-variant/40">|</span>
        <span className={`font-semibold ${BAND_COLORS[band]}`}>
          Delta: {formatGap(delta, expected.unit)} ({BAND_LABELS[band]})
        </span>
      </div>
    </div>
  );
}
