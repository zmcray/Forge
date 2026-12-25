import { useState } from "react";
import { Link } from "react-router-dom";
import { dealAtomId, dealExercise } from "../../data/dealExercises";
import { useScoringDispatch, useScoringState } from "../../contexts/ScoringContext";
import useFocusOnChange from "../../hooks/useFocusOnChange";
import useAddBackProgress, { commitRun, saveRuling } from "../../hooks/useAddBackProgress";
import { hasScored } from "../../hooks/useConsultProgress";
import { answerText, bridgeSchedule, buildFeedback, formatMoney, gradeSchedule } from "../../utils/addBackMath";
import { formatValue } from "../../utils/format";
import { recordOnce } from "../../utils/gradeRunner";
import FinancialTable from "../FinancialTable";
import CaseHeader from "../practice/CaseHeader";
import Icon from "../practice/Icon";
import AddBackResults from "./AddBackResults";
import AdjustmentCard from "./AdjustmentCard";
import BridgePanel from "./BridgePanel";

const { type, path, title } = dealExercise("add-back");

function Workspace({ company, schedule, rulings, onSubmit }) {
  const { items, multiple } = schedule;
  const bridge = bridgeSchedule(schedule, rulings);
  const [index, setIndex] = useState(() => Math.max(0, bridge.amounts.indexOf(null)));
  const [moved, setMoved] = useState(false);
  const left = items.length - bridge.ruled;
  const listed = items.filter((item) => !item.offSchedule).length;

  const open = (next) => {
    setIndex(next);
    setMoved(true);
  };

  return (
    <>
      <p className="text-sm text-on-surface-variant max-w-prose mt-3">
        The seller moves EBITDA from {formatMoney(bridge.reported)} to {formatMoney(bridge.seller)} with {listed} adjustments.
        That includes the {formatMoney(schedule.caseAdjusted)} from the practice case, plus further items. Rule on each one,
        then check {items.length - listed} areas where the seller proposed nothing.
      </p>
      <details className="group mt-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4">
        <summary className="min-h-11 flex items-center gap-1 cursor-pointer text-sm font-semibold text-on-surface">
          <Icon name="expand_more" className="group-open:rotate-180 transition-transform" />
          Income statement
        </summary>
        <div className="pb-4">
          <FinancialTable company={company} view="income" />
        </div>
      </details>
      <div className="mt-4 grid gap-4 items-start lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <AdjustmentCard
            key={items[index].id}
            schedule={schedule}
            index={index}
            entry={rulings[items[index].id]}
            company={company}
            focusOnMount={moved}
            onRule={(patch) => saveRuling(company.id, items[index].id, patch)}
            onGo={open}
            running={`${formatMoney(bridge.yours)} EBITDA, ${formatValue(bridge.yours * multiple, "$M")} price`}
          />
        </div>
        <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
          <BridgePanel schedule={schedule} bridge={bridge} index={index} onOpen={open} />
          <p role="status" className="sr-only">
            {bridge.ruled} of {items.length} ruled. Your adjusted EBITDA is {formatMoney(bridge.yours)}, a price
            of {formatValue(bridge.yours * multiple, "$M")}.
          </p>
          <div>
            <button
              onClick={onSubmit}
              disabled={!bridge.ready}
              aria-describedby="submit-note"
              className="w-full min-h-11 px-4 text-sm font-semibold rounded-lg bg-primary text-on-primary hover:opacity-90 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
            >
              Submit all rulings
            </button>
            <p id="submit-note" className="text-xs text-on-surface-variant mt-1.5">
              {bridge.ready
                ? "You can still change any ruling. Submitting shows the answers."
                : `${left} ${left === 1 ? "item" : "items"} left to rule on.`}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/** The exercise for one company: rule on the schedule, submit it once, read the results. */
export default function AddBackSession({ company, schedule }) {
  const record = useAddBackProgress().getRecord(company.id);
  const { addScore } = useScoringDispatch();
  const { sessions } = useScoringState();
  const [justSubmitted, setJustSubmitted] = useState(false);
  const atomId = dealAtomId(type, company.id);
  const topRef = useFocusOnChange(record.run); // a new run starts at the top

  const submit = () =>
    recordOnce(atomId, () => {
      const grade = gradeSchedule(schedule, record.rulings);
      if (!commitRun(company.id, record.run, grade.score)) return;
      setJustSubmitted(true);
      addScore({
        companyId: company.id,
        questionType: type,
        atomType: type,
        atomId,
        score: grade.score,
        delta: null,
        unit: null,
        band: null,
        answer: answerText(schedule, record.rulings),
        feedback: buildFeedback(grade),
        retry: record.retry || hasScored(sessions, atomId),
      });
    });

  return (
    <div ref={topRef} tabIndex={-1} role="group" aria-label={`${company.name}: ${title}`} className="max-w-7xl scroll-mt-24 focus:outline-none">
      <Link to={path} className="min-h-10 inline-flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface">
        <Icon name="arrow_back" /> All add-back schedules
      </Link>
      <div className="mt-1">
        <CaseHeader company={company} />
      </div>
      {record.score === null ? (
        <Workspace key={record.run} company={company} schedule={schedule} rulings={record.rulings} onSubmit={submit} />
      ) : (
        <AddBackResults company={company} schedule={schedule} record={record} focusOnMount={justSubmitted} />
      )}
    </div>
  );
}
