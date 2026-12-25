// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { LEARN_CONTENT } from "../../data/learnContent";
import CalculationExercise from "./CalculationExercise";

beforeEach(() => localStorage.clear());

const exercise = LEARN_CONTENT.flatMap((s) => s.subsections.flatMap((sub) => sub.blocks)).find(
  (b) => b.id === "ex-1a-calc",
);
const recorded = () =>
  (JSON.parse(localStorage.getItem("forge-data"))?.sessions ?? []).flatMap((s) => s.questions);
const chip = (id) => {
  const { label } = exercise.draggables.find((d) => d.id === id);
  return screen.getByRole("button", {
    name: (name) => name.startsWith(label) && !name.startsWith("Empty"),
  });
};
const slot = () => screen.getAllByRole("button", { name: /^Empty slot/ })[0];
const place = (id) => {
  fireEvent.keyDown(chip(id), { key: "Enter" });
  fireEvent.click(slot());
};
const build = () => exercise.zones.forEach((zone) => place(zone.correctIds[0]));
const setup = () => {
  const onComplete = vi.fn();
  renderWithProviders(
    <CalculationExercise exercise={exercise} isComplete={false} onComplete={onComplete} />,
  );
  return onComplete;
};

describe("CalculationExercise", () => {
  it("shows no result until the formula is built", () => {
    setup();
    expect(screen.queryByText(exercise.resultValue)).toBeNull();
    build();
    expect(screen.getByText(exercise.resultValue)).toBeInTheDocument();
  });

  it("asks for a number when a slot is pressed first", () => {
    setup();
    fireEvent.click(slot());
    expect(screen.getByRole("status")).toHaveTextContent("Choose a number first");
  });

  it("announces the selection and records a clean build as 5", () => {
    const onComplete = setup();
    fireEvent.click(chip(exercise.zones[0].correctIds[0]));
    expect(screen.getByRole("status")).toHaveTextContent("selected. Now choose a slot");
    fireEvent.click(slot());
    exercise.zones.slice(1).forEach((zone) => place(zone.correctIds[0]));
    expect(onComplete).toHaveBeenCalledWith("ex-1a-calc");
    expect(recorded()).toHaveLength(1);
    expect(recorded()[0]).toMatchObject({ atomId: "ex-1a-calc", atomType: "learn-exercise", score: 5 });
  });

  it("takes a point off for a wrong pick and leaves the slot empty", () => {
    setup();
    const wrong = exercise.draggables.find(
      (d) => !exercise.zones.some((z) => z.correctIds.includes(d.id)),
    );
    place(wrong.id);
    expect(screen.getAllByRole("button", { name: /^Empty slot/ })).toHaveLength(
      exercise.zones.length,
    );
    build();
    expect(recorded()[0].score).toBe(4);
  });

  it("never records a second build as a first attempt", () => {
    setup();
    build();
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(screen.queryByText(exercise.resultValue)).toBeNull();
    build();
    expect(recorded().filter((q) => !q.retry)).toHaveLength(1);
  });
});
