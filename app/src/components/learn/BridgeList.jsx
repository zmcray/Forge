import { useNavigate } from "react-router-dom";
import { BRIDGE_SCENARIOS } from "../../data/valueBridge";
import { COMPANIES } from "../../data/companies";
import { formatMultiple } from "../../utils/format";
import useBridgeProgress from "../../hooks/useBridgeProgress";
import ItemStatus from "./ItemStatus";

const SCENARIO_TILES = BRIDGE_SCENARIOS.map((scenario) => ({
  ...scenario,
  company: COMPANIES.find((c) => c.id === scenario.companyId),
}));

export default function BridgeList() {
  const navigate = useNavigate();
  const { getScenario, getStudiedCount, getPassedCount } = useBridgeProgress();
  const studied = getStudiedCount();
  const passed = getPassedCount();

  return (
    <div>
      <h2 className="text-xl font-bold text-on-surface mb-1">Value Creation Bridge</h2>
      <p className="text-sm text-on-surface-variant mb-2">
        Seven PE investment scenarios. Predict the MOIC, then move the levers and see what drives it.
      </p>
      {(studied > 0 || passed > 0) && (
        <p className="text-xs text-on-surface-variant mb-6">
          {studied}/{BRIDGE_SCENARIOS.length} opened · {passed}/{BRIDGE_SCENARIOS.length} exercises passed
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {SCENARIO_TILES.map((scenario) => {
          const { company } = scenario;
          const progress = getScenario(scenario.id);
          const hasPassed = progress.exerciseAttempted && progress.exerciseScore === 5;

          return (
            <button
              key={scenario.id}
              onClick={() => navigate(`/learn/bridge/${scenario.id}`)}
              className="text-left bg-surface-container-low border border-outline-variant/60 rounded-xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:bg-surface-container-high transition-all duration-150"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-on-surface leading-tight">
                  {scenario.label}
                </h3>
                <ItemStatus
                  opened={Boolean(progress.lastStudied)}
                  attempted={progress.exerciseAttempted || Boolean(progress.prediction)}
                  score={progress.prediction?.score}
                />
              </div>
              <p className="text-xs text-on-surface-variant mb-3 leading-snug line-clamp-2">
                {scenario.thesis}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-outline-variant/30">
                <div className="text-[10px] text-on-surface-variant">
                  {company?.name ?? scenario.companyId}
                  {hasPassed && ", target hit"}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold font-mono text-on-surface">
                    {progress.prediction ? formatMultiple(progress.prediction.moic) : "?"}
                  </span>
                  <span className="text-[10px] text-on-surface-variant">MOIC</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
