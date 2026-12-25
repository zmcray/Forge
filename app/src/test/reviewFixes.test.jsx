// @vitest-environment jsdom
// Reproductions for the code review findings on drafts, runs and grading.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ScoringProvider } from "../contexts/ScoringContext";
import { OnboardingProvider } from "../contexts/OnboardingContext";
import QuestionCard from "../components/QuestionCard";
import ReviewScreen from "../components/ReviewScreen";
import DecompositionStage from "../components/consult/DecompositionStage";
import ErrorBoundary from "../components/ErrorBoundary";
import PracticeRoute from "../screens/PracticeRoute";
import { draftStore, openDraft } from "../utils/draftStore";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { MAX_ANSWER_LENGTH } from "../utils/answerLimits";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const LONG = "Customer concentration and owner dependence are the two biggest risks here.";
const HUGE = "x".repeat(MAX_ANSWER_LENGTH + 1);
const GRADE = { score: 4, strengths: [], gaps: [], suggestion: "" };
const NUMBER = "Enter your numeric answer...";
const RISK = { id: "summit-hvac-q9", type: "risk", q: "Risks?", answer: "a", hint: "h" };
const summit = COMPANIES.find((c) => c.id === "summit-hvac");
const operations = OPERATIONS_PROFILES["summit-hvac"].operations;
const iso = (days) => new Date(Date.now() + days * 86400000).toISOString();

const seedDrafts = (drafts) =>
  localStorage.setItem("forge-drafts", JSON.stringify({ version: 1, drafts }));
const draftWith = (cards, updatedAt = Date.now()) => ({
  runId: "r1", updatedAt, order: null, elapsed: 0, results: [], cards,
});
const storedDrafts = () => JSON.parse(localStorage.getItem("forge-drafts")).drafts;

function pendingGrade() {
  let resolve;
  evaluateAnswer.mockImplementation(() => new Promise((r) => (resolve = r)));
  return () => act(async () => resolve(GRADE));
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("stores", () => {
  it("adopts another tab's write when an update bails out", () => {
    const listener = vi.fn();
    const unsubscribe = draftStore.subscribe(listener);
    draftStore.getSnapshot();
    seedDrafts({ "summit-hvac": draftWith({}) });
    expect(openDraft("summit-hvac")?.runId).toBe("r1");
    expect(listener).toHaveBeenCalledTimes(1);
    openDraft("summit-hvac");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("works when reading storage is blocked", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const unsubscribe = draftStore.subscribe(() => {});
    const get = vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(openDraft("blocked-case")).not.toBeNull();
    get.mockRestore();
    unsubscribe();
  });
});

describe("error boundary", () => {
  it("offers Reload and Go home, and recovers on navigation", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Boom = () => {
      throw new Error("boom");
    };
    const view = render(<ErrorBoundary resetKey="/a"><Boom /></ErrorBoundary>);
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go home" })).toBeInTheDocument();
    view.rerender(<ErrorBoundary resetKey="/b"><p>fine</p></ErrorBoundary>);
    expect(screen.getByText("fine")).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});

function Back() {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/practice/summit-hvac")}>open</button>;
}
const openCase = () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <ScoringProvider>
        <OnboardingProvider>
          <Routes>
            <Route path="/" element={<Back />} />
            <Route path="/practice/:companyId" element={<PracticeRoute />} />
          </Routes>
        </OnboardingProvider>
      </ScoringProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText("open"));
  return storedDrafts()["summit-hvac"];
};
const allScored = () =>
  Object.fromEntries(summit.questions.map((q) => [q.id, { phase: "scored", selfScore: 4 }]));
const YESTERDAY = () => Date.now() - 86_400_000;

describe("re-entering a case", () => {
  it("shows the debrief when every question was scored, and keeps the run", () => {
    seedDrafts({ "summit-hvac": draftWith(allScored()) });
    expect(openCase().runId).toBe("r1");
    expect(screen.getByRole("dialog", { name: "Session summary" })).toBeInTheDocument();
  });

  it("starts a new run once the debrief was closed", () => {
    seedDrafts({ "summit-hvac": { ...draftWith(allScored()), closed: true } });
    expect(openCase().runId).not.toBe("r1");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps a run from an earlier day until the user starts over", () => {
    vi.stubGlobal("confirm", vi.fn(() => true));
    const [first] = summit.questions;
    seedDrafts({ "summit-hvac": draftWith({ [first.id]: { phase: "scored", selfScore: 4 } }, YESTERDAY()) });
    expect(openCase().runId).toBe("r1");
    expect(screen.getByText(/1 of 4 questions scored/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(storedDrafts()["summit-hvac"].runId).not.toBe("r1");
    expect(screen.queryByRole("button", { name: "Start over" })).toBeNull();
    expect(screen.queryByRole("button", { name: /scored 4 of 5/ })).toBeNull();
  });

  it.each([
    ["typed input", { phase: "commit", numeric: 12 }, YESTERDAY],
    ["an ungraded commit", { phase: "reveal", committedText: LONG }, YESTERDAY],
    ["a partial run from today", { phase: "scored" }, Date.now],
  ])("resumes %s", (_, card, when) => {
    evaluateAnswer.mockImplementation(() => new Promise(() => {}));
    seedDrafts({ "summit-hvac": draftWith({ [summit.questions[0].id]: card }, when()) });
    expect(openCase().runId).toBe("r1");
    expect(screen.getByRole("region", { name: "Analysis questions" })).toBeInTheDocument();
  });
});

const storedConsult = () => JSON.parse(localStorage.getItem("forge-consult"));

const stage = () =>
  render(
    <ScoringProvider>
      <DecompositionStage company={summit} operations={operations} onComplete={vi.fn()} />
    </ScoringProvider>,
  );

describe("answers over the grading limit", () => {
  it("cannot be committed from a question card", () => {
    render(<QuestionCard question={RISK} index={0} onScore={vi.fn()} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: HUGE } });
    expect(screen.getByRole("button", { name: "Reveal Answer" })).toBeDisabled();
    expect(screen.getByText(/Shorten it/)).toBeInTheDocument();
  });

  it("cannot be committed as a decomposition", () => {
    stage();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: HUGE } });
    expect(screen.getByRole("button", { name: /commit decomposition/i })).toBeDisabled();
    expect(screen.getByText(/Shorten it/)).toBeInTheDocument();
  });

  it("can be edited when already committed", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    evaluateAnswer.mockRejectedValue(new Error("too long"));
    seedDrafts({ "consult:summit-hvac": draftWith({ decompose: { phase: "revealed", text: HUGE } }) });
    draftStore.subscribe(() => {})(); // forget the last test's snapshot
    await act(async () => stage());
    fireEvent.click(screen.getByRole("button", { name: "Edit answer" }));
    expect(screen.getByRole("textbox").value).toBe(HUGE);
    expect(storedConsult().companies["summit-hvac"].committed).toBe(false);
  });
});

