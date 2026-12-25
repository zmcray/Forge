import { Link } from "react-router-dom";
import DealBridgeNote from "../practice/DealBridgeNote";
import MemoActions from "./MemoActions";
import MemoComparison from "./MemoComparison";
import RubricTable from "./RubricTable";
import { CARD, PHASE_HEADING, QUIET } from "./styles";

function scoreNote({ retry, firstScore, score }) {
  if (!retry || firstScore === null) return null;
  const move = score > firstScore ? "Up from" : score < firstScore ? "Down from" : "Same as";
  return `${move} ${firstScore}/5 the first time. The first score is the one that counts.`;
}

export default function MemoResult({ company, record, headingRef }) {
  const { grade, score, selfScores, memo } = record;
  const note = scoreNote(record);
  return (
    <div className="space-y-6">
      <section className={`${CARD} p-4 sm:p-6`}>
        <h2 ref={headingRef} tabIndex={-1} className={PHASE_HEADING}>
          {grade ? "Your memo scored" : "You scored your memo"} {score} out of 5
        </h2>
        {grade && <p className="text-sm text-on-surface mt-2 max-w-prose">{grade.summary}</p>}
        {note && <p className="text-sm text-on-surface-variant mt-2">{note}</p>}
        <div className="mt-4">
          <MemoActions company={company} record={record} />
        </div>
      </section>
      <section aria-labelledby="memo-rubric">
        <h2 id="memo-rubric" className="text-lg font-bold text-on-surface mb-3">Score by dimension</h2>
        <RubricTable grade={grade} selfScores={selfScores} />
      </section>
      <DealBridgeNote companyId={company.id} />
      <MemoComparison company={company} memo={memo} />
      <div className="flex flex-wrap gap-2">
        <Link to="/memo" className={QUIET}>All memos</Link>
        <Link to={`/practice/${company.id}`} className={QUIET}>Open the practice case</Link>
      </div>
    </div>
  );
}
