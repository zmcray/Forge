import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { MODE_LABEL } from "../../hooks/useChatMode";

// Tailwind's reset strips list markers, heading sizes and paragraph gaps.
const MARKDOWN_CLASS = [
  "text-sm break-words",
  "[&_p]:my-1 [&_li]:my-0.5",
  "[&_ul]:my-1 [&_ul]:pl-5 [&_ul]:list-disc",
  "[&_ol]:my-1 [&_ol]:pl-5 [&_ol]:list-decimal",
  "[&_:is(h1,h2,h3,h4)]:my-2 [&_:is(h1,h2,h3,h4)]:font-semibold",
  "[&_code]:text-xs [&_code]:bg-surface-container-low [&_code]:px-1 [&_code]:rounded",
].join(" ");

export default function ChatMessage({
  message,
  isStreaming,
  noteId,
  getNoteText,
  setNoteText,
}) {
  const [saved, setSaved] = useState(false);

  // Mode-change dividers render as inline italic text, not chat bubbles.
  // Checked before role-based render so a future avatar/header change to the
  // assistant bubble cannot leak into the divider.
  if (message.kind === "mode-change") {
    return (
      <div className="text-xs text-on-surface-variant text-center my-2 italic">
        {message.content}
      </div>
    );
  }

  const isUser = message.role === "user";
  // Per-message mode pill: assistant replies are stamped with the mode they
  // were generated under; legacy messages without a stamp render no pill.
  const modeLabel = !isUser ? MODE_LABEL[message.mode] || null : null;

  const handleSave = () => {
    if (!noteId || !setNoteText) return;
    const existing = getNoteText(noteId);
    const combined = existing
      ? existing + "\n--- (from AI chat) ---\n" + message.content
      : message.content;
    setNoteText(noteId, combined);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 ${
          isUser
            ? "bg-surface-container-low text-on-surface"
            : "bg-secondary-container text-on-surface"
        }`}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        ) : isStreaming ? (
          <div className="text-sm whitespace-pre-wrap">
            {message.content}
            <span className="inline-block w-1.5 h-4 bg-on-surface/60 animate-pulse ml-0.5 align-text-bottom" />
          </div>
        ) : (
          <div className={MARKDOWN_CLASS}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
              disallowedElements={["script"]}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {!isUser && !isStreaming && (modeLabel || noteId) && (
          <div className="mt-1 flex items-center gap-2">
            {modeLabel && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant">
                {modeLabel}
              </span>
            )}
            <span className="flex-1" />
            {noteId && (saved ? (
              <span className="text-xs text-primary">Saved!</span>
            ) : (
              <button
                onClick={handleSave}
                className="text-xs text-primary hover:opacity-80 transition-opacity"
              >
                Save to Notes
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
