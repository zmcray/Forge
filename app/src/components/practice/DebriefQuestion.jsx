import { BAND_CHIP_COLORS, BAND_LABELS, getScoreChipClass } from "../../utils/format";
import { getExpected } from "../../utils/expectedAnswer";
import DeltaDisplay from "../DeltaDisplay";
import KeywordFeedback from "../KeywordFeedback";
import AnswerComparison from "./AnswerComparison";
import Icon from "./Icon";
import TypeLabel from "./TypeLabel";
import { entryBand, isMiss } from "./debriefEntries";

const CHIP = "text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap";
const NEUTRAL = `${CHIP} bg-surface-container-high text-on-surface-variant`;

function Result({ entry }) {
  if (entry.status === "grading") return <span className={NEUTRAL}>Grading</span>;
  if (entry.status === "unscored") return <span className={NEUTRAL}>Not scored</span>;
  if (entry.status !== "scored") return <span className={NEUTRAL}>Not answered</span>;
  const band = entryBand(entry)?.band;
  return (
    <>
      {entry.retry && !entry.retrying && entry.firstScore !== null && (
        <span className="text-xs text-on-surface-variant whitespace-nowrap">First try {entry.firstScore}/5</span>
      )}
      {band && <span className={`${CHIP} ${BAND_CHIP_COLORS[band]}`}>{BAND_LABELS[band]}</span>}
      <span className={`${CHIP} ${getScoreChipClass(entry.score, { warnAt: 2 })}`}>{entry.score}/5</span>
    </>
  );
}

function Missed({ entry }) {
  const { feedback, question, answer } = entry;
  if (!feedback) {
    return question.keywords && answer ? <KeywordFeedback text={answer} keywords={question.keywords} /> : null;
  }
  const gaps = Array.isArray(feedback.gaps) ? feedback.gaps : [];
  if (gaps.length === 0 && !feedback.suggestion) return null;
  return (
    <div className="border-l-2 border-warning pl-3 text-sm text-on-surface mb-1">
      {gaps.length > 0 && (
        <>
          <p className="font-semibold">What you missed</p>
          <ul className="list-disc pl-4 mt-1 space-y-1">
            {gaps.map((gap) => <li key={gap}>{gap}</li>)}
          </ul>
        </>
      )}
      {feedback.suggestion && (
        <p className="mt-2 text-on-surface-variant">
          <span className="font-semibold text-on-surface">Next time:</span> {feedback.suggestion}
        </p>
      )}
    </div>
  );
}

/**
 * One question in the debrief. Misses start open. An unanswered question keeps
 * its model answer back, so it can still be tried cold.
 */
export default function DebriefQuestion({ entry, onOpen }) {
  const { question, status, answer, numeric } = entry;
  const expected = getExpected(question);
  const committed = status !== "empty" && status !== "draft";
  const openLabel = status === "unscored" ? "Go back and score it" : "Go back and answer it";

  return (
    <li className="border border-outline-variant/50 rounded-lg overflow-hidden">
      <details open={isMiss(entry) || status !== "scored"} className="group">
        <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer p-3 sm:p-4 flex items-start gap-2 hover:bg-surface-container-low">
          <Icon
            name="chevron_right"
            size="lg"
            className="text-on-surface-variant group-open:rotate-90 transition-transform"
          />
          <span className="flex-1 min-w-0">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <TypeLabel type={question.type} className="mr-auto" />
              <Result entry={entry} />
            </span>
            <span className="block mt-1.5 text-sm text-on-surface">{question.q}</span>
          </span>
        </summary>
        <div className="px-3 sm:px-4 pb-4 pt-1">
          {committed && (
            <>
              <DeltaDisplay committedNumeric={numeric} modelExtracted={expected} />
              <AnswerComparison question={question} expected={expected} numeric={numeric} text={answer} />
              {status !== "grading" && <Missed entry={entry} />}
            </>
          )}
          {status === "grading" && (
            <p role="status" className="text-sm text-on-surface-variant">
              Your answer is still being graded. The score appears here when it arrives.
            </p>
          )}
          {onOpen && (!committed || status === "unscored") && (
            <button
              onClick={() => onOpen(entry.key)}
              className="min-h-10 px-4 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low"
            >
              {openLabel}
            </button>
          )}
        </div>
      </details>
    </li>
  );
}
