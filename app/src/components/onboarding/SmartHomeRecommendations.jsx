import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { LEARN_INDEX } from "../../data/learnIndex";
import { QUESTION_TYPES } from "../../data/questionTypes";
import { useScoringState } from "../../contexts/ScoringContext";
import useLearnProgress from "../../hooks/useLearnProgress";
import { recommendedCase } from "../../utils/nextAction";
import { attemptedCompanyIds as deriveAttemptedCompanyIds } from "../../utils/scoreMath";

const lessonRoute = (sub) => `/learn/lesson/${sub.id}`;

function findIncompleteLesson(getSubsectionProgress) {
  for (const section of LEARN_INDEX) {
    for (const sub of section.subsections) {
      const progress = getSubsectionProgress(sub);
      if (progress && progress.completed > 0 && progress.completed < progress.total) return { sub, progress };
    }
  }
  return null;
}

// Where to practice a weak skill: its own mode, or a case that asks for it.
function weakSpotTarget(type, attempted) {
  if (type === "quick-screen") return { route: "/quickfire", place: "a Quick Screen" };
  const cases = COMPANIES.filter((c) => c.questions.some((q) => q.type === type));
  const company = cases.find((c) => !attempted.has(c.id)) ?? cases[0];
  return company && { route: `/practice/${company.id}`, place: company.name };
}

function getRecommendations(sessions, streak, weakSpots, learnProgress) {
  const recs = [];
  const { progress, getSubsectionProgress } = learnProgress;
  const hasLearnProgress = progress.completedExercises.length > 0 || progress.visitedSubsections.length > 0;
  const attempted = deriveAttemptedCompanyIds(sessions);
  const today = new Date().toLocaleDateString("en-CA");
  const practicedToday = sessions.some((s) => s.date === today && s.questions.length > 0);
  const suggestion = recommendedCase(sessions);

  // Priority 1: finish a started lesson
  const lesson = findIncompleteLesson(getSubsectionProgress);
  if (lesson) {
    recs.push({
      id: "continue-learning",
      icon: "menu_book",
      title: "Continue learning",
      description: `${lesson.sub.title}: ${lesson.progress.completed} of ${lesson.progress.total} exercises done.`,
      route: lessonRoute(lesson.sub),
    });
  }

  // Priority 2: next case, or the weakest one once all are tried
  if (attempted.size > 0) {
    recs.push({
      id: suggestion.retry ? "retry-company" : "next-company",
      icon: suggestion.retry ? "replay" : "trending_up",
      title: suggestion.retry ? "Retry your weakest case" : "Next case",
      description: `${suggestion.company.name}, ${suggestion.company.questions.length} questions.`,
      route: `/practice/${suggestion.company.id}`,
      companyId: suggestion.company.id,
    });
  }

  // Priority 3: nothing learned and no case tried
  if (!hasLearnProgress && attempted.size === 0) {
    recs.push({
      id: "start-learning",
      icon: "school",
      title: "New to deal math?",
      description: "Start with the first lesson, Gross Margin. About 6 minutes.",
      route: lessonRoute(LEARN_INDEX[0].subsections[0]),
    });
  }

  // Priority 4: keep the streak
  if (streak.current > 0 && !practicedToday) {
    recs.push({
      id: "keep-streak",
      icon: "local_fire_department",
      title: "Keep your streak",
      description: `One answer today extends your ${streak.current}-day streak.`,
      route: "/quickfire",
    });
  }

  // Priority 5: weak spots
  const weakest = weakSpots?.[0];
  const target = weakest && weakSpotTarget(weakest.type, attempted);
  if (target) {
    recs.push({
      id: "weak-spots",
      icon: "target",
      title: `Work on ${QUESTION_TYPES[weakest.type]?.label ?? weakest.type}`,
      description: `Averaging ${weakest.avg.toFixed(1)} out of 5. Practice it on ${target.place}.`,
      route: target.route,
    });
  }

  // Priority 6: Quick Screen, once
  if (!sessions.some((s) => s.companyId === "quickfire")) {
    recs.push({
      id: "try-quickfire",
      icon: "bolt",
      title: "Try Quick Screen",
      description: "One minute per company: go, depends or no-go.",
      route: "/quickfire",
    });
  }

  return recs.slice(0, 3);
}

/** Secondary suggestions under the main action. `excludeRoute` drops the one already on top. */
export default function SmartHomeRecommendations({ excludeRoute }) {
  const { sessions, streak, weakSpots } = useScoringState();
  const learnProgress = useLearnProgress();
  const navigate = useNavigate();

  const recommendations = useMemo(() => {
    const seen = new Set([excludeRoute]);
    return getRecommendations(sessions, streak, weakSpots, learnProgress).filter(
      ({ route }) => !seen.has(route) && seen.add(route),
    );
  }, [sessions, streak, weakSpots, learnProgress, excludeRoute]);

  if (recommendations.length === 0) return null;

  return (
    <section aria-label="Also worth doing" className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {recommendations.map((rec) => (
        <button
          key={rec.id}
          onClick={() => navigate(rec.route)}
          className="flex items-center gap-3 text-left rounded-xl px-4 py-2 min-h-14 bg-surface-container-low hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden="true">
            {rec.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-on-surface">{rec.title}</span>
            <span className="block text-xs text-on-surface-variant">{rec.description}</span>
          </span>
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
            chevron_right
          </span>
        </button>
      ))}
    </section>
  );
}

export { getRecommendations };
