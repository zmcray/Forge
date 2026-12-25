// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "../test/renderWithProviders";
import { openQuestionWith } from "../test/practiceNav";
import PracticeRoute from "./PracticeRoute";
import { evaluateAnswer } from "../utils/evaluateAnswer";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const NUMBER = "Enter your numeric answer...";
const PROSE = /Write your analysis/;
const ANSWER = "Owner dependency and customer relationships are the main risks in this deal.";
const GRADE = { score: 2, strengths: ["Named it"], gaps: ["No sizing of the exposure"], suggestion: "Add numbers." };

const button = (name) => screen.getByRole("button", { name });
const jumps = () => screen.getAllByRole("button", { name: /^Go to question/ });
const stored = () => JSON.parse(localStorage.getItem("forge-data"));
const renderCase = (route = "/practice/summit-hvac") =>
  renderWithProviders(
    <Routes>
      <Route path="/" element={<p>home</p>} />
      <Route path="/practice/:companyId" element={<PracticeRoute />} />
    </Routes>,
    { route },
  );
function answerNumber(value, score) {
  fireEvent.change(openQuestionWith(NUMBER), { target: { value } });
  fireEvent.click(button("Reveal Answer"));
  fireEvent.click(button(score));
}
async function answerProse() {
  fireEvent.change(openQuestionWith(PROSE), { target: { value: ANSWER } });
  await act(async () => fireEvent.click(button("Reveal Answer")));
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
  vi.stubGlobal("confirm", vi.fn(() => true));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("one question in focus", () => {
  it("shows progress and moves by next, previous and direct jump", () => {
    renderCase();
    expect(screen.getAllByText(/^Question \d$/)).toHaveLength(1);
    expect(screen.getByText("1 of 4")).toBeInTheDocument();
    expect(button("Previous")).toBeDisabled();
    fireEvent.click(button("Next"));
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
    fireEvent.click(button("Previous"));
    fireEvent.click(jumps()[3]);
    expect(screen.getByText("Question 4")).toBeInTheDocument();
    expect(button("Finish and debrief")).toBeInTheDocument();
  });

  it("keeps drafts and marks each question's state when moving away", () => {
    renderCase();
    fireEvent.change(openQuestionWith(NUMBER), { target: { value: "7" } });
    const here = jumps().findIndex((b) => b.getAttribute("aria-current") === "step");
    fireEvent.click(jumps()[here === 0 ? 1 : 0]);
    expect(jumps()[here]).toHaveAccessibleName(/draft, not submitted/);
    fireEvent.click(jumps()[here]);
    expect(screen.getByPlaceholderText(NUMBER)).toHaveValue("7");
  });

  it("records a grade that arrives after moving to another question", async () => {
    let resolve;
    evaluateAnswer.mockImplementation(() => new Promise((r) => (resolve = r)));
    renderCase();
    await answerProse();
    expect(screen.getByRole("button", { name: /, grading$/ })).toBeInTheDocument();
    openQuestionWith(NUMBER);
    await act(async () => resolve(GRADE));
    fireEvent.click(screen.getByRole("button", { name: /scored 2 of 5/ }));
    expect(screen.getByText("No sizing of the exposure")).toBeInTheDocument();
    expect(stored().sessions[0].questions).toHaveLength(1);
  });

  it("asks for a self-score when grading failed after moving on", async () => {
    let reject;
    evaluateAnswer.mockImplementation(() => new Promise((_, r) => (reject = r)));
    renderCase();
    await answerProse();
    openQuestionWith(NUMBER);
    await act(async () => reject(new Error("down")));
    fireEvent.click(screen.getByRole("button", { name: /needs your score/ }));
    expect(screen.getByText("Check whether you covered these")).toBeInTheDocument();
    fireEvent.click(button("3"));
    expect(stored().sessions[0].questions[0].score).toBe(3);
  });

  it("scores with a digit key straight after moving, without a click", () => {
    renderCase();
    fireEvent.change(openQuestionWith(NUMBER), { target: { value: "7" } });
    fireEvent.click(button("Reveal Answer"));
    fireEvent.keyDown(document.body, { key: "4" });
    expect(stored().sessions[0].questions[0].score).toBe(4);
  });

  it("opens the statements from any question and closes on Escape", () => {
    renderCase();
    fireEvent.click(button("Statements"));
    const sheet = screen.getByRole("dialog", { name: "Statements" });
    fireEvent.click(within(sheet).getByRole("button", { name: "Key metrics" }));
    expect(within(sheet).getByText("Adj. EBITDA Margin")).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("1 of 4")).toBeInTheDocument();
  });
});

describe("the debrief", () => {
  it("covers every question and holds back the model answer of unanswered ones", async () => {
    evaluateAnswer.mockResolvedValue(GRADE);
    renderCase();
    await answerProse();
    answerNumber("40", "5");
    fireEvent.click(button("Finish"));
    const debrief = screen.getByRole("dialog", { name: "Session summary" });
    expect(within(debrief).getAllByRole("listitem").filter((li) => li.querySelector("details"))).toHaveLength(4);
    expect(within(debrief).getByText("No sizing of the exposure")).toBeInTheDocument();
    expect(within(debrief).getByText("Way Off")).toBeInTheDocument();
    expect(within(debrief).getAllByText("Not answered")).toHaveLength(2);
    expect(within(debrief).getAllByText("Model Answer")).toHaveLength(2);
    expect(within(debrief).queryByText(/Minutes?$/)).not.toBeInTheDocument();
  });

  it("opens for an answer still being graded, and fills in when it lands", async () => {
    let resolve;
    evaluateAnswer.mockImplementation(() => new Promise((r) => (resolve = r)));
    renderCase();
    await answerProse();
    fireEvent.click(button("Finish"));
    expect(screen.getByText(/still being graded/)).toBeInTheDocument();
    await act(async () => resolve(GRADE));
    expect(screen.getByText("No sizing of the exposure")).toBeInTheDocument();
  });

  it("retries only the misses, as practice, and keeps the first score", () => {
    renderCase();
    answerNumber("40", "1");
    fireEvent.click(button("Finish"));
    fireEvent.click(button(/Retry the miss/));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("1 of 1")).toBeInTheDocument();
    answerNumber("40", "4");
    fireEvent.click(button("Finish"));
    expect(screen.getByText("First try 1/5")).toBeInTheDocument();
    expect(stored().sessions[0].questions).toHaveLength(1);
    expect(stored().sessions[0].retries).toHaveLength(1);
  });

  it("goes back to an unanswered question", () => {
    renderCase();
    answerNumber("40", "1");
    fireEvent.click(button("Finish"));
    fireEvent.click(screen.getAllByRole("button", { name: "Go back and answer it" })[0]);
    expect(button("Reveal Answer")).toBeInTheDocument();
    expect(screen.getByText(/of 4$/)).toBeInTheDocument();
  });

  it("starts the recommended next case with a clean draft", async () => {
    renderCase();
    answerNumber("40", "1");
    fireEvent.click(button("Finish"));
    fireEvent.click(button(/^Next case/));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // Weakest type is a numeric one; the easiest untried case that asks it.
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveTextContent("Summit Mechanical Services");
    expect(JSON.parse(localStorage.getItem("forge-drafts")).drafts["summit-hvac"]).toBeUndefined();
  });
});
