// @vitest-environment jsdom
// Reproductions for the last defects found in review of the core app.
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import QuestionCard from "../components/QuestionCard";
import BridgeCalculator from "../components/learn/BridgeCalculator";
import BridgeList from "../components/learn/BridgeList";
import ChatDrawer from "../components/learn/ChatDrawer";
import ComparisonView from "../components/learn/ComparisonView";
import LearnHub from "../components/learn/LearnHub";
import ModuleTiles from "../components/learn/ModuleTiles";
import SmartHomeRecommendations from "../components/onboarding/SmartHomeRecommendations";
import { COMPANIES } from "../data/companies";
import { LEARN_INDEX } from "../data/learnIndex";
import { SCENARIOS } from "../data/scenarios";
import { BRIDGE_SCENARIOS } from "../data/valueBridge";
import useLearnProgress from "../hooks/useLearnProgress";
import ConsultSession from "../screens/ConsultSession";
import PracticeList from "../screens/PracticeList";
import PracticeRoute from "../screens/PracticeRoute";
import { ApiError } from "../utils/api";
import { openDraft, saveCard } from "../utils/draftStore";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { renderWithProviders } from "./renderWithProviders";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const summit = COMPANIES.find((c) => c.id === "summit-hvac");
const risk = summit.questions.find((q) => q.type === "risk");
const ANSWER = "Owner dependency and customer relationships are the main risks in this deal.";
const GRADE = { score: 4, strengths: [], gaps: [], suggestion: "" };
const button = (name) => screen.getByRole("button", { name });
const press = (name) => {
  button(name).focus();
  fireEvent.click(button(name));
};
const route = (path, element, at) =>
  renderWithProviders(<Routes><Route path={path} element={element} /></Routes>, { route: at });

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("confirm", vi.fn(() => true));
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("a grade cut off because the page is going away", () => {
  const savedCard = () => JSON.parse(localStorage.getItem("forge-drafts")).drafts["summit-hvac"].cards[risk.id];
  let fail;
  const commitThen = async (event) => {
    evaluateAnswer.mockReturnValueOnce(new Promise((_, reject) => { fail = reject; }));
    const { runId } = openDraft("summit-hvac");
    saveCard("summit-hvac", risk.id, { phase: "commit", text: ANSWER }, runId);
    renderWithProviders(
      <QuestionCard question={risk} index={0} onScore={() => {}} company={summit} draftKey="summit-hvac" />,
    );
    fireEvent.click(button("Reveal Answer"));
    if (event) fireEvent(window, new Event(event));
  };
  // A job left loading would be sent again here: give it an answer.
  afterEach(async () => {
    evaluateAnswer.mockResolvedValue(GRADE);
    await act(async () => { fireEvent(window, new Event("pageshow")); });
  });

  it.each(["beforeunload", "pagehide"])("stays pending after %s", async (event) => {
    await commitThen(event);
    await act(async () => fail(new TypeError("Failed to fetch")));
    expect(savedCard()).toMatchObject({ phase: "reveal", needsSelfScore: false });
  });

  it("is asked for again when the page comes back", async () => {
    await commitThen("pagehide");
    await act(async () => fail(new TypeError("Failed to fetch")));
    evaluateAnswer.mockResolvedValue(GRADE);
    await act(async () => { fireEvent(window, new Event("pageshow")); });
    expect(savedCard()).toMatchObject({ phase: "scored", selfScore: 4 });
  });

  it("is asked for again when the page never left", async () => {
    vi.useFakeTimers();
    await commitThen("beforeunload");
    await act(async () => fail(new TypeError("Failed to fetch")));
    evaluateAnswer.mockResolvedValue(GRADE);
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(savedCard()).toMatchObject({ phase: "scored", selfScore: 4 });
  });

  it("still fails when the server itself refused", async () => {
    await commitThen("pagehide");
    await act(async () => fail(new ApiError("Too many requests", 429)));
    expect(savedCard().needsSelfScore).toBe(true);
  });
});

