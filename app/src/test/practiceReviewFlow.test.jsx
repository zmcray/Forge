// @vitest-environment jsdom
// The whole loop: practise a case, finish it, find the item due in Review, and
// review it with the feedback still on screen.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ScoringProvider } from "../contexts/ScoringContext";
import { OnboardingProvider } from "../contexts/OnboardingContext";
import App from "../App";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { openQuestionWith } from "./practiceNav";

vi.mock("../utils/evaluateAnswer", () => ({ evaluateAnswer: vi.fn() }));

const ANSWER = "Customer concentration and owner dependence are the two biggest risks here.";

const renderAt = (route) => {
  window.history.pushState({}, "", route);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ScoringProvider>
        <OnboardingProvider>
          <App />
        </OnboardingProvider>
      </ScoringProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    "forge-onboarding",
    JSON.stringify({ introCompleted: true, softGateBypasses: ["practice-before-learn"] }),
  );
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  evaluateAnswer.mockResolvedValue({
    score: 2,
    strengths: ["Named concentration"],
    gaps: ["No numbers"],
    suggestion: "Size the exposure.",
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("practice to review", () => {
  it("schedules a practised question and reviews it with feedback visible", async () => {
    const practice = renderAt("/practice/summit-hvac");
    const box = openQuestionWith(/Write your analysis/);
    const card = box.closest("div.rounded-lg");
    const prompt = card.querySelector("p").textContent;
    fireEvent.change(box, { target: { value: ANSWER } });
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Reveal Answer" })));
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to dashboard" }));
    expect(JSON.parse(localStorage.getItem("forge-drafts")).drafts).toEqual({});
    practice.unmount();

    vi.setSystemTime(Date.now() + 2 * 86_400_000);
    renderAt("/review");
    expect(await screen.findByText(prompt)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Write your analysis/), { target: { value: ANSWER } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" })));

    expect(screen.getByText("Size the exposure.")).toBeInTheDocument();
    expect(screen.getByText(prompt)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/1 atom reviewed/)).toBeInTheDocument();
  });
});
