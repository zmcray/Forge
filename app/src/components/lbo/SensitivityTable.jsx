import { irrSensitivity } from "../../utils/lboMath";
import { multiple } from "../../utils/lboLines";
import { CARD } from "./styles";

const shown = (irr) => (irr <= -100 ? "Lost" : `${irr.toFixed(1)}%`);

/** IRR by entry and exit multiple. Cells that clear the hurdle are bold and tinted. */
export default function SensitivityTable({ model }) {
  const { a } = model;
  const { exits, rows } = irrSensitivity(a);
  const anyLost = rows.some((row) => row.irrs.some((irr) => irr <= -100));
  return (
    <section className={CARD} aria-labelledby="lbo-sensitivity">
      <h3 id="lbo-sensitivity" className="text-base font-bold text-on-surface">IRR if the multiples move</h3>
      <p className="text-xs text-on-surface-variant mt-0.5 mb-3">
        Entry multiple down the side, exit multiple across the top, same debt. Shaded and bold clears {a.hurdle}%. The outlined cell is this deal.
        {anyLost && " Lost means the equity is wiped out."}
      </p>
      <table className="w-full table-fixed text-xs sm:text-sm">
        <thead>
          <tr>
            <th scope="col" className="text-left py-1.5 font-semibold text-on-surface-variant">Entry</th>
            {exits.map((exit) => (
              <th key={exit} scope="col" className="py-1.5 text-center font-semibold text-on-surface-variant">
                <span className="sr-only">Exit at </span>{multiple(exit)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.entryMultiple}>
              <th scope="row" className="text-left font-semibold text-on-surface-variant">{multiple(row.entryMultiple)}</th>
              {row.irrs.map((irr, i) => {
                const isCase = row.entryMultiple === a.entryMultiple && exits[i] === a.exitMultiple;
                // Judged as printed, so a cell reading 25.0% is never marked short.
                const clears = Number(irr.toFixed(1)) >= a.hurdle;
                return (
                  <td key={exits[i]} className="p-0.5">
                    <span className={`block py-2 text-center rounded font-mono tracking-tight ${clears ? "bg-success-container text-on-success-container font-bold" : "text-on-surface-variant"} ${isCase ? "outline-2 outline-primary" : ""}`}>
                      {shown(irr)}
                      {clears && <span className="sr-only">, clears the hurdle</span>}
                      {isCase && <span className="sr-only">, this deal</span>}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
