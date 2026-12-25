import { CARD } from "./styles";

const ROWS = [
  ["Revenue", "revenue"],
  ["EBITDA", "ebitda", { bold: true }],
  ["Interest", "interest", { less: true }],
  ["Taxes", "taxes", { less: true }],
  ["Capex", "capex", { less: true }],
  ["Working capital", "workingCapital", { less: true }],
  ["Free cash flow", "freeCashFlow", { bold: true, line: true }],
  ["Closing debt", "closingDebt"],
  ["Closing cash", "cash"],
];

function cell(value, less) {
  const shown = less ? -value : value;
  const text = Math.abs(shown).toFixed(2);
  return shown < 0 && text !== "0.00" ? `(${text})` : text;
}

function EntryList({ title, rows }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-on-surface">{title}</h4>
      <dl>
        {rows.map(([label, value, bold]) => (
          <div key={label} className={`flex justify-between gap-3 py-1 text-sm ${bold ? "border-t border-outline-variant font-semibold text-on-surface" : "text-on-surface-variant"}`}>
            <dt>{label}</dt>
            <dd className="font-mono text-on-surface">{value.toFixed(2)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The whole model as it should look on paper. */
export default function ModelTable({ model }) {
  const { entry, years, exit } = model;
  return (
    <section className={CARD} aria-labelledby="lbo-model">
      <h3 id="lbo-model" className="text-base font-bold text-on-surface">The full model</h3>
      <p className="text-xs text-on-surface-variant mt-0.5 mb-3">$M. Brackets are cash out.</p>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
        <EntryList title="Uses" rows={[
          ["Purchase price", entry.price], ["Fees", entry.fees], ["Minimum cash", entry.minCash],
          ["Total uses", entry.totalUses, true],
        ]} />
        <EntryList title="Sources" rows={[
          ["Debt", entry.debt], ["Sponsor equity", entry.equity], ["Total sources", entry.debt + entry.equity, true],
        ]} />
        <EntryList title="Exit" rows={[
          ["Enterprise value", exit.ev], ["Less debt", -exit.debt], ["Plus cash", exit.cash],
          ["Exit equity", exit.equity, true],
        ]} />
      </div>
      <table className="mt-5 w-full text-[11px] sm:text-sm">
        <thead>
          <tr className="border-b-2 border-on-surface-variant/40 text-on-surface-variant">
            <th scope="col" className="text-left py-1.5 font-semibold">Year</th>
            {years.map((y) => <th key={y.year} scope="col" className="text-right py-1.5 pl-1 font-semibold">{y.year}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, key, { bold, less, line } = {}]) => (
            <tr key={key} className={`${bold ? "font-semibold text-on-surface" : "text-on-surface-variant"} ${line ? "border-y border-outline-variant" : ""}`}>
              <th scope="row" className={`text-left py-1.5 ${bold ? "font-semibold" : "font-normal"}`}>{label}</th>
              {years.map((y) => (
                <td key={y.year} className="text-right py-1.5 pl-1 font-mono tracking-tight whitespace-nowrap">{cell(y[key], less)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
