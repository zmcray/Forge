import { setSelfScore } from "../../hooks/useMemoProgress";
import { MEMO_RUBRIC, overallSelfScore } from "../../utils/memoRubric";
import MemoComparison from "./MemoComparison";
import { CARD, PHASE_HEADING, PRIMARY } from "./styles";

const SCORES = [1, 2, 3, 4, 5];

function DimensionScore({ dimension, value, onScore }) {
  const { title, test, weak, strong } = dimension;
  return (
    <fieldset className="text-sm">
      <legend className="font-semibold text-on-surface">{title}</legend>
      <p className="text-on-surface-variant">{test}</p>
      <p className="text-on-surface-variant mt-1"><span className="font-semibold">1 or 2:</span> {weak}</p>
      <p className="text-on-surface-variant"><span className="font-semibold">5:</span> {strong}</p>
      <div className="flex gap-2 mt-2">
        {SCORES.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onScore(n)}
            aria-pressed={value === n}
            aria-label={`${title}: ${n} out of 5`}
            className={`size-11 rounded-lg border-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${value === n ? "border-primary bg-primary text-on-primary" : "border-outline-variant text-on-surface-variant hover:border-primary"}`}
          >
            {n}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** The fallback when AI grading is down: compare with the reference, then use the rubric. */
export default function MemoSelfScore({ company, record, onRecord, headingRef }) {
  const { memo, selfScores } = record;
  const overall = overallSelfScore(selfScores);
  return (
    <div className="space-y-6">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className={PHASE_HEADING}>Score your own memo</h2>
        <p className="text-sm text-on-surface-variant mt-1 max-w-prose">
          Read your memo against the strong one, then score each dimension. Find the line in your memo that earns the score before you give it.
        </p>
      </div>
      <MemoComparison company={company} memo={memo} />
      <section aria-label="Rubric" className={`${CARD} p-4 sm:p-6 space-y-6`}>
        {MEMO_RUBRIC.map((dimension) => (
          <DimensionScore
            key={dimension.key}
            dimension={dimension}
            value={selfScores[dimension.key]}
            onScore={(n) => setSelfScore(company.id, dimension.key, n)}
          />
        ))}
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={onRecord} disabled={overall === null} className={PRIMARY}>
            Record my score
          </button>
          <p role="status" className="text-sm text-on-surface-variant">
            {overall === null ? "Score all five to finish." : `Overall ${overall}/5, the average of the five.`}
          </p>
        </div>
      </section>
    </div>
  );
}
