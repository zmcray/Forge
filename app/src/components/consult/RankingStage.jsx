import { useEffect, useRef, useState } from "react";
import RankingResults from "./RankingResults";
import { recordOnce } from "../../utils/gradeRunner";
import { gradeRanking } from "../../utils/rankingScore";
import { useScoringDispatch, useScoringState } from "../../contexts/ScoringContext";
import useConsultProgress, { hasScored, isConsultRanked, patchConsult } from "../../hooks/useConsultProgress";

const ICON_BUTTON =
  "p-1 rounded text-on-surface-variant hover:text-on-surface aria-disabled:opacity-30 aria-disabled:cursor-not-allowed";

/**
 * Step 2 (MCR-97): rank the top 3 processes by EBITDA automation impact.
 * Numbered selection (click to add, up/down/remove to reorder); commit reveals
 * the comparison and matrix, graded deterministically via rankingScore.
 */
export default function RankingStage({ company, operations, aiOpportunities, implementationContext }) {
  const record = useConsultProgress().getRecord(company.id);
  const { addScore } = useScoringDispatch();
  const { sessions } = useScoringState();
  const ranked = record.picks.filter((id) => aiOpportunities[id]);
  const [justCommitted, setJustCommitted] = useState(false);
  const root = useRef(null);
  const wantFocus = useRef(null);

  // Reordering moves or removes the focused button; put focus back.
  useEffect(() => {
    if (!wantFocus.current) return;
    root.current?.querySelector(`[data-focus="${wantFocus.current}"]`)?.focus();
    wantFocus.current = null;
  });

  const opName = (id) => operations.find((op) => op.id === id)?.name || id;
  const setRanked = (picks) => patchConsult(company.id, { picks, stage: "rank" });
  const toggle = (id) => {
    if (ranked.includes(id)) setRanked(ranked.filter((x) => x !== id));
    else if (ranked.length < 3) setRanked([...ranked, id]);
  };
  const move = (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= ranked.length) return;
    wantFocus.current = `${dir < 0 ? "up" : "down"}:${ranked[index]}`;
    const next = [...ranked];
    [next[index], next[j]] = [next[j], next[index]];
    setRanked(next);
  };
  const remove = (id) => {
    wantFocus.current = `pick:${id}`;
    toggle(id);
  };

  const handleCommit = () => {
    const { score } = gradeRanking(ranked, aiOpportunities);
    const atomId = `stage2-rank-${company.id}`;
    recordOnce(atomId, () => {
      if (isConsultRanked(company.id)) {
        patchConsult(company.id, { stage: "rank" }); // re-reads storage: show the other tab's ranking
        return;
      }
      addScore({
        companyId: company.id,
        questionType: "opportunity-ranking",
        score,
        delta: null,
        unit: null,
        atomId,
        atomType: "opportunity-ranking",
        feedback: null,
        retry: record.retry || hasScored(sessions, atomId),
      });
      setJustCommitted(true);
      patchConsult(company.id, { picks: ranked, rankScore: score, stage: "rank" });
    });
  };

  if (record.rankScore !== null) {
    return (
      <RankingResults
        picks={ranked}
        operations={operations}
        aiOpportunities={aiOpportunities}
        implementationContext={implementationContext}
        focusOnMount={justCommitted}
      />
    );
  }

  return (
    <div ref={root} className="bg-surface-container ghost-border rounded-xl p-4">
      <p className="text-on-surface font-medium mb-1">
        Rank your top 3 processes by EBITDA automation impact.
      </p>
      <p className="text-sm text-on-surface-variant mb-3">
        Select a process to add it to your ranked list. Weigh impact against how
        feasible automation actually is here.
      </p>

      <div className="grid gap-2 md:grid-cols-2 mb-4">
        {operations.map((op) => {
          const position = ranked.indexOf(op.id);
          const selected = position >= 0;
          return (
            <button
              key={op.id}
              data-focus={`pick:${op.id}`}
              aria-pressed={selected}
              onClick={() => toggle(op.id)}
              disabled={!selected && ranked.length >= 3}
              className={`text-left rounded-lg px-3 py-2 text-sm ghost-border transition-colors ${selected ? "bg-primary/10 ring-2 ring-primary" : "bg-surface-container-lowest hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"}`}
            >
              <span className="font-medium text-on-surface">
                {selected && <span className="text-primary font-bold mr-1.5">#{position + 1}</span>}
                {op.name}
              </span>
              <span className="block text-xs text-on-surface-variant">
                {op.headcount} FTEs, ~${op.costAllocation.amount}M cost base
              </span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {ranked.length > 0 &&
          `Your ranking: ${ranked.map((id, i) => `${i + 1}, ${opName(id)}`).join("; ")}.`}
      </p>
      {ranked.length > 0 && (
        <ol className="space-y-1.5 mb-4">
          {ranked.map((id, i) => (
            <li key={id} className="flex items-center gap-2 text-sm bg-surface-container-low rounded-lg px-3 py-1.5">
              <span className="font-bold text-primary w-6">#{i + 1}</span>
              <span className="flex-1 min-w-0 text-on-surface">{opName(id)}</span>
              <button data-focus={`up:${id}`} onClick={() => move(i, -1)} aria-disabled={i === 0} aria-label={`Move ${opName(id)} up`} className={ICON_BUTTON}>
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_upward</span>
              </button>
              <button data-focus={`down:${id}`} onClick={() => move(i, 1)} aria-disabled={i === ranked.length - 1} aria-label={`Move ${opName(id)} down`} className={ICON_BUTTON}>
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_downward</span>
              </button>
              <button onClick={() => remove(id)} aria-label={`Remove ${opName(id)}`} className={ICON_BUTTON}>
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <button
        onClick={handleCommit}
        disabled={ranked.length !== 3}
        className={`px-4 py-2 text-sm rounded-lg transition-colors ${ranked.length === 3 ? "bg-primary text-on-primary hover:opacity-90" : "bg-surface-container-low text-on-surface-variant cursor-not-allowed"}`}
      >
        Commit Ranking ({ranked.length}/3)
      </button>
    </div>
  );
}
