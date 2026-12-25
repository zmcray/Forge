import { fireEvent, screen } from "@testing-library/react";

/**
 * Practice shows one question at a time in shuffled order. Walk the question
 * list until one shows the given answer box, and return that box.
 */
export function openQuestionWith(placeholder) {
  for (const button of screen.getAllByRole("button", { name: /^Go to question/ })) {
    fireEvent.click(button);
    const box = screen.queryByPlaceholderText(placeholder);
    if (box) return box;
  }
  throw new Error(`No question has an answer box matching ${placeholder}`);
}
