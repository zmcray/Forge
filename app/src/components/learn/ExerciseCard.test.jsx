// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import ExerciseCard from "./ExerciseCard";

const ANSWER = "Owner compensation is the add-back a buyer will fight hardest over.";
const GRADE = { score: 4, strengths: ["Specific"], gaps: ["No number"], suggestion: "Size it." };

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

const recorded = () =>
  (JSON.parse(localStorage.getItem("forge-data"))?.sessions ?? []).flatMap((s) => s.questions);
const setup = (onAttempted = vi.fn()) => {
  const view = renderWithProviders(
    <ExerciseCard
      atomId="test-atom"
      atomType="concept"
      questionType="risk"
      prompt="Which add-back is weakest?"
      payload={(userAnswer) => ({
        questionType: "risk", question: "Which add-back is weakest?", userAnswer,
        modelAnswer: "Owner comp.", keyFactors: ["owner"], companyContext: "Summit",
      })}
      onAttempted={onAttempted}
    >
      <p>The solution</p>
    </ExerciseCard>,
  );
  return { ...view, onAttempted };
};
const commit = () => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: ANSWER } });
  fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" }));
};

describe("ExerciseCard", () => {
  it("keeps the solution back until an answer is committed", () => {
    setup();
    expect(screen.queryByText("The solution")).toBeNull();
    expect(screen.getByRole("button", { name: "Reveal Answer" })).toBeDisabled();
  });

  it("records the AI grade, and a later try only as a retry", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => GRADE })));
    const { onAttempted } = setup();
    commit();
    const again = await screen.findByRole("button", { name: "Try Again" });
    expect(recorded()).toEqual([
      expect.objectContaining({ atomId: "test-atom", atomType: "concept", score: 4 }),
    ]);
    expect(onAttempted.mock.calls).toEqual([[null], [4]]);

    fireEvent.click(again);
    commit();
    await screen.findByRole("button", { name: "Try Again" });
    expect(recorded().filter((q) => !q.retry)).toHaveLength(1);
    expect(onAttempted).toHaveBeenCalledTimes(2);
  });

  it("asks for a self score when AI grading is down", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { onAttempted } = setup();
    commit();
    await screen.findByRole("group", { name: /Score yourself/ });
    expect(recorded()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(recorded()[0]).toMatchObject({ atomId: "test-atom", score: 3 });
    expect(onAttempted).toHaveBeenLastCalledWith(3);
  });

  it("shows the committed answer again after a reload", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => GRADE })));
    const { unmount } = setup();
    commit();
    await screen.findByRole("button", { name: "Try Again" });
    unmount();
    setup();
    expect(screen.getByText(ANSWER)).toBeInTheDocument();
    expect(screen.getAllByText(/4\/5/).length).toBeGreaterThan(0);
  });
});
