import { getClient, readJsonObject, unauthorizedResponse } from "./_lib/anthropic.js";
import { rateLimitResponse } from "./_lib/rateLimit.js";
import { buildChatSystemPrompt, ChatValidationError } from "./_lib/chatPrompt.js";

const MAX_MESSAGES = 20;
// Replies run up to 1024 tokens, well past the typed-input cap, and come back
// as history on the next turn.
const MAX_LENGTH_BY_ROLE = { user: 2000, assistant: 8000 };

export const config = { maxDuration: 30 };

export async function POST(request) {
  // Best-effort per-instance rate limit; Vercel WAF is the stronger layer.
  const limited = rateLimitResponse(request);
  if (limited) return limited;

  const unauthorized = unauthorizedResponse(request);
  if (unauthorized) return unauthorized;

  const body = await readJsonObject(request);
  if (!body) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { messages, mode, params } = body;

  // MCR-390: system prompts are assembled server-side from `mode` + `params`.
  // Reject any client attempting to supply its own prompt.
  if ("systemPrompt" in body) {
    return Response.json(
      { error: "systemPrompt is not accepted; send mode and params" },
      { status: 400 }
    );
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "Invalid messages" }, { status: 400 });
  }
  if (messages.length > MAX_MESSAGES) {
    return Response.json({ error: "Too many messages" }, { status: 400 });
  }
  for (const msg of messages) {
    if (!msg?.role || !msg.content || typeof msg.content !== "string") {
      return Response.json({ error: "Invalid message format" }, { status: 400 });
    }
    if (msg.role !== "user" && msg.role !== "assistant") {
      return Response.json({ error: "Invalid message role" }, { status: 400 });
    }
    if (msg.content.length > MAX_LENGTH_BY_ROLE[msg.role]) {
      return Response.json({ error: "Message too long" }, { status: 400 });
    }
  }

  let systemPrompt;
  try {
    systemPrompt = buildChatSystemPrompt({ mode, params, messageCount: messages.length });
  } catch (err) {
    if (err instanceof ChatValidationError) {
      return Response.json({ error: err.message }, { status: 400 });
    }
    console.error("Chat prompt assembly failed:", err);
    return Response.json({ error: "Chat unavailable" }, { status: 500 });
  }

  // No cache_control: the largest prompt is well under Haiku 4.5's 4096-token
  // cacheable minimum, so a breakpoint would never produce a cache entry.
  const stream = getClient().messages.stream({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system: [{ type: "text", text: systemPrompt }],
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  return new Response(toSSE(stream, request.signal), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}

// Relays the SDK stream as SSE. Ends with "done", or "truncated" when the reply
// hit max_tokens or the upstream message never finished. A client disconnect
// aborts the upstream call so it stops generating.
function toSSE(stream, signal) {
  const encoder = new TextEncoder();
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    stream.abort?.();
  };
  signal?.addEventListener("abort", cancel, { once: true });

  return new ReadableStream({
    async start(controller) {
      const send = payload =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      let open = false;
      let stopReason = null;
      try {
        for await (const event of stream) {
          if (cancelled) return;
          if (event.type === "message_start") open = true;
          else if (event.type === "message_stop") open = false;
          else if (event.type === "message_delta") stopReason = event.delta?.stop_reason;
          else if (event.type === "content_block_delta" && event.delta?.text) {
            send({ type: "delta", text: event.delta.text });
          }
        }
        if (!cancelled) send({ type: open || stopReason === "max_tokens" ? "truncated" : "done" });
      } catch (err) {
        if (!cancelled && err.name !== "AbortError") {
          console.error("Chat stream failed:", err);
          send({
            type: "error",
            message: err.status === 429
              ? "Too many requests. Wait a moment and try again."
              : "Chat unavailable",
          });
        }
      } finally {
        if (!cancelled) controller.close();
      }
    },
    cancel,
  });
}
