import { MASTERY_LEVELS } from "../utils/scoreMath";

/** Mastery level and what the next one takes. `mastery` comes from scoreMath.mastery. */
export default function MasteryCard({ mastery, onViewProgress, showRules = false, children }) {
  const { level, index, next } = mastery;
  return (
    <section
      aria-label="Mastery"
      className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-5 py-4 flex flex-col gap-2 h-full"
    >
      <div>
        <p className="text-sm text-on-surface-variant">Mastery level</p>
        <p className="text-2xl font-extrabold font-headline text-on-surface mt-1">{level}</p>
      </div>
      <div className="flex gap-1.5" role="img" aria-label={`Level ${index + 1} of ${MASTERY_LEVELS.length}`}>
        {MASTERY_LEVELS.map((l, i) => (
          <span key={l.name} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-tertiary" : "bg-surface-container-high"}`} />
        ))}
      </div>
      <p className="text-sm text-on-surface-variant">
        {next
          ? `Next is ${next.name}: average ${next.score.toFixed(1)} or better in ${next.skills} of the six case skills. You have ${next.have}.`
          : "Top level: a recent average of 4.0 or better in all six case skills."}
      </p>
      {showRules && (
        <p className="text-sm text-on-surface-variant">
          A skill counts once it has 2 answers, and only its last five answers matter. Answering more does not raise your level; scoring better does.
        </p>
      )}
      {children}
      {onViewProgress && (
        <button
          onClick={onViewProgress}
          className="self-start mt-auto min-h-10 text-sm font-semibold text-primary underline underline-offset-4 hover:opacity-80"
        >
          See progress
        </button>
      )}
    </section>
  );
}
