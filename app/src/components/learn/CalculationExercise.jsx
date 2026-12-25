import { useEffect, useRef, useState } from "react";
import useFocusOnChange from "../../hooks/useFocusOnChange";
import { useRecordLearnScore } from "../../hooks/useLearnAttempt";
import { getScoreChipClass } from "../../utils/format";
import { scoreFromMisses } from "../../utils/learnScores";
import AttemptedRow from "./AttemptedRow";
import CalculationBuilder from "./CalculationBuilder";
import SimplePnL from "./SimplePnL";

const FLASH_MS = 600;

function solve(zones) {
  const used = new Set();
  return Object.fromEntries(
    zones.map((zone) => {
      const id = zone.correctIds.find((candidate) => !used.has(candidate));
      used.add(id);
      return [zone.id, id];
    }),
  );
}

/**
 * Build a formula from the statement by dragging a number into a slot, or by
 * pressing the number and then the slot. A wrong pick bounces back and costs a
 * point; the finished formula is the attempt.
 */
export default function CalculationExercise({ exercise, isComplete, score, onComplete }) {
  const record = useRecordLearnScore();
  const [filled, setFilled] = useState(() => (isComplete ? solve(exercise.zones) : {}));
  const [selectedId, setSelectedId] = useState(null);
  const [misses, setMisses] = useState(0);
  const [retry, setRetry] = useState(false);
  const [finalScore, setFinalScore] = useState(isComplete ? (score ?? null) : null);
  const [incorrectFlash, setIncorrectFlash] = useState(null);
  const [message, setMessage] = useState(null); // { text, tone: "info" | "warn" }
  const [expanded, setExpanded] = useState(!isComplete);
  const flashTimer = useRef(null);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  // Opening the collapsed row and Try Again both remove the button that was pressed.
  const focusRef = useFocusOnChange(`${expanded}/${retry && finalScore === null}`);

  const itemById = (id) => exercise.draggables.find((d) => d.id === id);
  const isRevealed = exercise.zones.every((zone) => filled[zone.id]);

  const finish = (missCount) => {
    const result = scoreFromMisses(missCount);
    setFinalScore(result);
    record({
      questionType: "metric",
      score: result,
      atomId: exercise.id,
      atomType: "learn-exercise",
      answer: `Built ${exercise.resultLabel} with ${missCount} wrong ${missCount === 1 ? "pick" : "picks"}`,
      retry,
    });
    onComplete(exercise.id);
  };

  const place = (zoneId, itemId) => {
    const zone = exercise.zones.find((z) => z.id === zoneId);
    const item = itemById(itemId);
    if (!zone || !item || filled[zoneId] || Object.values(filled).includes(itemId)) return;
    setSelectedId(null);

    if (item.rejectMessage || !zone.correctIds.includes(itemId)) {
      setMisses((n) => n + 1);
      setIncorrectFlash(zoneId);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setIncorrectFlash(null), FLASH_MS);
      setMessage({
        tone: "warn",
        text: item.rejectMessage ?? `${item.label} does not belong in that slot. Try another number.`,
      });
      return;
    }

    const next = { ...filled, [zoneId]: itemId };
    const left = exercise.zones.filter((z) => !next[z.id]).length;
    setFilled(next);
    if (left > 0) {
      setMessage({ tone: "info", text: `${item.label} placed. ${left} ${left === 1 ? "slot" : "slots"} to go.` });
      return;
    }
    setMessage({ tone: "info", text: `Formula complete: ${exercise.resultLabel} is ${exercise.resultValue}.` });
    finish(misses);
  };

  const handleSelect = (itemId) => {
    if (selectedId === itemId) {
      setSelectedId(null);
      setMessage(null);
      return;
    }
    setSelectedId(itemId);
    setMessage({ tone: "info", text: `${itemById(itemId).label} selected. Now choose a slot.` });
  };

  const handlePress = (zoneId) => {
    if (selectedId) place(zoneId, selectedId);
    else setMessage({ tone: "info", text: "Choose a number first, then a slot." });
  };

  const handleRetry = () => {
    setFilled({});
    setMisses(0);
    setMessage(null);
    setFinalScore(null);
    setRetry(true);
  };

  if (!expanded) {
    return (
      <AttemptedRow label={exercise.instruction} score={score} onOpen={() => setExpanded(true)} />
    );
  }

  // Exercises without a P&L (the LBO ones) put the formula above its inputs.
  const usesPnl = exercise.pnlLines === undefined || exercise.pnlLines.length > 0;

  return (
    <div
      ref={focusRef}
      tabIndex={-1}
      role="group"
      aria-label="Exercise"
      className="scroll-mt-20 border border-outline-variant/40 rounded-lg overflow-hidden my-3"
    >
      <div className="bg-secondary-container px-4 py-2 min-h-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-on-surface">Exercise</span>
          {retry && <span className="text-xs text-on-surface">Practice run, not recorded</span>}
          {isRevealed && finalScore !== null && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${getScoreChipClass(finalScore)}`}>
              {finalScore}/5
            </span>
          )}
        </div>
        {isRevealed && (
          <button
            type="button"
            onClick={handleRetry}
            className="py-1 text-xs font-semibold text-on-surface underline underline-offset-2 hover:opacity-80"
          >
            Try Again
          </button>
        )}
      </div>
      <div className="p-3 sm:p-4 bg-surface-container-lowest">
        <p className="text-on-surface font-medium mb-1">{exercise.instruction}</p>
        <p className="text-xs text-on-surface-variant mb-4">
          Press a number, then a slot, or drag it across.
        </p>
        <div className={usesPnl ? "grid gap-5 lg:grid-cols-2 lg:items-start" : "grid gap-5"}>
          <div className={usesPnl ? "lg:order-2" : ""}>
            <CalculationBuilder
              layout={exercise.layout}
              zones={exercise.zones}
              filledZones={filled}
              draggables={exercise.draggables}
              incorrectFlash={incorrectFlash}
              isRevealed={isRevealed}
              isArmed={selectedId !== null}
              resultLabel={exercise.resultLabel}
              resultValue={exercise.resultValue}
              explanation={exercise.explanation}
              onDrop={place}
              onPress={handlePress}
            />
            <div role="status" className="mt-3 min-h-6 text-sm">
              {message && (
                <p
                  className={
                    message.tone === "warn"
                      ? "rounded-lg border border-warning/40 bg-warning-container p-3 text-on-warning-container"
                      : "text-on-surface-variant"
                  }
                >
                  {message.text}
                </p>
              )}
            </div>
          </div>
          <SimplePnL
            draggables={exercise.draggables}
            supplementalItems={exercise.supplementalItems || []}
            placedItemIds={new Set(Object.values(filled))}
            selectedId={selectedId}
            onSelect={handleSelect}
            showAddBacks={isRevealed}
            sgaBreakdown={exercise.sgaBreakdown || []}
            pnlLines={exercise.pnlLines}
            title={exercise.paletteTitle}
          />
        </div>
      </div>
    </div>
  );
}
