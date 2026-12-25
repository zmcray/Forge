import { computeAttribution } from "../../utils/bridgeMath";
import { formatCurrency, formatPercent } from "../../utils/format";

const ROW_STYLES = {
  entryEquity: { label: "Entry Equity", color: "bg-outline-variant" },
  ebitdaGrowth: { label: "EBITDA Growth", color: "bg-primary" },
  multipleExpansion: { label: "Multiple Expansion", color: "bg-tertiary" },
  debtPaydown: { label: "Debt Paydown", color: "bg-secondary" },
};

const ROW_ORDER = ["entryEquity", "ebitdaGrowth", "multipleExpansion", "debtPaydown"];

export default function BridgeAttribution({ bridge }) {
  const attr = computeAttribution(bridge);
  const values = {
    entryEquity: bridge.entryEquity,
    ebitdaGrowth: bridge.ebitdaGrowth,
    multipleExpansion: bridge.multipleExpansion,
    debtPaydown: bridge.debtPaydown,
  };

  return (
    <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4">
      <div className="space-y-3">
        {ROW_ORDER.map((key) => {
          const style = ROW_STYLES[key];
          const pct = attr[key];
          const value = values[key];
          const barWidthPct = Math.max(0, Math.min(100, Math.abs(pct)));
          // Negative contributors (e.g. multiple compression, debt taken on) destroy value.
          // Recolor the bar to match so a negative dollar label and a positive-looking bar
          // never disagree. Entry equity is always the basis, never "negative" in this sense.
          const isNegativeContributor = key !== "entryEquity" && value < 0;
          const barColor = isNegativeContributor ? "bg-error" : style.color;

          return (
            <div key={key}>
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <span className="text-xs text-on-surface">{style.label}</span>
                <span className="flex items-baseline gap-2 font-mono text-xs">
                  <span className="text-on-surface-variant">{formatCurrency(value)}</span>
                  <span className="font-semibold text-on-surface">{formatPercent(pct)}</span>
                </span>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant/40 rounded h-3 overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-200`}
                  style={{ width: `${barWidthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
