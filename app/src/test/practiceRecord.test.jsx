// @vitest-environment jsdom
// Reproductions for the practice-record defects: each one lost, duplicated or
// misreported part of the user's record.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, renderHook, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ScoringProvider } from "../contexts/ScoringContext";
import { OnboardingProvider } from "../contexts/OnboardingContext";
import QuestionCard from "../components/QuestionCard";
import ReviewScreen from "../components/ReviewScreen";
import PracticeRoute from "../screens/PracticeRoute";
import App from "../App";
import useScoring from "../hooks/useScoring";
import useTimer from "../hooks/useTimer";
import useReviewQueue from "../hooks/useReviewQueue";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { openQuestionWith } from "./practiceNav";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const NUMBER = "Enter your numeric answer...";
const LONG = "Customer concentration and owner dependence are the two biggest risks here.";
const quant = (id) => ({ id, type: "metric", q: `Margin ${id}?`, answer: "16.9%", hint: "h" });
const stored = () => JSON.parse(localStorage.getItem("forge-data"));
const reveals = () => screen.queryAllByText("Model Answer");
const iso = (days) => new Date(Date.now() + days * 86400000).toISOString();
const dueAtom = (atomType) => ({
  atomType, ease: 2.5, interval: 1, nextDue: iso(-1), lastSeen: iso(-2),
  consecutiveFails: 0, history: [{ score: 4, timestamp: iso(-2) }],
});
const seedSrs = (atoms) =>
  localStorage.setItem("forge-srs", JSON.stringify({ version: 1, atoms, lastProcessed: iso(-2) }));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
  window.history.pushState({}, "", "/");
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("keyboard shortcuts act on one card", () => {
  function twoCards() {
    const scores = [vi.fn(), vi.fn()];
    render(
      <>
        <QuestionCard question={quant("a")} index={0} onScore={scores[0]} />
        <QuestionCard question={quant("b")} index={1} onScore={scores[1]} />
      </>,
    );
    const inputs = screen.getAllByPlaceholderText(NUMBER);
    inputs.forEach((i) => fireEvent.change(i, { target: { value: "15" } }));
    return { scores, inputs };
  }

  it("Enter in a numeric input reveals only that card", () => {
    const { inputs } = twoCards();
    fireEvent.focusIn(inputs[1]);
    fireEvent.keyDown(inputs[1], { key: "Enter" });
    expect(reveals()).toHaveLength(1);
  });

  it("a digit scores only the active card, and never with a modifier", () => {
    const { scores, inputs } = twoCards();
    screen.getAllByRole("button", { name: "Reveal Answer" }).forEach((b) => fireEvent.click(b));
    expect(inputs).toHaveLength(2);
    const second = screen.getByText("Margin b?");
    fireEvent.pointerDown(second);
    fireEvent.keyDown(document.body, { key: "3", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "3", metaKey: true });
    expect(scores[1]).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "3" });
    expect(scores[0]).not.toHaveBeenCalled();
    expect(scores[1]).toHaveBeenCalledTimes(1);
  });
});

describe("review holds the card until Next", () => {
  it("keeps feedback on screen after scoring", async () => {
    seedSrs({ "summit-hvac-q1": dueAtom("company-question"), "summit-hvac-q2": dueAtom("company-question") });
    render(<MemoryRouter><ScoringProvider><ReviewScreen /></ScoringProvider></MemoryRouter>);
    const title = screen.getByText("Question 1").closest("div.rounded-lg").querySelector("p").textContent;
    const input = screen.queryByPlaceholderText(NUMBER);
    if (input) fireEvent.change(input, { target: { value: "1" } });
    else fireEvent.change(screen.getByRole("textbox"), { target: { value: LONG } });
    evaluateAnswer.mockResolvedValue({ score: 4, strengths: ["s"], gaps: [], suggestion: "" });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" })));
    const four = screen.queryByRole("button", { name: "4" });
    if (four) await act(async () => fireEvent.click(four));
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText("Model Answer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.queryByText("Model Answer")).not.toBeInTheDocument();
  });
});

function Home() {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/practice/summit-hvac")}>back-to-case</button>;
}
function Leave() {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/")}>leave</button>;
}
const renderPractice = (route = "/practice/summit-hvac") =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <ScoringProvider>
        <OnboardingProvider>
          <Leave />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/practice/:companyId" element={<PracticeRoute />} />
          </Routes>
        </OnboardingProvider>
      </ScoringProvider>
    </MemoryRouter>,
  );
const leaveAndReturn = () => {
  fireEvent.click(screen.getByText("leave"));
  fireEvent.click(screen.getByText("back-to-case"));
};

