// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, fireEvent, act, cleanup } from "@testing-library/react";
import { renderWithProviders } from "../test/renderWithProviders";
import { COMPANIES } from "../data/companies";
import { QUICK_SCREENS, VERDICT_LABELS } from "../data/quickScreen";
import { SRS_STORAGE_KEY } from "../hooks/srsStore";
import HomeScreen from "../screens/HomeScreen";
import QuickFireScreen from "./QuickFireScreen";

const DECISION_VALUES = ["go", "depends", "no-go"];

describe("QuickFireScreen", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const button = (name) => screen.getByRole("button", { name });
  const submitButton = () => button("Submit Decision");
  const saved = () =>
    JSON.parse(localStorage.getItem("forge-data")).sessions.flatMap((s) => s.questions.map((q) => ({ ...q, companyId: s.companyId })));
  // The queue is shuffled, so read the company off the screen.
  const current = () => COMPANIES.find((c) => screen.queryByRole("heading", { name: c.name }));

  function start(name = "Screen 5 companies") {
    renderWithProviders(<QuickFireScreen />);
    fireEvent.click(button(name));
  }

  function commitDecision(decision = "Go", reasoning = "Strong margins and recurring revenue.") {
    fireEvent.click(button(decision));
    fireEvent.change(screen.getByLabelText("Your reason"), { target: { value: reasoning } });
  }

  it("does not start the clock until a round is chosen", () => {
    renderWithProviders(<QuickFireScreen />);
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    fireEvent.click(button(`Screen all ${COMPANIES.length}`));
    expect(screen.getByText(`Company 1 of ${COMPANIES.length}`)).toBeInTheDocument();
  });

  it("counts down from 1:00 and flags expiry", () => {
    start();
    expect(screen.getByRole("timer")).toHaveTextContent("1:00");

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("0:59");

    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole("timer")).toHaveTextContent("0:00");
    expect(screen.getByText(/Time's up!/)).toBeInTheDocument();
  });

  it("requires both a decision and >=10 chars of reasoning to submit", () => {
    start();
    expect(submitButton()).toBeDisabled();
    commitDecision("Go", "too short"); // 9 chars
    expect(submitButton()).toBeDisabled();
    commitDecision("Go", "         .         "); // spaces are not a reason
    expect(submitButton()).toBeDisabled();
    commitDecision("Go", "long enough reasoning");
    expect(submitButton()).toBeEnabled();
  });

  it("shows the verdict, its numbers, what flips it, the flags and the user's reason", () => {
    start();
    const company = current();
    commitDecision("No-go", "Customer concentration is too high for me.");
    fireEvent.click(submitButton());

    const { rationale, numbers, flips } = QUICK_SCREENS[company.id];
    expect(screen.getByText(rationale)).toBeInTheDocument();
    for (const { label, note } of numbers) {
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByText(note)).toBeInTheDocument();
    }
    expect(screen.getByText(flips)).toBeInTheDocument();
    expect(screen.getByText("Red flags")).toBeInTheDocument();
    expect(screen.getByText("Green flags")).toBeInTheDocument();
    expect(screen.getByText(/Customer concentration is too high/)).toBeInTheDocument();
  });

  it("saves each decision as its own quick-screen record, outside review and case attempts", () => {
    start();
    const company = current();
    const { verdict } = QUICK_SCREENS[company.id];
    commitDecision(VERDICT_LABELS[verdict], "Matches the deciding numbers.");
    fireEvent.click(submitButton());

    expect(saved()).toEqual([
      expect.objectContaining({
        companyId: "quickfire", type: "quick-screen", atomType: "quick-screen", score: 5,
        atomId: `quick-${company.id}`, answer: `${VERDICT_LABELS[verdict]}. Matches the deciding numbers.`,
      }),
    ]);

    // Home drives review scheduling: nothing may be queued from a screen.
    renderWithProviders(<HomeScreen startPractice={vi.fn()} generatedCompanies={[]} />);
    expect(JSON.parse(localStorage.getItem(SRS_STORAGE_KEY) ?? '{"atoms":{}}').atoms).toEqual({});
    expect(screen.queryByText(/, avg/)).not.toBeInTheDocument();
  });

  it("records a repeat as practice, because the verdict was already shown", () => {
    renderWithProviders(<QuickFireScreen />);
    fireEvent.click(button(`Screen all ${COMPANIES.length}`));
    const company = current();
    commitDecision();
    fireEvent.click(submitButton());
    cleanup();
    localStorage.removeItem("forge-quickscreen");
    renderWithProviders(<QuickFireScreen />);
    fireEvent.click(button(`Screen all ${COMPANIES.length}`));
    while (current() !== company) {
      commitDecision();
      fireEvent.click(submitButton());
      fireEvent.click(button("Next Company"));
    }
    commitDecision();
    fireEvent.click(submitButton());
    expect(saved().filter((q) => q.atomId === `quick-${company.id}`)).toHaveLength(1);
    const { sessions } = JSON.parse(localStorage.getItem("forge-data"));
    expect(sessions[0].retries).toEqual([expect.objectContaining({ atomId: `quick-${company.id}`, retry: true })]);
  });

  it("offers to continue a round after a reload, and forgets it once done", () => {
    start();
    const first = current();
    commitDecision();
    fireEvent.click(submitButton());
    cleanup(); // reload on the verdict
    renderWithProviders(<QuickFireScreen />);
    expect(screen.getByText(/stopped after 1 of 5 companies/)).toBeInTheDocument();
    fireEvent.click(button("Continue your round"));
    expect(screen.getByText("Company 2 of 5")).toBeInTheDocument();
    expect(current()).not.toBe(first);
    for (let i = 1; i < 5; i++) {
      commitDecision();
      fireEvent.click(submitButton());
      fireEvent.click(button(i === 4 ? "See Results" : "Next Company"));
    }
    expect(screen.getByText("Quick Screen Complete")).toBeInTheDocument();
    cleanup();
    renderWithProviders(<QuickFireScreen />);
    expect(screen.queryByRole("button", { name: "Continue your round" })).not.toBeInTheDocument();
  });

  it("ignores a stored round it cannot continue", () => {
    localStorage.setItem("forge-quickscreen", JSON.stringify({ queue: ["gone"], results: [null] }));
    renderWithProviders(<QuickFireScreen />);
    expect(screen.queryByRole("button", { name: "Continue your round" })).not.toBeInTheDocument();
  });

  it("resets the timer per company and reports the agreement rate", () => {
    start();
    let agreed = 0;
    for (let i = 0; i < 5; i++) {
      expect(screen.getByText(`Company ${i + 1} of 5`)).toBeInTheDocument();
      expect(screen.getByRole("timer")).toHaveTextContent("1:00");
      act(() => vi.advanceTimersByTime(61000));
      const { verdict } = QUICK_SCREENS[current().id];
      const decision = i < 2 ? verdict : DECISION_VALUES.find((d) => d !== verdict);
      agreed += decision === verdict ? 1 : 0;
      commitDecision(VERDICT_LABELS[decision], `Reasoning for company number ${i + 1}.`);
      fireEvent.click(submitButton());
      fireEvent.click(button(i === 4 ? "See Results" : "Next Company"));
    }

    expect(agreed).toBe(2);
    expect(screen.getByText("Quick Screen Complete")).toBeInTheDocument();
    expect(screen.getByText("2 of 5")).toBeInTheDocument();
    expect(screen.getByText(/\(40%\)/)).toBeInTheDocument();
    expect(screen.getByText("Reasoning for company number 5.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Open the .* case$/ })).toBeInTheDocument();
    expect(saved()).toHaveLength(5);

    fireEvent.click(button("Screen again"));
    expect(button("Screen 5 companies")).toBeInTheDocument();
  });
});
