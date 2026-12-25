import { useId } from "react";
import { countWords } from "../../utils/memoFormat";
import { FIELD } from "./styles";

export default function MemoSectionField({ section, value, onChange, problem, showProblems }) {
  const id = useId();
  const { key, title, prompt, maxWords } = section;
  const words = countWords(value);
  const over = words > maxWords;
  const error = problem && (showProblems || over) ? problem : null;
  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold font-headline text-on-surface">
        {title}
      </label>
      <p id={`${id}-prompt`} className="text-sm text-on-surface-variant mt-0.5 mb-2">{prompt}</p>
      <textarea
        id={id}
        data-field={key}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={`${id}-prompt ${id}-count`}
        aria-invalid={Boolean(error)}
        className={`${FIELD} block p-3 min-h-28 field-sizing-content leading-relaxed`}
      />
      <p id={`${id}-count`} className={`text-xs mt-1 flex flex-wrap justify-between gap-x-3 ${error ? "text-error" : "text-on-surface-variant"}`}>
        <span>{error}</span>
        <span className="font-mono">{words} / {maxWords} words</span>
      </p>
    </div>
  );
}
