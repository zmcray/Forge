import { Fragment, useState, useRef, useEffect } from "react";
import ChatMessage from "./ChatMessage";
import ChatDrawerHeader from "./ChatDrawerHeader";
import ChatComposer from "./ChatComposer";
import useChatContext from "../../hooks/useChatContext";
import useChatMode, { CHAT_MODES, MODE_LABEL } from "../../hooks/useChatMode";
import { useDialog } from "../../hooks/useDialog";
import useChatStream, { MAX_TURNS } from "../../hooks/useChatStream";

// Escape hatch: a fixed user-visible message keeps the server contract
// unchanged (no new param, no validation surface) while reliably flipping
// the model into direct teaching for one concept.
export const ESCAPE_HATCH_MESSAGE =
  "Please switch to direct teaching for this concept and explain the reasoning.";

const resolvePracticeTitle = (practiceContext) => {
  if (!practiceContext) return "";
  if (typeof practiceContext === "string") return practiceContext;
  return (
    practiceContext.title ||
    practiceContext.name ||
    practiceContext.companyName ||
    practiceContext.company?.name ||
    practiceContext.questionTitle ||
    practiceContext.question?.title ||
    ""
  );
};

export default function ChatDrawer({
  subsection,
  contextType,
  practiceContext,
  title,
  chatContext,
  messages,
  setMessages,
  getNoteText,
  setNoteText,
  completedIds,
  onClose,
}) {
  const [input, setInput] = useState("");
  const surface = contextType === "practice" ? "practice" : "learn";
  const { mode, setMode } = useChatMode(surface);
  const { dialogRef, dialogProps } = useDialog({ onClose });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const pendingModeRef = useRef(null);
  const contextTitle = title || resolvePracticeTitle(practiceContext) || subsection?.title || "";
  const emptyStateSubject = contextTitle || "this topic";

  // Trim banner + system-prompt trim notification key off role-bearing messages
  // only. Mode-change dividers are UI-only and never sent to the LLM, so they
  // must not inflate the perceived turn count.
  const roleMessageCount = messages.filter(m => m.kind !== "mode-change").length;

  const { chatParams, suggestedQuestions } = useChatContext({
    subsection,
    contextType,
    practiceContext,
    title,
    completedIds,
    llmResult: chatContext?.llmResult || null,
    messageCount: roleMessageCount,
    mode,
  });

  // Derive noteId from subsection's notes block
  const noteId = subsection?.blocks?.find(b => b.type === "notes")?.id || null;

  // Sending disables or removes whatever was pressed, so focus goes to the input.
  const focusInput = () => inputRef.current?.focus();
  const handleRetry = () => {
    retry();
    focusInput();
  };

  const { sendMessage, retry, canRetry, isStreaming, streamingText, error } = useChatStream({
    messages,
    setMessages,
    surface,
    mode,
    chatParams,
    pendingModeRef,
    onSend: () => {
      setInput("");
      focusInput();
    },
  });
  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);


  const handleSuggestedClick = (question) => {
    sendMessage(question);
  };

  const handleModeChange = (next) => {
    if (next === mode) return;
    setMode(next);
    // Only emit a divider if there's existing conversation to mark.
    if (messages.length === 0) return;
    // While streaming, the in-flight assistant reply was produced under the
    // OLD prompt. Defer the divider until the stream completes so the visible
    // transcript stays chronologically honest. Multiple flips during one
    // stream collapse to the final mode (`pendingModeRef` is overwritten).
    if (isStreaming) {
      pendingModeRef.current = next;
      return;
    }
    setMessages(prev => [
      ...prev,
      {
        role: "assistant",
        kind: "mode-change",
        content: `Switched to ${MODE_LABEL[next]} mode.`,
      },
    ]);
  };

  // Escape hatch: after 2+ Socratic assistant turns the user has earned a
  // direct explanation on demand. Dividers don't count as turns.
  const assistantTurnCount = messages.filter(
    m => m.role === "assistant" && m.kind !== "mode-change"
  ).length;
  const showEscapeHatch =
    mode === CHAT_MODES.SOCRATIC && assistantTurnCount >= 2 && !isStreaming;

  return (
    <>
      {/* Below xl the drawer is an overlay; from xl it sits beside the page. */}
      <div aria-hidden="true" className="fixed inset-0 z-50 bg-black/40 xl:hidden" onClick={onClose} />
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label={contextTitle ? `Chat: ${contextTitle}` : "Chat"}
        className="fixed inset-y-0 right-0 z-50 w-full sm:w-[26rem] flex flex-col overflow-hidden bg-surface-container border-outline-variant/60 sm:border-l xl:sticky xl:inset-auto xl:top-20 xl:z-20 xl:w-80 2xl:w-96 xl:shrink-0 xl:self-start xl:h-[calc(100dvh-6.5rem)] xl:rounded-xl xl:border">
      <ChatDrawerHeader
        contextTitle={contextTitle}
        mode={mode}
        onModeChange={handleModeChange}
        onClose={onClose}
      />

      {/* Suggested questions */}
      {messages.length === 0 && suggestedQuestions.length > 0 && (
        <div className="px-3 py-2 border-b border-outline-variant/20 flex flex-wrap gap-1.5">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSuggestedClick(q)}
              disabled={isStreaming}
              className="text-xs px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-80 transition-opacity disabled:opacity-50 text-left"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-3 py-3 min-h-0">
        {messages.length === 0 && !isStreaming && (
          <p className="text-sm text-on-surface-variant text-center mt-8">
            {mode === CHAT_MODES.SOCRATIC
              ? `I'll guide you with questions. Ask me to test you on ${emptyStateSubject}.`
              : `Ask a question about ${emptyStateSubject}`}
          </p>
        )}

        {messages.map((msg, i) => (
          <Fragment key={i}>
            <ChatMessage
              message={msg}
              isStreaming={false}
              noteId={noteId}
              getNoteText={getNoteText}
              setNoteText={setNoteText}
            />
            {msg.truncated && (
              <p className="text-xs text-on-surface-variant mb-3">The reply was cut short.</p>
            )}
          </Fragment>
        ))}

        {isStreaming && streamingText && (
          <ChatMessage
            message={{ role: "assistant", content: streamingText }}
            isStreaming={true}
            noteId={null}
            getNoteText={getNoteText}
            setNoteText={setNoteText}
          />
        )}

        {error && (
          <div role="alert" className="text-xs text-error bg-error-container rounded-lg px-3 py-2 mb-3">
            {error}
          </div>
        )}

        {canRetry && (
          <button
            type="button"
            onClick={handleRetry}
            className="text-xs px-2.5 py-1 mb-3 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-80 transition-opacity"
          >
            Retry
          </button>
        )}

        {roleMessageCount > (MAX_TURNS - 1) * 2 && (
          <p className="text-xs text-on-surface-variant text-center mb-2">
            Older messages trimmed to keep the conversation focused.
          </p>
        )}

        <div ref={messagesEndRef} />
      </div>

      {showEscapeHatch && (
        <div className="px-3 pb-1">
          <button
            type="button"
            onClick={() => sendMessage(ESCAPE_HATCH_MESSAGE)}
            className="text-xs px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-80 transition-opacity"
          >
            Show me the reasoning
          </button>
        </div>
      )}

      <ChatComposer
        input={input}
        setInput={setInput}
        isStreaming={isStreaming}
        onSend={sendMessage}
        inputRef={inputRef}
      />
      </div>
    </>
  );
}
