import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LBO_CASES } from "../../data/lboCases";
import { dealAtomId } from "../../data/dealExercises";
import { useScoringDispatch, useScoringState } from "../../contexts/ScoringContext";
import { hasScored } from "../../hooks/useConsultProgress";
import { focusContent } from "../../hooks/useFocusOnChange";
import useLboProgress, { DEBRIEF, goToLboStage, recordLbo, startLbo } from "../../hooks/useLboProgress";
import { buildCaseModel, lboLesson } from "../../utils/lboMath";
import { STAGES } from "../../utils/lboLines";
import { gradeRun, summarizeRun } from "../../utils/lboGrading";
import CaseHeader from "../practice/CaseHeader";
import Icon from "../practice/Icon";
import BriefSheet from "./BriefSheet";
import DealBrief from "./DealBrief";
import LboDebrief from "./LboDebrief";
import StageNav from "./StageNav";
import StageReview from "./StageReview";
import StageWork from "./StageWork";
import { CARD, PRIMARY } from "./styles";

const TYPE = "paper-lbo";
// The second press of a double click lands on whatever the new view puts there.
const DOUBLE_CLICK_MS = 500;

/** Log the finished run. Safe to run on every load: recordLbo lets one through. */
function useRecordRun(company, record, run, model) {
  const { addScore } = useScoringDispatch();
  const { sessions } = useScoringState();
  useEffect(() => {
    if (!run || record.recorded) return;
    const atomId = dealAtomId(TYPE, company.id);
    recordLbo(company.id, record.runId, () =>
      addScore({
        companyId: company.id, questionType: TYPE, atomType: TYPE, atomId,
        score: run.score, delta: null, unit: null, band: null,
        ...summarizeRun(model, run, record.verdict),
        retry: record.retry || hasScored(sessions, atomId),
      }),
    );
  }, [company, record, run, model, sessions, addScore]);
}

/** One paper LBO: the prompt, four stages handed in one at a time, the debrief. */
export default function LboSession({ company }) {
  const record = useLboProgress().getRecord(company.id);
  const model = useMemo(() => buildCaseModel(company), [company]);
  const [briefOpen, setBriefOpen] = useState(false);
  const heading = useRef(null);
  const { started, stage, committed, inputs, verdict } = record;
  const finished = committed === DEBRIEF;
  const run = finished ? gradeRun(model, inputs, verdict) : null;
  useRecordRun(company, record, run, model);

  // Each new view starts at its heading, for the keyboard and the screen reader.
  const view = `${started}/${stage}/${stage < committed}`;
  const lastView = useRef(view);
  const viewChangedAt = useRef(-Infinity);
  useEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    viewChangedAt.current = performance.now();
    if (!started) document.documentElement.scrollTop = 0; // cleared from the foot of the debrief
    focusContent(heading.current);
  }, [view, started]);
  const openBrief = () => {
    if (performance.now() - viewChangedAt.current > DOUBLE_CLICK_MS) setBriefOpen(true);
  };

  const { setup } = LBO_CASES[company.id];
  const brief = { inputs: model.a, setup };
  const inDebrief = started && stage === DEBRIEF;
  const title = !started ? "Your deal brief" : inDebrief ? "Debrief" : STAGES[stage].title;
  const Stage = stage < committed ? StageReview : StageWork;

  return (
    <div className="max-w-6xl">
      <Link to="/lbo" className="min-h-10 inline-flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface">
        <Icon name="arrow_back" /> All paper LBOs
      </Link>
      <CaseHeader company={company} />
      <div className="mt-5">
        {started && (
          <StageNav stage={stage} committed={committed} onSelect={(i) => goToLboStage(company.id, i)} />
        )}
        <h2 ref={heading} tabIndex={-1} className="scroll-mt-20 mb-3 text-lg font-bold text-on-surface outline-none">
          {title}
        </h2>
      </div>

      {!started && (
        <>
          <div className={CARD}><DealBrief {...brief} /></div>
          <p className="mt-4 text-sm text-on-surface-variant max-w-prose">
            Take a blank page and a calculator. You build the model in four stages and hand in each one before you see the
            correct figures. If one line is wrong, later lines still count when the method is right. It takes about 15 minutes.
          </p>
          <button onClick={() => startLbo(company.id)} className={`mt-4 ${PRIMARY}`}>Start the model</button>
        </>
      )}

      {started && !inDebrief && (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 items-start">
          <aside
            aria-label="Deal brief"
            tabIndex={0}
            className={`hidden lg:block sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto focus-visible:outline-2 focus-visible:outline-primary ${CARD}`}
          >
            <DealBrief {...brief} />
          </aside>
          <div className="min-w-0">
            <Stage key={stage} companyId={company.id} model={model} record={record} stage={stage} />
          </div>
          <div className="lg:hidden sticky bottom-0 z-20 -mx-4 md:-mx-8 mt-4 px-4 py-2 bg-surface border-t border-outline-variant/50 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <button
              onClick={openBrief}
              className="w-full min-h-11 inline-flex items-center justify-center gap-1.5 text-sm font-semibold rounded-lg bg-surface-container-high text-on-surface"
            >
              <Icon name="description" /> Deal brief
            </button>
          </div>
          {briefOpen && <BriefSheet {...brief} onClose={() => setBriefOpen(false)} />}
        </div>
      )}

      {inDebrief && <LboDebrief company={company} model={model} run={run} verdict={verdict} lesson={lboLesson(model)} />}
    </div>
  );
}
