import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { VALUE_LEVERS, LEVER_CATEGORIES } from "../../data/valueLevers";
import LeverExamples from "./LeverExamples";
import LeverQuantExercise from "./LeverQuantExercise";
import useLeverProgress from "../../hooks/useLeverProgress";
import useNotes from "../../hooks/useNotes";
import ExerciseCard from "./ExerciseCard";
import PracticeOn from "./PracticeOn";
import SolutionPanel from "./SolutionPanel";

const CATEGORY_STYLES = {
  revenue: { chip: "bg-primary-container text-on-primary-container", dot: "bg-primary" },
  margin: { chip: "bg-tertiary-container text-on-tertiary-container", dot: "bg-tertiary" },
  organizational: { chip: "bg-secondary-container text-on-secondary-container", dot: "bg-secondary" },
  technology: { chip: "bg-surface-container-high text-on-surface", dot: "bg-on-surface-variant" },
  strategic: { chip: "bg-error-container text-on-error-container", dot: "bg-error" },
};

function buildModelAnswer(acceptanceCriteria) {
  const numbered = acceptanceCriteria.map((c, i) => `${i + 1}) ${c}`).join(". ");
  return `A strong answer addresses: ${numbered}.`;
}

export default function LeverCard() {
  const { leverId } = useParams();
  const navigate = useNavigate();
  const { markStudied, markExerciseAttempted, setLeverNotes } = useLeverProgress();
  const { getNoteText, setNoteText } = useNotes();

  const lever = VALUE_LEVERS.find((l) => l.id === leverId);

  useEffect(() => {
    if (lever) markStudied(leverId);
  }, [leverId, lever, markStudied]);

  if (!lever) {
    return (
      <div className="text-center py-12">
        <p className="text-on-surface-variant">Lever not found.</p>
        <button
          onClick={() => navigate("/learn/levers")}
          className="mt-4 text-sm text-primary hover:opacity-80"
        >
          Back to levers
        </button>
      </div>
    );
  }

  const currentIndex = VALUE_LEVERS.findIndex((l) => l.id === leverId);
  const prevLever = currentIndex > 0 ? VALUE_LEVERS[currentIndex - 1] : null;
  const nextLever = currentIndex < VALUE_LEVERS.length - 1 ? VALUE_LEVERS[currentIndex + 1] : null;
  const category = LEVER_CATEGORIES[lever.category];
  const styles = CATEGORY_STYLES[lever.category];

  const noteId = `lever-${leverId}`;
  const noteText = getNoteText(noteId);

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => navigate("/learn/levers")}
        className="text-sm text-on-surface-variant hover:text-on-surface mb-4 inline-flex items-center gap-1"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[16px]">arrow_back</span>
        All Levers
      </button>

      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <span className={`w-2 h-2 rounded-full ${styles.dot}`} />
        <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold">
          {category.label}
        </span>
        <span className="text-xs text-on-surface-variant">
          {currentIndex + 1} / {VALUE_LEVERS.length}
        </span>
      </div>
      <h2 className="text-xl font-bold text-on-surface mb-1">{lever.title}</h2>
      <p className="text-sm text-on-surface-variant mb-6">{lever.oneLiner}</p>

      {/* When to Deploy */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
          When to Deploy
        </h3>
        <ul className="space-y-1.5">
          {lever.whenToDeploy.map((item, i) => (
            <li key={i} className="text-sm text-on-surface flex gap-2">
              <span className="text-primary shrink-0">&#8226;</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Typical Impact */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
          Typical Impact
        </h3>
        <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4">
          <div className="space-y-2">
            <div className="flex justify-between items-start gap-3">
              <span className="text-xs text-on-surface-variant uppercase tracking-wide shrink-0">Revenue</span>
              <span className="text-sm text-on-surface text-right">{lever.typicalImpact.revenue}</span>
            </div>
            <div className="flex justify-between items-start gap-3">
              <span className="text-xs text-on-surface-variant uppercase tracking-wide shrink-0">EBITDA Margin</span>
              <span className="text-sm text-on-surface text-right font-mono">{lever.typicalImpact.ebitdaMargin}</span>
            </div>
            <div className="flex justify-between items-start gap-3">
              <span className="text-xs text-on-surface-variant uppercase tracking-wide shrink-0">Timeline</span>
              <span className="text-sm text-on-surface text-right">{lever.typicalImpact.timeline}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Business Type Fit */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
          Business Type Fit
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.entries(lever.businessTypeFit).map(([type, fit]) => (
            <div
              key={type}
              className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-3"
            >
              <div className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide mb-1">
                {type}
              </div>
              <div className="text-xs text-on-surface leading-relaxed">{fit}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Red Flags */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
          Red Flags
        </h3>
        <div className="bg-error-container/30 border border-on-error-container/20 rounded-lg p-4">
          <ul className="space-y-1.5">
            {lever.redFlags.map((flag, i) => (
              <li key={i} className="text-sm text-on-surface flex gap-2">
                <span className="text-error shrink-0">&#9888;</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Company Examples */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-3">
          Applied Examples
        </h3>
        <LeverExamples examples={lever.companyExamples} />
      </section>

      {/* Exercise */}
      <section className="mb-6">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-3">
          Practice
        </h3>
        <ExerciseCard
          key={leverId}
          atomId={leverId}
          atomType="lever"
          questionType={lever.exercise.type}
          headerClass={styles.chip}
          prompt={lever.exercise.prompt}
          revealLabel="Reveal Rubric"
          payload={(userAnswer) => ({
            userAnswer,
            modelAnswer: buildModelAnswer(lever.exercise.acceptanceCriteria),
            questionText: lever.exercise.prompt,
            questionType: lever.exercise.type,
            companyContext: "",
          })}
          onAttempted={(score) => markExerciseAttempted(leverId, score)}
        >
          <SolutionPanel title="A Strong Answer Covers" items={lever.exercise.acceptanceCriteria} />
        </ExerciseCard>

        {lever.quantExercise && (
          <LeverQuantExercise
            key={`${leverId}-math`}
            exercise={lever.quantExercise}
            leverId={leverId}
          />
        )}
      </section>

      {/* Notes */}
      <section className="mb-8">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
          My Notes
        </h3>
        <textarea
          value={noteText}
          onChange={(e) => {
            setNoteText(noteId, e.target.value);
            setLeverNotes(leverId, e.target.value);
          }}
          aria-label="My notes"
          placeholder="Capture your key takeaways..."
          className="w-full min-h-[80px] text-sm text-on-surface bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-3 resize-y focus:outline-none focus:border-primary/50 placeholder:text-on-surface-variant"
        />
      </section>

      <PracticeOn
        companyIds={lever.companyExamples.map((ex) => ex.companyId)}
        links={lever.companyExamples.flatMap((ex) => ex.relatedQuestions ?? [])}
      />

      {/* Navigation */}
      <div className="flex justify-between pt-4 border-t border-outline-variant/30">
        <button
          onClick={() => prevLever && navigate(`/learn/levers/${prevLever.id}`)}
          disabled={!prevLever}
          className={`px-4 py-2 text-sm rounded-lg transition-colors ${!prevLever ? "text-on-surface-variant cursor-not-allowed" : "text-on-surface-variant hover:bg-surface-container-low"}`}
        >
          Previous
        </button>
        <button
          onClick={() => nextLever && navigate(`/learn/levers/${nextLever.id}`)}
          disabled={!nextLever}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${!nextLever ? "text-on-surface-variant cursor-not-allowed" : "bg-primary text-on-primary hover:opacity-90"}`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
