import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { PLAYBOOKS } from "../../data/playbooks";
import { COMPANIES } from "../../data/companies";
import usePlaybookProgress from "../../hooks/usePlaybookProgress";
import { buildGradeRef } from "../../utils/buildCompanyContext";
import PhaseBlock from "./PhaseBlock";
import ExerciseCard from "./ExerciseCard";
import GoldenYearPanel from "./GoldenYearPanel";
import PracticeOn from "./PracticeOn";
import SolutionPanel from "./SolutionPanel";

const PHASE_KEYS = ["months-1-6", "months-7-18", "months-19-36"];

export default function PlaybookDetail() {
  const { playbookId } = useParams();
  const navigate = useNavigate();
  const {
    getPlaybook,
    markVisited,
    markExerciseAttempted,
    setPlaybookNotes,
  } = usePlaybookProgress();

  const idx = PLAYBOOKS.findIndex((p) => p.id === playbookId);
  const playbook = PLAYBOOKS[idx];
  const company = playbook
    ? COMPANIES.find((c) => c.id === playbook.companyId)
    : null;

  useEffect(() => {
    if (playbook) markVisited(playbook.id);
  }, [playbook, markVisited]);

  // Not found state
  if (!playbook) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-semibold text-on-surface">
          Playbook not found
        </p>
        <p className="text-sm text-on-surface-variant mt-2">
          The playbook &ldquo;{playbookId}&rdquo; does not exist.
        </p>
        <button
          onClick={() => navigate("/learn/playbooks")}
          className="mt-4 px-4 py-2 text-sm bg-primary text-on-primary rounded-lg hover:opacity-90"
        >
          Back to Playbooks
        </button>
      </div>
    );
  }

  const prevPlaybook = idx > 0 ? PLAYBOOKS[idx - 1] : null;
  const nextPlaybook = idx < PLAYBOOKS.length - 1 ? PLAYBOOKS[idx + 1] : null;

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => navigate("/learn/playbooks")}
        className="text-xs text-primary hover:underline mb-4 flex items-center gap-1"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[14px]">arrow_back</span>
        All Playbooks
      </button>

      {/* Header */}
      <div className="mb-6">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
          {company?.industry}
        </p>
        <h2 className="text-xl font-bold text-on-surface mb-2">
          {company?.name}
        </h2>
        <p className="text-sm text-on-surface-variant leading-snug mb-4">
          {playbook.description}
        </p>

        {/* Entry/Exit metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ["Entry Revenue", `$${playbook.entryMetrics.revenue}M`],
            ["Entry Margin", `${playbook.entryMetrics.adjustedEbitdaMargin}%`],
            ["Exit Revenue Target", `$${playbook.exitTargets.revenue}M`],
            ["MOIC Target", playbook.exitTargets.moicTarget],
          ].map(([label, value]) => (
            <div key={label} className="bg-surface-container-low rounded-lg p-3 text-center">
              <p className="text-xs text-on-surface-variant">{label}</p>
              <p className="text-lg font-bold text-on-surface">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Levers */}
      <div className="mb-6">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">
          Primary Levers
        </p>
        <div className="flex flex-wrap gap-1.5">
          {playbook.primaryLevers.map((leverId) => (
            <button
              key={leverId}
              onClick={() => navigate(`/learn/levers/${leverId}`)}
              className="text-[10px] uppercase tracking-widest px-2 py-1 rounded bg-secondary-container text-on-surface hover:opacity-80 transition-opacity"
            >
              {leverId.replace(/-/g, " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Phase blocks: keyed so each playbook opens on its first phase */}
      {PHASE_KEYS.map((key, i) => (
        <PhaseBlock
          key={`${playbook.id}-${key}`}
          phaseKey={key}
          phase={playbook.timeline[key]}
          defaultOpen={i === 0}
        />
      ))}

      <div className="mt-6">
        <GoldenYearPanel analysis={playbook.goldenYearAnalysis} />
      </div>

      <div className="mb-6">
        <ExerciseCard
          key={playbook.id}
          atomId={playbook.id}
          atomType="playbook"
          questionType="thesis"
          prompt={playbook.exercise.prompt}
          revealLabel="Submit & Evaluate"
          payload={(userAnswer) => ({
            userAnswer,
            modelAnswer: playbook.exercise.acceptanceCriteria
              .map((c, i) => `${i + 1}) ${c}`)
              .join("\n"),
            questionText: playbook.exercise.prompt,
            questionType: "thesis",
            companyContext: `${company?.name} (${company?.industry}). ${playbook.description}`,
            ...buildGradeRef(company),
          })}
          onAttempted={(score) => markExerciseAttempted(playbook.id, score)}
        >
          <SolutionPanel title="Key Criteria" items={playbook.exercise.acceptanceCriteria} />
        </ExerciseCard>
      </div>

      {/* Notes */}
      <div className="bg-surface-container-lowest ghost-border rounded-xl p-5 mb-6">
        <h3 className="text-sm font-bold text-on-surface mb-3 flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-on-surface-variant">
            sticky_note_2
          </span>
          Your Notes
        </h3>
        <textarea
          value={getPlaybook(playbook.id).notes || ""}
          onChange={(e) => setPlaybookNotes(playbook.id, e.target.value)}
          aria-label="My notes"
          placeholder="Capture your thoughts on this playbook..."
          className="w-full h-24 p-3 text-sm bg-surface-container-low border border-outline-variant/40 rounded-lg text-on-surface placeholder:text-on-surface-variant resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <PracticeOn companyIds={[playbook.companyId]} />

      {/* Prev/Next navigation */}
      <div className="flex justify-between pt-4 border-t border-outline-variant/30">
        {prevPlaybook ? (
          <button
            onClick={() => navigate(`/learn/playbooks/${prevPlaybook.id}`)}
            className="text-sm text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-1"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
              chevron_left
            </span>
            {COMPANIES.find((c) => c.id === prevPlaybook.companyId)?.name ||
              "Previous"}
          </button>
        ) : (
          <div />
        )}
        {nextPlaybook ? (
          <button
            onClick={() => navigate(`/learn/playbooks/${nextPlaybook.id}`)}
            className="text-sm text-primary hover:opacity-80 transition-opacity flex items-center gap-1"
          >
            {COMPANIES.find((c) => c.id === nextPlaybook.companyId)?.name ||
              "Next"}
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
