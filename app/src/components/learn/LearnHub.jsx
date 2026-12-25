import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useScoringState } from "../../contexts/ScoringContext";
import { latestLearnScores } from "../../utils/learnScores";
import ReviewPill from "../ReviewPill";
import LessonList from "./LessonList";
import ModuleTiles from "./ModuleTiles";
import ProgressRing from "./ProgressRing";
import { lessonPath } from "./lessonCompanies";

function ContinueCard({ lesson, position, stats }) {
  const { completedSteps, totalSteps, remainingTime } = stats;
  const allDone = completedSteps === totalSteps;
  const started = completedSteps > 0 || position > 1;
  const pct = Math.round((completedSteps / totalSteps) * 100);

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 mb-8 flex items-center gap-6">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-on-surface-variant mb-1">
          {allDone
            ? "Every lesson attempted"
            : `${started ? "Up next" : "Start here"}: lesson ${position} of ${totalSteps}`}
        </p>
        <h3 className="text-xl sm:text-2xl font-extrabold text-on-surface mb-1">{lesson.title}</h3>
        <p className="text-sm text-on-surface-variant max-w-xl">{lesson.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            to={lessonPath(lesson.id)}
            className="inline-flex items-center gap-2 px-6 min-h-11 rounded-xl text-sm font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">play_arrow</span>
            {allDone ? "Open again" : started ? "Continue" : "Start"}
          </Link>
          <span className="text-xs text-on-surface-variant">
            About {lesson.timeEstimate} min{!allDone && `, ${remainingTime} min left in all`}
          </span>
        </div>
      </div>
      <div className="hidden sm:block text-center shrink-0">
        <ProgressRing size={90} pct={pct} strokeWidth={5} />
        <p className="text-xs text-on-surface-variant mt-1">
          {completedSteps} of {totalSteps} lessons
        </p>
      </div>
    </section>
  );
}

/** The Learn home: where to carry on, the five modules, and all 25 lessons. */
export default function LearnHub({ learnProgress }) {
  const { getCurrentStep, getStepIndex, overallStats } = learnProgress;
  const { allScores } = useScoringState();
  const scores = useMemo(() => latestLearnScores(allScores, "learn-exercise"), [allScores]);
  const lesson = getCurrentStep();

  return (
    <div className="max-w-6xl">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-headline text-on-surface tracking-tight">
            Learn the Fundamentals
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            From reading a P&amp;L to closing a deal, one graded exercise at a time
          </p>
        </div>
        <ReviewPill />
      </div>
      <ContinueCard lesson={lesson} position={getStepIndex(lesson.id) + 1} stats={overallStats} />
      <ModuleTiles />
      <LessonList learnProgress={learnProgress} scores={scores} />
    </div>
  );
}
