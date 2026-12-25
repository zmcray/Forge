// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import ChatDrawer from "../components/learn/ChatDrawer";
import { deltaFrame, doneFrame, errorFrame, truncatedFrame } from "./fixtures/chatSSE.js";

vi.mock("../hooks/useChatContext", () => ({
  default: () => ({ chatParams: { subsectionId: "s" }, suggestedQuestions: [] }),
}));

function streamResponse(frames) {
  const chunks = frames.map(frame => new TextEncoder().encode(frame));
  return {
    ok: true,
    body: {
      getReader: () => ({
        read: () =>
          Promise.resolve(chunks.length ? { done: false, value: chunks.shift() } : { done: true }),
      }),
    },
  };
}

function Harness() {
  const [messages, setMessages] = useState([]);
  return (
    <ChatDrawer
      subsection={{ id: "s", title: "Topic", blocks: [] }}
      messages={messages}
      setMessages={setMessages}
      getNoteText={() => ""}
      setNoteText={() => {}}
      completedIds={[]}
      onClose={() => {}}
    />
  );
}

async function send(text) {
  fireEvent.change(screen.getByPlaceholderText("Type a question..."), { target: { value: text } });
  await act(async () => {
    fireEvent.click(screen.getByTitle("Send"));
  });
}

const sentMessages = call => JSON.parse(global.fetch.mock.calls[call][1].body).messages;
const CUT_SHORT = /reply was cut short/i;

describe("ChatDrawer failures", () => {
  afterEach(() => {
    delete global.fetch;
  });

  it.each([
    ["a truncated frame", [deltaFrame("Partial"), truncatedFrame()]],
    ["a stream that ends without done", [deltaFrame("Partial")]],
  ])("marks %s as cut short and retries the same turn", async (_name, frames) => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(streamResponse(frames))
      .mockResolvedValueOnce(streamResponse([deltaFrame("Whole"), doneFrame()]));
    render(<Harness />);
    await send("Explain EBITDA");
    expect(screen.getByText(CUT_SHORT)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    });
    expect(sentMessages(1)).toEqual([{ role: "user", content: "Explain EBITDA" }]);
    expect(screen.queryByText(CUT_SHORT)).not.toBeInTheDocument();
    expect(screen.queryByText("Partial")).not.toBeInTheDocument();
    expect(screen.getByText("Whole")).toBeInTheDocument();
  });

  it("retries after an error without losing the question or the draft", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(streamResponse([errorFrame("Chat unavailable")]))
      .mockResolvedValueOnce(streamResponse([deltaFrame("Fine"), doneFrame()]));
    render(<Harness />);
    await send("My question");
    fireEvent.change(screen.getByPlaceholderText("Type a question..."), {
      target: { value: "next draft" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    });
    expect(sentMessages(1)).toEqual([{ role: "user", content: "My question" }]);
    expect(screen.getByPlaceholderText("Type a question...").value).toBe("next draft");
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });
});
