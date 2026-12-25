import { useState, useEffect } from "react";
import CommitInput from "../CommitInput";
import ProcessMapReveal from "./ProcessMapReveal";
import { LLMGrading, LLMFeedbackSkeleton } from "../LLMFeedback";
import { useScoringDispatch } from "../../contexts/ScoringContext";
import { buildProcessMapSummary } from "../../utils/processMapSummary";
import { buildCompanyContext, buildGradeRef } from "../../utils/buildCompanyContext";
import { clearDraft, openDraft, readStoredCard, saveCard } from "../../utils/draftStore";
import { cancelGrade, ensureGrade, recordOnce, startGrade, useGrade } from "../../utils/gradeRunner";
import { MAX_ANSWER_LENGTH } from "../../utils/answerLimits";

// Static nudges against blank-page freeze (MCR-96 usability note): each
// inserts a scaffold sentence into the textarea rather than answering for you.
const STARTER_PROMPTS = [
  "Follow the money: the biggest cost lines usually map to the biggest process areas. ",
  "Walk order-to-cash: how does a job get sold, delivered, invoiced, and collected? ",
  "Where do people re-key data between systems, spreadsheets, or paper? ",
];

/**
 * Stage 2A (MCR-96): commit-first free-text decomposition of the company's
 * operations. On commit: reveal the realistic process map, then LLM-grade the
 * decomposition against it via the existing evaluate pipeline.
 */
export default function DecompositionStage({ company, operations, onComplete }) {
  const draftKey = `consult:${company.id}`;
  // The typed decomposition is kept per company, and grading runs outside this
  // component, so neither leaving nor continuing can lose it.
  const [initial] = useState(() => {
    const draft = openDraft(draftKey);
    return { runId: draft.runId, card: draft.cards.decompose ?? { phase: "commit", text: "" } };
  });
  const [card, setCard] = useState(initial.card);
  const { phase, text: answer } = card;
  const { addScore } = useScoringDispatch();
  const gradeKey = `${draftKey}/${initial.runId}`;
  const job = useGrade(gradeKey);
  const llmResult = job?.result ?? card.result;
  const llmLoading = job?.status === "loading";
  const llmError = job?.status === "error" && (job.error ?? true);

  const update = (patch) => {
    const next = { ...card, ...patch };
    setCard(next);
    saveCard(draftKey, "decompose", next, initial.runId);
  };
  const setAnswer = (text) => update({ text });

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

  const record = (data) => recordOnce(gradeKey, () => {
    if (readStoredCard(draftKey, initial.runId, "decompose")?.result) return; // another tab did
    addScore({
      companyId: company.id,
      questionType: "process-decomposition",
      score: data.score,
      delta: null,
      unit: null,
      atomId: `stage2-decompose-${company.id}`,
      atomType: "process-decomposition",
      answer,
      feedback: {
        strengths: data.strengths ?? [],
        gaps: data.gaps ?? [],
        suggestion: data.suggestion ?? "",
      },
    });
    saveCard(draftKey, "decompose", { phase: "revealed", text: answer, result: data }, initial.runId);
  });

  const handleCommit = () => {
    update({ phase: "revealed" });
    startGrade(gradeKey, payload(), record);
  };

  // Only offered for an answer too long to grade, which would otherwise be stuck.
  const handleEdit = () => {
    cancelGrade(gradeKey);
    update({ phase: "commit" });
  };

  // Resume grading an answer that was committed but never scored.
  useEffect(() => {
    if (phase === "revealed" && !card.result) ensureGrade(gradeKey, payload(), record);
  });

  // Once graded the answer is on record, so the draft has done its job. A
  // pending or failed grade keeps the draft for next time.
  const handleContinue = () => {
    if (llmResult) clearDraft(draftKey);
    onComplete();
  };

  return (
    <div>
      {phase === "commit" && (
        <div className="bg-surface-container ghost-border rounded-xl p-4">
          <p className="text-on-surface font-medium mb-1">
            Decompose {company.name}'s operations.
          </p>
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
      )}

      {phase === "revealed" && (
        <div className="space-y-4">
          <div className="bg-surface-container-low ghost-border rounded-xl p-4 text-sm">
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
              Your decomposition
            </p>
            <p className="text-on-surface-variant whitespace-pre-wrap">{answer}</p>
          </div>

          <div>
            <h3 className="text-lg font-bold font-headline text-on-surface mb-2">
              The actual process map
            </h3>
            <ProcessMapReveal operations={operations} />
          </div>

          <div className="bg-surface-container ghost-border rounded-xl p-4">
            {llmLoading && <LLMFeedbackSkeleton />}
            {llmResult && <LLMGrading result={llmResult} />}
            {llmError && !llmLoading && (
              <p className="text-xs text-warning mb-2">
                {llmError?.userMessage ?? "AI grading unavailable."} Compare your
                decomposition against the map above, then continue. Your answer is
                saved on this device.
              </p>
            )}
            {tooLong && !llmResult && !llmLoading && (
              <button
                onClick={handleEdit}
                className="mr-2 px-4 py-2 text-sm rounded-lg bg-secondary-container text-on-secondary-container hover:opacity-90 transition-colors"
              >
                Edit answer
              </button>
            )}
            <button
              onClick={handleContinue}
              className="px-4 py-2 text-sm rounded-lg bg-primary text-on-primary hover:opacity-90 transition-colors"
            >
              Continue to Opportunity Ranking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
