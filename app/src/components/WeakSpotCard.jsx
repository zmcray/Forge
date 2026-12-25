import { QUESTION_TYPES } from "../data/questionTypes";

/**
 * Skills whose recent average is below 3.0, weakest first, each with the case to
 * practice it on. `items`: [{ type, recent, company }]
 */
export default function WeakSpotCard({ items, onPractice }) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-5">
      <h3 className="text-lg font-bold font-headline text-on-surface mb-3">Focus Areas</h3>
      {items.length === 0 ? (
        <p className="text-sm text-on-surface-variant">No skill you have practiced averages below 3.0.</p>
      ) : (
        <ul className="divide-y divide-outline-variant/40">
          {items.map(({ type, recent, company }) => (
            <li key={type} className="py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="text-sm text-on-surface">
                <span className="font-semibold">{QUESTION_TYPES[type].label}</span>
                <span className="text-error"> avg {recent.toFixed(1)}/5</span>
              </p>
              <button
                onClick={() => onPractice(company)}
                className="min-h-10 text-sm font-semibold text-primary text-left hover:underline"
              >
                Practice on {company.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
