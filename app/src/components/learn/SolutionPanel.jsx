/** The model answer or rubric shown once an answer is committed. */
export default function SolutionPanel({ title, items, children }) {
  return (
    <div className="bg-tertiary-container border border-on-tertiary-container/30 rounded-lg p-3 text-sm text-on-surface">
      <p className="font-semibold text-on-tertiary-container text-xs uppercase tracking-wide mb-1">
        {title}
      </p>
      {items ? (
        <ol className="space-y-1">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="shrink-0">{i + 1}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="whitespace-pre-line">{children}</p>
      )}
    </div>
  );
}
