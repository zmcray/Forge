import { formatCurrency, formatMultiple, formatPercent } from "../../utils/format";
import BridgeAttribution from "./BridgeAttribution";
import BridgeSliders from "./BridgeSliders";
import BridgeWaterfall from "./BridgeWaterfall";

const HEADING = "text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2";

function BigMetric({ label, value }) {
  return (
    <div className="text-center min-w-0">
      <div className="text-xs text-on-surface-variant mb-1">{label}</div>
      <div className="text-xl sm:text-2xl font-bold font-mono text-on-surface">{value}</div>
    </div>
  );
}

/** Sliders beside the live result, so a move and its effect are in one view. */
export default function BridgeResults({ bridge, assumptions, ranges, onChange, onReset, canReset }) {
  return (
    <div className="grid gap-6 mb-6 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start">
      <section className="xl:sticky xl:top-24">
        <BridgeSliders
          assumptions={assumptions}
          ranges={ranges}
          onChange={onChange}
          onReset={onReset}
          canReset={canReset}
        />
      </section>
      <div className="space-y-6 min-w-0">
        <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4 grid grid-cols-3 gap-2">
          <BigMetric label="MOIC" value={formatMultiple(bridge.moic, { decimals: 2 })} />
          <BigMetric
            label="IRR"
            value={bridge.irr != null ? formatPercent(bridge.irr * 100) : "n/a"}
          />
          <BigMetric
            label="Equity Gain"
            value={formatCurrency(bridge.exitEquity - bridge.entryEquity)}
          />
        </div>
        <section>
          <h3 className={HEADING}>Return Decomposition</h3>
          <BridgeWaterfall bridge={bridge} />
        </section>
        <section>
          <h3 className={HEADING}>Return Attribution</h3>
          <BridgeAttribution bridge={bridge} />
        </section>
      </div>
    </div>
  );
}
