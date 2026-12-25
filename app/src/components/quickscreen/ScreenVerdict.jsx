import { QUICK_SCREENS, VERDICT_LABELS } from "../../data/quickScreen";
import VerdictChip from "./VerdictChip";

function resultLine(decision, verdict) {
  if (decision === verdict) return "You made the same call.";
  return `You said ${VERDICT_LABELS[decision]}. The answer here is ${VERDICT_LABELS[verdict]}.`;
}

function FlagList({ title, items }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-on-surface mb-1">{title}</h4>
      <ul className="list-disc pl-5 space-y-1 text-sm text-on-surface-variant">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

/** The call, why, the numbers that decide it, and what would change it. */
export default function ScreenVerdict({ company, decision, reasoning }) {
  const { verdict, rationale, numbers, flips } = QUICK_SCREENS[company.id];
  return (
    <section
      aria-label="Verdict"
      className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 md:p-5 space-y-5"
    >
      <div>
        <p className="text-sm text-on-surface-variant">{company.name}</p>
        <div className="flex flex-wrap items-center gap-3 mt-1">
          <VerdictChip verdict={verdict} large />
          <p className="text-sm font-semibold text-on-surface" role="status">{resultLine(decision, verdict)}</p>
        </div>
        <p className="text-base text-on-surface mt-3 max-w-prose">{rationale}</p>
      </div>

      <dl className="grid sm:grid-cols-3 gap-3">
        {numbers.map(({ label, value, note }) => (
          <div key={label} className="bg-surface-container-low rounded-lg p-3 flex flex-col">
            <dt className="text-sm text-on-surface-variant">{label}</dt>
            <dd className="mt-1">
              <span className="block text-2xl font-bold font-headline text-on-surface tabular-nums">{value}</span>
              <span className="block text-xs text-on-surface-variant mt-1">{note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div>
        <h4 className="text-sm font-semibold text-on-surface">What would change the call</h4>
        <p className="text-sm text-on-surface-variant mt-1 max-w-prose">{flips}</p>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-on-surface">Your reason</h4>
        <p className="text-sm text-on-surface-variant mt-1 max-w-prose break-words">{reasoning}</p>
      </div>

      <details>
        <summary className="min-h-10 flex items-center cursor-pointer text-sm font-semibold text-primary">
          All flags for {company.name}
        </summary>
        <div className="grid sm:grid-cols-2 gap-4 mt-2">
          <FlagList title="Red flags" items={company.redFlags} />
          <FlagList title="Green flags" items={company.greenFlags} />
        </div>
      </details>
    </section>
  );
}
