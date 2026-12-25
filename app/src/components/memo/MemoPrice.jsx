import { formatValue } from "../../utils/format";
import { hasPrice, roundMoney, tieOut } from "../../utils/memoFormat";
import Icon from "../practice/Icon";
import MemoNumber from "./MemoNumber";

export const PRICE_FIELDS = [
  { key: "multiple", label: "Multiple", unit: "x" },
  { key: "ebitda", label: "EBITDA you price", unit: "$M" },
  { key: "ev", label: "Enterprise value", unit: "$M" },
];

/**
 * `problem` shows once all three are in, or after a failed submit. `unreadable`
 * is the key of a field that holds text but no number, and takes focus first.
 */
export default function MemoPrice({ memo, onEdit, problem, showProblems, unreadable, onUnreadable }) {
  const tie = tieOut(memo);
  const error = problem && (showProblems || hasPrice(memo)) ? problem : null;
  const isPass = memo.recommendation === "pass";
  return (
    <fieldset aria-describedby="memo-price-check">
      <legend className="text-base font-bold font-headline text-on-surface">
        {isPass ? "Price you would look again at" : "Price"}
      </legend>
      <p className="text-sm text-on-surface-variant mt-0.5 mb-3">
        {isPass
          ? "Optional on a pass. Multiple times EBITDA must equal enterprise value."
          : "Multiple times EBITDA must equal enterprise value."}
      </p>
      <div className="grid gap-3 sm:grid-cols-3 items-start">
        {PRICE_FIELDS.map(({ key, label, unit }) => (
          <MemoNumber
            key={key}
            data-field={key === (unreadable ?? PRICE_FIELDS[0].key) ? "numbers" : undefined}
            label={label}
            unit={unit}
            value={memo[key]}
            onChange={(value, isUnreadable) => {
              onEdit({ [key]: value });
              onUnreadable(key, isUnreadable);
            }}
            invalid={Boolean(error)}
          />
        ))}
      </div>
      <p id="memo-price-check" role="status" className={`mt-2 text-sm flex gap-1.5 ${error ? "text-error" : "text-success"}`}>
        {error && (
          <>
            <Icon name="error" /> {error}
          </>
        )}
        {!error && tie && (
          <>
            <Icon name="check_circle" />
            {`The price ties: ${formatValue(memo.multiple, "x")} times ${formatValue(memo.ebitda, "$M")} is ${formatValue(roundMoney(tie.product), "$M")}.`}
          </>
        )}
      </p>
    </fieldset>
  );
}