describe("work survives navigation", () => {
  it("restores typed text, numbers, question order and the timer", () => {
    vi.useFakeTimers();
    renderPractice();
    const order = () => screen.getAllByRole("button", { name: /^Go to question/ }).map((button) => {
      fireEvent.click(button);
      return screen.getByText(/^Question \d$/).closest("div.rounded-lg").querySelector("p").textContent;
    });
    const before = order();
    expect(before).toHaveLength(4);
    fireEvent.change(openQuestionWith(NUMBER), { target: { value: "12.5" } });
    fireEvent.change(openQuestionWith(/Write your analysis/), { target: { value: LONG } });
    act(() => vi.advanceTimersByTime(65_000));
    leaveAndReturn();
    expect(openQuestionWith(NUMBER).value).toBe("12.5");
    expect(openQuestionWith(/Write your analysis/).value).toBe(LONG);
    expect(order()).toEqual(before);
    expect(screen.getByText("1:05")).toBeInTheDocument();
  });

  it("records a grade that arrives after leaving, with the answer text", async () => {
    let resolve;
    evaluateAnswer.mockImplementation(() => new Promise((r) => (resolve = r)));
    renderPractice();
    const box = openQuestionWith(/Write your analysis/);
    fireEvent.change(box, { target: { value: LONG } });
    fireEvent.click(within(box.closest("div.rounded-lg")).getByRole("button", { name: "Reveal Answer" }));
    fireEvent.click(screen.getByText("leave"));
    await act(async () => resolve({ score: 4, strengths: [], gaps: [], suggestion: "" }));
    expect(stored().sessions[0].questions[0]).toMatchObject({ score: 4, answer: LONG });
  });

  it("asks before Escape leaves with unsaved input", () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    renderPractice();
    fireEvent.change(openQuestionWith(NUMBER), { target: { value: "3" } });
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(confirm).toHaveBeenCalled();
    expect(screen.getByText("Summit Mechanical Services")).toBeInTheDocument();
  });

  it("gives scenario questions stable ids so they reach review", async () => {
    evaluateAnswer.mockRejectedValue(new Error("down"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    renderPractice("/practice/summit-hvac?scenario=summit-flat-growth");
    fireEvent.change(openQuestionWith(/Write your analysis/), { target: { value: LONG } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" })));
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(stored().sessions[0].questions[0].atomId).toMatch(/^summit-flat-growth-q[12]$/);
  });
});

describe("retry after seeing the answer is practice, not a score", () => {
  it("does not add a second scored entry", () => {
    renderPractice();
    const answer = (value, score) => {
      const input = openQuestionWith(NUMBER);
      const card = input.closest("div.rounded-lg");
      fireEvent.change(input, { target: { value } });
      fireEvent.click(within(card).getByRole("button", { name: "Reveal Answer" }));
      fireEvent.click(within(card).getByRole("button", { name: score }));
      return card;
    };
    const card = answer("1", "2");
    fireEvent.click(within(card).getByRole("button", { name: "Try Again" }));
    answer("2", "5");
    expect(stored().sessions[0].questions).toHaveLength(1);
    expect(stored().sessions[0].retries).toHaveLength(1);
  });
});

describe("the score record", () => {
  const entry = (atomId) => ({ companyId: "summit-hvac", questionType: "metric", score: 4, atomId });

  it("a second tab does not erase scores", () => {
    const a = renderHook(() => useScoring());
    const b = renderHook(() => useScoring());
    act(() => a.result.current.addScore(entry("one")));
    act(() => b.result.current.addScore(entry("two")));
    expect(stored().sessions[0].questions.map((q) => q.atomId)).toEqual(["one", "two"]);
  });

  it("picks up another tab's writes on the storage event", () => {
    const a = renderHook(() => useScoring());
    const other = { version: 2, sessions: [{ date: "2026-01-01", companyId: "x", questions: [{ score: 3 }] }], streak: {} };
    localStorage.setItem("forge-data", JSON.stringify(other));
    act(() => window.dispatchEvent(new StorageEvent("storage", { key: "forge-data" })));
    expect(a.result.current.allScores).toHaveLength(1);
  });

  it("shows no streak once it has lapsed", () => {
    localStorage.setItem("forge-data", JSON.stringify({ version: 2, sessions: [], streak: { current: 9, lastDate: "2020-01-01" } }));
    const { result } = renderHook(() => useScoring());
    expect(result.current.streak.current).toBe(0);
  });

  it("times from the clock, not from the number of ticks", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTimer());
    act(() => result.current.start());
    act(() => {
      vi.setSystemTime(Date.now() + 120_000); // throttled background tab
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.elapsed).toBe(121);
  });
});

describe("review queue only counts what review can show", () => {
  it("excludes unresolvable atoms and keeps consult atoms", async () => {
    seedSrs({
      "stage2-rank-summit-hvac": dueAtom("opportunity-ranking"),
      "generated-gone-q1": dueAtom("company-question"),
      "deleted-card": dueAtom("concept"),
    });
    const wrapper = ({ children }) => <ScoringProvider>{children}</ScoringProvider>;
    const { result } = renderHook(() => useReviewQueue(), { wrapper });
    await vi.waitFor(() => expect(result.current.dueCount).toBe(1));
    render(<MemoryRouter><ScoringProvider><ReviewScreen /></ScoringProvider></MemoryRouter>);
    expect(screen.getByRole("link", { name: /Open in Consult/ }).getAttribute("href")).toBe("/consult/summit-hvac");
  });
});

describe("app shell", () => {
  const renderApp = (route) => {
    window.history.pushState({}, "", route);
    return render(
      <MemoryRouter initialEntries={[route]}>
        <ScoringProvider><OnboardingProvider><App /></OnboardingProvider></ScoringProvider>
      </MemoryRouter>,
    );
  };

  it("/practice lists every case and scenario", () => {
    renderApp("/practice");
    expect(screen.getByRole("heading", { name: "Practice" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Apex Last-Mile Logistics/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Growth Goes Flat/ })).toBeInTheDocument();
  });

  it("an unknown address shows a not-found screen", () => {
    renderApp("/nope");
    expect(screen.getByRole("heading", { name: /not found/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to dashboard/i })).toBeInTheDocument();
  });

  it("opens a saved generated company from a deep link", async () => {
    const { COMPANIES } = await import("../data/companies");
    const company = { ...COMPANIES[0], id: "generated-x-1", name: "Saved Generated Co", _generated: true };
    localStorage.setItem("forge-generated", JSON.stringify({ version: 1, companies: [company] }));
    renderApp("/practice/generated-x-1");
    expect(await screen.findByRole("heading", { name: "Saved Generated Co" })).toBeInTheDocument();
  });
});

describe("drafts and grading lifecycle", () => {
  it("resends a committed answer whose grade was lost to a reload", async () => {
    const card = {
      runId: "r1", updatedAt: 1, order: null, elapsed: 0, results: [],
      cards: { "summit-hvac-q9": { phase: "reveal", text: LONG, committedText: LONG } },
    };
    localStorage.setItem("forge-drafts", JSON.stringify({ version: 1, drafts: { "summit-hvac": card } }));
    evaluateAnswer.mockResolvedValue({ score: 5, strengths: [], gaps: [], suggestion: "" });
    const onScore = vi.fn();
    const question = { id: "summit-hvac-q9", type: "risk", q: "Risks?", answer: "a", hint: "h" };
    await act(async () => {
      render(<QuestionCard draftKey="summit-hvac" question={question} index={0} onScore={onScore} />);
    });
    expect(evaluateAnswer).toHaveBeenCalledTimes(1);
    expect(onScore).toHaveBeenCalledTimes(1);
  });

  it("keeps drafts when Escape is confirmed, and clears them on Finish", () => {
    vi.stubGlobal("confirm", vi.fn(() => true));
    renderPractice();
    fireEvent.change(openQuestionWith(NUMBER), { target: { value: "3" } });
    fireEvent.keyDown(document.body, { key: "Escape" });
    fireEvent.click(screen.getByText("back-to-case"));
    expect(openQuestionWith(NUMBER).value).toBe("3");
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    fireEvent.click(screen.getByText("back-to-case"));
    expect(openQuestionWith(NUMBER).value).toBe("");
  });
});

describe("review drafts", () => {
  it("starts a fresh attempt when an old scored draft was never dismissed", () => {
    seedSrs({ "summit-hvac-q1": dueAtom("company-question") });
    const old = { runId: "r", cards: { "summit-hvac-q1": { phase: "scored", selfScore: 4 } } };
    localStorage.setItem("forge-drafts", JSON.stringify({ version: 1, drafts: { "review:summit-hvac-q1": old } }));
    render(<MemoryRouter><ScoringProvider><ReviewScreen /></ScoringProvider></MemoryRouter>);
    expect(screen.getByRole("button", { name: "Reveal Answer" })).toBeInTheDocument();
  });
});

describe("an aborted grade request", () => {
  it("is not saved as a permanent failure", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    evaluateAnswer.mockRejectedValue(new Error("aborted by unload"));
    renderPractice();
    const box = openQuestionWith(/Write your analysis/);
    fireEvent.change(box, { target: { value: LONG } });
    await act(async () =>
      fireEvent.click(within(box.closest("div.rounded-lg")).getByRole("button", { name: "Reveal Answer" })),
    );
    const [card] = Object.values(JSON.parse(localStorage.getItem("forge-drafts")).drafts["summit-hvac"].cards);
    expect(card.failed).toBeUndefined();
    expect(screen.getByText(/AI grading unavailable/)).toBeInTheDocument();
  });
});
