import { lowestCoverage, statedMaxMultiple } from "../../utils/lboMath";
import { formatLine, money } from "../../utils/lboLines";
import { DRIVER_LABELS } from "../../utils/lboGrading";
import { StatusChip } from "./LineResult";
import { CARD } from "./styles";

const MIN_COVERAGE = 1.25;

function priceSentence(model) {
  const { a, exit, clearsHurdle } = model;
  const top = statedMaxMultiple(model);
  const irr = formatLine(exit.irr, "%");
  if (clearsHurdle) {
    return `Do the deal. IRR is ${irr} against a ${a.hurdle}% hurdle, and you could pay up to ${top.toFixed(1)}x with the same debt before it fell to ${a.hurdle}%.`;
  }
  const loss = exit.moic < 1 ? `You get back ${money(exit.equity)} of the ${money(model.entry.equity)} you put in.` : "";
  return `Pass at this price. IRR is ${irr} against a ${a.hurdle}% hurdle. ${loss} With the same debt, ${top.toFixed(1)}x is the most you could pay and still clear it.`;
}

function debtSentence(model) {
  const { a, exit } = model;
  const low = lowestCoverage(model);
  const cover = low.ratio < MIN_COVERAGE
    ? `The debt is too tight. In year ${low.year}, cash after capex and taxes covers interest only ${low.ratio.toFixed(2)}x. Lenders usually want at least ${MIN_COVERAGE}x, counting principal as well.`
    : `At its lowest, in year ${low.year}, cash after capex and taxes covers interest ${low.ratio.toFixed(2)}x, before any scheduled principal.`;
  return `${cover} Debt goes from ${a.leverage.toFixed(2)}x EBITDA at close to ${(exit.debt / exit.ebitda).toFixed(2)}x at exit.`;
}

function Pick({ label, picked, answer, status }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 border-b border-outline-variant/50">
      <p className="text-sm text-on-surface">
        <span className="text-on-surface-variant">{label}: </span>
        <span className="font-semibold">{picked}</span>
        {status !== "right" && <span className="block text-on-surface-variant">Correct: {answer}</span>}
        {status === "carried" && <span className="block text-on-surface-variant">Your call follows from your own IRR, so it counts.</span>}
      </p>
      <StatusChip status={status} />
    </div>
  );
}

const callText = (decision) => (decision === "yes" ? "Do the deal" : decision === "no" ? "Pass" : "Not chosen");

export default function VerdictReview({ model, run, verdict, lesson }) {
  return (
    <section className={CARD} aria-labelledby="lbo-verdict">
      <h3 id="lbo-verdict" className="text-base font-bold text-on-surface">The verdict</h3>
      <div className="mt-1 mb-3">
        <Pick label="Your call" picked={callText(verdict.decision)} answer={callText(model.clearsHurdle ? "yes" : "no")} status={run.call.decision} />
        <Pick
          label="Biggest driver"
          picked={DRIVER_LABELS[verdict.driver] ?? "Not chosen"}
          answer={DRIVER_LABELS[model.split.biggest]}
          status={run.call.driver}
        />
      </div>
      <div className="space-y-2 text-sm text-on-surface max-w-prose">
        <p>{priceSentence(model)}</p>
        <p>{debtSentence(model)}</p>
        <p>{lesson}</p>
      </div>
    </section>
  );
}
