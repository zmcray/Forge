import { QUESTION_TYPES } from "../../data/questionTypes";
import { getExpected, gradeNumeric } from "../../utils/expectedAnswer";
import { questionKey } from "../../utils/questionIds";
import { average, averageScore, numericAccuracy } from "../../utils/scoreMath";

const NO_CARD = { phase: "commit" };

const isNumeric = (question) => QUESTION_TYPES[question.type]?.inputMode === "quantitative";

// A recorded numeric answer is the number, then any working on later lines.
function fromResult(question, result) {
  const answer = result.answer ?? "";
  const base = { score: result.score, feedback: result.feedback ?? null };
  if (!isNumeric(question)) return { ...base, numeric: null, answer };
  const [first, ...work] = answer.split("\n");
  const numeric = first.trim() === "" ? NaN : Number(first);
  return { ...base, numeric: Number.isFinite(numeric) ? numeric : null, answer: work.join("\n") };
}

function cardStatus(card, question, grade) {
  if (card.phase === "scored") return "scored";
  if (card.phase === "reveal") {
    const waiting = !isNumeric(question) && !card.needsSelfScore && grade !== "error";
    return waiting ? "grading" : "unscored";
  }
  return card.text?.trim() || (card.numeric ?? null) !== null ? "draft" : "empty";
}

/**
 * One entry per question, joining the saved card (latest attempt) with the
 * recorded result (first attempt). Drives the question list and the debrief.
 *
 * status: "empty" | "draft" | "grading" | "unscored" | "scored"
 * retrying: a retry is open but not scored yet; the first attempt still shows.
 */
export function buildEntries({ questions, draft, gradeStatus }) {
  return questions.map((question, index) => {
    const key = questionKey(question, index);
    const card = draft?.cards[key] ?? NO_CARD;
    const first = question.id ? draft?.results.find((r) => r.atomId === question.id) : null;
    const grade = gradeStatus(key);
    const status = cardStatus(card, question, grade);
    const entry = {
      key,
      // Failed while its card was closed, so nothing asked for a self-score yet.
      gradeFailed: card.phase === "reveal" && !card.needsSelfScore && grade === "error",
      question,
      number: index + 1,
      status,
      firstScore: first?.score ?? null,
      retry: Boolean(card.retry),
      retrying: false,
      score: status === "scored" ? card.selfScore : null,
      numeric: card.committedNumeric ?? null,
      answer: card.committedText ?? "",
      feedback: card.result ?? null,
    };
    if (first && (status === "empty" || status === "draft")) {
      return { ...entry, ...fromResult(question, first), status: "scored", retrying: true, hasInput: status === "draft" };
    }
    return { ...entry, hasInput: status === "draft" };
  });
}

/** `{ delta, band }` for a numeric entry with an answer key, else null. */
export function entryBand({ question, numeric }) {
  const expected = getExpected(question);
  return expected && numeric !== null ? gradeNumeric(numeric, expected) : null;
}

/** Worth another go: scored 3 or less, or a number outside tolerance. */
export function isMiss(entry) {
  if (entry.status !== "scored") return false;
  return entry.score <= 3 || ["off", "way_off"].includes(entryBand(entry)?.band);
}

/** Literal word match; a prompt to self-check, not a grade. */
export function coveredFactors(text, keywords) {
  const lower = (text ?? "").toLowerCase();
  return (keywords ?? []).map((factor) => ({ factor, covered: lower.includes(factor.toLowerCase()) }));
}

export function scoresByCategory(questions) {
  const byType = {};
  for (const { type, score } of questions) (byType[type] ??= []).push(score);
  return Object.entries(byType).map(([type, scores]) => ({
    type,
    label: QUESTION_TYPES[type]?.label ?? type,
    average: average(scores).toFixed(1),
    count: scores.length,
  }));
}

export function accuracyText(questions) {
  const accuracy = numericAccuracy(questions);
  return accuracy && `${accuracy.within} of ${accuracy.total} within tolerance`;
}

/** Plain text for Copy Summary. */
export function summaryText({ company, questions, elapsedMinutes }) {
  const date = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const accuracy = accuracyText(questions);
  const stats = [
    elapsedMinutes > 0 && `Time: ${elapsedMinutes} min`,
    `Questions: ${questions.length}`,
    questions.length > 0 && `Avg Score: ${averageScore(questions).toFixed(1)}/5`,
  ].filter(Boolean);
  const categories = scoresByCategory(questions).map((c) => `  ${c.label}: ${c.average}/5 (${c.count} Qs)`);
  return [
    `Forge Practice Session, ${date}`,
    `Company: ${company.name} (${company.industry})`,
    stats.join(" | "),
    accuracy && `Quantitative Accuracy: ${accuracy}`,
    categories.length > 0 && "\nBy Category:",
    ...categories,
  ].filter(Boolean).join("\n");
}
