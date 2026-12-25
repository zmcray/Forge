// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
// SessionSummary hosts ReviewPill (MCR-102), which needs ScoringProvider + router.
import { renderWithProviders as render } from "../test/renderWithProviders";
import SessionSummary from "./SessionSummary";

const company = { name: "Summit Mechanical Services", industry: "HVAC" };
const questions = [
  { type: "metric", score: 4, delta: 1.2 },
  { type: "risk", score: 3, delta: null },
];

describe("SessionSummary", () => {
  it("renders as a modal dialog", () => {
    render(
      <SessionSummary company={company} questions={questions} elapsedMinutes={12} onClose={vi.fn()} />
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText("Session Summary")).toBeInTheDocument();
  });

  it("reports numeric accuracy as a count, not a blended average", () => {
    const mixed = [
      { type: "metric", score: 5, delta: 0, unit: "days", band: "exact" },
      { type: "valuation", score: 1, delta: 12, unit: "$M", band: "way_off" },
      { type: "risk", score: 3, delta: null },
    ];
    render(
      <SessionSummary company={company} questions={mixed} elapsedMinutes={12} onClose={vi.fn()} />
    );
    expect(screen.getByText("1 of 2 within tolerance")).toBeInTheDocument();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <SessionSummary company={company} questions={questions} elapsedMinutes={12} onClose={onClose} />
    );
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves focus into the dialog on open", () => {
    render(
      <SessionSummary company={company} questions={questions} elapsedMinutes={12} onClose={vi.fn()} />
    );
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  });
});
