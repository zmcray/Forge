import { useEffect, useRef } from "react";
import OpportunityMatrix from "./OpportunityMatrix";
import RankingComparison from "./RankingComparison";
import { gradeRanking } from "../../utils/rankingScore";
import { getScoreChipClass } from "../../utils/format";

const EYEBROW = "text-[10px] uppercase tracking-widest text-on-surface-variant mb-2";

/** Everything revealed once a ranking is committed. */
export default function RankingResults({ picks, operations, aiOpportunities, implementationContext, focusOnMount }) {
  const grade = gradeRanking(picks, aiOpportunities);
  const opName = (id) => operations.find((op) => op.id === id)?.name || id;
  const heading = useRef(null);
  useEffect(() => {
    if (focusOnMount) heading.current?.focus();
  }, [focusOnMount]);

  return (
    <div className="space-y-4">
      <h2 ref={heading} tabIndex={-1} className="flex flex-wrap items-center gap-2">
        <span className={`text-sm font-bold px-2 py-0.5 rounded ${getScoreChipClass(grade.score)}`}>
          {grade.score}/5
        </span>
        <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide">
          {grade.firstPickCorrect ? "Your #1 pick matched the model's" : "Your #1 pick differed from the model's"}
        </span>
      </h2>

      <RankingComparison picks={picks} aiOpportunities={aiOpportunities} nameOf={opName} />

      <div className="bg-surface-container ghost-border rounded-xl p-4">
        <p className={EYEBROW}>What you missed, and why it ranks</p>
        {grade.missed.length === 0 && (
          <p className="text-sm text-on-surface-variant">Nothing. You found all three.</p>
        )}
        <ul className="text-sm space-y-3">
          {grade.missed.map((id) => (
            <li key={id}>
              <span className="font-medium text-on-surface">{opName(id)}</span>
              <p className="text-xs text-on-surface-variant mt-0.5">{aiOpportunities[id].complexityNotes}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">Risks: {aiOpportunities[id].risks.join("; ")}</p>
            </li>
          ))}
        </ul>
      </div>

      <OpportunityMatrix
        operations={operations}
        aiOpportunities={aiOpportunities}
        modelIds={grade.ideal}
        pickIds={picks}
      />

      <div className="bg-surface-container-low ghost-border rounded-xl p-4">
        <p className={EYEBROW}>Technical readiness</p>
        <p className="text-sm text-on-surface-variant mb-1">
          <span className="font-medium text-on-surface">Stack:</span> {implementationContext.techStack.join(", ")} (IT capability: {implementationContext.itCapability})
        </p>
        <p className="text-sm text-on-surface-variant mb-1">
          <span className="font-medium text-on-surface">Management:</span> {implementationContext.managementOpenness}
        </p>
        <p className="text-sm text-on-surface-variant">
          <span className="font-medium text-on-surface">Data:</span> {implementationContext.dataInfrastructure}
        </p>
      </div>
    </div>
  );
}
