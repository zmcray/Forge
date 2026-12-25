import { Link } from "react-router-dom";
import { lessonPath } from "./lessonCompanies";

const arrow =
  "w-10 h-10 inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors";

/** Lesson header: back to all lessons, position, and previous/next arrows. */
export default function LearnNav({ title, stepIndex, totalSteps, prev, next }) {
  return (
    <nav
      aria-label="Lesson"
      className="flex items-center gap-2 mb-5 pb-3 border-b border-outline-variant/40"
    >
      <Link
        to="/learn"
        className="flex items-center gap-1.5 min-h-10 pr-3 rounded-lg text-sm text-on-surface-variant hover:text-on-surface transition-colors shrink-0"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>
        All lessons
      </Link>

      <div className="flex-1 min-w-0 flex items-baseline justify-end sm:justify-center gap-2">
        <span className="hidden sm:block text-sm font-medium text-on-surface truncate">{title}</span>
        <span className="text-xs text-on-surface-variant shrink-0">
          {stepIndex + 1} of {totalSteps}
        </span>
      </div>

      <div className="flex items-center shrink-0">
        {prev && (
          <Link to={lessonPath(prev.id)} aria-label={`Previous lesson: ${prev.title}`} className={arrow}>
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">chevron_left</span>
          </Link>
        )}
        {next && (
          <Link to={lessonPath(next.id)} aria-label={`Next lesson: ${next.title}`} className={arrow}>
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">chevron_right</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
