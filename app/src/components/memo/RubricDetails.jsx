import { MEMO_RUBRIC } from "../../utils/memoRubric";
import Icon from "../practice/Icon";

/** What the memo is graded on, open to read before writing. */
export default function RubricDetails() {
  return (
    <details className="group text-sm">
      <summary className="min-h-11 flex items-center gap-1 cursor-pointer font-semibold text-primary w-fit rounded focus-visible:outline-2 focus-visible:outline-primary">
        How it is graded
        <Icon name="expand_more" size="lg" className="transition-transform group-open:rotate-180" />
      </summary>
      <dl className="space-y-2 pb-2">
        {MEMO_RUBRIC.map(({ key, title, test }) => (
          <div key={key}>
            <dt className="font-semibold text-on-surface">{title}</dt>
            <dd className="text-on-surface-variant">{test}</dd>
          </div>
        ))}
      </dl>
      <p className="text-on-surface-variant pb-2">
        Each is scored 1 to 5. A call that differs from the reference can still score full marks if the memo supports it.
      </p>
    </details>
  );
}
