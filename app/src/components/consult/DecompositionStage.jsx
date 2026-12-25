import { useState, useEffect, useRef } from "react";
import CommitInput from "../CommitInput";
import ProcessMapReveal from "./ProcessMapReveal";
import { LLMGrading, LLMFeedbackSkeleton } from "../LLMFeedback";
import { useScoringDispatch, useScoringState } from "../../contexts/ScoringContext";
import useConsultProgress, {
  hasScored,
  isConsultGraded,
  patchConsult,
  saveConsultGrade,
} from "../../hooks/useConsultProgress";
import { buildProcessMapSummary } from "../../utils/processMapSummary";
import { buildCompanyContext, buildGradeRef } from "../../utils/buildCompanyContext";
import { cancelGrade, ensureGrade, recordOnce, startGrade, useGrade } from "../../utils/gradeRunner";
import { MAX_ANSWER_LENGTH } from "../../utils/answerLimits";

// Static nudges against blank-page freeze (MCR-96 usability note): each
// inserts a scaffold sentence into the textarea rather than answering for you.
const STARTER_PROMPTS = [
  "Follow the money: the biggest cost lines usually map to the biggest process areas. ",
  "Walk order-to-cash: how does a job get sold, delivered, invoiced, and collected? ",
  "Where do people re-key data between systems, spreadsheets, or paper? ",
];

const newRunId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Step 1 (MCR-96): commit-first free-text decomposition of the company's
 * operations. On commit: reveal the realistic process map, then LLM-grade the
 * decomposition against it via the existing evaluate pipeline.
 */
export default function DecompositionStage({ company, operations, onComplete }) {
  const record = useConsultProgress().getRecord(company.id);
  const { text: answer, committed, runId } = record;
  const { addScore } = useScoringDispatch();
  const { sessions } = useScoringState();
  const gradeKey = `consult:${company.id}/${runId}`;
  const job = useGrade(gradeKey);
  const llmResult = job?.result ?? record.result;
  const llmLoading = job?.status === "loading";
  const llmError = job?.status === "error" && (job.error ?? true);
  const atomId = `stage2-decompose-${company.id}`;

  const [justCommitted, setJustCommitted] = useState(false);
  const mapHeading = useRef(null);
  useEffect(() => {
    if (justCommitted) mapHeading.current?.focus();
  }, [justCommitted]);

  const setAnswer = (text) => patchConsult(company.id, { text });
  const tooLong = answer.length > MAX_ANSWER_LENGTH;
  const canCommit = answer.trim().length >= CommitInput.MIN_QUALITATIVE_CHARS && !tooLong;

  const payload = () => ({
    userAnswer: answer,
    // /api/evaluate allowlists risk|diagnostic|thesis; the decomposition
    // task is diagnostic in nature. Persisted questionType differs (below).
    questionType: "diagnostic",
    questionText: `Decompose ${company.name}'s operations into its major functions. For each: estimated headcount, share of cost structure (COGS vs SG&A), the manual sub-processes involved, and the tools in use.`,
    modelAnswer: buildProcessMapSummary(operations),
    companyContext: buildCompanyContext(company),
    ...buildGradeRef(company),
  });

  const recordScore = (id) => (data) => recordOnce(`consult:${company.id}/${id}`, () => {
    if (isConsultGraded(company.id, id)) return; // another tab recorded it
    addScore({
      companyId: company.id,
      questionType: "process-decomposition",
      score: data.score,
      delta: null,
      unit: null,
      atomId,
      atomType: "process-decomposition",
      answer,
      feedback: {
        strengths: data.strengths ?? [],
        gaps: data.gaps ?? [],
        suggestion: data.suggestion ?? "",
      },
      retry: record.retry || hasScored(sessions, atomId),
    });
    saveConsultGrade(company.id, id, data);
  });

  const handleCommit = () => {
    const id = newRunId();
    patchConsult(company.id, { committed: true, runId: id });
    setJustCommitted(true);
    startGrade(`consult:${company.id}/${id}`, payload(), recordScore(id));
  };

  // Only offered for an answer too long to grade, which would otherwise be stuck.
  const handleEdit = () => {
    cancelGrade(gradeKey);
    patchConsult(company.id, { committed: false });
  };

  // Resume grading an answer that was committed but never scored.
  useEffect(() => {
    if (committed && !record.result) ensureGrade(gradeKey, payload(), recordScore(runId));
  });

  if (!committed) {
    return (
      <div className="bg-surface-container ghost-border rounded-xl p-4">
        <p className="text-on-surface font-medium mb-1">Map how {company.name} operates.</p>
        <p className="text-sm text-on-surface-variant mb-3">
          List the major functions you would expect inside this business. For
          each: rough headcount, where its cost sits (COGS vs SG&A), the
          manual sub-processes you suspect, and the tools likely in use.
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => setAnswer(answer ? `${answer}\n${prompt}` : prompt)}
              className="text-xs px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-80 transition-opacity text-left"
            >
              {prompt.trim()}
            </button>
          ))}
        </div>
        <CommitInput mode="qualitative" disabled={false} value={answer} onChange={setAnswer} />
        <button
          onClick={handleCommit}
          disabled={!canCommit}
          className={`mt-3 px-4 py-2 text-sm rounded-lg transition-colors ${canCommit ? "bg-primary text-on-primary hover:opacity-90" : "bg-surface-container-low text-on-surface-variant cursor-not-allowed"}`}
        >
          Commit Decomposition
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-low ghost-border rounded-xl p-4 text-sm">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
          Your decomposition
        </p>
        <p className="text-on-surface-variant whitespace-pre-wrap break-words">{answer}</p>
      </div>

      <div>
        <h2 ref={mapHeading} tabIndex={-1} className="text-lg font-bold font-headline text-on-surface mb-2">
          The actual process map
        </h2>
        <ProcessMapReveal operations={operations} />
      </div>

      <div className="bg-surface-container ghost-border rounded-xl p-4">
        {llmLoading && <LLMFeedbackSkeleton />}
        {llmResult && <LLMGrading result={llmResult} />}
        {llmError && !llmLoading && (
          <div className="mb-3">
            <p className="text-xs text-warning mb-2">
              {llmError?.userMessage ?? "AI grading unavailable."} Your answer is
              saved on this device. Retry, or compare it against the map above and
              continue.
            </p>
            <button
              onClick={tooLong ? handleEdit : () => startGrade(gradeKey, payload(), recordScore(runId))}
              className="px-3 py-1.5 text-sm rounded-lg bg-surface-container-high text-on-surface hover:opacity-80"
            >
              {tooLong ? "Edit answer" : "Retry AI grade"}
            </button>
          </div>
        )}
        <button
          onClick={onComplete}
          className="px-4 py-2 text-sm rounded-lg bg-primary text-on-primary hover:opacity-90 transition-colors"
        >
          Continue to Opportunity Ranking
        </button>
      </div>
    </div>
  );
}
