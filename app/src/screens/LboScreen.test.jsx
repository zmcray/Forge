// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import { renderWithProviders } from "../test/renderWithProviders";
import { resetSaveFailure } from "../utils/storage";
import { COMPANIES } from "../data/companies";
import { buildCaseModel } from "../utils/lboMath";
import { STAGES, formatLine, keyValues } from "../utils/lboLines";
import { recordLbo } from "../hooks/useLboProgress";
import LboScreen from "./LboScreen";

const model = buildCaseModel(COMPANIES[0]);
const KEY = keyValues(model);
const VERDICT = { decision: /yes, do the deal/i, driver: /ebitda growth/i };

const render = (route = "/lbo/summit-hvac") =>
  renderWithProviders(
    <Routes>
      <Route path="lbo" element={<LboScreen />} />
      <Route path="lbo/:companyId" element={<LboScreen />} />
    </Routes>,
    { route },
  );
const reload = (route) => {
  cleanup();
  return render(route);
};
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const box = (line) => screen.getByLabelText((_, el) => el.tagName === "INPUT" && el.labels[0].textContent.startsWith(`${line.label} (`));
const fill = (stage, override = {}) =>
  STAGES[stage].lines.forEach((line) =>
    fireEvent.change(box(line), { target: { value: String(override[line.id] ?? KEY[line.id].toFixed(2)) } }),
  );
const pickVerdict = () => {
  fireEvent.click(screen.getByRole("radio", { name: VERDICT.decision }));
  fireEvent.click(screen.getByRole("radio", { name: VERDICT.driver }));
};
const finish = () => {
  click("Start the model");
  for (const stage of [0, 1, 2]) {
    fill(stage);
    click("Hand in and check");
    click("Continue with the correct figures");
  }
  fill(3);
  pickVerdict();
  click("Hand in and see the debrief");
};
const log = () => JSON.parse(localStorage.getItem("forge-data") ?? '{"sessions":[]}').sessions;
const stored = () => JSON.parse(localStorage.getItem("forge-lbo")).companies["summit-hvac"];

beforeEach(() => {
  cleanup();
  localStorage.clear();
  resetSaveFailure();
});

