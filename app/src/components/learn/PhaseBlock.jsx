import { useId, useState } from "react";
import InitiativeCard from "./InitiativeCard";

const PHASE_META = {
  "months-1-6": {
    label: "Months 1-6",
    color: "bg-primary-container text-on-primary-container",
  },
  "months-7-18": {
    label: "Months 7-18",
    color: "bg-tertiary-container text-on-tertiary-container",
  },
  "months-19-36": {
    label: "Months 19-36",
    color: "bg-secondary-container text-on-secondary-container",
  },
};

function ValueStat({ label, value, accent }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-on-surface-variant">{label}</p>
      <p className={`text-sm font-semibold break-words ${accent ? "text-primary" : "text-on-surface"}`}>
        {value}
      </p>
    </div>
  );
}

/** One phase of a playbook. The header always shows the payoff; the plan folds away. */
export default function PhaseBlock({ phaseKey, phase, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  const meta = PHASE_META[phaseKey] || {
    label: phaseKey,
    color: "bg-surface-container-high text-on-surface",
  };
  const ev = phase.expectedValueCreation;

  return (
    <section className="mb-4 rounded-xl border border-outline-variant/60 overflow-hidden">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="w-full flex items-start gap-3 p-4 text-left bg-surface-container-low hover:bg-surface-container-high transition-colors"
        >
          <span className="flex-1 min-w-0">
            <span
              className={`inline-block text-[11px] px-2 py-0.5 mb-1 rounded-full font-semibold ${meta.color}`}
            >
              {meta.label}
            </span>
            <span className="block text-base font-bold text-on-surface">{phase.name}</span>
            <span className="block text-xs font-normal font-body text-on-surface-variant mt-0.5">
              {phase.initiatives.length} initiatives, EBITDA uplift by the end of the phase{" "}
              {ev.ebitdaDollars.replace(/^\+/, "")}
            </span>
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant">
            {open ? "expand_less" : "expand_more"}
          </span>
        </button>
      </h3>

      <div id={bodyId} hidden={!open} className="p-3 sm:p-4">
        <p className="text-xs font-semibold text-on-surface-variant mb-1">Objective</p>
        <p className="text-sm text-on-surface leading-snug mb-4">{phase.objectiveStatement}</p>

        <div className="space-y-3 mb-4">
          {phase.initiatives.map((init) => (
            <InitiativeCard key={init.id} initiative={init} />
          ))}
        </div>

        <div className="bg-surface-container-high/50 rounded-lg p-3">
          <p className="text-xs font-semibold text-on-surface-variant mb-2">
            Expected Value Creation
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <ValueStat label="Revenue" value={ev.revenue} />
            <ValueStat label="EBITDA Margin" value={ev.ebitdaMargin} />
            <ValueStat label="EBITDA uplift over entry" value={ev.ebitdaDollars} accent />
          </div>
        </div>
      </div>
    </section>
  );
}
