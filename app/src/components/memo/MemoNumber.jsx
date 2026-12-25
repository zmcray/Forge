import { useId, useState } from "react";
import { parseNumericInput } from "../../utils/format";
import { FIELD } from "./styles";

/** Text that is there but is not one number, such as "5-6x". */
const isUnreadable = (text) => text.trim() !== "" && parseNumericInput(text) === null;

/**
 * One number of the price. The parent owns the value; this keeps the keystrokes.
 * `onChange(value, unreadable)`: unreadable text has no value, but is not blank.
 */
export default function MemoNumber({ label, unit, value, onChange, invalid, ...props }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const shown = parseNumericInput(typed) === value ? typed : String(value ?? "");
  const unreadable = isUnreadable(shown);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-on-surface mb-1">
        {label} <span className="font-normal text-on-surface-variant">({unit})</span>
      </label>
      <input
        {...props}
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={shown}
        onChange={(e) => {
          setTyped(e.target.value);
          onChange(parseNumericInput(e.target.value), isUnreadable(e.target.value));
        }}
        aria-invalid={invalid || unreadable}
        className={`${FIELD} min-h-11 px-3 font-mono`}
      />
      {unreadable && <p className="text-xs text-error mt-1">Enter one number, such as 5.5.</p>}
    </div>
  );
}