describe("paper LBO", () => {
  it("lists all nine companies", () => {
    render("/lbo");
    expect(screen.getAllByText("Not started")).toHaveLength(9);
  });

  it("offers a way back from an unknown company", () => {
    render("/lbo/gen-123");
    expect(screen.getByRole("link", { name: "See all paper LBOs" })).toHaveAttribute("href", "/lbo");
  });

  it.each(COMPANIES.map((c) => [c.id]))("opens %s", (id) => {
    render(`/lbo/${id}`);
    click("Start the model");
    expect(screen.getByRole("heading", { name: "Sources and uses" })).toHaveFocus();
  });

  it("shows no correct figure before the stage is handed in", () => {
    const { container } = render();
    click("Start the model");
    for (const line of STAGES[0].lines) {
      expect(container.textContent).not.toContain(formatLine(KEY[line.id], line.unit));
    }
    expect(screen.queryByText("Correct")).toBeNull();
    expect(screen.getByRole("button", { name: "Year 1" })).toBeDisabled();
  });

  it("sends the learner to the first empty line instead of handing in", () => {
    render();
    click("Start the model");
    fireEvent.change(box(STAGES[0].lines[0]), { target: { value: "33" } });
    click("Hand in and check");
    expect(screen.getByRole("alert")).toHaveTextContent("4 lines still need a number");
    expect(box(STAGES[0].lines[1])).toHaveFocus();
    expect(stored().committed ?? 0).toBe(0);
  });

  it("keeps typed text through a reload, and Enter moves on without handing in", () => {
    render();
    click("Start the model");
    const [first, second] = STAGES[0].lines;
    fireEvent.change(box(first), { target: { value: "$33.0M" } });
    fireEvent.keyDown(box(first), { key: "Enter" });
    expect(box(second)).toHaveFocus();
    reload();
    expect(box(first)).toHaveValue("$33.0M");
  });

  it("credits the right method on top of an earlier error", () => {
    render();
    click("Start the model");
    const fees = 40 * 0.025 + KEY.debt * 0.02;
    fill(0, { price: 40, fees, uses: 40 + fees + 0.5, equity: 40 + fees + 0.5 - KEY.debt });
    click("Hand in and check");
    expect(screen.getAllByText("Missed")).toHaveLength(1);
    expect(screen.getAllByText("Right method")).toHaveLength(3);
    expect(screen.getAllByText(/carried an earlier error\. Your own figures lead to/)).toHaveLength(3);
  });

  it("records one score for a finished run, through reloads and a second tab", async () => {
    render();
    finish();
    await waitFor(() => expect(log()[0]?.questions).toHaveLength(1));
    expect(screen.getByRole("heading", { name: "Debrief" })).toHaveFocus();
    expect(log()[0].questions[0]).toMatchObject({
      type: "paper-lbo", atomType: "paper-lbo", atomId: "paper-lbo-summit-hvac", score: 5, delta: null, unit: null, band: null,
    });
    expect(log()[0].questions[0].answer).toMatch(/IRR 27\.0%/);
    reload();
    let again = 0;
    await act(() => recordLbo("summit-hvac", stored().runId, () => { again += 1; }));
    expect(again).toBe(0);
    expect(log()[0].questions).toHaveLength(1);
    reload("/lbo");
    const card = screen.getByRole("link", { name: /summit mechanical/i });
    expect(within(card).getByText("Finished")).toBeInTheDocument();
    expect(within(card).getByText("5/5")).toBeInTheDocument();
  });

  it("logs a run whose page closed before the score was written", async () => {
    render();
    finish();
    await waitFor(() => expect(log()).toHaveLength(1));
    cleanup();
    const data = JSON.parse(localStorage.getItem("forge-lbo"));
    data.companies["summit-hvac"].recorded = false;
    localStorage.setItem("forge-lbo", JSON.stringify(data));
    localStorage.removeItem("forge-data");
    render();
    await waitFor(() => expect(log()[0]?.questions).toHaveLength(1));
  });

  it("counts a second run as a retry", async () => {
    render();
    finish();
    await waitFor(() => expect(log()).toHaveLength(1));
    click("Start this deal again");
    click("Yes, start again");
    finish();
    await waitFor(() => expect(log()[0].retries).toHaveLength(1));
    expect(log()[0].questions).toHaveLength(1);
  });

  it("lists the first score through a redo, with the latest beside it", async () => {
    const first = { started: true, runId: "a", committed: 4, stage: 4, score: 2, recorded: true, verdict: {},
      inputs: Object.fromEntries(Object.entries(KEY).map(([id, value]) => [id, value.toFixed(2)])) };
    localStorage.setItem("forge-lbo", JSON.stringify({ companies: { "summit-hvac": first } }));
    const card = () => screen.getByRole("link", { name: /summit mechanical/i });
    render();
    click("Start this deal again");
    click("Keep them");
    expect(screen.getByRole("button", { name: "Start this deal again" })).toHaveFocus();
    click("Start this deal again");
    click("Yes, start again");
    reload("/lbo");
    expect(card()).toHaveTextContent("Figures cleared2/5");
    reload();
    finish();
    await waitFor(() => expect(stored().recorded).toBe(true));
    reload("/lbo");
    expect(within(card()).getByText("2/5")).toBeInTheDocument();
    expect(within(card()).getByText("Latest 5/5")).toBeInTheDocument();
  });

  it("does not open the deal brief on the second press of a double click", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    render();
    click("Start the model");
    now.mockReturnValue(1200);
    click(/Deal brief/);
    expect(screen.queryByRole("dialog")).toBeNull();
    now.mockReturnValue(1600);
    click(/Deal brief/);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    now.mockRestore();
  });

  it.each([
    [{ started: true, runId: "a", committed: 4, stage: 4, inputs: { price: 5 } }],
    [{ started: true, committed: "x", inputs: null, verdict: 3 }],
    [{ started: true, runId: "a", stage: 99, committed: -1, inputs: [] }],
  ])("tolerates a damaged record %#", (record) => {
    localStorage.setItem("forge-lbo", JSON.stringify({ companies: { "summit-hvac": record, "coastal-foods": null } }));
    render();
    expect(screen.getByRole("heading", { name: COMPANIES[0].name })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Debrief" })).toBeNull();
  });
});
