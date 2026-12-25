import { useCallback, useRef } from "react";
import { buildCompanyContext } from "../../utils/buildCompanyContext";
import QuestionCard from "../QuestionCard";
import QuestionNav from "./QuestionNav";

const HEADER_HEIGHT = 72;
const SECONDARY =
  "min-h-11 px-4 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-40 disabled:pointer-events-none";

/** One question at a time, with progress, direct jump, and previous / next. `takeFocus`: focus it on mount. */
export default function QuestionFocus({ session, takeFocus = false }) {
  const { selectedCompany, visibleEntries, currentIndex, isRetryRound } = session;
  const sectionRef = useRef(null);
  const moved = useRef(takeFocus);
  // Start over swaps the run under this screen and removes its own button.
  const firstRun = useRef(session.runId);
  const current = visibleEntries[currentIndex];
  const isLast = currentIndex === visibleEntries.length - 1;
  const isDone = current.status === "scored" && !current.retrying;

  const goTo = useCallback((key) => {
    moved.current = true;
    session.goTo(key);
    // The next question can be shorter or longer, so bring its top back into view.
    const section = sectionRef.current;
    if (section.getBoundingClientRect().top < HEADER_HEIGHT) section.scrollIntoView?.({ block: "start" });
  }, [session]);

  return (
    <section ref={sectionRef} aria-label="Analysis questions" className="min-w-0 scroll-mt-20">
      <QuestionNav
        entries={visibleEntries}
        currentIndex={currentIndex}
        onSelect={goTo}
        title={isRetryRound ? "Retry the misses" : "Analysis Questions"}
        onShowAll={isRetryRound ? session.showAllQuestions : null}
      />
      <QuestionCard
        key={`${session.draftKey}/${session.runId}/${current.key}`}
        question={current.question}
        index={current.number - 1}
        onScore={session.handleScore}
        draftKey={session.draftKey}
        companyContext={buildCompanyContext(selectedCompany)}
        company={selectedCompany}
        takeFocus={moved.current || session.runId !== firstRun.current}
      />
      <div className="flex justify-between gap-3">
        <button
          onClick={() => goTo(visibleEntries[currentIndex - 1].key)}
          disabled={currentIndex === 0}
          className={SECONDARY}
        >
          Previous
        </button>
        <button
          onClick={isLast ? session.finishCompany : () => goTo(visibleEntries[currentIndex + 1].key)}
          className={isDone ? "min-h-11 px-6 text-sm font-semibold rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity" : SECONDARY}
        >
          {isLast ? "Finish and debrief" : "Next"}
        </button>
      </div>
    </section>
  );
}
