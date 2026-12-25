import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useScoringState } from "../../contexts/ScoringContext";
import { focusContent } from "../../hooks/useFocusOnChange";
import { askingPrice } from "../../data/memoCases";
import { formatValue } from "../../utils/format";
import { caseAnswers } from "../../utils/memoAnswers";
import MemoEditor from "./MemoEditor";
import MemoGrading from "./MemoGrading";
import MemoResult from "./MemoResult";
import MemoSelfScore from "./MemoSelfScore";
import MemoSources from "./MemoSources";
import Icon from "../practice/Icon";
import useMemoRun from "./useMemoRun";

/** One company's memo, from blank page to graded result. */
export default function MemoSession({ company }) {
  const run = useMemoRun(company.id);
  const { record } = run;
  const { phase } = record;
  const { sessions } = useScoringState();
  const answers = useMemo(() => caseAnswers(company, sessions), [company, sessions]);
  const ask = askingPrice(company);

  // Each phase replaces the last, so take the reader to its heading.
  const headingRef = useRef(null);
  const shownPhase = useRef(phase);
  useEffect(() => {
    if (shownPhase.current === phase) return;
    shownPhase.current = phase;
    focusContent(headingRef.current);
  }, [phase]);

  return (
    <div className="max-w-7xl">
      <header className="mb-5">
        <Link to="/memo" className="min-h-10 inline-flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface">
          <Icon name="arrow_back" /> All memos
        </Link>
        <h1 className="text-2xl font-bold font-headline text-on-surface">{company.name}: IC memo</h1>
        <p className="text-sm text-on-surface-variant mt-1 max-w-prose">{company.context}</p>
        <p className="mt-3 inline-block rounded-lg bg-secondary-container px-3 py-2 text-sm text-on-surface">
          The seller asks <strong>{formatValue(ask.ev, "$M")}</strong>, {formatValue(ask.multiple, "x")} its {formatValue(ask.ebitda, "$M")} of adjusted EBITDA.
        </p>
      </header>
      {phase === "write" && (
        <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 items-start">
          <MemoEditor company={company} record={record} ask={ask} rejected={run.rejected} onSubmit={run.submit} headingRef={headingRef} />
          <MemoSources company={company} answers={answers} />
        </div>
      )}
      {phase === "grading" && (
        <MemoGrading
          company={company}
          record={record}
          error={run.gradeError}
          onRetry={run.retryGrading}
          onSelfScore={run.scoreYourself}
          onEdit={run.editAgain}
          headingRef={headingRef}
        />
      )}
      {phase === "self" && (
        <MemoSelfScore company={company} record={record} onRecord={run.recordSelfScore} headingRef={headingRef} />
      )}
      {phase === "done" && <MemoResult company={company} record={record} headingRef={headingRef} />}
    </div>
  );
}
