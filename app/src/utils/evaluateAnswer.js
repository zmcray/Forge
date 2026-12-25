import { ApiError, forgeFetch } from "./api";
import { MAX_ANSWER_LENGTH } from "./answerLimits";

export { MAX_ANSWER_LENGTH };
// Just under the function's 30s limit, so a slow grade is not thrown away.
const TIMEOUT_MS = 28000;

/**
 * Shared LLM evaluation fetch for qualitative answers.
 * Returns: Promise<{ score, strengths, gaps, suggestion }>
 * Rejects with a typed ApiError (`.status`) on non-OK responses. `userMessage`
 * is set when the reason is something the learner can fix.
 */
export function evaluateAnswer({
  userAnswer,
  modelAnswer,
  questionText,
  questionType,
  companyContext,
  companyId,
  scenarioId,
  companyFacts,
}) {
  if (userAnswer?.length > MAX_ANSWER_LENGTH) {
    const error = new ApiError(
      "Your answer is over the 5,000 characters AI grading accepts. Shorten it and submit again.",
      400
    );
    error.userMessage = error.message;
    return Promise.reject(error);
  }
  return forgeFetch(
    "/api/evaluate",
    {
      userAnswer,
      modelAnswer,
      questionText,
      questionType,
      companyContext: companyContext || "",
      // Lets the server check figures; undefined fields are not sent.
      companyId,
      scenarioId,
      companyFacts,
    },
    { timeoutMs: TIMEOUT_MS }
  );
}
