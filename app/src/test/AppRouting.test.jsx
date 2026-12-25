// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "./renderWithProviders";
import App from "../App";
import { LEARN_INDEX } from "../data/learnIndex";

// jsdom has no matchMedia; useTheme falls back to it for system preference.
function stubMatchMedia() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// Route table smoke tests: every top-level surface mounts without crashing.
describe("App routing", () => {
  beforeEach(() => {
    localStorage.clear();
    stubMatchMedia();
  });

  it("renders the home screen at /", async () => {
    renderWithProviders(<App />, { route: "/" });
    expect(await screen.findByText("PE Financial Analyst")).toBeInTheDocument();
  });

  it("renders the practice screen for a real company at /practice/:companyId", async () => {
    renderWithProviders(<App />, { route: "/practice/summit-hvac" });
    expect(
      await screen.findByRole("heading", { name: "Summit Mechanical Services" })
    ).toBeInTheDocument();
  });

  it("says so when no case has the address", async () => {
    renderWithProviders(<App />, { route: "/practice/not-a-company" });
    expect(await screen.findByText("There is no case at this address.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all cases" })).toHaveAttribute("href", "/practice");
  });

  it("renders the progress dashboard at /progress", async () => {
    renderWithProviders(<App />, { route: "/progress" });
    expect(await screen.findByText("Answers scored")).toBeInTheDocument();
    expect(screen.getByText("Performance by Category")).toBeInTheDocument();
  });

  it("renders the learn hub at /learn", async () => {
    renderWithProviders(<App />, { route: "/learn" });
    expect(await screen.findByText("Learn the Fundamentals", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByText(LEARN_INDEX[0].subsections[0].summary)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("undefined");
  });

  it("renders the consult company list lazily at /consult", async () => {
    renderWithProviders(<App />, { route: "/consult" });
    expect(await screen.findByRole("heading", { name: "Consult" })).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Summit Mechanical Services" })
    ).toBeInTheDocument();
  });

  it("renders the consult session at /consult/:companyId", async () => {
    renderWithProviders(<App />, { route: "/consult/summit-hvac" });
    expect(
      await screen.findByRole("heading", { name: "Summit Mechanical Services" })
    ).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "1. Map the operations" })).toBeInTheDocument();
  });

  it("bounces an unknown consult company id back to the consult list", async () => {
    renderWithProviders(<App />, { route: "/consult/not-a-company" });
    expect(await screen.findByRole("heading", { name: "Consult" })).toBeInTheDocument();
  });

  it("renders quick screen mode at /quickfire", async () => {
    renderWithProviders(<App />, { route: "/quickfire" });
    // "Quick Screen" also appears as a sidebar nav label; target the heading.
    expect(await screen.findByRole("heading", { name: "Quick Screen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Screen 5 companies" })).toBeInTheDocument();
  });
});
