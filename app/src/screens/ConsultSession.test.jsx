// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent, cleanup } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import { renderWithProviders } from "../test/renderWithProviders";
import ConsultSession from "./ConsultSession";
import ConsultScreen from "./ConsultScreen";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { computeIdealTop3 } from "../utils/rankingScore";
import { resetSaveFailure } from "../utils/storage";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));
import { evaluateAnswer } from "../utils/evaluateAnswer";

const profile = OPERATIONS_PROFILES["summit-hvac"];
const opName = (id) => profile.operations.find((op) => op.id === id).name;
const ANSWER = "Dispatch, field service, estimating, procurement, and back office AR/AP.";
const GRADE = { score: 4, strengths: [], gaps: [], suggestion: "" };

const render = (route = "/consult/summit-hvac") =>
  renderWithProviders(
    <Routes>
      <Route path="consult" element={<ConsultScreen />} />
      <Route path="consult/:companyId" element={<ConsultSession />} />
    </Routes>,
    { route },
  );
const reload = (route) => {
  cleanup();
  return render(route);
};
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const commitMap = () => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: ANSWER } });
  click(/commit decomposition/i);
};
const rank = (ids) => {
  for (const id of ids) click(new RegExp(`${opName(id)}.*FTEs`));
  click(/commit ranking/i);
};
const ideal = computeIdealTop3(profile.aiOpportunities);
const scores = () => JSON.parse(localStorage.getItem("forge-data")).sessions[0];

describe("consult exercise", () => {
  beforeEach(() => {
    localStorage.clear();
    resetSaveFailure();
    vi.clearAllMocks();
    evaluateAnswer.mockResolvedValue(GRADE);
  });

  it("resumes the step and picks after a reload", () => {
    render();
    commitMap();
    click(/continue to opportunity ranking/i);
    click(new RegExp(`${opName("procurement")}.*FTEs`));
    reload();
    expect(screen.getByRole("button", { name: /commit ranking/i })).toHaveTextContent("1/3");
  });

  it("shows status and scores on the card and reopens a finished exercise", async () => {
    render();
    commitMap();
    await screen.findByText("AI Assessment");
    click(/continue to opportunity ranking/i);
    rank(ideal);
    reload("/consult");
    const card = screen.getByRole("button", { name: /summit mechanical/i });
    expect(card).toHaveTextContent("Finished");
    expect(card).toHaveTextContent("Map 4/5");
    expect(card).toHaveTextContent("Ranking 5/5");
    fireEvent.click(card);
    expect(screen.getByText("Model ranking")).toBeInTheDocument();
    click(/1\. map the operations/i);
    expect(screen.getByText(ANSWER)).toBeInTheDocument();
    expect(evaluateAnswer).toHaveBeenCalledTimes(1);
    expect(scores().questions).toHaveLength(2);
  });

  it("scores a restarted run as a retry", async () => {
    render();
    commitMap();
    await screen.findByText("AI Assessment");
    click(/continue to opportunity ranking/i);
    rank(ideal);
    click(/restart exercise/i);
    click(/yes, restart/i);
    expect(screen.getByRole("textbox").value).toBe("");
    commitMap();
    await screen.findByText("AI Assessment");
    click(/continue to opportunity ranking/i);
    rank(ideal);
    expect(scores().questions).toHaveLength(2);
    expect(scores().retries.map((q) => q.type)).toEqual(["process-decomposition", "opportunity-ranking"]);
  });

  it("retries a failed AI grade without losing the answer", async () => {
    evaluateAnswer.mockRejectedValueOnce(new Error("down"));
    render();
    commitMap();
    fireEvent.click(await screen.findByRole("button", { name: /retry ai grade/i }));
    await screen.findByText("AI Assessment");
    expect(screen.getByText(ANSWER)).toBeInTheDocument();
    expect(scores().questions[0]).toMatchObject({ score: 4, answer: ANSWER });
  });

  it("explains why a wrong pick lost", () => {
    render();
    commitMap();
    click(/continue to opportunity ranking/i);
    rank([ideal[0], ideal[1], "procurement"]);
    expect(screen.getByText(/^Procurement & Inventory \(\$0\.\d\dM weighted\) lost to/)).toBeInTheDocument();
  });

  it("links to the practice case", () => {
    render();
    expect(screen.getByRole("link", { name: /practice case/i })).toHaveAttribute("href", "/practice/summit-hvac");
  });

  it("keeps keyboard focus on a moved pick", () => {
    render();
    commitMap();
    click(/continue to opportunity ranking/i);
    for (const id of ideal) click(new RegExp(`${opName(id)}.*FTEs`));
    const up = screen.getByRole("button", { name: `Move ${opName(ideal[1])} up` });
    up.focus();
    fireEvent.click(up);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: `Move ${opName(ideal[1])} up` }));
  });
});
