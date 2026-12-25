/**
 * The one thing to do next, shown at the top of Home. In order: finish what is
 * started, clear due reviews, look over a finished case, start the first case,
 * then the recommended case.
 */
import { COMPANIES } from "../data/companies";
import { SCENARIOS } from "../data/scenarios";
import { pendingCount, runStatus, ungradedCount } from "./draftStore";
import { attemptedCompanyIds, caseProgress } from "./scoreMath";

const byDifficulty = [...COMPANIES].sort((a, b) => a.difficulty - b.difficulty);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Turn a draft key back into a place to resume, or null if it is not a case. */
function draftTarget(key, generated) {
  const scenario = SCENARIOS.find((s) => s.id === key);
  const company = [...COMPANIES, ...generated].find((c) => c.id === (scenario?.companyId ?? key));
  if (!company) return null;
  return scenario
    ? { name: `${company.name}: ${scenario.name}`, route: `/practice/${company.id}?scenario=${scenario.id}` }
    : { name: company.name, route: `/practice/${company.id}` };
}

/** The latest case run in the given draftStore.runStatus. */
function latestRun(drafts, generated, status) {
  return Object.entries(drafts)
    .filter(([, draft]) => runStatus(draft) === status)
    .map(([key, draft]) => ({
      target: draftTarget(key, generated),
      updatedAt: draft.updatedAt,
      done: draft.results.length,
      pending: pendingCount(draft),
      grading: ungradedCount(draft),
      total: draft.order?.length ?? 0,
    }))
    .filter(({ target }) => target)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

/** Easiest case not tried yet; once all are tried, the one with the lowest average. */
export function recommendedCase(sessions) {
  const attempted = attemptedCompanyIds(sessions);
  const fresh = byDifficulty.find((c) => !attempted.has(c.id));
  if (fresh) return { company: fresh, retry: false };
  const progress = caseProgress(sessions);
  const [weakest] = [...COMPANIES].sort((a, b) => progress.get(a.id).avg - progress.get(b.id).avg);
  return { company: weakest, retry: true, avg: progress.get(weakest.id).avg };
}

export function getNextAction({ sessions, drafts, dueCount, generatedCompanies = [], consultStarted = [] }) {
  const open = latestRun(drafts, generatedCompanies, "open");
  if (open) {
    const parts = [
      open.total > 0 && `${open.done} of ${open.total} answered`,
      open.pending > 0 && `${plural(open.pending, "answer")} waiting to be submitted`,
      open.grading > 0 && `${plural(open.grading, "answer")} waiting for a grade`,
    ].filter(Boolean);
    return {
      id: "resume", eyebrow: "Pick up where you left off", title: open.target.name,
      description: parts.length ? `${parts.join(", ")}.` : "Your work is saved.", cta: "Resume case", route: open.target.route,
    };
  }

  const consulting = COMPANIES.find((c) => consultStarted.includes(c.id));
  if (consulting) {
    return {
      id: "resume", eyebrow: "Pick up where you left off", title: consulting.name,
      description: "Your consulting exercise is started and saved.", cta: "Resume exercise", route: `/consult/${consulting.id}`,
    };
  }

  if (dueCount > 0) {
    return {
      id: "review", eyebrow: "Due today", title: `${plural(dueCount, "item")} to review`,
      description: "Short repeats of questions you have answered before, timed for when you start to forget them.",
      cta: "Start review", route: "/review",
    };
  }

  const finished = latestRun(drafts, generatedCompanies, "finished");
  if (finished) {
    return {
      id: "results", eyebrow: "Finished", title: finished.target.name,
      description: "See what you got right and what you missed, then close the case.",
      cta: "See your results", route: finished.target.route,
    };
  }

  const { company, retry, avg } = recommendedCase(sessions);
  const route = `/practice/${company.id}`;
  if (!sessions.some((s) => s.questions.length > 0)) {
    return {
      id: "first-case", eyebrow: "Start here", title: company.name,
      description: `Read the financials, commit an answer, then compare it with the model answer. ${plural(company.questions.length, "question")}, about 15 minutes.`,
      cta: "Start your first case", route,
    };
  }
  return retry
    ? {
        id: "retry-case", eyebrow: "Recommended next", title: company.name,
        description: `Your lowest-scoring case, averaging ${avg.toFixed(1)} out of 5. Try to beat it.`, cta: "Retry case", route,
      }
    : {
        id: "next-case", eyebrow: "Recommended next", title: company.name,
        description: `${company.industry}. ${plural(company.questions.length, "question")} you have not tried yet.`, cta: "Start case", route,
      };
}
