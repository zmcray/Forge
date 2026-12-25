import { useRef, useState } from "react";
import { parseNumericInput } from "../../utils/format";
import { STAGES, money } from "../../utils/lboLines";
import { DEBRIEF, commitLboStage, setLboInput, setLboVerdict } from "../../hooks/useLboProgress";
import { gradeRun } from "../../utils/lboGrading";
import LineInput from "./LineInput";
import VerdictPicker from "./VerdictPicker";
import YearCards from "./YearCards";
import { CARD, PRIMARY } from "./styles";

const INTROS = [
  "Work out what the deal costs and who pays for it.",
  "Take the first year from revenue down to closing debt.",
  "Repeat year 1 for each year. The operating lines are given, so your time goes on interest, taxes and debt. Year 5 EBITDA is yours to work out.",
  "Sell the business at the end of year 5, then make the call.",
];

/** Correct figures from the stages already handed in. */
function givens({ a, entry, years, exit }, stage) {
  if (stage === 1) {
    return [["Last year's revenue", money(a.revenue)], ["Opening debt", money(entry.debt)]];
  }
  if (stage === 2) return [["Debt at the start of year 2", money(years[0].closingDebt)]];
  if (stage === 3) {
    return [
      ["Year 5 EBITDA", money(exit.ebitda)],
      ["Closing debt", money(exit.debt)],
      ["Closing cash", money(exit.cash)],
      ["Sponsor equity", money(entry.equity)],
    ];
  }
  return [];
}

/** Fill in one stage and hand it in. Nothing here shows or hints at a result. */
export default function StageWork({ companyId, model, record, stage }) {
  const form = useRef(null);
  const [problem, setProblem] = useState(null);
  const { lines, title } = STAGES[stage];
  const isLast = stage === DEBRIEF - 1;
  const facts = givens(model, stage);

  const field = (line) => (
    <LineInput
      key={line.id}
      line={line}
      value={record.inputs[line.id] ?? ""}
      onChange={(text) => {
        setProblem(null);
        setLboInput(companyId, stage, line.id, text);
      }}
    />
  );

  const handleCommit = (event) => {
    event.preventDefault();
    const empty = lines.map((line) => parseNumericInput(record.inputs[line.id] ?? "") === null);
    const missing = empty.filter(Boolean).length;
    if (missing) {
      const fields = [...form.current.querySelectorAll("[data-lbo-line]")];
      fields[empty.indexOf(true)]?.focus();
      setProblem(`${missing} ${missing === 1 ? "line still needs" : "lines still need"} a number. Enter your best guess if you are stuck.`);
      return;
    }
    const openChoice = isLast && ["decision", "driver"].find((name) => !record.verdict[name]);
    if (openChoice) {
      form.current.querySelector(`[data-lbo-choice="${openChoice}"]`)?.focus();
      setProblem(openChoice === "decision" ? "Choose whether you would do the deal." : "Choose the biggest driver.");
      return;
    }
    commitLboStage(companyId, stage, isLast ? gradeRun(model, record.inputs, record.verdict).score : null);
  };

  return (
    <form ref={form} onSubmit={handleCommit} className={CARD} aria-label={title}>
      <p className="text-sm text-on-surface">{INTROS[stage]}</p>
      <p className="text-sm text-on-surface-variant mt-1 mb-4">
        Work in $M to two decimals. One decimal usually passes too.
      </p>
      {facts.length > 0 && (
        <div className="mb-5 rounded-lg bg-surface-container-low px-3 py-2">
          <p className="text-sm font-semibold text-on-surface">Correct figures to start from</p>
          <dl className="mt-1 grid gap-x-6 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-0.5 text-sm">
                <dt className="text-on-surface-variant">{label}</dt>
                <dd className="font-mono font-semibold text-on-surface">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {stage === 2 ? (
        <YearCards years={model.years.slice(1)} lines={lines} renderLine={field} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">{lines.map(field)}</div>
      )}
      {isLast && (
        <VerdictPicker
          hurdle={model.a.hurdle}
          verdict={record.verdict}
          onChange={(patch) => {
            setProblem(null);
            setLboVerdict(companyId, patch);
          }}
        />
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className={PRIMARY}>
          {isLast ? "Hand in and see the debrief" : "Hand in and check"}
        </button>
        <p role="alert" className="text-sm text-error empty:hidden">{problem}</p>
      </div>
      <p className="text-xs text-on-surface-variant mt-2">You cannot change these figures after you hand them in.</p>
    </form>
  );
}
