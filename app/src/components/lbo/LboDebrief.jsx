import { Link } from "react-router-dom";
import { getScoreChipClass } from "../../utils/format";
import { formatLine } from "../../utils/lboLines";
import { SCORE_RULE } from "../../utils/lboGrading";
import DealBridgeNote from "../practice/DealBridgeNote";
import LineResult from "./LineResult";
import ModelTable from "./ModelTable";
import RestartLbo from "./RestartLbo";
import SensitivityTable from "./SensitivityTable";
import ValueSplit from "./ValueSplit";
import VerdictReview from "./VerdictReview";
import { CARD, SECONDARY } from "./styles";

function Tiles({ model }) {
  const { entry, exit } = model;
  const tiles = [
    ["Sponsor equity", formatLine(entry.equity, "$M")],
    ["Exit equity", formatLine(exit.equity, "$M")],
    ["MOIC", formatLine(exit.moic, "x")],
    ["IRR", formatLine(exit.irr, "%")],
  ];
  return (
    <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
      {tiles.map(([label, value]) => (
        <div key={label} className="rounded-lg bg-surface-container-low px-3 py-2">
          <dt className="text-xs text-on-surface-variant">{label}</dt>
          <dd className="text-lg font-bold font-headline text-on-surface">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Lines({ lines }) {
  const missed = lines.filter((line) => line.status === "missed");
  const carried = lines.filter((line) => line.status === "carried");
  const right = lines.filter((line) => line.status === "right");
  return (
    <section className={CARD} aria-labelledby="lbo-lines">
      <h3 id="lbo-lines" className="text-base font-bold text-on-surface">
        {missed.length ? `Lines you missed (${missed.length})` : "You missed no lines"}
      </h3>
      {missed.length + carried.length > 0 && (
        <ul>{[...missed, ...carried].map((line) => <LineResult key={line.id} line={line} fullName />)}</ul>
      )}
      {right.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-10 flex items-center cursor-pointer text-sm font-semibold text-on-surface underline underline-offset-4">
            Show the {right.length} you got right
          </summary>
          <ul>{right.map((line) => <LineResult key={line.id} line={line} fullName />)}</ul>
        </details>
      )}
    </section>
  );
}

export default function LboDebrief({ company, model, run, verdict, lesson }) {
  return (
    <div className="space-y-4">
      <section className={CARD} aria-label="Your score">
        <p role="status" className="flex flex-wrap items-center gap-3">
          <span className={`text-lg font-bold px-3 py-1 rounded-lg ${getScoreChipClass(run.score)}`}>{run.score}/5</span>
          <span className="text-sm text-on-surface">
            Right method on {run.earned} of {run.lines.length} lines, {run.points} of {run.maxPoints} points in all.
          </span>
        </p>
        <Tiles model={model} />
        <details className="mt-3">
          <summary className="min-h-10 flex items-center cursor-pointer text-sm font-semibold text-on-surface underline underline-offset-4">
            How the score works
          </summary>
          <p className="text-sm text-on-surface-variant max-w-prose">{SCORE_RULE}</p>
        </details>
      </section>
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <VerdictReview model={model} run={run} verdict={verdict} lesson={lesson} />
        <ValueSplit model={model} />
      </div>
      <DealBridgeNote companyId={company.id} />
      <Lines lines={run.lines} />
      <ModelTable model={model} />
      <SensitivityTable model={model} />
      <div className="flex flex-wrap items-start gap-3">
        <Link to="/lbo" className={SECONDARY}>Choose another deal</Link>
        <Link to={`/practice/${company.id}`} className={SECONDARY}>Open the practice case</Link>
        <RestartLbo companyId={company.id} />
      </div>
    </div>
  );
}
