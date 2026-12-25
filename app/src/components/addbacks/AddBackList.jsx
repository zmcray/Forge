import { Link } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { buildAddBackCase } from "../../data/addBackCases";
import { dealExercise } from "../../data/dealExercises";
import useAddBackProgress, { addBackStatus } from "../../hooks/useAddBackProgress";
import { bridgeSchedule, formatMoney } from "../../utils/addBackMath";
import ExerciseScore from "../practice/ExerciseScore";

const CASES = COMPANIES.map((company) => ({ company, schedule: buildAddBackCase(company) }));
const { path, title } = dealExercise("add-back");
const CHIP = "text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap";

function Status({ record, bridge }) {
  const status = addBackStatus(record);
  const label = status === "started" ? `${bridge.ruled} of ${bridge.amounts.length} ruled`
    : record.firstScore === null ? "Not started" : "Rulings cleared";
  return (
    <span className="flex flex-wrap justify-end items-center gap-1.5">
      {status !== "finished" && (
        <span className={`${CHIP} bg-surface-container-high text-on-surface-variant`}>{label}</span>
      )}
      <ExerciseScore first={record.firstScore} latest={record.score} retry={record.retry} warnAt={2} />
    </span>
  );
}

/** `unknown` is set when the address named a company that has no schedule. */
export default function AddBackList({ unknown }) {
  const { getRecord } = useAddBackProgress();
  return (
    <div className="max-w-7xl">
      <h1 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">{title}</h1>
      <p className="text-sm text-on-surface-variant mt-1 mb-6 max-w-prose">
        A seller adds costs back to EBITDA to raise the price. Read the evidence, rule on each item, and look for
        what the seller left out. You see the answers after you submit the whole schedule.
      </p>
      {unknown && (
        <p role="alert" className="mb-6 rounded-lg px-4 py-3 text-sm bg-warning-container text-on-warning-container">
          There is no schedule for that company. Pick one below.
        </p>
      )}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {CASES.map(({ company, schedule }) => {
          const record = getRecord(company.id);
          const bridge = bridgeSchedule(schedule, record.rulings);
          return (
            <li key={company.id}>
              <Link
                to={`${path}/${company.id}`}
                className="flex flex-col h-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 hover:border-primary transition-colors"
              >
                <span className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold font-headline text-on-surface">{company.name}</h2>
                  <Status record={record} bridge={bridge} />
                </span>
                <span className="text-xs text-on-surface-variant mt-0.5">{company.industry}</span>
                <span className="text-sm text-on-surface-variant mt-3">
                  Reported {formatMoney(bridge.reported)}, seller asks {formatMoney(bridge.seller)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
