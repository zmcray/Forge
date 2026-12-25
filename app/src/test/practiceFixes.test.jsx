// @vitest-environment jsdom
// Reproductions for lost grades, lost runs and answers recorded twice.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, cleanup, fireEvent, renderHook, screen, waitFor } from "@testing-library/react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { renderWithProviders } from "./renderWithProviders";
import { openQuestionWith } from "./practiceNav";
import App from "../App";
import QuestionCard from "../components/QuestionCard";
import RankingStage from "../components/consult/RankingStage";
import { ScoringProvider } from "../contexts/ScoringContext";
import useLearnAttempt from "../hooks/useLearnAttempt";
import PracticeRoute from "../screens/PracticeRoute";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { getGeneration, dismissGeneration } from "../utils/generationRunner";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const ANSWER = "Owner dependency and customer relationships are the main risks in this deal.";
const GRADE = { score: 2, strengths: [], gaps: ["No sizing"], suggestion: "" };
const summit = COMPANIES.find((c) => c.id === "summit-hvac");
const isProse = (q) => ["risk", "diagnostic", "thesis"].includes(q.type);
const prose = summit.questions.filter(isProse);
const numeric = summit.questions.find((q) => !isProse(q));
const reveal = { phase: "reveal", text: ANSWER, committedText: ANSWER };

const button = (name) => screen.getByRole("button", { name });
const scores = () => JSON.parse(localStorage.getItem("forge-data"))?.sessions.flatMap((s) => s.questions) ?? [];
const drafts = () => JSON.parse(localStorage.getItem("forge-drafts")).drafts;
// Each test uses its own run id: grade jobs live as long as the module does.
let run = 0;
const seedRun = (cards, extra) =>
  localStorage.setItem("forge-drafts", JSON.stringify({
    version: 1,
    drafts: { "summit-hvac": { runId: `run-${++run}`, updatedAt: Date.now(), elapsed: 60, results: [], cards, ...extra } },
  }));
