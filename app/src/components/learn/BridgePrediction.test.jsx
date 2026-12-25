// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ScoringProvider } from "../../contexts/ScoringContext";
import BridgeCalculator from "./BridgeCalculator";
import { BRIDGE_SCENARIOS } from "../../data/valueBridge";

/** Render a scenario and lock in a MOIC guess, which opens the sliders and results. */
function renderDetail(scenarioId, { guess = "3" } = {}) {
  const view = renderScenario(scenarioId);
  const input = screen.queryByLabelText(/Plan-case MOIC/);
  if (input && guess) {
    fireEvent.change(input, { target: { value: guess } });
    fireEvent.click(screen.getByRole("button", { name: "Lock In and Reveal" }));
  }
  return view;
}


function renderScenario(scenarioId) {
  return render(
    <MemoryRouter initialEntries={[`/learn/bridge/${scenarioId}`]}>
      <Routes>
        <Route path="/learn/bridge/:scenarioId" element={<BridgeCalculator />} />
        <Route path="/practice/:companyId" element={<div>Practice page</div>} />
      </Routes>
    </MemoryRouter>,
    { wrapper: ScoringProvider },
  );
}

describe("Bridge prediction", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const answers = ["Return Decomposition", "Key Lesson", "Practice"];

  it("hides every result until a MOIC is committed", () => {
    renderDetail("services-platform", { guess: null });
    for (const heading of answers) expect(screen.queryByText(heading)).toBeNull();
    expect(screen.queryByLabelText("Revenue CAGR")).toBeNull();
    expect(document.body.textContent).not.toMatch(/2\.9\dx|roughly 2\.9x|about 2\.9x/);
  });

  it("records the guess as a graded bridge answer and reopens on return", () => {
    const { unmount } = renderDetail("services-platform", { guess: "4" });
    const { sessions } = JSON.parse(localStorage.getItem("forge-data"));
    expect(sessions).toHaveLength(1);
    expect(sessions[0].companyId).toBe("learn");
    expect(sessions[0].questions[0]).toMatchObject({
      atomId: "services-platform", atomType: "bridge", type: "valuation", unit: "x", band: "off", score: 2,
    });
    unmount();
    renderDetail("services-platform", { guess: null });
    for (const heading of answers) expect(screen.getByText(heading)).toBeInTheDocument();
  });
});
