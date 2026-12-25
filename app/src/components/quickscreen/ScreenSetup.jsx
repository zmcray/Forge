import { useNavigate } from "react-router-dom";
import SoftGate from "../onboarding/SoftGate";
import VerdictChip from "./VerdictChip";

const CALLS = [
  ["go", "Worth diligence spend at the price shown."],
  ["depends", "One price or condition decides it. Name it."],
  ["no-go", "No normal price fixes the problem."],
];

const PRIMARY = "min-h-12 px-6 rounded-lg font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity";
const SECONDARY =
  "min-h-12 px-6 rounded-lg font-semibold border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors";

/** `saved`: a round left unfinished ({ queue, results }), or null. */
export default function ScreenSetup({ total, showGate, onStart, saved, onContinue }) {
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
      {saved && (
        <p className="text-sm text-on-surface mb-3">
          Your last round stopped after {saved.results.length} of {saved.queue.length} companies. Starting a new one drops it; the calls you made stay in your record.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {saved && <button onClick={onContinue} className={PRIMARY}>Continue your round</button>}
        <button onClick={() => onStart(5)} className={saved ? SECONDARY : PRIMARY}>
          Screen 5 companies
        </button>
        <button
          onClick={() => onStart(total)}
          className={SECONDARY}
        >
          Screen all {total}
        </button>
      </div>
    </div>
  );
}
