import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useScoringState } from "../../contexts/ScoringContext";
import useNotes from "../../hooks/useNotes";
import { latestLearnScores } from "../../utils/learnScores";
import ChatDrawer from "./ChatDrawer";
import LearnNav from "./LearnNav";
import LearnSection from "./LearnSection";
import PracticeOn from "./PracticeOn";
import { ALL_LESSONS, lessonCompanyIds, lessonPath } from "./lessonCompanies";

const footerLink = "flex-1 sm:flex-none sm:max-w-[50%] rounded-lg px-4 py-2 text-sm transition-colors";

function LessonFooter({ prev, next }) {
  return (
    <div className="flex justify-between gap-3 pt-4 border-t border-outline-variant/40">
      {prev ? (
        <Link
          to={lessonPath(prev.id)}
          className={`${footerLink} text-on-surface-variant hover:bg-surface-container-low`}
        >
          <span className="block font-semibold">Previous</span>
          <span className="block text-xs">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      <Link
        to={next ? lessonPath(next.id) : "/learn"}
        className={`${footerLink} text-right bg-primary text-on-primary hover:opacity-90`}
      >
        <span className="block font-semibold">{next ? "Next" : "Finish"}</span>
        <span className="block text-xs">{next ? next.title : "Back to all lessons"}</span>
      </Link>
    </div>
  );
}

/** One lesson. Mount with key={subsectionId} so chat starts fresh per lesson. */
export default function LessonView({ subsectionId, learnProgress }) {
  const { markComplete, markVisited, isComplete } = learnProgress;
  const { getNoteText, setNoteText } = useNotes();
  const { allScores } = useScoringState();
  const scores = useMemo(() => latestLearnScores(allScores, "learn-exercise"), [allScores]);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const index = ALL_LESSONS.findIndex((lesson) => lesson.id === subsectionId);
  const lesson = ALL_LESSONS[index];
  const known = Boolean(lesson);

  useEffect(() => {
    if (known) markVisited(subsectionId);
  }, [known, subsectionId, markVisited]);

  if (!lesson) {
    return (
      <div className="text-center py-12">
        <p className="text-on-surface">There is no lesson at this address.</p>
        <Link
          to="/learn"
          className="inline-block mt-4 text-sm font-semibold text-primary underline underline-offset-2"
        >
          See all lessons
        </Link>
      </div>
    );
  }

  const prev = ALL_LESSONS[index - 1];
  const next = ALL_LESSONS[index + 1];
  const completedIds = lesson.blocks
    .filter((b) => /exercise$/i.test(b.type) && isComplete(b.id))
    .map((b) => b.id);

  const openChat = (context) => {
    setChatContext(context ?? null);
    setChatOpen(true);
  };

  return (
    <div className="flex gap-6">
      <div className="flex-1 min-w-0 max-w-4xl">
        <LearnNav
          title={lesson.title}
          stepIndex={index}
          totalSteps={ALL_LESSONS.length}
          prev={prev}
          next={next}
        />
        <article className="bg-surface-container-lowest ghost-border rounded-xl p-4 sm:p-6">
          <LearnSection
            subsection={lesson}
            isComplete={isComplete}
            scores={scores}
            onExerciseComplete={markComplete}
            onOpenChat={openChat}
            getNoteText={getNoteText}
            setNoteText={setNoteText}
          />
          <PracticeOn companyIds={lessonCompanyIds(lesson)} />
          <LessonFooter prev={prev} next={next} />
        </article>
      </div>

      {chatOpen && (
        <ChatDrawer
          subsection={lesson}
          chatContext={chatContext}
          messages={chatMessages}
          setMessages={setChatMessages}
          getNoteText={getNoteText}
          setNoteText={setNoteText}
          completedIds={completedIds}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
