// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders as render } from "../../test/renderWithProviders";
import { LEARN_CONTENT } from "../../data/learnContent";
import { VALUE_LEVERS } from "../../data/valueLevers";
import LearnExercise from "./LearnExercise";
import LeverQuantExercise from "./LeverQuantExercise";

beforeEach(() => localStorage.clear());

const learnExercise = (id) =>
  LEARN_CONTENT.flatMap((s) => s.subsections.flatMap((sub) => sub.blocks)).find((b) => b.id === id);
const enter = (value) =>
  fireEvent.change(screen.getByPlaceholderText(/numeric answer/i), { target: { value } });
const answer = (id, value) => {
  render(<LearnExercise exercise={learnExercise(id)} isComplete={false} onComplete={vi.fn()} />);
  enter(value);
  fireEvent.click(screen.getByRole("button", { name: "Reveal Answer" }));
};

describe("LearnExercise numeric grading", () => {
  it.each([
    ["ex-2b-nwc-calc", "4.9"],
    ["ex-2b-dso", "51.5"],
    ["ex-4j-dscr", "1.25"],
  ])("grades the model answer to %s exact", (id, value) => {
    answer(id, value);
    expect(screen.getAllByText(/exact/i).length).toBeGreaterThan(0);
  });

  it("does not grade the first dollar figure in the worked answer as right", () => {
    answer("ex-2b-nwc-calc", "6.8");
    expect(screen.queryByText(/exact/i)).toBeNull();
  });
});

describe("LeverQuantExercise", () => {
  const { quantExercise } = VALUE_LEVERS.find((l) => l.id === "procurement");

  it.each([
    [String(quantExercise.expected.value), "PASSED"],
    ["9", "MISS"],
  ])("marks %s as %s", (value, verdict) => {
    render(<LeverQuantExercise exercise={quantExercise} leverId="procurement" />);
    enter(value);
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(screen.getByText(verdict)).toBeInTheDocument();
  });
});
