// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMPANIES } from "../data/companies";
import { memoCase } from "../data/memoCases";
import { loadData, saveData } from "../hooks/useScoring";
import { renderWithProviders } from "../test/renderWithProviders";
import { MEMO_SECTIONS } from "../utils/memoFormat";
import { MEMO_RUBRIC } from "../utils/memoRubric";
import MemoScreen from "./MemoScreen";

const ID = "coastal-foods";
const TEXT = "Strip the other income out of EBITDA before paying for it.";
const memo = {
  recommendation: "lower", ebitda: 3, multiple: 5, ev: 15,
  sections: Object.fromEntries(MEMO_SECTIONS.map(({ key }) => [key, TEXT])),
};
const grade = (overall) => ({
  dimensions: Object.fromEntries(
    MEMO_RUBRIC.map(({ key }) => [key, { quote: "Strip the other income", reason: `Reason ${key}.`, fix: `Fix ${key}.`, score: overall }]),
  ),
  summary: "Close to ready.",
  overall,
});
const reply = (data, status = 200) => Promise.resolve(new Response(JSON.stringify(data), { status }));

const open = (route = `/memo/${ID}`) =>
  renderWithProviders(
    <Routes>
      <Route path="/memo" element={<MemoScreen />} />
      <Route path="/memo/:companyId" element={<MemoScreen />} />
      <Route path="*" element={<p>elsewhere</p>} />
    </Routes>,
    { route },
  );
const seed = (record) => localStorage.setItem("forge-memo", JSON.stringify({ companies: { [ID]: record } }));
const stored = () => JSON.parse(localStorage.getItem("forge-memo")).companies[ID];
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Submit to committee" }));
const scores = () => loadData().sessions.flatMap((s) => s.questions);
const retries = () => loadData().sessions.flatMap((s) => s.retries ?? []);
const reference = () => memoCase(ID).call;

let fetchMock;
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  fetchMock = vi.fn(() => reply(grade(4)));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("memo list", () => {
  it("lists all nine companies with their state", () => {
    seed({ memo, phase: "done", runId: "r", score: 4, firstScore: 3 });
    open("/memo");
    expect(screen.getAllByRole("listitem")).toHaveLength(COMPANIES.length);
    expect(screen.getByRole("link", { name: /Coastal Fresh Foods.*Finished.*3\/5/ })).toBeTruthy();
  });

  it("shows the list for an unknown id", () => {
    open("/memo/nope");
    expect(screen.getByRole("status").textContent).toMatch(/no memo for that company/);
    expect(screen.getAllByRole("listitem")).toHaveLength(COMPANIES.length);
  });

  it.each(COMPANIES.map((c) => [c.id, c.name]))("opens %s", (id, name) => {
    open(`/memo/${id}`);
    expect(screen.getByRole("heading", { level: 1, name: `${name}: IC memo` })).toBeTruthy();
  });
});

