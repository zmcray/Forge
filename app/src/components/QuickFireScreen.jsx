import { useState, useEffect } from "react";
import { COMPANIES } from "../data/companies";
import { QUICK_SCREENS, VERDICT_LABELS, quickScreenAtomId, scoreScreen } from "../data/quickScreen";
import { shuffleArray } from "../utils/format";
import { clearRound, loadRound, saveRound } from "../utils/quickScreenRound";
import { useScoringDispatch, useScoringState } from "../contexts/ScoringContext";
import useFocusOnChange from "../hooks/useFocusOnChange";
import ScreenSetup from "./quickscreen/ScreenSetup";
import ScreenFacts from "./quickscreen/ScreenFacts";
import ScreenVerdict from "./quickscreen/ScreenVerdict";
import ScreenResults from "./quickscreen/ScreenResults";

const SECONDS = 60;
const MIN_REASON = 10;
const DECISIONS = [
  ["go", "border-on-tertiary-container bg-tertiary-container text-on-tertiary-container"],
  ["depends", "border-on-warning-container bg-warning-container text-on-warning-container"],
  ["no-go", "border-on-error-container bg-error-container text-on-error-container"],
];

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Reads the clock, because background tabs throttle intervals.
function useCountdown(running, runKey) {
  const [left, setLeft] = useState(SECONDS);
  useEffect(() => {
    if (!running) return undefined;
    const deadline = Date.now() + SECONDS * 1000;
    const id = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) clearInterval(id);
    }, 1000);
    return () => {
      clearInterval(id);
      setLeft(SECONDS); // so the next company never opens on an expired clock
    };
  }, [running, runKey]);
  return left;
}

export default function QuickFireScreen() {
  const { attemptedCompanyIds, allScores } = useScoringState();
  const { addScore } = useScoringDispatch();
  const [saved, setSaved] = useState(loadRound); // a round left unfinished
  const [queue, setQueue] = useState([]);
  const [results, setResults] = useState([]);
  const [phase, setPhase] = useState("setup"); // setup, screen, verdict, done
  const [decision, setDecision] = useState("");
  const [reasoning, setReasoning] = useState("");

  const position = phase === "verdict" ? results.length - 1 : results.length;
  const company = queue[position];
  const left = useCountdown(phase === "screen", position);
  const focusRef = useFocusOnChange(`${phase}/${position}`);
  const reason = reasoning.trim();
  const canSubmit = Boolean(decision) && reason.length >= MIN_REASON;

  const clearInput = () => {
    setDecision("");
    setReasoning("");
  };

  const start = (count) => {
    const round = { queue: shuffleArray([...COMPANIES]).slice(0, count), results: [] };
    saveRound(round);
    openRound(round);
  };

  const openRound = (round) => {
    setQueue(round.queue);
    setResults(round.results);
    clearInput();
    if (round.results.length < round.queue.length) setPhase("screen");
    else finish();
  };

  const finish = () => {
    clearRound();
    setSaved(null);
    setPhase("done");
  };

  // Saved per decision, so leaving halfway keeps what was done.
  const submit = () => {
    const atomId = quickScreenAtomId(company.id);
    addScore({
      companyId: "quickfire",
      questionType: "quick-screen",
      score: scoreScreen(decision, QUICK_SCREENS[company.id].verdict),
      atomId,
      atomType: "quick-screen",
      answer: `${VERDICT_LABELS[decision]}. ${reason}`,
      // The verdict was shown the first time, so a repeat is practice.
      retry: allScores.some((q) => q.atomId === atomId),
    });
    const nextResults = [...results, { company, decision, reasoning: reason }];
    saveRound({ queue, results: nextResults });
    setResults(nextResults);
    setPhase("verdict");
    window.scrollTo?.(0, 0);
  };

  const next = () => {
    clearInput();
    if (results.length < queue.length) setPhase("screen");
    else finish();
    window.scrollTo?.(0, 0);
  };

  if (phase === "setup" || phase === "done") {
    return (
      <div ref={focusRef} tabIndex={-1} role="group" aria-label={phase === "setup" ? "Quick Screen setup" : "Quick Screen results"} className="scroll-mt-20">
        {phase === "setup" ? (
          <ScreenSetup
            total={COMPANIES.length}
            showGate={attemptedCompanyIds.size < 3}
            onStart={start}
            saved={saved}
            onContinue={() => openRound(saved)}
          />
        ) : (
          <ScreenResults results={results} onAgain={() => setPhase("setup")} />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight">Quick Screen</h2>
          <p className="text-sm text-on-surface-variant">Company {position + 1} of {queue.length}</p>
        </div>
        {phase === "screen" && (
          <span
            role="timer"
            aria-label="Time left"
            className={`text-3xl font-bold tabular-nums ${left <= 15 ? "text-error" : "text-on-surface"}`}
          >
            {clock(left)}
          </span>
        )}
      </div>

      {phase === "verdict" ? (
        <div ref={focusRef} tabIndex={-1} role="group" aria-label={`Verdict on ${company.name}`} className="space-y-4 scroll-mt-20">
          <ScreenVerdict company={company} decision={decision} reasoning={reason} />
          <button
            onClick={next}
            className="w-full min-h-12 font-semibold bg-primary text-on-primary rounded-lg hover:opacity-90 transition-opacity"
          >
            {results.length < queue.length ? "Next Company" : "See Results"}
          </button>
        </div>
      ) : (
        <div ref={focusRef} tabIndex={-1} role="group" aria-label={`${company.name}, company ${position + 1} of ${queue.length}`} className="space-y-4 scroll-mt-20">
          <ScreenFacts company={company} />
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 md:p-5">
            <h3 id="quick-screen-question" className="text-base font-semibold text-on-surface mb-3">
              Would you spend diligence money on this at that price?
            </h3>
            <div role="group" aria-labelledby="quick-screen-question" className="grid grid-cols-3 gap-2 mb-3">
              {DECISIONS.map(([value, selected]) => (
                <button
                  key={value}
                  onClick={() => setDecision(value)}
                  aria-pressed={decision === value}
                  className={`min-h-12 text-base font-semibold rounded-lg border-2 transition-colors ${
                    decision === value ? selected : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  {VERDICT_LABELS[value]}
                </button>
              ))}
            </div>
            <textarea
              aria-label="Your reason"
              className="w-full border border-outline-variant bg-surface-container-low rounded-lg p-3 text-base sm:text-sm text-on-surface min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
              placeholder={decision === "depends" ? "On what price or condition?" : "Why? One sentence..."}
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
            />
            {left === 0 && (
              <p role="alert" className="mt-2 text-sm font-semibold text-error">Time's up! Submit your decision.</p>
            )}
            <button
              onClick={submit}
              disabled={!canSubmit}
              className="mt-3 w-full min-h-12 font-semibold rounded-lg transition-colors bg-primary text-on-primary enabled:hover:opacity-90 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
            >
              Submit Decision
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
