import { useNavigate } from "react-router-dom";
import { PLAYBOOKS } from "../../data/playbooks";
import { VALUE_LEVERS } from "../../data/valueLevers";

const INITIATIVE_NAMES = new Map(
  PLAYBOOKS.flatMap((p) => Object.values(p.timeline))
    .flatMap((phase) => phase.initiatives)
    .map(({ id, name }) => [id, name]),
);

export default function InitiativeCard({ initiative }) {
  const navigate = useNavigate();
  const lever = VALUE_LEVERS.find((l) => l.id === initiative.leverId);

  return (
    <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4">
      <div className="flex flex-col items-start gap-2 mb-2 sm:flex-row sm:justify-between">
        <h5 className="text-sm font-bold text-on-surface leading-tight">
          {initiative.name}
        </h5>
        {lever && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/learn/levers/${initiative.leverId}`);
            }}
            className="text-[10px] uppercase tracking-widest px-1.5 py-1 rounded bg-secondary-container text-on-surface hover:opacity-80 transition-opacity text-left sm:shrink-0"
          >
            {lever.title} &rarr;
          </button>
        )}
      </div>

      <p className="text-xs text-on-surface-variant leading-snug mb-3">
        {initiative.description}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs mb-3">
        <div>
          <span className="text-on-surface-variant">Owner:</span>{" "}
          <span className="text-on-surface">{initiative.owner}</span>
        </div>
        <div>
          <span className="text-on-surface-variant">Timeline:</span>{" "}
          <span className="text-on-surface">{initiative.timeline}</span>
        </div>
        <div>
          <span className="text-on-surface-variant">Start:</span>{" "}
          <span className="text-on-surface">{initiative.startCondition}</span>
        </div>
        <div>
          <span className="text-on-surface-variant">Resources:</span>{" "}
          <span className="text-on-surface">{initiative.resources}</span>
        </div>
      </div>

      {/* Success Metrics */}
      <div className="mb-2">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
          Success Metrics
        </p>
        <ul className="space-y-0.5">
          {initiative.successMetrics.map((metric, i) => (
            <li
              key={i}
              className="text-xs text-on-surface-variant flex items-start gap-1.5"
            >
              <span className="text-primary mt-0.5">&#8226;</span>
              {metric}
            </li>
          ))}
        </ul>
      </div>

      {/* Dependencies */}
      {initiative.dependencies.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
            Depends on
          </p>
          <div className="flex flex-wrap gap-1">
            {initiative.dependencies.map((dep) => (
              <span
                key={dep}
                className="text-[10px] px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant"
              >
                {INITIATIVE_NAMES.get(dep)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
