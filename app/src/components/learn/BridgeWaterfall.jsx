import { formatCurrency } from "../../utils/format";

/**
 * Waterfall chart for a value creation bridge.
 * Five vertical bars: entry equity, three delta contributors, exit equity.
 * Each bar carries its own name and value; there is no legend or axis to match up.
 * Pure Tailwind + inline height/bottom percentages. No charting library.
 */
export default function BridgeWaterfall({ bridge }) {
  const { entryEquity, ebitdaGrowth, multipleExpansion, debtPaydown, exitEquity } = bridge;

  // Negative or zero exit equity means value has been destroyed below the entry basis.
  // The waterfall layout assumes a positive y-axis, so render an explicit value-destroyed
  // panel instead. The user can recover by adjusting sliders.
  if (exitEquity <= 0) {
    return (
      <div className="bg-error-container/40 border border-on-error-container/30 rounded-lg p-6 text-center">
        <div className="text-[10px] uppercase tracking-widest text-on-error-container mb-1">
          Value Destroyed
        </div>
        <div className="text-3xl font-bold font-mono text-on-error-container mb-2">
          {formatCurrency(exitEquity)}
        </div>
        <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
          These assumptions wipe out the entry equity of {formatCurrency(entryEquity)}.
          Adjust the sliders to find a path to value creation.
        </p>
      </div>
    );
  }

  // Scale: use the maximum of entry/exit/cumulative peak so every bar fits.
  const cumulativeAfterEbitda = entryEquity + ebitdaGrowth;
  const cumulativeAfterMultiple = cumulativeAfterEbitda + multipleExpansion;
  const peak = Math.max(entryEquity, exitEquity, cumulativeAfterEbitda, cumulativeAfterMultiple);
  const scale = peak > 0 ? peak : 1;

  // For delta bars, compute top and bottom of each float relative to cumulative path.
  const ebitdaFloat = deltaFloat(entryEquity, ebitdaGrowth, scale);
  const multipleFloat = deltaFloat(cumulativeAfterEbitda, multipleExpansion, scale);
  const debtFloat = deltaFloat(cumulativeAfterMultiple, debtPaydown, scale);

  const bars = [
    {
      label: "Entry Equity",
      shortLabel: "Entry",
      valueLabel: formatCurrency(entryEquity),
      bottomPct: 0,
      heightPct: (entryEquity / scale) * 100,
      color: "bg-outline-variant",
    },
    {
      label: "EBITDA Growth",
      shortLabel: "EBITDA",
      valueLabel: formatCurrency(ebitdaGrowth, { signed: true }),
      bottomPct: ebitdaFloat.bottomPct,
      heightPct: ebitdaFloat.heightPct,
      color: ebitdaGrowth >= 0 ? "bg-primary" : "bg-error",
    },
    {
      label: "Multiple Expansion",
      shortLabel: "Multiple",
      valueLabel: formatCurrency(multipleExpansion, { signed: true }),
      bottomPct: multipleFloat.bottomPct,
      heightPct: multipleFloat.heightPct,
      color: multipleExpansion >= 0 ? "bg-tertiary" : "bg-error",
    },
    {
      label: "Debt Paydown",
      shortLabel: "Debt",
      valueLabel: formatCurrency(debtPaydown, { signed: true }),
      bottomPct: debtFloat.bottomPct,
      heightPct: debtFloat.heightPct,
      color: debtPaydown >= 0 ? "bg-secondary" : "bg-error",
    },
    {
      label: "Exit Equity",
      shortLabel: "Exit",
      valueLabel: formatCurrency(exitEquity),
      bottomPct: 0,
      heightPct: (exitEquity / scale) * 100,
      color: "bg-on-surface-variant",
    },
  ];

  return (
    <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 sm:px-4 pb-4 pt-14">
      <div className="h-64 flex gap-1.5 sm:gap-3 border-b border-outline-variant">
        {bars.map((bar) => {
          const heightPct = Math.max(0.5, bar.heightPct);
          return (
            <div key={bar.label} className="relative flex-1 min-w-0 h-full">
              <div
                className={`absolute inset-x-0 ${bar.color} rounded-t transition-all duration-200 ease-out`}
                style={{ bottom: `${bar.bottomPct}%`, height: `${heightPct}%` }}
              />
              <div
                className="absolute -inset-x-1 mb-1 text-center leading-tight transition-all duration-200 ease-out"
                style={{ bottom: `${bar.bottomPct + heightPct}%` }}
              >
                <span className="block text-[11px] text-on-surface-variant sm:hidden">
                  {bar.shortLabel}
                </span>
                <span className="hidden text-[11px] text-on-surface-variant sm:block">
                  {bar.label}
                </span>
                <span className="block text-[11px] font-semibold font-mono text-on-surface">
                  {bar.valueLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Compute the bottom position and height of a delta bar on the cumulative path.
 * A positive delta floats up from `cumulative` by `delta`.
 * A negative delta floats down from `cumulative` by |delta|.
 */
function deltaFloat(cumulative, delta, scale) {
  if (delta >= 0) {
    return {
      bottomPct: (cumulative / scale) * 100,
      heightPct: (delta / scale) * 100,
    };
  }
  return {
    bottomPct: ((cumulative + delta) / scale) * 100,
    heightPct: (Math.abs(delta) / scale) * 100,
  };
}
