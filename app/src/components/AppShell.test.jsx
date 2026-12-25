// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import { renderWithProviders } from "../test/renderWithProviders";
import AppShell from "./AppShell";

function renderShell() {
  const onNavigate = vi.fn();
  renderWithProviders(
    <AppShell activeView="practice" onNavigate={onNavigate} theme="light" onToggleTheme={vi.fn()} onSearchOpen={vi.fn()}>
      page
    </AppShell>,
  );
  return onNavigate;
}

describe("AppShell", () => {
  beforeEach(() => localStorage.clear());

  it("has no control without a job", () => {
    renderShell();
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
    expect(screen.queryByText("notifications")).not.toBeInTheDocument();
    expect(screen.queryByText("ZM")).not.toBeInTheDocument();
  });

  it("sends Practice to its own view and marks the current page", () => {
    const onNavigate = renderShell();
    expect(screen.getByRole("button", { name: "Practice" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Learn" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Practice" }));
    expect(onNavigate).toHaveBeenCalledWith("practice");
  });

  it("opens the phone menu as a dialog that Escape closes", () => {
    renderShell();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog", { name: "Navigation" })).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
