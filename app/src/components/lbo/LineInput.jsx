import { useId } from "react";
import { parseNumericInput } from "../../utils/format";

/** One model line. Holds the typed text, so "-" and "1,2" survive a reload. */
export default function LineInput({ line, value, onChange }) {
  const id = useId();
  const invalid = /[^\s$(+.-]/.test(value) && parseNumericInput(value) === null;
  const described = [line.note && `${id}-note`, invalid && `${id}-error`].filter(Boolean).join(" ");

  // Enter moves on instead of handing in, which cannot be undone.
  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const fields = [...event.currentTarget.form.querySelectorAll("[data-lbo-line]")];
    fields[fields.indexOf(event.currentTarget) + 1]?.focus();
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-on-surface mb-1">
        {line.label} <span className="font-normal text-on-surface-variant">({line.unit})</span>
      </label>
      <input
        id={id}
        type="text"
        inputMode={line.signed ? "text" : "decimal"}
        autoComplete="off"
        data-lbo-line
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-invalid={invalid}
        aria-describedby={described || undefined}
        className="scroll-mt-24 scroll-mb-24 w-full min-h-11 border border-outline-variant rounded-lg px-3 font-mono text-base sm:text-sm bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary focus:border-transparent"
      />
      {line.note && <p id={`${id}-note`} className="text-xs text-on-surface-variant mt-1">{line.note}</p>}
      {invalid && (
        <p id={`${id}-error`} className="text-xs text-error mt-1">Enter one number, such as 12.5 or -0.4.</p>
      )}
    </div>
  );
}
