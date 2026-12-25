import { useId, useState } from "react";
import { parseNumericInput } from "../utils/format";
import { MAX_ANSWER_LENGTH } from "../utils/answerLimits";

const MIN_QUALITATIVE_CHARS = 50;

const INPUT_CLASS =
  "w-full border border-outline-variant rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant disabled:bg-surface-container disabled:text-on-surface-variant/50";

function NumericInput({ disabled, numericValue, onNumericChange, expected }) {
  const inputId = useId();
  const errorId = useId();
  const [typed, setTyped] = useState("");
  // The parent owns the number and this keeps the keystrokes ("-", "1,2"). When
  // the two disagree (reset, or remount with a saved answer) the parent wins.
  const current = numericValue ?? null;
  const shown = parseNumericInput(typed) === current ? typed : String(current ?? "");
  const invalid = /[^\s$(+.-]/.test(shown) && parseNumericInput(shown) === null;
  const unit = expected?.unit;

  const handleChange = (e) => {
    setTyped(e.target.value);
    onNumericChange(parseNumericInput(e.target.value));
  };

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-on-surface-variant mb-1">
        {expected?.label ?? "Your answer"}
        {unit && ` (${unit})`}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          data-numeric-answer
          className={`${INPUT_CLASS} px-3 py-2 font-mono`}
          placeholder="Enter your numeric answer..."
          value={shown}
          onChange={handleChange}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
        />
        {unit && (
          <span aria-hidden="true" className="font-mono text-sm text-on-surface-variant">
            {unit}
          </span>
        )}
      </div>
      {invalid && (
        <p id={errorId} className="text-xs text-error mt-1">
          Enter one number, such as 12.5 or -0.4.
        </p>
      )}
    </div>
  );
}

/** `expected` (the answer key) is optional; only its unit and label are shown. */
export default function CommitInput({ mode, disabled, value, onChange, numericValue, onNumericChange, expected }) {
  const workId = useId();

  if (mode === "quantitative") {
    return (
      <div className="space-y-3">
        <NumericInput
          disabled={disabled}
          numericValue={numericValue}
          onNumericChange={onNumericChange}
          expected={expected}
        />
        <div>
          <label htmlFor={workId} className="block text-sm font-medium text-on-surface-variant mb-1">Show your work (optional)</label>
          <textarea
            id={workId}
            className={`${INPUT_CLASS} min-h-[60px]`}
            placeholder="Walk through your calculation..."
            value={value}
            onChange={e => onChange(e.target.value)}
            disabled={disabled}
          />
        </div>
      </div>
    );
  }

  const charCount = value.length;
  const meetsMinimum = charCount >= MIN_QUALITATIVE_CHARS && charCount <= MAX_ANSWER_LENGTH;

  return (
    <div>
      <textarea
        aria-label="Your analysis"
        className={`${INPUT_CLASS} min-h-[100px]`}
        placeholder="Write your analysis here... (minimum 50 characters)"
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
      />
      <div className={`text-xs mt-1 ${meetsMinimum ? "text-success" : "text-on-surface-variant"}`}>
        {charCount}/{MIN_QUALITATIVE_CHARS} characters {meetsMinimum ? "... ready to reveal" : "minimum"}
      </div>
      {charCount > MAX_ANSWER_LENGTH && (
        <p role="alert" className="text-xs text-error mt-1">
          {charCount - MAX_ANSWER_LENGTH} characters over the {MAX_ANSWER_LENGTH} limit for AI grading.
          Shorten it to continue.
        </p>
      )}
    </div>
  );
}

CommitInput.MIN_QUALITATIVE_CHARS = MIN_QUALITATIVE_CHARS;
