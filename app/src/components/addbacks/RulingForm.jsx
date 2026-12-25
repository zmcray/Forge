import { useId, useState } from "react";
import { MAX_REASON_LENGTH } from "../../hooks/useAddBackProgress";
import { amountError, formatMoney } from "../../utils/addBackMath";
import { parseNumericInput } from "../../utils/format";

const LISTED = [
  { value: "accept", label: "Accept", note: "Add the full claim" },
  { value: "resize", label: "Resize", note: "Add only part of it" },
  { value: "reject", label: "Reject", note: "Add nothing" },
];
const OFF_SCHEDULE = [
  { value: "accept", label: "No adjustment", note: "Reported EBITDA is right" },
  { value: "resize", label: "Deduct", note: "EBITDA is overstated" },
];

const FIELD =
  "w-full min-h-11 border border-outline-variant rounded-lg px-3 text-sm bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/80 focus:ring-2 focus:ring-primary focus:border-transparent";

function AmountField({ item, amount, reported, onChange }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  // The saved number wins when it disagrees with the keystrokes (another tab, a reload).
  const shown = parseNumericInput(typed) === amount ? typed : String(amount ?? "");
  const unreadable = /[^\s$(+.-]/.test(shown) && parseNumericInput(shown) === null;
  const problem = unreadable
    ? "Enter one number, such as 0.25."
    : amount !== null && amountError(item, amount, reported);
  const label = item.offSchedule ? "Amount to deduct ($M)" : `Amount you would add, of ${formatMoney(item.claimed)} ($M)`;

  return (
    <div className="mt-3">
      <label htmlFor={id} className="block text-sm font-medium text-on-surface-variant mb-1">{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={shown}
        onChange={(e) => {
          setTyped(e.target.value);
          onChange(parseNumericInput(e.target.value));
        }}
        aria-invalid={Boolean(problem)}
        aria-describedby={`${id}-note`}
        className={`${FIELD} font-mono`}
      />
      <p id={`${id}-note`} className={`text-xs mt-1 ${problem ? "text-error" : "text-on-surface-variant"}`}>
        {problem || "$250K is 0.25."}
      </p>
    </div>
  );
}

/** Accept, resize or reject, with an amount when resizing and an optional reason. */
export default function RulingForm({ item, entry, reported, onChange }) {
  const id = useId();
  const options = item.offSchedule ? OFF_SCHEDULE : LISTED;
  return (
    <div>
      <fieldset>
        <legend className="text-sm font-semibold text-on-surface mb-2">Your ruling</legend>
        <div className={`grid gap-2 ${item.offSchedule ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          {options.map(({ value, label, note }) => (
            <label
              key={value}
              className="flex items-center gap-3 min-h-11 rounded-lg border border-outline-variant px-3 py-2 cursor-pointer hover:bg-surface-container-low has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name={`${id}-ruling`}
                value={value}
                checked={entry?.ruling === value}
                onChange={() => onChange({ ruling: value })}
                className="accent-primary w-4 h-4 shrink-0"
              />
              <span>
                <span className="block text-sm font-semibold text-on-surface">{label}</span>
                <span className="block text-xs text-on-surface-variant">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {entry?.ruling === "resize" && (
        <AmountField item={item} amount={entry.amount} reported={reported} onChange={(amount) => onChange({ amount })} />
      )}
      <label htmlFor={`${id}-reason`} className="block text-sm font-medium text-on-surface-variant mt-3 mb-1">
        Your reason (optional)
      </label>
      <input
        id={`${id}-reason`}
        type="text"
        autoComplete="off"
        maxLength={MAX_REASON_LENGTH}
        value={entry?.reason ?? ""}
        onChange={(e) => onChange({ reason: e.target.value })}
        className={FIELD}
      />
    </div>
  );
}
