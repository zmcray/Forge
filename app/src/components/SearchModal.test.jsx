// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SearchModal from "./SearchModal";

const noop = () => {};

function renderModal(props = {}) {
  return render(
    <SearchModal
      open={true}
      onClose={vi.fn()}
      onNavigate={noop}
      {...props}
    />
  );
}

describe("SearchModal dialog semantics", () => {
  it("renders as a modal dialog with focus on the input", () => {
    renderModal();
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(screen.getByPlaceholderText("Search cases, lessons, terms"));
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    renderModal({ onClose });
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("traps focus: Shift+Tab from the input wraps to the last focusable element", () => {
    renderModal();
    const input = screen.getByPlaceholderText("Search cases, lessons, terms");
    fireEvent.keyDown(input, { key: "Tab", shiftKey: true });
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(input);
  });

  it("restores focus to the trigger element on close", () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();

    const props = {
      onClose: vi.fn(),
      onNavigate: noop,
    };
    const { rerender } = render(<SearchModal open={true} {...props} />);
    expect(document.activeElement).not.toBe(trigger);

    rerender(<SearchModal open={false} {...props} />);
    expect(document.activeElement).toBe(trigger);
    document.body.removeChild(trigger);
  });
});

describe("SearchModal results", () => {
  const type = (value) => {
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value } });
    return input;
  };

  it("opens the exact lesson for a term, by keyboard", () => {
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    renderModal({ onNavigate, onClose });
    fireEvent.keyDown(type("DSO"), { key: "Enter" });
    expect(onNavigate).toHaveBeenCalledWith("/learn/lesson/s2b");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("opens the exact case on click", () => {
    const onNavigate = vi.fn();
    renderModal({ onNavigate });
    type("coastal");
    fireEvent.click(screen.getAllByRole("option")[0]);
    expect(onNavigate).toHaveBeenCalledWith("/practice/coastal-foods");
  });

  it("finds something for revenue bridge and says so when nothing matches", () => {
    renderModal();
    type("revenue bridge");
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Revenue Bridge");
    type("zzzz");
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
  });
});
