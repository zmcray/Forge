// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ScoringProvider } from "../contexts/ScoringContext";
import { OnboardingProvider } from "../contexts/OnboardingContext";
import PracticeRoute from "./PracticeRoute";
import { SCENARIOS } from "../data/scenarios";
import { getDraft, saveCard } from "../utils/draftStore";

// MCR-407 regression suite: the practice timer must live inside the practice
// route. Ticks may only re-render the practice subtree, and the interval must
// die when the route unmounts (navigation away, unmount, etc).

let chromeRenders = 0;
let homeRenders = 0;

// Always-mounted sibling, standing in for AppShell chrome above the routes.
function ChromeProbe() {
  chromeRenders += 1;
  const navigate = useNavigate();
  return <button onClick={() => navigate("/")}>go-home</button>;
}

function HomeProbe() {
  homeRenders += 1;
  return <div>home-probe</div>;
}

function renderApp(route) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ScoringProvider>
        <OnboardingProvider>
          <ChromeProbe />
          <Routes>
            <Route path="/" element={<HomeProbe />} />
            <Route path="/practice/:companyId" element={<PracticeRoute />} />
          </Routes>
        </OnboardingProvider>
      </ScoringProvider>
    </MemoryRouter>
  );
}

describe("PracticeRoute timer containment (MCR-407)", () => {
  beforeEach(() => {
    chromeRenders = 0;
    homeRenders = 0;
    localStorage.clear();
    vi.useFakeTimers();
    // startPractice fires a warmup OPTIONS ping; keep jsdom quiet.
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("deep link starts a session with a ticking timer", () => {
    const baseline = vi.getTimerCount();
    renderApp("/practice/summit-hvac");

    expect(screen.getByText("Summit Mechanical Services")).toBeTruthy();
    expect(vi.getTimerCount()).toBeGreaterThan(baseline);

    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText("1:01")).toBeTruthy();
  });

  it("clears the interval when the practice route unmounts", () => {
    const baseline = vi.getTimerCount();
    const { unmount } = renderApp("/practice/summit-hvac");
    expect(vi.getTimerCount()).toBeGreaterThan(baseline);

    unmount();
    expect(vi.getTimerCount()).toBe(baseline);
  });

  it("navigating away from practice stops ticks", () => {
    const baseline = vi.getTimerCount();
    renderApp("/practice/summit-hvac");

    act(() => {
      vi.advanceTimersByTime(3_000);
    });

    fireEvent.click(screen.getByText("go-home"));
    expect(screen.getByText("home-probe")).toBeTruthy();
    expect(vi.getTimerCount()).toBe(baseline);

    // No stray interval left behind: advancing time schedules no work.
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(vi.getTimerCount()).toBe(baseline);
  });

  it("timer ticks do not re-render components outside the practice subtree", () => {
    renderApp("/practice/summit-hvac");
    const chromeAfterMount = chromeRenders;

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(screen.getByText("0:05")).toBeTruthy(); // ticks reached TimerBar
    expect(chromeRenders).toBe(chromeAfterMount); // ...and nothing above it
    expect(homeRenders).toBe(0); // home route never rendered at all
  });
});

describe("deal exercises from the debrief", () => {
  const debrief = async (route) => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true })));
    localStorage.clear();
    render(
      <MemoryRouter initialEntries={[route]}>
        <ScoringProvider>
          <OnboardingProvider>
            <Routes>
              <Route path="/practice/:companyId" element={<PracticeRoute />} />
              <Route path="/memo/summit-hvac" element={<p>memo-probe</p>} />
              <Route path="/lbo/summit-hvac" element={<p>lbo-probe</p>} />
              <Route path="/add-backs/summit-hvac" element={<p>add-backs-probe</p>} />
            </Routes>
          </OnboardingProvider>
        </ScoringProvider>
      </MemoryRouter>
    );
    const key = new URL(route, "http://x").searchParams.get("scenario") ?? "summit-hvac";
    const { runId, order } = getDraft(key);
    act(() => saveCard(key, order[0], { phase: "scored", selfScore: 4, committedText: "x" }, runId));
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    await screen.findByRole("dialog", { name: "Session summary" });
  };

  afterEach(() => vi.unstubAllGlobals());

  const ACTIONS = [
    [/Write the IC memo/, "memo-probe"],
    [/Build the paper LBO/, "lbo-probe"],
    [/Rule on the add-backs/, "add-backs-probe"],
  ];

  it.each(ACTIONS)("%s opens for the company just worked", async (name, probe) => {
    await debrief("/practice/summit-hvac");
    fireEvent.click(screen.getByRole("button", { name }));
    expect(await screen.findByText(probe)).toBeTruthy();
  });

  it("lists the memo first", async () => {
    await debrief("/practice/summit-hvac");
    const buttons = ACTIONS.map(([name]) => screen.getByRole("button", { name }));
    expect(buttons[0].compareDocumentPosition(buttons[1])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(buttons[1].compareDocumentPosition(buttons[2])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("are not offered on a scenario, whose figures differ", async () => {
    const { id, companyId } = SCENARIOS[0];
    await debrief(`/practice/${companyId}?scenario=${id}`);
    for (const [name] of ACTIONS) expect(screen.queryByRole("button", { name })).toBeNull();
  });
});
