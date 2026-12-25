import { QUESTION_TYPES } from "../../data/questionTypes";

const TRENDS = {
  up: { icon: "trending_up", label: "Improving", tone: "text-on-tertiary-container" },
  down: { icon: "trending_down", label: "Slipping", tone: "text-error" },
  flat: { icon: "trending_flat", label: "Steady", tone: "text-on-surface-variant" },
};

const barTone = (avg) => (avg >= 4 ? "bg-tertiary" : avg >= 3 ? "bg-secondary" : "bg-error");

function SkillRow({ type, skill }) {
  const trend = TRENDS[skill?.trend];
  return (
    <li className="py-3 grid grid-cols-[1fr_auto] sm:grid-cols-[11rem_1fr_4rem_9rem_5rem] items-center gap-x-4 gap-y-1.5">
      <span className="text-sm font-medium text-on-surface">{QUESTION_TYPES[type]?.label ?? type}</span>
      <div className="max-sm:row-start-2 max-sm:col-span-2 h-2 rounded-full bg-surface-container-high overflow-hidden" aria-hidden="true">
        {skill && (
          <div
            className={`h-full rounded-full ${barTone(skill.recent)}`}
            style={{ width: `${(skill.recent / 5) * 100}%` }}
          />
        )}
      </div>
      <span className="text-sm font-semibold tabular-nums text-on-surface text-right">
        {skill ? `${skill.recent.toFixed(1)}/5` : "None yet"}
      </span>
      <span className={`text-xs flex items-center gap-1 ${trend?.tone ?? "text-on-surface-variant"}`}>
        {trend && <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{trend.icon}</span>}
        {trend ? trend.label : skill ? "Too early for a trend" : ""}
      </span>
      <span className="text-xs text-on-surface-variant text-right">
        {skill ? `${skill.count} answer${skill.count === 1 ? "" : "s"}` : ""}
      </span>
    </li>
  );
}

/** `rows`: question types to list; `skills` comes from scoreMath.skillsByType. */
export default function SkillTable({ title, note, rows, skills }) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-5">
      <h3 className="text-lg font-bold font-headline text-on-surface">{title}</h3>
      {note && <p className="text-sm text-on-surface-variant mt-0.5">{note}</p>}
      <ul className="mt-2 divide-y divide-outline-variant/40">
        {rows.map((type) => <SkillRow key={type} type={type} skill={skills[type]} />)}
      </ul>
    </section>
  );
}
