// @vitest-environment jsdom
// Keyboard focus follows the content when a press removes the button, and
// internal names stay off the screen.
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import QuestionCard from "../components/QuestionCard";
import QuickFireScreen from "../components/QuickFireScreen";
import ReviewScreen from "../components/ReviewScreen";
import LearnModule from "../components/learn/LearnModule";
import { COMPANIES } from "../data/companies";
import { PLAYBOOKS } from "../data/playbooks";
import { SCENARIOS } from "../data/scenarios";
import ConsultSession from "../screens/ConsultSession";
import { mergeScenario } from "../utils/scenarios";
import { withQuestionIds } from "../utils/questionIds";
import { ScoringProvider } from "../contexts/ScoringContext";
import { renderWithProviders } from "./renderWithProviders";

const summit = COMPANIES.find((c) => c.id === "summit-hvac");
const numeric = summit.questions.find((q) => q.expected);
const button = (name) => screen.getByRole("button", { name });
/** Press like a keyboard user: focus first, so removing the button loses it. */
const press = (name) => {
  button(name).focus();
  fireEvent.click(button(name));
};
const DAY = 86_400_000;
const seedDue = (atoms) => {
  const at = (days) => new Date(Date.now() + days * DAY).toISOString();
  localStorage.setItem("forge-srs", JSON.stringify({
    version: 1,
    lastProcessed: at(-2),
    atoms: Object.fromEntries(Object.entries(atoms).map(([id, atomType]) => [id, {
      atomType, ease: 2.5, interval: 1, nextDue: at(-1), lastSeen: at(-2),
      consecutiveFails: 0, history: [{ score: 4, timestamp: at(-2) }],
    }])),
  }));
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("focus after a press", () => {
  it("goes to the hint, the result, the scored result, then the question on a retry", () => {
    renderWithProviders(<QuestionCard question={numeric} index={0} onScore={() => {}} company={summit} />);
    expect(document.body).toHaveFocus();
    press("Show Hint");
    expect(document.activeElement).toHaveTextContent(numeric.hint);
    fireEvent.change(document.querySelector("[data-numeric-answer]"), { target: { value: "5" } });
    press("Reveal Answer");
    expect(screen.getByRole("group", { name: "Result" })).toHaveFocus();
    press("3");
    expect(screen.getByRole("group", { name: "Result, scored 3 of 5" })).toHaveFocus();
    press("Try Again");
    expect(screen.getByText(numeric.q)).toHaveFocus();
  });

  it("goes to the verdict, and to the next company, in Quick Screen", () => {
    renderWithProviders(<QuickFireScreen />);
    expect(document.body).toHaveFocus();
    press("Screen 5 companies");
    expect(document.activeElement).toHaveAccessibleName(/company 1 of 5/);
    fireEvent.click(button("Go"));
    fireEvent.change(screen.getByLabelText("Your reason"), { target: { value: "Growing and fairly priced" } });
    press("Submit Decision");
    expect(document.activeElement).toHaveAccessibleName(/^Verdict on/);
    press("Next Company");
    expect(document.activeElement).toHaveAccessibleName(/company 2 of 5/);
  });

  it("goes to the next item, then the closing message, in Review", () => {
    seedDue({ "ebitda-add-backs": "concept", "summit-hvac-q1": "company-question" });
    renderWithProviders(<ReviewScreen />);
    expect(document.body).toHaveFocus();
    press("Good");
    expect(screen.getByRole("heading", { name: summit.name })).toHaveFocus();
    fireEvent.change(screen.getByRole("textbox", { name: /Show your work/ }), { target: { value: "work" } });
    fireEvent.change(document.querySelector("[data-numeric-answer]"), { target: { value: "5" } });
    press("Reveal Answer");
    press("4");
    press("Next");
    expect(screen.getByText("Nice. 2 items reviewed.")).toHaveFocus();
  });

  it("goes to the first step after a Consult restart", () => {
    localStorage.setItem("forge-consult", JSON.stringify({
      companies: { "summit-hvac": { stage: "rank", committed: true, text: "x", picks: [], rankScore: 3 } },
    }));
    renderWithProviders(
      <Routes><Route path="consult/:companyId" element={<ConsultSession />} /></Routes>,
      { route: "/consult/summit-hvac" },
    );
    press("Restart exercise");
    press("Keep it");
    expect(button("Restart exercise")).toHaveFocus();
    press("Restart exercise");
    press("Yes, restart");
    expect(screen.getByRole("group", { name: "1. Map the operations" })).toHaveFocus();
  });

  it("goes to the lesson heading when a lesson is opened, not on first load", () => {
    window.scrollTo = vi.fn();
    renderWithProviders(<LearnModule />, { route: "/learn" });
    expect(document.body).toHaveFocus();
    const link = screen.getAllByRole("link", { name: /1A\. Gross Margin/ })[0];
    link.focus();
    fireEvent.click(link);
    expect(screen.getByRole("heading", { level: 2, name: /1A\. Gross Margin/ })).toHaveFocus();
  });
});

describe("Review names the case", () => {
  it("shows the company, its industry, and its statements", () => {
    seedDue({ "summit-hvac-q1": "company-question" });
    renderWithProviders(<ReviewScreen />);
    expect(screen.getByRole("heading", { name: summit.name })).toBeInTheDocument();
    expect(screen.getByText(summit.industry)).toBeInTheDocument();
    fireEvent.click(button("Statements"));
    const sheet = screen.getByRole("dialog", { name: "Statements" });
    expect(within(sheet).getByText("Cost of Goods Sold")).toBeInTheDocument();
  });

  it("shows the scenario name", () => {
    const scenario = SCENARIOS[0];
    const base = COMPANIES.find((c) => c.id === scenario.companyId);
    const { questions } = withQuestionIds(mergeScenario(base, scenario));
    seedDue({ [questions[0].id]: "company-question" });
    renderWithProviders(<ReviewScreen />);
    expect(screen.getByText(`Scenario: ${scenario.name}`)).toBeInTheDocument();
  });

  it("opens a case question without updating another component mid-render", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    seedDue({ "summit-hvac-q1": "company-question" });
    render(
      <StrictMode>
        <MemoryRouter><ScoringProvider><ReviewScreen /></ScoringProvider></MemoryRouter>
      </StrictMode>,
    );
    expect(button("Reveal Answer")).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
  });
});

describe("internal names stay off the screen", () => {
  const INTERNAL = /\batoms?\b|\binterval|stage ?2|wedge|-init-\d|\binit-\d/i;

  it("in Review, whatever is due and when it is clear", () => {
    renderWithProviders(<ReviewScreen />);
    expect(document.body.textContent).not.toMatch(INTERNAL);
    cleanup();
    for (const [id, type, label] of [
      ["stage2-rank-summit-hvac", "opportunity-ranking", "AI Opportunity Ranking"],
      ["summit-hvac-playbook", "playbook", "Playbooks"],
    ]) {
      seedDue({ [id]: type });
      renderWithProviders(<ReviewScreen />);
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(document.body.textContent).not.toMatch(INTERNAL);
      cleanup();
    }
  });

  it.each(PLAYBOOKS.map((p) => p.id))("on the %s page", (id) => {
    window.scrollTo = vi.fn();
    renderWithProviders(
      <Routes><Route path="/learn/playbooks/:playbookId" element={<LearnModule />} /></Routes>,
      { route: `/learn/playbooks/${id}` },
    );
    expect(document.body.textContent).toContain("Depends on");
    expect(document.body.textContent).not.toMatch(INTERNAL);
  });
});