describe("review after leaving mid-grade", () => {
  it("offers Next when the grade lands on the return visit", async () => {
    const atom = {
      atomType: "company-question", ease: 2.5, interval: 1, nextDue: iso(-1), lastSeen: iso(-2),
      consecutiveFails: 0, history: [{ score: 4, timestamp: iso(-2) }],
    };
    localStorage.setItem(
      "forge-srs",
      JSON.stringify({ version: 1, atoms: { "summit-hvac-q4": atom }, lastProcessed: iso(-2) }),
    );
    const land = pendingGrade();
    const review = () =>
      render(<MemoryRouter><ScoringProvider><ReviewScreen /></ScoringProvider></MemoryRouter>);
    const first = review();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: LONG } });
    fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" }));
    first.unmount();
    review();
    await land();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/1 item reviewed/)).toBeInTheDocument();
  });
});

describe("the same case graded in two tabs", () => {
  const scoreElsewhere = (key, id, card) => seedDrafts({ [key]: draftWith({ [id]: card }) });

  it("does not record a question the other tab already scored", async () => {
    const land = pendingGrade();
    seedDrafts({ "summit-hvac": draftWith({}) });
    const onScore = vi.fn();
    render(<QuestionCard draftKey="summit-hvac" question={RISK} index={0} onScore={onScore} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: LONG } });
    fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" }));
    scoreElsewhere("summit-hvac", RISK.id, { phase: "scored", selfScore: 2, result: { ...GRADE, score: 2 } });
    await land();
    expect(onScore).not.toHaveBeenCalled();
    expect(screen.getByText("2/5 AI")).toBeInTheDocument();
  });

  it("takes a lock for the run while recording", async () => {
    const request = vi.fn(async (name, run) => run());
    Object.defineProperty(navigator, "locks", { value: { request }, configurable: true });
    const land = pendingGrade();
    seedDrafts({ "lock-case": draftWith({}) });
    draftStore.subscribe(() => {})(); // forget the last test's snapshot
    const onScore = vi.fn();
    render(<QuestionCard draftKey="lock-case" question={RISK} index={0} onScore={onScore} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: LONG } });
    fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" }));
    await land();
    delete navigator.locks;
    expect(request).toHaveBeenCalledWith(expect.stringContaining("lock-case/r1/"), expect.any(Function));
    expect(onScore).toHaveBeenCalledTimes(1);
  });

  it("does not record a decomposition the other tab already scored", async () => {
    const land = pendingGrade();
    stage();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: LONG } });
    fireEvent.click(screen.getByRole("button", { name: /commit decomposition/i }));
    const saved = storedConsult();
    saved.companies["summit-hvac"].result = GRADE;
    localStorage.setItem("forge-consult", JSON.stringify(saved));
    await land();
    expect(localStorage.getItem("forge-data")).toBeNull();
  });
});
