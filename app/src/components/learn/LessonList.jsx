import { Link } from "react-router-dom";
import { LEARN_INDEX } from "../../data/learnIndex";
import { getScoreChipClass } from "../../utils/format";
import { average } from "../../utils/scoreMath";
import { lessonPath } from "./lessonCompanies";

const STATUS = {
  completed: { label: "Done", icon: "check_circle", color: "text-on-tertiary-container" },
  active: { label: "In progress", icon: "timelapse", color: "text-primary" },
  "not-started": { label: "Not started", icon: "circle", color: "text-on-surface-variant" },
};

function LessonRow({ lesson, status, progress, score }) {
  const { label, icon, color } = STATUS[status];
  const detail =
    status === "active" && progress ? `${progress.completed} of ${progress.total} exercises` : label;

  return (
    <li>
      <Link
        to={lessonPath(lesson.id)}
        className="flex items-center gap-3 min-h-14 px-4 py-2.5 hover:bg-surface-container-low transition-colors"
      >
        <span aria-hidden="true" className={`material-symbols-outlined text-[20px] shrink-0 ${color}`}>
          {icon}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-medium text-on-surface">{lesson.title}</span>
          <span className="block text-xs text-on-surface-variant">
            {detail}, about {lesson.timeEstimate} min
          </span>
        </span>
        {score !== null && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${getScoreChipClass(score)}`}>
            {score.toFixed(1).replace(/\.0$/, "")}/5
          </span>
        )}
      </Link>
    </li>
  );
}

/** Every lesson by section. All of them open; none waits for another. */
export default function LessonList({ learnProgress, scores }) {
  const { getStepStatus, getSubsectionProgress } = learnProgress;

  return (
    <section aria-labelledby="learn-lessons">
      <h3 id="learn-lessons" className="text-lg font-bold text-on-surface">
        Lessons
      </h3>
      <p className="text-sm text-on-surface-variant mb-3">Take them in order or open any one.</p>
      <div className="xl:columns-2 gap-4">
        {LEARN_INDEX.map((section) => (
          <div
            key={section.id}
            className="mb-4 break-inside-avoid bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden"
          >
            <h4 className="px-4 py-2.5 bg-surface-container-low text-sm font-bold text-on-surface">
              {section.title}
            </h4>
            <ul className="divide-y divide-outline-variant/40">
              {section.subsections.map((lesson) => (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  status={getStepStatus(lesson)}
                  progress={getSubsectionProgress(lesson)}
                  score={average(
                    lesson.exerciseIds.map((id) => scores.get(id)).filter((s) => s !== undefined),
                  )}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
