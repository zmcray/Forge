import { useState, useRef, useEffect, useCallback } from "react";
import { forgeFetch } from "../utils/api";
import { readChatStream } from "../utils/chatStream";
import { MODE_LABEL } from "./useChatMode";

export const MAX_TURNS = 10;
// Mirrors the server's assistant-turn cap in api/chat.js.
const MAX_ASSISTANT_LENGTH = 8000;

const isTurn = (message) => message.kind !== "mode-change";
const divider = (mode) => ({
  role: "assistant",
  kind: "mode-change",
  content: `Switched to ${MODE_LABEL[mode]} mode.`,
});

/**
 * Sends a chat turn and streams the reply into `messages`. `retry` resends the
 * last user turn, replacing whatever partial reply followed it.
 */
export default function useChatStream({
  messages,
  setMessages,
  surface,
  mode,
  chatParams,
  pendingModeRef,
  onSend,
}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  // Abort streaming on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  // If the user toggled mode while we were streaming, the divider was deferred
  // so the transcript stays chronological: the reply was generated under the
  // OLD prompt, so it renders BEFORE the divider. The reply is stamped with the
  // mode captured at send, which drives the per-message mode pill. A stream
  // that produced nothing still flushes the divider.
  const appendReply = useCallback(
    (reply) => {
      const pending = pendingModeRef.current;
      pendingModeRef.current = null;
      if (!reply && !pending) return;
      setMessages((prev) => [
        ...prev,
        ...(reply ? [reply] : []),
        ...(pending ? [divider(pending)] : []),
      ]);
    },
    [setMessages, pendingModeRef]
  );

  const send = useCallback(
    async (text, history) => {
      if (!text.trim() || isStreaming) return;
      setError(null);

      let updated = [...history, { role: "user", content: text.trim() }];

      // Trim the oldest user/assistant pair if we're over budget. Counting and
      // slicing operate on role-bearing messages only: divider rows are UI-only
      // and counting them inflates the budget.
      const turns = updated.filter(isTurn);
      if (turns.length > MAX_TURNS * 2) updated = turns.slice(2);

      setMessages(updated);
      setIsStreaming(true);
      setStreamingText("");

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await forgeFetch(
          "/api/chat",
          {
            // Dividers and per-message stamps are UI-only. The server builds
            // the system prompt from `mode` + `chatParams` (MCR-390); a mode
            // flipped mid-stream applies on the next turn.
            messages: updated.filter(isTurn).map((m) => ({
              role: m.role,
              content: m.content.slice(0, MAX_ASSISTANT_LENGTH),
            })),
            mode: `${surface}-${mode}`,
            params: chatParams,
          },
          { stream: true, signal: controller.signal, fallbackError: "Chat unavailable" }
        );

        const reply = await readChatStream(res, setStreamingText);
        if (reply.error) setError(reply.error);
        else if (!reply.complete && !reply.text) setError("The reply was cut short.");
        appendReply(
          reply.text
            ? {
                role: "assistant",
                content: reply.text,
                mode,
                ...(reply.complete ? {} : { truncated: true }),
              }
            : null
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.warn("[Forge] Chat request failed:", err);
          setError(err.message || "Something went wrong. Try rephrasing your question.");
        }
      } finally {
        setIsStreaming(false);
        setStreamingText("");
        abortRef.current = null;
      }
    },
    [isStreaming, setMessages, chatParams, mode, surface, appendReply]
  );

  const sendMessage = useCallback(
    (text) => {
      if (!text.trim() || isStreaming) return;
      onSend();
      send(text, messages);
    },
    [send, messages, isStreaming, onSend]
  );

  const lastUser = messages.findLastIndex((m) => m.role === "user" && isTurn(m));
  const failed = Boolean(error) || Boolean(messages.filter(isTurn).at(-1)?.truncated);
  const canRetry = !isStreaming && failed && lastUser !== -1;

  // Leaves the composer alone: whatever is typed there is the next question.
  const retry = () =>
    send(
      messages[lastUser].content,
      messages.filter((m, i) => i < lastUser || !isTurn(m))
    );

  return { sendMessage, retry, canRetry, isStreaming, streamingText, error };
}