const Home = () => {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/practice/summit-hvac")}>open case</button>;
};
const renderCase = () =>
  renderWithProviders(
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/practice/:companyId" element={<PracticeRoute />} />
    </Routes>,
    { route: "/practice/summit-hvac" },
  );

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  dismissGeneration();
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
  vi.stubGlobal("confirm", vi.fn(() => true));
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a grade in flight at reload", () => {
  it("is asked for again for every answer, not only the question on screen", async () => {
    evaluateAnswer.mockResolvedValue(GRADE);
    seedRun({ [prose[0].id]: reveal }, { current: numeric.id });
    await act(async () => renderCase());
    expect(evaluateAnswer).toHaveBeenCalledTimes(1);
    expect(scores()).toEqual([expect.objectContaining({ atomId: prose[0].id, score: 2, answer: ANSWER })]);
    expect(button(/scored 2 of 5/)).toBeInTheDocument();
  });

  it("is asked for once when its card is on screen too", async () => {
    evaluateAnswer.mockResolvedValue(GRADE);
    seedRun({ [prose[0].id]: reveal }, { current: prose[0].id });
    await act(async () => renderCase());
    expect(evaluateAnswer).toHaveBeenCalledTimes(1);
    expect(scores()).toHaveLength(1);
  });

  it("survives closing the debrief: the run is kept until the grade lands", async () => {
    let land;
    evaluateAnswer.mockImplementation(() => new Promise((r) => (land = r)));
    seedRun({ [prose[0].id]: reveal }, { finished: true });
    renderCase();
    expect(screen.getByText(/still being graded/)).toBeInTheDocument();
    fireEvent.click(button("Back to dashboard"));
    expect(drafts()["summit-hvac"].cards[prose[0].id].phase).toBe("reveal");
    await act(async () => land(GRADE));
    expect(scores()).toHaveLength(1);
    fireEvent.click(button("open case"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(drafts()["summit-hvac"].cards).toEqual({});
  });

  it("asks before the debrief closes on an answer with no score", async () => {
    window.confirm.mockReturnValue(false);
    seedRun({ [numeric.id]: { phase: "reveal", committedNumeric: 4, needsSelfScore: true } }, { finished: true });
    renderCase();
    fireEvent.click(button("Back to dashboard"));
    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/1 answer has no score yet/));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("a reload inside the debrief", () => {
  it("returns to the debrief even with questions left", async () => {
    renderCase();
    fireEvent.change(openQuestionWith("Enter your numeric answer..."), { target: { value: "40" } });
    fireEvent.click(button("Reveal Answer"));
    fireEvent.click(button("4"));
    fireEvent.click(button("Finish"));
    cleanup();
    renderCase();
    expect(screen.getByRole("dialog", { name: "Session summary" })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Go back and answer it" })[0]);
    cleanup();
    renderCase();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("the same answer open in two tabs", () => {
  const storeElsewhere = (key, id, card) => {
    const all = drafts();
    all[key].cards[id] = card;
    localStorage.setItem("forge-drafts", JSON.stringify({ version: 1, drafts: all }));
  };

  it("counts a self-score once", () => {
    const onScore = vi.fn();
    seedRun({ [numeric.id]: { phase: "reveal", committedNumeric: 4, needsSelfScore: true } });
    renderWithProviders(<QuestionCard draftKey="summit-hvac" question={numeric} index={0} onScore={onScore} />);
    storeElsewhere("summit-hvac", numeric.id, { phase: "scored", selfScore: 5, committedNumeric: 4 });
    fireEvent.click(button("2"));
    expect(onScore).not.toHaveBeenCalled();
    expect(screen.getByText("5/5")).toBeInTheDocument();
  });

  const learn = (options) =>
    renderHook(() => useLearnAttempt({ atomId: "atom", atomType: "lever", questionType: "metric", ...options }), {
      wrapper: ScoringProvider,
    }).result;

  it("counts a numeric Learn answer once", () => {
    const result = learn({ expected: { value: 10, unit: "%" } });
    act(() => result.current.update({ text: "", numeric: 10 }));
    storeElsewhere("learn", "atom", { phase: "scored", selfScore: 1, committedNumeric: 50 });
    act(() => result.current.commit());
    expect(scores()).toHaveLength(0);
    expect(result.current).toMatchObject({ phase: "scored", selfScore: 1 });
  });

  it("counts a self-scored Learn answer once", () => {
    const result = learn({});
    act(() => result.current.update({ text: ANSWER }));
    act(() => result.current.commit());
    storeElsewhere("learn", "atom", { phase: "scored", selfScore: 1 });
    act(() => result.current.selfGrade(5));
    expect(scores()).toHaveLength(0);
    expect(result.current.selfScore).toBe(1);
  });

  it("counts a ranking once", () => {
    const { operations, aiOpportunities, implementationContext } = OPERATIONS_PROFILES["summit-hvac"];
    const picks = Object.keys(aiOpportunities).slice(0, 3);
    const record = (extra) =>
      localStorage.setItem("forge-consult", JSON.stringify({ companies: { "summit-hvac": { stage: "rank", picks, ...extra } } }));
    record({});
    renderWithProviders(
      <RankingStage company={summit} {...{ operations, aiOpportunities, implementationContext }} />,
    );
    record({ rankScore: 3 });
    fireEvent.click(button(/commit ranking/i));
    expect(scores()).toHaveLength(0);
    expect(screen.getByText("Model ranking")).toBeInTheDocument();
  });
});

describe("generating a case", () => {
  const generated = { ...summit, id: "generated-bg-1", name: "Background Co", _generated: true };
  beforeEach(() => {
    localStorage.setItem("forge-onboarding", JSON.stringify({ introCompleted: true, softGateBypasses: [] }));
  });
  const leaveWhileGenerating = async (settle) => {
    let respond;
    fetch.mockImplementation((url, options) => {
      if (url !== "/api/generate") return Promise.resolve({ ok: true });
      return new Promise((resolve, reject) => {
        respond = resolve;
        options.signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });
    });
    renderWithProviders(<App />, { route: "/practice" });
    fireEvent.click(button("Generate a new case"));
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: /Progress/ })[0]));
    await screen.findByText("Answers scored");
    await act(async () => respond(settle));
  };

  it("carries on after leaving Practice, saves the case and says it is ready", async () => {
    await leaveWhileGenerating({ ok: true, json: async () => generated });
    expect(await screen.findByText("Background Co is ready")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("forge-generated")).companies[0].id).toBe("generated-bg-1");
    fireEvent.click(button("Open the new case"));
    expect(await screen.findByRole("heading", { name: "Background Co" })).toBeInTheDocument();
    await waitFor(() => expect(getGeneration().status).toBe("idle"));
  });

  it("says so when it failed", async () => {
    await leaveWhileGenerating({ ok: false, status: 502, json: async () => ({ error: "upstream" }) });
    expect(await screen.findByText("The new case could not be generated")).toBeInTheDocument();
    fireEvent.click(button("Go to Practice"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Generation failed, try again.");
  });
});
