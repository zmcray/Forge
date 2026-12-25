import { DRIVERS, roundToTotal } from "../../utils/lboMath";
import { DRIVER_LABELS } from "../../utils/lboGrading";
import { formatCurrency } from "../../utils/format";
import { CARD } from "./styles";

const signed = (value) => formatCurrency(value, { signed: true });

/** Where the equity gain came from. The printed parts add to the printed total. */
export default function ValueSplit({ model }) {
  const { split, a, exit } = model;
  const raw = [...DRIVERS.map((key) => split[key]), split.fees];
  const parts = roundToTotal(raw, split.gain);
  const scale = Math.max(...raw.map(Math.abs));
  const notes = [
    `change in EBITDA x ${a.entryMultiple}x entry multiple`,
    `change in multiple x $${exit.ebitda.toFixed(2)}M exit EBITDA`,
    "fall in net debt",
    "paid at close and never recovered",
  ];
  return (
    <section className={CARD} aria-labelledby="lbo-split">
      <h3 id="lbo-split" className="text-base font-bold text-on-surface">What moved the equity</h3>
      <ul className="mt-3 space-y-3">
        {[...DRIVERS.map((key) => DRIVER_LABELS[key]), "Fees"].map((label, i) => (
          <li key={label}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-semibold text-on-surface">{label}</span>
              <span className="font-mono font-semibold text-on-surface">{signed(parts[i])}</span>
            </div>
            <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
              <div
                className={`h-full rounded-full ${raw[i] < 0 ? "bg-error" : "bg-tertiary"}`}
                style={{ width: `${(Math.abs(raw[i]) / scale) * 100}%` }}
              />
            </div>
            <p className="mt-0.5 text-xs text-on-surface-variant">{notes[i]}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 pt-3 border-t border-outline-variant flex justify-between gap-3 text-sm font-bold text-on-surface">
        <span>{split.gain < 0 ? "Equity lost" : "Equity gain"}</span>
        <span className="font-mono">{signed(Number(split.gain.toFixed(1)))}</span>
      </p>
    </section>
  );
}
