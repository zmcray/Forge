import { useState, useCallback, useMemo, useEffect, useRef, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { buildPracticeChatContext } from "../utils/chatPrompts";
import TimerBar from "../components/TimerBar";
import GeneratedWarningsBanner from "../components/GeneratedWarningsBanner";
import CaseDebrief from "../components/practice/CaseDebrief";
import CaseHeader from "../components/practice/CaseHeader";
import PracticeToolbar from "../components/practice/PracticeToolbar";
import QuestionFocus from "../components/practice/QuestionFocus";
import ResumedRun from "../components/practice/ResumedRun";
import StatementPanel from "../components/practice/StatementPanel";
import StatementSheet from "../components/practice/StatementSheet";
import useLearnProgress from "../hooks/useLearnProgress";

// Lazy: SoftGate only renders pre-learn, and ChatDrawer pulls react-markdown
// plus the learn chat stack; neither should sit in the practice-route chunk.
const SoftGate = lazy(() => import("../components/onboarding/SoftGate"));
const ChatDrawer = lazy(() => import("../components/learn/ChatDrawer"));

const NO_NOTE = () => "";
const IGNORE_NOTE = () => {};

export default function PracticeScreen({ session, debriefActions }) {
  const { selectedCompany: co, statementView, setStatementView, stage, timer } = session;
  const navigate = useNavigate();
  const learnProgress = useLearnProgress();
  const hasLearnProgress = learnProgress.progress.completedExercises.length > 0;
  const [overlay, setOverlay] = useState(null); // null, chat, statements
  const [chatMessages, setChatMessages] = useState([]);
  const practiceChatContext = useMemo(() => buildPracticeChatContext(co), [co]);
  const answering = stage === "answering";
  const debriefed = useRef(false);
  if (stage === "debrief") debriefed.current = true;
  const chatOpen = answering && overlay === "chat";
  const closeOverlay = useCallback(() => setOverlay(null), []);

  useEffect(() => {
    setChatMessages([]);
    document.documentElement.scrollTop = 0;
  }, [co.id, co._scenarioId]);
  useEffect(() => setOverlay(null), [co.id, co._scenarioId, stage]);

  if (stage === "left") return null;

  const statements = { company: co, view: statementView, onViewChange: setStatementView };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-6">
      <div className="lg:col-span-2 lg:row-start-2">
        {/* Soft gate: suggest learning first */}
        {!hasLearnProgress && (
          <Suspense fallback={null}>
            <SoftGate
              gateId="practice-before-learn"
              message="We recommend completing Section 1 of Learn before practicing."
              recommendedAction={() => navigate("/learn")}
              recommendedLabel="Go to Learn"
            />
          </Suspense>
        )}
        {/* AI-generated companies can ship with flagged inconsistencies; surface them */}
        {co._generated && <GeneratedWarningsBanner key={co.id} warnings={co._warnings} />}
        {answering && session.isOlderRun && <ResumedRun session={session} />}
      </div>

      <div className="mb-3 lg:col-start-1 lg:row-start-1">
        <CaseHeader company={co} />
      </div>

      <div className="lg:col-span-2 lg:row-start-3">
        <TimerBar
          formattedTime={timer.formattedTime}
          progress={timer.progress}
          isExpired={timer.isExpired}
          currentMilestone={timer.currentMilestone}
        />
        <div className="flex gap-6 items-start">
          <div className="flex-1 min-w-0 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 items-start">
            {/* Below lg the same panel opens as a sheet from the toolbar */}
            <div className="hidden lg:flex flex-col sticky top-20 max-h-[calc(100dvh-6rem)] bg-surface-container-lowest border border-outline-variant/50 rounded-xl overflow-hidden">
              <StatementPanel {...statements} />
            </div>
            {/* Unmounted during the debrief so a retry reloads its card from the draft */}
            {answering && <QuestionFocus session={session} takeFocus={debriefed.current} />}
          </div>

          {chatOpen && (
            // Below xl the chat overlays the case instead of squeezing it.
            <div className="shrink-0 xl:sticky xl:top-20 lg:max-xl:fixed lg:max-xl:inset-0 lg:max-xl:z-50 lg:max-xl:flex lg:max-xl:justify-end lg:max-xl:p-4">
              <div
                aria-hidden="true"
                onClick={closeOverlay}
                className="hidden lg:max-xl:block absolute inset-0 bg-black/40"
              />
              <Suspense fallback={null}>
                <ChatDrawer
                  title={co.name}
                  subsection={{ id: `practice-${co.id}`, title: co.name, blocks: [] }}
                  contextType="practice"
                  practiceContext={practiceChatContext}
                  messages={chatMessages}
                  setMessages={setChatMessages}
                  getNoteText={NO_NOTE}
                  setNoteText={IGNORE_NOTE}
                  completedIds={[]}
                  onClose={closeOverlay}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>

      <PracticeToolbar
        onStatements={() => setOverlay("statements")}
        onAsk={() => setOverlay("chat")}
        onFinish={session.finishCompany}
      />

      {answering && overlay === "statements" && (
        <StatementSheet {...statements} onClose={closeOverlay} />
      )}
      {stage === "debrief" && <CaseDebrief session={session} actions={debriefActions} />}
    </div>
  );
}
