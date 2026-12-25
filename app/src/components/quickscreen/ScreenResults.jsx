import { useNavigate } from "react-router-dom";
import { QUICK_SCREENS } from "../../data/quickScreen";
import VerdictChip from "./VerdictChip";

const lean = (results) => {
  const order = ["go", "depends", "no-go"];
  const shift = results.reduce(
    (sum, r) => sum + order.indexOf(r.decision) - order.indexOf(QUICK_SCREENS[r.company.id].verdict), 0,
  );
  if (shift <= -2) return "You leaned generous: where you missed, you were easier on the company than the numbers support.";
  if (shift >= 2) return "You leaned cautious: where you missed, you were harder on the company than the numbers support.";
  return null;
};

/** `results`: [{ company, decision, reasoning }] in the order screened. */
export default function ScreenResults({ results, onAgain }) {
  const navigate = useNavigate();
  const isMatch = (r) => r.decision === QUICK_SCREENS[r.company.id].verdict;
  const agreed = results.filter(isMatch).length;
  const firstMiss = results.find((r) => !isMatch(r));
  const pattern = lean(results);
  const secondary =
    "min-h-12 px-5 rounded-lg font-semibold border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors";
  const primary = "min-h-12 px-5 rounded-lg font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity";

  return (
    <div className="max-w-3xl">
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">Quick Screen Complete</h2>
      <p className="text-lg text-on-surface mt-2">
        You matched the verdict on <strong>{agreed} of {results.length}</strong> ({Math.round((agreed / results.length) * 100)}%).
      </p>
      {pattern && <p className="text-sm text-on-surface-variant mt-1">{pattern}</p>}

      <div className="flex flex-wrap gap-3 my-6">
        {firstMiss && (
          <button onClick={() => navigate(`/practice/${firstMiss.company.id}`)} className={primary}>
            Open the {firstMiss.company.name} case
          </button>
        )}
        <button onClick={onAgain} className={firstMiss ? secondary : primary}>Screen again</button>
        <button onClick={() => navigate("/progress")} className={secondary}>See progress</button>
      </div>

      <ul className="divide-y divide-outline-variant/40 border-y border-outline-variant/40">
        {results.map((r) => (
          <li key={r.company.id} className="py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h3 className="font-semibold text-on-surface basis-full sm:basis-auto sm:flex-1">{r.company.name}</h3>
              <span className="text-xs text-on-surface-variant">You <VerdictChip verdict={r.decision} /></span>
              <span className="text-xs text-on-surface-variant">Verdict <VerdictChip verdict={QUICK_SCREENS[r.company.id].verdict} /></span>
            </div>
            <p className="text-sm text-on-surface-variant mt-1 break-words">{r.reasoning}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
