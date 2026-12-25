import { useRef, useState } from "react";
import { editMemo } from "../../hooks/useMemoProgress";
import { MEMO_SECTIONS, RECOMMENDATIONS, memoProblems } from "../../utils/memoFormat";
import MemoPrice, { PRICE_FIELDS } from "./MemoPrice";
import MemoSectionField from "./MemoSectionField";
import RubricDetails from "./RubricDetails";
import { CARD, PHASE_HEADING, PRIMARY } from "./styles";

function RecommendationField({ value, onChange, invalid }) {
  return (
    <fieldset aria-invalid={invalid}>
      <legend className="text-base font-bold font-headline text-on-surface mb-2">Recommendation</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {Object.entries(RECOMMENDATIONS).map(([key, label], i) => (
          <label
            key={key}
            className={`min-h-12 px-3 py-2 flex items-center gap-2.5 rounded-lg border text-sm font-semibold text-on-surface cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${value === key ? "border-primary bg-surface-container-high" : "border-outline-variant hover:bg-surface-container-low"}`}
          >
            <input
              type="radio"
              name="memo-recommendation"
              data-field={i === 0 ? "recommendation" : undefined}
              checked={value === key}
              onChange={() => onChange(key)}
              className="size-4 shrink-0 accent-primary focus:outline-none"
            />
            {label}
          </label>
        ))}
      </div>
      {invalid && <p className="text-xs text-error mt-1">Choose a recommendation.</p>}
    </fieldset>
  );
}

/** The one-pager. Every change is saved to the memo store. */
export default function MemoEditor({ company, record, ask, rejected, onSubmit, headingRef }) {
  const { memo, retry, firstScore } = record;
  const formRef = useRef(null);
  const [showProblems, setShowProblems] = useState(false);
  const [unreadableKeys, setUnreadableKeys] = useState({});
  const unreadable = PRICE_FIELDS.find(({ key }) => unreadableKeys[key]);
  const problems = memoProblems(memo, ask.ev, unreadable?.label);
  const messageFor = (field) => problems.find((p) => p.field === field)?.message ?? null;
  const edit = (change) => editMemo(company.id, change);

  const focusField = (field) => formRef.current.querySelector(`[data-field="${field}"]`)?.focus();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (problems.length === 0) return onSubmit();
    setShowProblems(true);
    focusField(problems[0].field);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className={`${CARD} p-4 sm:p-6 space-y-6`}>
      <div>
        <h2 ref={headingRef} tabIndex={-1} className={PHASE_HEADING}>Your memo</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          One page, saved on this device as you type.
          {retry && ` This is a retry${firstScore === null ? "" : `, so your first score of ${firstScore}/5 stands`}.`}
        </p>
        {rejected && (
          <p role="alert" className="mt-3 rounded-lg bg-error-container text-on-error-container p-3 text-sm">
            The grader could not accept this memo, so it is not scored yet. Check the price and each section, then submit again.
          </p>
        )}
        <RubricDetails />
      </div>
      <RecommendationField
        value={memo.recommendation}
        onChange={(recommendation) => edit({ recommendation })}
        invalid={showProblems && !memo.recommendation}
      />
      <MemoPrice
        memo={memo}
        onEdit={edit}
        problem={messageFor("numbers")}
        showProblems={showProblems}
        unreadable={unreadable?.key}
        onUnreadable={(key, isUnreadable) => setUnreadableKeys((keys) => ({ ...keys, [key]: isUnreadable }))}
      />
      {MEMO_SECTIONS.map((section) => (
        <MemoSectionField
          key={section.key}
          section={section}
          value={memo.sections[section.key]}
          onChange={(text) => edit({ sections: { [section.key]: text } })}
          problem={messageFor(section.key)}
          showProblems={showProblems}
        />
      ))}
      <div>
        {showProblems && problems.length > 0 && (
          <div role="alert" className="mb-3 rounded-lg bg-error-container text-on-error-container p-3 text-sm">
            <p className="font-semibold">Fix these before you submit</p>
            <ul>
              {problems.map(({ field, message }) => (
                <li key={field}>
                  <button type="button" onClick={() => focusField(field)} className="min-h-10 text-left underline underline-offset-2">
                    {message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="submit" className={`${PRIMARY} max-sm:w-full`}>Submit to committee</button>
        <p className="text-xs text-on-surface-variant mt-2">You see the reference memo after you submit.</p>
      </div>
    </form>
  );
}