describe("writing", () => {
  it("autosaves, flags a price that does not tie, and survives a reload", () => {
    const { unmount } = open();
    fireEvent.click(screen.getByRole("radio", { name: "Proceed at a lower price" }));
    for (const [label, value] of [["Multiple (x)", "5x"], ["EBITDA you price ($M)", "3.0"], ["Enterprise value ($M)", "$17"]]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    expect(screen.getByText(/5\.0x times \$3\.0M is \$15\.0M, not \$17\.0M/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Thesis"), { target: { value: "Pricing is slow, not lost" } });
    expect(screen.getByText("5 / 100 words")).toBeTruthy();
    unmount();
    open();
    expect(screen.getByLabelText("Thesis").value).toBe("Pricing is slow, not lost");
    expect(screen.getByLabelText("Multiple (x)").value).toBe("5");
  });

  it("does not submit an incomplete memo, and moves to the first problem", () => {
    open();
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(within(screen.getByRole("alert")).getAllByRole("button")).toHaveLength(2 + MEMO_SECTIONS.length);
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Proceed at the asking price" }));
  });

  it("shows the learner's case answers but nothing from the reference", () => {
    const company = COMPANIES.find((c) => c.id === ID);
    const [diagnostic, metric] = company.questions;
    saveData({
      version: 2, streak: { current: 0, lastDate: null },
      sessions: [{ date: "2026-01-01", companyId: ID, duration: 0, questions: [
        { atomId: metric.id, score: 5, answer: "51.5\nAR over revenue", timestamp: "2026-01-01T00:00:00Z" },
        { atomId: diagnostic.id, score: 2, answer: "My first read", timestamp: "2026-01-01T00:00:00Z" },
      ], retries: [{ atomId: diagnostic.id, score: 4, answer: "My second read", timestamp: "2026-01-02T00:00:00Z" }] }],
    });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Your case answers (2)" }));
    expect(screen.getByText("51.5 days")).toBeTruthy();
    expect(screen.getByText("My second read")).toBeTruthy();
    expect(screen.queryByText("My first read")).toBeNull();
    expect(screen.getByLabelText("Thesis").value).toBe("");
    expect(document.body.textContent).not.toContain(reference());
  });
});

describe("a pass", () => {
  it("does not submit with a multiple it cannot read", () => {
    seed({ memo: { ...memo, recommendation: "pass", ebitda: null, multiple: null, ev: null } });
    open();
    fireEvent.change(screen.getByLabelText("Multiple (x)"), { target: { value: "5-6x" } });
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Multiple: enter one number");
    expect(screen.getByLabelText("Multiple (x)")).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Multiple (x)"), { target: { value: "" } });
    submit();
    expect(stored().phase).toBe("grading");
  });
});

describe("grading", () => {
  it("sends only the memo and the id, then records one score", async () => {
    seed({ memo });
    const { unmount } = open();
    submit();
    expect(document.body.textContent).not.toContain(reference());
    await screen.findByRole("heading", { name: "Your memo scored 4 out of 5" });
    expect(document.activeElement.textContent).toMatch(/scored 4 out of 5/);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/memo");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ companyId: ID, memo });
    expect(screen.getByText(reference())).toBeTruthy();
    expect(screen.getAllByText('"Strip the other income"')).toHaveLength(5);
    expect(scores()).toHaveLength(1);
    expect(scores()[0]).toMatchObject({ type: "ic-memo", atomType: "ic-memo", atomId: `ic-memo-${ID}`, score: 4, delta: null });
    expect(scores()[0].answer).toContain(TEXT);
    expect(scores()[0].feedback.strengths).toHaveLength(5);
    unmount();
    open();
    expect(screen.getByRole("heading", { name: /scored 4 out of 5/ })).toBeTruthy();
    expect(scores()).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("records the grade after the learner has left the page", async () => {
    let answer;
    fetchMock.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    seed({ memo });
    const { unmount } = open();
    submit();
    unmount();
    answer(new Response(JSON.stringify(grade(3))));
    await waitFor(() => expect(scores()).toHaveLength(1));
    open();
    expect(screen.getByRole("heading", { name: /scored 3/ })).toBeTruthy();
  });

  it("resends a submitted memo after a reload", async () => {
    seed({ memo, phase: "grading", runId: "reloaded" });
    open();
    await screen.findByRole("heading", { name: /scored 4/ });
    expect(scores()).toHaveLength(1);
  });

  it("drops a grade when another tab already recorded this run", async () => {
    let answer;
    fetchMock.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    seed({ memo, phase: "grading", runId: "two-tabs" });
    open();
    seed({ memo, phase: "done", runId: "two-tabs", score: 2, firstScore: 2 });
    answer(new Response(JSON.stringify(grade(5))));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    act(() => window.dispatchEvent(new StorageEvent("storage", { key: "forge-memo" })));
    await screen.findByRole("heading", { name: /2 out of 5/ });
    expect(scores()).toHaveLength(0);
  });

  it("revises as a retry, and the first score stands", async () => {
    seed({ memo });
    open();
    submit();
    fireEvent.click(await screen.findByRole("button", { name: /Revise and resubmit/ }));
    expect(screen.getByLabelText("Thesis").value).toBe(TEXT);
    fetchMock.mockImplementation(() => reply(grade(5)));
    submit();
    await screen.findByRole("heading", { name: /scored 5/ });
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.getByRole("button", { name: "Start over" })).toHaveFocus();
    expect(screen.getByText(/Up from 4\/5 the first time/)).toBeTruthy();
    expect(scores()).toHaveLength(1);
    expect(retries()).toHaveLength(1);
    expect(retries()[0]).toMatchObject({ score: 5, retry: true });
  });
});

describe("when grading fails", () => {
  beforeEach(() => {
    fetchMock.mockImplementation(() => reply({ error: "Grading unavailable" }, 502));
    seed({ memo });
  });

  it("keeps the memo and can try again", async () => {
    open();
    submit();
    await screen.findByRole("alert");
    expect(stored().memo).toEqual(memo);
    expect(document.body.textContent).not.toContain(reference());
    fetchMock.mockImplementation(() => reply(grade(4)));
    fireEvent.click(screen.getByRole("button", { name: "Try grading again" }));
    await screen.findByRole("heading", { name: /scored 4/ });
    expect(scores()).toHaveLength(1);
  });

  it("sends a refused memo back to the editor, with no retry offered", async () => {
    fetchMock.mockImplementation(() => reply({ error: "Invalid ev" }, 400));
    open();
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("could not accept this memo");
    expect(screen.getByRole("heading", { name: "Your memo" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Try grading again" })).toBeNull();
    expect(screen.getByLabelText("Thesis").value).toBe(TEXT);
    expect(stored().retry).toBeFalsy();
    fetchMock.mockImplementation(() => reply(grade(4)));
    submit();
    await screen.findByRole("heading", { name: /scored 4/ });
    expect(scores()).toHaveLength(1);
  });

  it("goes back to editing without making it a retry", async () => {
    open();
    submit();
    fireEvent.click(await screen.findByRole("button", { name: "Edit the memo" }));
    expect(screen.getByLabelText("Thesis").value).toBe(TEXT);
    expect(stored().retry).toBeFalsy();
  });

  it("lets the learner score against the rubric, once", async () => {
    open();
    submit();
    fireEvent.click(await screen.findByRole("button", { name: "Score it myself" }));
    expect(screen.getByText(reference())).toBeTruthy();
    const record = screen.getByRole("button", { name: "Record my score" });
    expect(record.disabled).toBe(true);
    MEMO_RUBRIC.forEach(({ title }, i) =>
      fireEvent.click(screen.getByRole("button", { name: `${title}: ${i < 2 ? 4 : 3} out of 5` })));
    fireEvent.click(record);
    fireEvent.click(record);
    await screen.findByRole("heading", { name: "You scored your memo 3 out of 5" });
    expect(scores()).toHaveLength(1);
    expect(scores()[0]).toMatchObject({ score: 3, feedback: null });
  });
});
