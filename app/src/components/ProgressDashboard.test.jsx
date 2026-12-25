// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import { renderWithProviders } from "../test/renderWithProviders";
import { COMPANIES } from "../data/companies";
import ProgressDashboard from "./ProgressDashboard";

function seedSessions(questions) {
  localStorage.setItem(
    "forge-data",
    JSON.stringify({
      version: 2,
      sessions: [
        {
          date: "2026-07-03",
          companyId: "summit-hvac",
          duration: 600,
          questions,
        },
      ],
      streak: { current: 3, lastDate: new Date().toLocaleDateString("en-CA") },
    })
  );
}

const q = (type, score, extra = {}) => ({
  type,
  score,
  delta: null,
  unit: null,
  atomId: null,
  atomType: null,
  feedback: null,
  timestamp: "2026-07-03T12:00:00.000Z",
  ...extra,
});

const stat = (label) => screen.getByText(label).parentElement;
const section = (title) => screen.getByRole("heading", { name: title }).closest("section");

describe("ProgressDashboard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders an empty state with a way to start, and the backup card", () => {
    renderWithProviders(<ProgressDashboard />);
    expect(stat("Answers scored")).toHaveTextContent("0");
    expect(screen.getByText("Beginner")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start your first case" })).toBeInTheDocument();
    expect(screen.queryByText("Focus Areas")).not.toBeInTheDocument();
    expect(screen.queryByText("Numeric accuracy")).not.toBeInTheDocument();
    expect(screen.queryByText("Past answers")).not.toBeInTheDocument();
    expect(screen.getByText("Back up your progress")).toBeInTheDocument();
  });

  it("computes stats from seeded sessions: totals, average, strong answers, streak", () => {
    seedSessions([q("metric", 5), q("metric", 4), q("risk", 2), q("risk", 1)]);
    renderWithProviders(<ProgressDashboard />);
    expect(stat("Answers scored")).toHaveTextContent("4");
    expect(stat("Average score")).toHaveTextContent("3.0");
    expect(stat("Strong answers")).toHaveTextContent("2");
    expect(stat("Day streak")).toHaveTextContent("3");
  });

  it("shows numeric accuracy from persisted deltas", () => {
    seedSessions([
      q("metric", 5, { delta: 0.5, unit: "%" }),
      q("metric", 4, { delta: -1.5, unit: "%" }),
      q("valuation", 1, { delta: 12, unit: "$M", band: "way_off" }),
      q("risk", 3),
    ]);
    renderWithProviders(<ProgressDashboard />);
    expect(stat("Numeric accuracy")).toHaveTextContent("2 of 3");
  });

  it("surfaces skills under 3.0 as focus areas, with a case to practice on", () => {
    seedSessions([q("metric", 5), q("risk", 2), q("risk", 1)]);
    renderWithProviders(<ProgressDashboard />);
    const focus = within(section("Focus Areas"));
    expect(focus.getByText("Risk Assessment")).toBeInTheDocument();
    expect(focus.getByText(/avg 1\.5\/5/)).toBeInTheDocument();
    expect(focus.getByRole("button", { name: /^Practice on/ })).toBeInTheDocument();
    expect(focus.queryByText("Metric Analysis")).not.toBeInTheDocument();
  });

  it("claims only what was practiced when nothing is under 3.0", () => {
    seedSessions([q("metric", 5), q("risk", 4), q("thesis", 3)]);
    renderWithProviders(<ProgressDashboard />);
    expect(within(section("Focus Areas")).getByText("No skill with two or more answers averages below 3.0.")).toBeInTheDocument();
  });

  it("lists consult, learn and quick screen by name, apart from the case skills", () => {
    seedSessions([
      q("process-decomposition", 4), q("lever", 3, { atomType: "lever" }), q("quick-screen", 5, { atomType: "quick-screen" }),
    ]);
    renderWithProviders(<ProgressDashboard />);
    const other = within(section("Quick Screen, Learn, Consult and deal exercises"));
    for (const label of ["Process Decomposition", "Value Levers", "Quick Screen"]) {
      expect(other.getByText(label)).toBeInTheDocument();
    }
  });

  it("files a Learn answer under Learn, not under the case skill it is typed as", () => {
    seedSessions([q("risk", 5, { atomType: "lever" }), q("risk", 5, { atomType: "lever" })]);
    renderWithProviders(<ProgressDashboard />);
    expect(within(section("Performance by Category")).getAllByText("None yet")).toHaveLength(6);
    expect(within(section("Quick Screen, Learn, Consult and deal exercises")).getByText("Value Levers")).toBeInTheDocument();
  });

  it("groups AI gaps that repeat", () => {
    const feedback = (gap) => ({ feedback: { strengths: [], gaps: [gap], suggestion: "" } });
    seedSessions([q("risk", 2, feedback("Ignored the top customer.")), q("thesis", 3, feedback("No view on concentration."))]);
    renderWithProviders(<ProgressDashboard />);
    const gaps = within(section("What the AI feedback keeps raising"));
    expect(gaps.getByText(/Customer concentration/)).toHaveTextContent("in 2 of 2 answers with gaps");
  });

  it("lets a past answer be read again with its feedback and the model answer", () => {
    const company = COMPANIES.find((c) => c.id === "summit-hvac");
    const question = company.questions.find((x) => x.type === "risk");
    seedSessions([
      q("metric", 4),
      q("risk", 3, {
        atomId: question.id, atomType: "company-question", answer: "The founder is the business.",
        feedback: { strengths: ["Found the key person."], gaps: ["No numbers."], suggestion: "Size it." },
      }),
    ]);
    renderWithProviders(<ProgressDashboard />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(question.q.slice(0, 30)) }));
    expect(screen.getByText("The founder is the business.")).toBeInTheDocument();
    expect(screen.getByText(/No numbers\./)).toBeInTheDocument();
    expect(screen.getByText(question.answer)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open this case" })).toBeInTheDocument();
  });
});
