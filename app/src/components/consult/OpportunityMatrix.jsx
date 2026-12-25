import { bandScale, impactMidpoint } from "../../utils/rankingScore";

const FEASIBILITY_ROWS = ["high", "medium", "low"];
const IMPACT_BANDS = ["Lower impact", "Mid impact", "Higher impact"];

const TIER_STYLES = {
  1: "bg-success-container text-on-success-container",
  2: "bg-warning-container text-on-warning-container",
  3: "bg-error-container text-on-error-container",
};

const MODEL_STYLE = "ring-2 ring-primary bg-surface-container-lowest";
const MISS_STYLE = "border-2 border-dashed border-warning bg-surface-container-lowest";
const PLAIN_STYLE = "ghost-border bg-surface-container-lowest";

/**
 * Feasibility x impact grid. Rows are feasibility levels; columns are thirds of
 * the spread between the company's smallest and largest impact midpoint. Below
 * `md` the same cells stack into a list and empty ones are hidden.
 */
export default function OpportunityMatrix({ operations, aiOpportunities, modelIds = [], pickIds = [] }) {
  const entries = operations
    .filter((op) => aiOpportunities[op.id])
    .map((op) => ({ op, opp: aiOpportunities[op.id], mid: impactMidpoint(aiOpportunities[op.id]) }));
  const { bandOf, edges } = bandScale(entries.map((e) => e.mid));
  const range = (band) => `$${edges[band].toFixed(2)}M to $${edges[band + 1].toFixed(2)}M`;

  const marks = (id) => {
    const model = modelIds.indexOf(id);
    const pick = pickIds.indexOf(id);
    return {
      style: model >= 0 ? MODEL_STYLE : pick >= 0 ? MISS_STYLE : PLAIN_STYLE,
      label: [model >= 0 && `Model #${model + 1}`, pick >= 0 && `You #${pick + 1}`]
        .filter(Boolean)
        .join(" · "),
    };
  };

  return (
    <section>
      <h3 className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">
        All processes: impact against feasibility
      </h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-on-surface-variant mb-3">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`w-4 h-3 rounded ${MODEL_STYLE}`} />
          Solid outline: model top 3
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`w-4 h-3 rounded ${MISS_STYLE}`} />
          Dashed outline: your pick outside the top 3
        </li>
        <li>Tier is build effort: 1 off the shelf, 2 some customisation, 3 custom build</li>
      </ul>

      <div className="grid gap-2 md:grid-cols-[auto_1fr_1fr_1fr]">
        <div className="hidden md:block" />
        {IMPACT_BANDS.map((band, i) => (
          <div
            key={band}
            className="hidden md:block text-[10px] uppercase tracking-widest text-on-surface-variant text-center pb-1"
          >
            {band}
            <span className="block normal-case tracking-normal">{range(i)}</span>
          </div>
        ))}

        {FEASIBILITY_ROWS.map((feasibility) => {
          const row = entries.filter((e) => e.opp.feasibility === feasibility);
          return (
            <div key={feasibility} className="contents">
              <div
                className={`${row.length ? "block" : "hidden md:block"} text-[10px] uppercase tracking-widest text-on-surface-variant self-center pr-2 mt-2 md:mt-0`}
              >
                {feasibility} <span className="md:block md:normal-case md:tracking-normal">feasibility</span>
              </div>
              {[0, 1, 2].map((band) => {
                  const cell = row.filter((e) => bandOf(e.mid) === band);
                  return (
                    <div
                      key={band}
                      className={`${cell.length ? "block" : "hidden md:block"} bg-surface-container-low rounded-lg p-2 md:min-h-[64px] space-y-2 min-w-0`}
                    >
                      {cell.length > 0 && (
                        <p className="md:hidden text-[10px] text-on-surface-variant">
                          {`${IMPACT_BANDS[band]}, ${range(band)}`}
                        </p>
                      )}
                      {cell.map(({ op, opp, mid }) => {
                        const { style, label } = marks(op.id);
                        return (
                          <div key={op.id} className={`rounded-lg px-2 py-1.5 text-xs ${style}`}>
                            <p className="font-medium text-on-surface break-words">{op.name}</p>
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-0.5">
                              <span className="text-[10px] text-on-surface-variant font-mono">
                                ~${mid.toFixed(2)}M EBITDA
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap ${TIER_STYLES[opp.recommendedTier] || ""}`}
                              >
                                Tier {opp.recommendedTier}
                              </span>
                            </div>
                            {label && <p className="text-[10px] font-semibold text-on-surface mt-0.5">{label}</p>}
                          </div>
                        );
                      })}
                    </div>
                  );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
