import { STAGES } from "../../utils/lboLines";
import { DEBRIEF } from "../../hooks/useLboProgress";
import Icon from "../practice/Icon";

const STEPS = [...STAGES.map((stage) => stage.title), "Debrief"];

export default function StageNav({ stage, committed, onSelect }) {
  return (
    <nav aria-label="Exercise steps" className="mb-4">
      <ol className="flex flex-wrap gap-2">
        {STEPS.map((title, i) => {
          const active = i === stage;
          const done = i < committed || (i === DEBRIEF && committed === DEBRIEF);
          return (
            <li key={title}>
              <button
                onClick={() => onSelect(i)}
                disabled={i > committed}
                aria-current={active ? "step" : undefined}
                className={`min-h-10 px-3 inline-flex items-center gap-1 rounded-full text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${active ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface-variant enabled:hover:text-on-surface"}`}
              >
                {done && i !== DEBRIEF && <Icon name="check" size="sm" />}
                {title}
                {done && i !== DEBRIEF && <span className="sr-only">, handed in</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