describe("Value Bridge progress saved by an older version", () => {
  const [scenario] = BRIDGE_SCENARIOS;
  const seed = (record) =>
    localStorage.setItem("forge-bridge", JSON.stringify({ scenarios: { [scenario.id]: record } }));

  it("holds slider values to today's limits, and fills in unusable ones", () => {
    const { sliderRanges, assumptions } = scenario;
    seed({
      customAssumptions: { ...assumptions, debtPaydown: 99, multipleExpansion: -99, revenueCAGR: null },
      prediction: { moic: 3, score: 4 },
    });
    route("learn/bridge/:scenarioId", <BridgeCalculator />, `/learn/bridge/${scenario.id}`);
    expect(screen.getByLabelText("Debt Paydown")).toHaveAttribute("aria-valuetext", `$${sliderRanges.debtPaydown.max.toFixed(1)}M`);
    expect(screen.getByLabelText("Multiple Expansion")).toHaveValue(String(sliderRanges.multipleExpansion.min));
    expect(screen.getByLabelText("Revenue CAGR")).toHaveValue(String(assumptions.revenueCAGR));
  });

  it.each([5, 0])("counts an exercise scored %i before predictions existed", (exerciseScore) => {
    seed({ lastStudied: "2026-04-20T00:00:00Z", exerciseAttempted: true, exerciseScore });
    const { unmount } = renderWithProviders(<ModuleTiles />);
    expect(within(screen.getByRole("link", { name: /Value Bridge/ })).getByText("1 of 7 attempted")).toBeInTheDocument();
    unmount();
    renderWithProviders(<BridgeList />);
    expect(within(button(new RegExp(scenario.label.replace(/[()]/g, "\\$&")))).getByText("Attempted")).toBeInTheDocument();
  });
});

describe("focus after a press", () => {
  it("stays in the question box while Ask AI replies", async () => {
    let reply;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((_, reject) => { reply = reject; })));
    const Chat = () => {
      const [messages, setMessages] = useState([]);
      return (
        <ChatDrawer title="Summit" contextType="practice" subsection={{ id: "p", title: "Summit", blocks: [] }}
          messages={messages} setMessages={setMessages} getNoteText={() => ""} setNoteText={() => {}} completedIds={[]} onClose={() => {}} />
      );
    };
    renderWithProviders(<Chat />);
    const box = screen.getByLabelText("Your question");
    fireEvent.change(box, { target: { value: "Why?" } });
    press("Send");
    expect(box).toHaveFocus();
    expect(box).toBeEnabled();
    expect(box).toHaveAttribute("readonly");
    await act(async () => reply(new Error("down")));
    expect(box).not.toHaveAttribute("readonly");
    press("Retry");
    expect(box).toHaveFocus();
  });

  it("goes to the key insight in Compare", () => {
    route("learn/compare/:comparisonId", <ComparisonView />, "/learn/compare/customer-concentration");
    fireEvent.change(screen.getByLabelText(/Commit first/), { target: { value: "Contract length matters more than share." } });
    press("Reveal Key Insight");
    expect(screen.getByRole("group", { name: "Key insight" })).toHaveFocus();
  });

  it("goes to the first question after Start over in practice", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
    localStorage.setItem("forge-drafts", JSON.stringify({
      version: 1,
      drafts: { "summit-hvac": { runId: "old", startedAt: 1, updatedAt: 1, results: [], cards: { [risk.id]: { phase: "commit", text: ANSWER } } } },
    }));
    await act(async () => { route("practice/:companyId", <PracticeRoute />, "/practice/summit-hvac"); });
    expect(document.body).toHaveFocus();
    await act(async () => press("Start over"));
    await waitFor(() => expect(screen.getByRole("group", { name: /^Question \d/ })).toHaveFocus());
  });
});

describe("the same figure and suggestion everywhere", () => {
  it("shows Apex adjusted EBITDA to the cent in Consult", () => {
    route("consult/:companyId", <ConsultSession />, "/consult/apex-logistics");
    expect(screen.getByText("Adj. EBITDA").nextSibling).toHaveTextContent("$4.55M");
  });

  it("never counts more answers than a scenario has questions", () => {
    const [scenario] = SCENARIOS;
    localStorage.setItem("forge-data", JSON.stringify({
      version: 2,
      streak: { current: 0, lastDate: null },
      sessions: [{ date: "2026-04-01", companyId: scenario.id, duration: 5, questions: Array(6).fill({ type: "metric", score: 3 }) }],
    }));
    renderWithProviders(<PracticeList startPractice={() => {}} generatedCompanies={[]} />);
    const total = scenario.questions.length;
    expect(screen.getByText(new RegExp(`${total} of ${total} answered`))).toBeInTheDocument();
  });

  it("offers the same lesson on Home and in Learn", () => {
    const started = LEARN_INDEX.flatMap((s) => s.subsections).filter((l) => l.exerciseIds.length > 1)[2];
    localStorage.setItem("forge-learn-progress", JSON.stringify({
      completedExercises: [started.exerciseIds[0]], visitedSubsections: [],
    }));
    const Hub = () => <LearnHub learnProgress={useLearnProgress()} />;
    const { unmount } = renderWithProviders(<SmartHomeRecommendations />);
    expect(button(/Continue learning/)).toHaveTextContent(started.title);
    unmount();
    renderWithProviders(<Hub />);
    expect(screen.getByRole("link", { name: /Continue/ })).toHaveAttribute("href", `/learn/lesson/${started.id}`);
  });
});
