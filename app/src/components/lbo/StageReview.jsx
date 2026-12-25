import { gradeStage } from "../../utils/lboGrading";
import { DEBRIEF, goToLboStage } from "../../hooks/useLboProgress";
import LineResult from "./LineResult";
import { CARD, PRIMARY } from "./styles";

function summary(lines) {
  const missed = lines.filter((line) => line.status === "missed").length;
  const carried = lines.filter((line) => line.status === "carried").length;
  if (!missed) return `All ${lines.length} lines right.`;
  const base = `${lines.length - missed} of ${lines.length} lines had the right method.`;
  return carried ? `${base} ${carried} of those carried an earlier error, which costs you nothing extra.` : base;
}

/** A stage that has been handed in: the learner's lines against the key. */
export default function StageReview({ companyId, model, record, stage }) {
  const lines = gradeStage(stage, model, record.inputs);
  const next = stage + 1;
  return (
    <section className={CARD} aria-label="Your lines checked">
      <p role="status" className="text-sm font-semibold text-on-surface">{summary(lines)}</p>
      <ul className="mt-2">
        {lines.map((line) => <LineResult key={line.id} line={line} />)}
      </ul>
      <p className="mt-2 text-xs text-on-surface-variant">
        Figures are worked at full precision and shown to two decimals.
      </p>
      <button onClick={() => goToLboStage(companyId, next)} className={`mt-4 ${PRIMARY}`}>
        {next === DEBRIEF ? "Go to the debrief" : "Continue with the correct figures"}
      </button>
    </section>
  );
}
