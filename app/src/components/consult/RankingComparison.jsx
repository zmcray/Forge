import {
  FEASIBILITY_WEIGHTS,
  computeIdealTop3,
  explainSwaps,
  rankingRows,
} from "../../utils/rankingScore";

const WEIGHTS = Object.entries(FEASIBILITY_WEIGHTS)
  .map(([level, weight]) => `${level} ${weight.toFixed(1)}`)
  .join(", ");

const money = (n) => `$${n.toFixed(2)}M`;

function RankingColumn({ title, rows, nameOf, noteFor }) {
  return (
    <section className="bg-surface-container ghost-border rounded-xl p-4">
      <h3 className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">{title}</h3>
      <ol className="space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="flex gap-2 text-sm">
            <span className="font-bold text-primary shrink-0">#{row.rank}</span>
            <div className="min-w-0">
              <p className="font-medium text-on-surface">{nameOf(row.id)}</p>
              <p className="text-xs text-on-surface-variant">
                {money(row.midpoint)} midpoint &times; {row.feasibility} feasibility ({row.weight.toFixed(1)}) ={" "}
                <span className="font-semibold text-on-surface">{money(row.value)} weighted</span>
              </p>
              {noteFor && <p className="text-xs text-on-surface-variant">{noteFor(row.id)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Your ranking beside the model's, with the arithmetic and why each miss lost. */
export default function RankingComparison({ picks, aiOpportunities, nameOf }) {
  const ideal = computeIdealTop3(aiOpportunities);
  const swaps = explainSwaps(picks, aiOpportunities, nameOf);

  return (
    <div className="space-y-3">
      <p className="text-sm text-on-surface-variant">
        Method: weighted value is the EBITDA impact midpoint times a feasibility weight ({WEIGHTS});
        the model takes the three highest.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        <RankingColumn
          title="Your ranking"
          rows={rankingRows(picks, aiOpportunities)}
          nameOf={nameOf}
          noteFor={(id) => (ideal.includes(id) ? "In the model's top 3" : "Not in the model's top 3")}
        />
        <RankingColumn title="Model ranking" rows={rankingRows(ideal, aiOpportunities)} nameOf={nameOf} />
      </div>
      {swaps.length > 0 && (
        <ul className="text-sm text-on-surface space-y-1.5">
          {swaps.map((swap) => (
            <li key={swap.pickId}>{swap.text}</li>
          ))}
        </ul>
      )}
      <p className="text-xs text-on-surface-variant">
        Score: 1 point, plus 1 for each pick in the model&apos;s top 3, plus 1 for matching its #1 (maximum 5).
      </p>
    </div>
  );
}
