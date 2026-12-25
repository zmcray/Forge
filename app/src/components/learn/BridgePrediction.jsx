import { applyAssumptions, calculateBridge } from "../../utils/bridgeMath";
import { formatCurrency, formatMultiple } from "../../utils/format";
import { ASSUMPTIONS } from "./bridgeAssumptions";
import ExerciseCard from "./ExerciseCard";
import SolutionPanel from "./SolutionPanel";

/**
 * Commit a MOIC for the plan case before any result is shown. This is the graded
 * bridge answer: the slider exercise below shows MOIC live, so passing it says
 * less about whether the learner can do the math.
 */
export default function BridgePrediction({ scenario, onPredicted }) {
  const { entry, assumptions } = scenario;
  const exit = applyAssumptions(entry, assumptions);
  const plan = calculateBridge(entry, exit, assumptions.holdPeriod);

  return (
    <section className="mb-6">
      <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">
        Plan Case (Year {assumptions.holdPeriod})
      </h3>
      <dl className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {ASSUMPTIONS.map(({ key, label, format }) => (
          <div key={key}>
            <dt className="text-xs text-on-surface-variant">{label}</dt>
            <dd className="text-sm font-mono font-semibold text-on-surface">
              {format(assumptions[key])}
            </dd>
          </div>
        ))}
      </dl>
      <ExerciseCard
        key={scenario.id}
        atomId={scenario.id}
        atomType="bridge"
        questionType="valuation"
        title="Predict First"
        prompt={`Work it out before the sliders show you: what MOIC does this plan return after ${assumptions.holdPeriod} years? Entry equity is ${formatCurrency(plan.entryEquity)} (enterprise value less net debt).`}
        expected={{ value: plan.moic, unit: "x", label: "Plan-case MOIC" }}
        revealLabel="Lock In and Reveal"
        canRetry={false}
        onAttempted={(score) => onPredicted({ moic: plan.moic, score })}
      >
        <SolutionPanel title="How the plan gets there">
          {`Exit EBITDA ${formatCurrency(exit.ebitda)} at ${formatMultiple(exit.multiple, { decimals: 2 })} is ${formatCurrency(exit.enterpriseValue)} of enterprise value. Less ${formatCurrency(exit.netDebt)} of net debt, equity is ${formatCurrency(plan.exitEquity)}. Divided by ${formatCurrency(plan.entryEquity)} in, that is ${formatMultiple(plan.moic, { decimals: 2 })}.`}
        </SolutionPanel>
      </ExerciseCard>
    </section>
  );
}
