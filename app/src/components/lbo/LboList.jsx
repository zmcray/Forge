import { Link } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { dealExercise } from "../../data/dealExercises";
import { multiple, money } from "../../utils/lboLines";
import { lboInputs } from "../../utils/lboMath";
import useLboProgress, { lboStatus } from "../../hooks/useLboProgress";
import ExerciseScore from "../practice/ExerciseScore";

const STATUS = { new: "Not started", started: "In progress", finished: "Finished" };
const statusText = (record) => {
  const status = lboStatus(record);
  return status === "new" && record.firstScore !== null ? "Figures cleared" : STATUS[status];
};

export default function LboList() {
  const { title, description, minutes } = dealExercise("paper-lbo");
  const { getRecord } = useLboProgress();
  return (
    <div className="max-w-7xl">
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">{title}</h2>
      <p className="text-sm text-on-surface-variant mt-1 mb-6 max-w-prose">
        {description} About {minutes} minutes each. MOIC is how many times your money you get back. IRR is the yearly
        return on it.
      </p>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {COMPANIES.map((company) => {
          const record = getRecord(company.id);
          const a = lboInputs(company);
          return (
            <li key={company.id}>
              <Link
                to={`/lbo/${company.id}`}
                className="flex flex-col h-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 hover:border-primary transition-colors"
              >
                <h3 className="text-base font-bold font-headline text-on-surface">{company.name}</h3>
                <p className="text-sm text-on-surface-variant mt-0.5">{company.industry}</p>
                <p className="text-sm text-on-surface mt-2">
                  {money(a.ebitda)} EBITDA at {multiple(a.entryMultiple)}, {multiple(a.leverage)} debt
                </p>
                <p className="mt-auto pt-3 flex items-center gap-2 text-sm font-semibold text-on-surface">
                  {statusText(record)}
                  <ExerciseScore first={record.firstScore} latest={record.score} retry={record.retry} />
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
