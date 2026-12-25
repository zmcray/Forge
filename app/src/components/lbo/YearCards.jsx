import { money } from "../../utils/lboLines";

/** Years 2 to 5: the operating lines given, the debt lines to fill in. */
export default function YearCards({ years, lines, renderLine }) {
  return (
    <div className="space-y-4">
      {years.map((y) => {
        const facts = [
          ["D&A", y.da],
          ["Capex", y.capex],
          [y.workingCapital < 0 ? "Working capital released" : "Working capital used", Math.abs(y.workingCapital)],
        ];
        const isLast = y.year === 5;
        if (!isLast) facts.unshift(["EBITDA", y.ebitda]);
        return (
          <fieldset key={y.year} className="min-w-0 border border-outline-variant/50 rounded-lg p-3 sm:p-4">
            <legend className="px-1 text-sm font-bold font-headline text-on-surface">Year {y.year}</legend>
            <dl className="flex flex-wrap gap-x-5 gap-y-1 mb-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-1.5">
                  <dt className="text-on-surface-variant">{label}</dt>
                  <dd className="font-mono font-semibold text-on-surface">{money(value)}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-4 sm:grid-cols-2">
              {lines.filter((line) => line.id.endsWith(String(y.year))).map(renderLine)}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
