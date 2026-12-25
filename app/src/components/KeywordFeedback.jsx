import { coveredFactors } from "./practice/debriefEntries";
import Icon from "./practice/Icon";

/**
 * Self-check list for when no AI grade is available. A literal word match can
 * miss a point made in other words, so unmatched factors are prompts, not errors.
 */
export default function KeywordFeedback({ text, keywords }) {
  const factors = coveredFactors(text, keywords);
  const covered = factors.filter((f) => f.covered).length;

  return (
    <div className="bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 mb-3 text-sm">
      <p className="font-semibold text-on-surface">Check whether you covered these</p>
      <p className="text-xs text-on-surface-variant mt-0.5">
        {covered}/{factors.length} identified by word match. You may have made the others in your own words.
      </p>
      <ul className="mt-2 grid gap-1.5">
        {factors.map(({ factor, covered: ticked }) => (
          <li key={factor} className="flex items-start gap-2 text-on-surface">
            <Icon
              name={ticked ? "check_circle" : "radio_button_unchecked"}
              className={`leading-5! ${ticked ? "text-success" : "text-on-surface-variant"}`}
            />
            <span className="first-letter:uppercase min-w-0">
              {factor}
              {ticked && <span className="sr-only"> (found in your answer)</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
