import { useNavigate } from "react-router-dom";
import SoftGate from "../onboarding/SoftGate";
import VerdictChip from "./VerdictChip";

const CALLS = [
  ["go", "Worth diligence spend at the price shown."],
  ["depends", "One price or condition decides it. Name it."],
  ["no-go", "No normal price fixes the problem."],
];

export default function ScreenSetup({ total, showGate, onStart }) {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl">
      {showGate && (
        <SoftGate
          gateId="quickfire-before-practice"
          message="We recommend practicing a few cases first, so the numbers are familiar."
          recommendedAction={() => navigate("/practice")}
          recommendedLabel="Browse cases"
        />
      )}
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">Quick Screen</h2>
      <p className="text-base text-on-surface-variant mt-2">
        You get ten numbers, a price and one minute per company. Make the call and give one reason, then
        see the verdict and the numbers behind it.
      </p>
      <dl className="my-6 space-y-3">
        {CALLS.map(([verdict, meaning]) => (
          <div key={verdict} className="flex items-center gap-3">
            <dt className="w-24 shrink-0"><VerdictChip verdict={verdict} /></dt>
            <dd className="text-sm text-on-surface">{meaning}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onStart(5)}
          className="min-h-12 px-6 rounded-lg font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity"
        >
          Screen 5 companies
        </button>
        <button
          onClick={() => onStart(total)}
          className="min-h-12 px-6 rounded-lg font-semibold border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors"
        >
          Screen all {total}
        </button>
      </div>
    </div>
  );
}
