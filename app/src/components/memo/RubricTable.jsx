import { getScoreChipClass } from "../../utils/format";
import { MEMO_RUBRIC } from "../../utils/memoRubric";
import { CARD } from "./styles";

const CELL = "block md:table-cell px-4 py-1 md:py-4 align-top md:border-t md:border-outline-variant/50";

function ScoreChip({ score }) {
  if (score === null) return null;
  return (
    <span className={`text-sm font-bold px-2 py-0.5 rounded whitespace-nowrap ${getScoreChipClass(score)}`}>
      {score}/5
    </span>
  );
}

function Evidence({ row }) {
  if (!row) return null;
  return (
    <>
      <blockquote className="border-l-2 border-outline-variant pl-3 text-on-surface-variant">
        {row.quote ? `"${row.quote}"` : "No line in your memo to quote."}
      </blockquote>
      <p className="mt-2 text-on-surface">{row.reason}</p>
    </>
  );
}

/** One row per dimension. Rows stack below md, so the explicit roles keep it a table. */
export default function RubricTable({ grade, selfScores }) {
  return (
    <table role="table" className={`${CARD} block md:table w-full text-sm border-separate border-spacing-0`}>
      <caption className="sr-only">{grade ? "Scores by dimension" : "Your own scores by dimension"}</caption>
      <thead role="rowgroup" className="max-md:sr-only">
        <tr role="row" className="text-left text-xs text-on-surface-variant">
          <th role="columnheader" scope="col" className="px-4 py-3 w-1/4">Dimension</th>
          <th role="columnheader" scope="col" className="px-4 py-3">{grade ? "From your memo" : "What it asks"}</th>
          <th role="columnheader" scope="col" className="px-4 py-3 md:w-1/3">{grade ? "Fix" : "A 5 looks like"}</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group">
        {MEMO_RUBRIC.map(({ key, title, test, strong }, i) => {
          const row = grade?.dimensions[key];
          return (
            <tr key={key} role="row" className={`block md:table-row max-md:py-3 ${i > 0 ? "max-md:border-t max-md:border-outline-variant/50" : ""}`}>
              <th role="rowheader" scope="row" className={`${CELL} text-left font-semibold text-on-surface`}>
                <span className="flex md:flex-col md:items-start items-center justify-between gap-2">
                  {title}
                  <ScoreChip score={row ? row.score : selfScores[key]} />
                </span>
              </th>
              <td role="cell" className={CELL}>
                {row ? <Evidence row={row} /> : <span className="text-on-surface-variant">{test}</span>}
              </td>
              <td role="cell" className={`${CELL} text-on-surface`}>
                <span className="md:hidden font-semibold">{row ? "Fix: " : "A 5: "}</span>
                {row ? row.fix : strong}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
