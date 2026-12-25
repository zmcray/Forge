import { ASSUMPTIONS } from "./bridgeAssumptions";

export default function BridgeSliders({ assumptions, ranges, onChange, onReset, canReset }) {
  return (
    <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest">
          Exit Assumptions (Year {assumptions.holdPeriod})
        </h3>
        {canReset && (
          <button
            onClick={onReset}
            className="text-xs text-primary hover:opacity-80"
          >
            Reset to plan
          </button>
        )}
      </div>
      <div className="space-y-4">
        {ASSUMPTIONS.map((def) => {
          const range = ranges[def.key];
          const value = assumptions[def.key];
          return (
            <div key={def.key}>
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-sm text-on-surface">{def.label}</span>
                <span className="text-sm font-mono font-semibold text-on-surface">
                  {def.format(value)}
                </span>
              </div>
              <input
                type="range"
                min={range.min}
                max={range.max}
                step={range.step}
                value={value}
                onChange={(e) => onChange(def.key, Number(e.target.value))}
                className="w-full h-6 accent-primary cursor-pointer"
                aria-label={def.label}
                aria-valuetext={def.format(value)}
              />
              <div className="flex justify-between text-xs text-on-surface-variant">
                <span>{def.format(range.min)}</span>
                <span>{def.format(range.max)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
