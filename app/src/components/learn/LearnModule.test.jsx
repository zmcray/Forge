// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { LEARN_CONTENT } from "../../data/learnContent";
import LearnModule from "./LearnModule";

const LESSONS = LEARN_CONTENT.flatMap((section) => section.subsections);

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
});

const open = (route) =>
  renderWithProviders(
    <Routes>
      <Route path="learn" element={<LearnModule />} />
      <Route path="learn/lesson/:subsectionId" element={<LearnModule />} />
    </Routes>,
    { route },
  );
const heading = (lesson) => screen.getByRole("heading", { level: 2, name: lesson.title });

describe("Learn pages", () => {
  it("links to every lesson from the hub", () => {
    open("/learn");
    const paths = new Set(screen.getAllByRole("link").map((a) => a.getAttribute("href")));
    expect(LESSONS).toHaveLength(25);
    for (const { id } of LESSONS) expect(paths).toContain(`/learn/lesson/${id}`);
  });

  it("opens a lesson from its own URL", () => {
    open(`/learn/lesson/${LESSONS[7].id}`);
    expect(heading(LESSONS[7])).toBeInTheDocument();
  });

  it("steps to the next lesson and back again", () => {
    open(`/learn/lesson/${LESSONS[3].id}`);
    fireEvent.click(screen.getAllByRole("link", { name: /next/i })[0]);
    expect(heading(LESSONS[4])).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("link", { name: /previous/i })[0]);
    expect(heading(LESSONS[3])).toBeInTheDocument();
  });

  it("offers the hub for an unknown lesson", () => {
    open("/learn/lesson/nope");
    expect(screen.getByRole("link", { name: "See all lessons" })).toHaveAttribute("href", "/learn");
  });
});
