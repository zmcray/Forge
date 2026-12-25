/**
 * The committed answer beside the model answer; stacks when narrow. With an
 * answer key, DeltaDisplay already shows the number, so only the work is left.
 */
export default function AnswerComparison({ question, expected, numeric, text }) {
  const looseNumber = expected ? null : numeric;
  const hasOwn = looseNumber !== null || Boolean(text);
  return (
    <div className="@container mb-4">
      <div className={`grid gap-3 items-start ${hasOwn ? "@lg:grid-cols-2" : ""}`}>
        {hasOwn && (
          <div className="bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 text-sm min-w-0">
            <span className="font-semibold text-on-surface-variant text-xs">
              {expected ? "Your Work" : "Your Answer"}
            </span>
            {looseNumber !== null && (
              <p className="mt-1 font-mono font-semibold text-on-surface">{looseNumber}</p>
            )}
            {text && (
              <p className="mt-1 text-on-surface-variant whitespace-pre-wrap break-words">{text}</p>
            )}
          </div>
        )}
        <div className="bg-secondary-container rounded-lg p-3 text-sm min-w-0">
          <span className="font-semibold text-on-secondary-container text-xs">Model Answer</span>
          <p className="mt-1 text-on-surface">{question.answer}</p>
        </div>
      </div>
    </div>
  );
}
