/**
 * Drain an /api/chat SSE response, reporting text as it arrives.
 * Resolves { text, error, complete }: `complete` only when the server said
 * "done", so a max_tokens cut or a dropped connection is never mistaken for a
 * full reply. Abort rejections propagate.
 */
export async function readChatStream(res, onText) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let buffer = "";
  let error = null;
  let complete = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop();
      for (const event of events) {
        const dataLine = event.split("\n").find((line) => line.startsWith("data: "));
        if (!dataLine) continue;
        let payload;
        try {
          payload = JSON.parse(dataLine.slice(6));
        } catch {
          console.warn("[Forge] Skipped a malformed chat frame");
          continue;
        }
        if (payload.type === "delta") {
          text += payload.text;
          onText(text);
        } else if (payload.type === "error") {
          error = payload.message;
        } else if (payload.type === "done") {
          complete = true;
        }
      }
    }
  } catch (err) {
    if (err.name === "AbortError") throw err;
    // Keep what arrived; the caller marks it as cut short.
    console.warn("[Forge] Chat stream dropped:", err);
  }

  return { text, error, complete };
}
