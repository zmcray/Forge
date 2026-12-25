// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import { useLocation } from "react-router-dom";
import { renderWithProviders } from "../test/renderWithProviders";
import { COMPANIES } from "../data/companies";
import { addResult, clearDraft, openDraft } from "../utils/draftStore";
import HomeScreen from "./HomeScreen";

const Where = () => <output data-testid="where">{useLocation().pathname}</output>;
const nextStep = () => within(screen.getByRole("region", { name: "Next step" }));

function renderHome() {
  localStorage.setItem("forge-onboarding", JSON.stringify({ introCompleted: true, introStep: 0, softGateBypasses: [] }));
  const startPractice = vi.fn();
  renderWithProviders(<><HomeScreen startPractice={startPractice} generatedCompanies={[]} /><Where /></>);
  return startPractice;
}

beforeEach(() => {
  clearDraft("coastal-foods");
  localStorage.clear();
});

describe("HomeScreen", () => {
  it("gives a new user one main action and every case", () => {
    const startPractice = renderHome();
    expect(nextStep().getAllByRole("button")).toHaveLength(1);
    for (const { name } of COMPANIES) expect(screen.getByRole("button", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Apex/ }));
    expect(startPractice).toHaveBeenCalledWith(expect.objectContaining({ id: "apex-logistics" }));
    fireEvent.click(nextStep().getByRole("button", { name: "Start your first case" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/practice/summit-hvac");
  });

  it("offers to resume an unfinished case", () => {
    openDraft("coastal-foods");
    addResult("coastal-foods", { type: "metric", score: 4 });
    renderHome();
    fireEvent.click(nextStep().getByRole("button", { name: "Resume case" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/practice/coastal-foods");
  });
});
