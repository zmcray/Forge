import { useMemo } from "react";
import { countWithGaps, recurringGaps } from "../../utils/feedbackThemes";

const SHOWN = 5;

/** What the AI grader keeps saying is missing. Renders nothing without feedback. */
export default function RecurringGaps({ log }) {
  const themes = useMemo(() => recurringGaps(log), [log]);
  const graded = useMemo(() => countWithGaps(log), [log]);
  if (graded === 0) return null;

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-5">
      <h3 className="text-lg font-bold font-headline text-on-surface">What the AI feedback keeps raising</h3>
      {themes.length === 0 ? (
        <p className="text-sm text-on-surface-variant mt-1">Nothing has come up twice yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-outline-variant/40">
          {themes.slice(0, SHOWN).map(({ theme, count, examples }) => (
            <li key={theme} className="py-3">
              <p className="text-sm font-semibold text-on-surface">
                {theme} <span className="font-normal text-on-surface-variant">in {count} of {graded} answers with gaps</span>
              </p>
              <ul className="mt-1 space-y-1">
                {examples.map((gap) => <li key={gap} className="text-sm text-on-surface-variant break-words">{gap}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
