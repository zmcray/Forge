import DropZone from "./DropZone";
import SolutionPanel from "./SolutionPanel";

const operator = "shrink-0 text-center text-xl text-on-surface-variant";

function Result({ isRevealed, label, value }) {
  if (!isRevealed) {
    return (
      <span className="text-2xl font-bold text-on-surface-variant" aria-label="Result not shown yet">
        ?
      </span>
    );
  }
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 text-on-tertiary-container">
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-sm">{label}</span>
    </span>
  );
}

/**
 * The formula: slots laid out as a division, a product or a sum. The result
 * stays a question mark until every slot is right.
 */
export default function CalculationBuilder({
  layout, zones, filledZones, draggables, incorrectFlash, isRevealed, isArmed,
  resultLabel, resultValue, explanation, onDrop, onPress,
}) {
  const slot = (zone) => (
    <DropZone
      key={zone.id}
      zone={zone}
      filledItem={draggables.find((d) => d.id === filledZones[zone.id])}
      isIncorrect={incorrectFlash === zone.id}
      isArmed={isArmed}
      onDrop={onDrop}
      onPress={onPress}
    />
  );
  const result = <Result isRevealed={isRevealed} label={resultLabel} value={resultValue} />;
  const equals = <span className={operator}>=</span>;

  const layouts = {
    division: () => (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex flex-col gap-1.5">
          {slot(zones[0])}
          <div className="border-t-2 border-on-surface" />
          {slot(zones[1])}
        </div>
        <div className="flex items-center gap-3">
          {equals}
          {result}
        </div>
      </div>
    ),
    multiplication: () => (
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        <div>{slot(zones[0])}</div>
        <span className={operator}>&times;</span>
        <div>{slot(zones[1])}</div>
        <div className="flex items-center gap-3">
          {equals}
          {result}
        </div>
      </div>
    ),
    addition: () => (
      <div className="flex flex-col gap-1.5 max-w-sm">
        {zones.map((zone, i) => (
          <div key={zone.id} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-center text-on-surface-variant font-mono">
              {i > 0 ? "+" : ""}
            </span>
            {slot(zone)}
          </div>
        ))}
        <div className="border-t-2 border-on-surface ml-7 mt-1" />
        <div className="flex items-center gap-2 ml-7">
          {equals}
          {result}
        </div>
      </div>
    ),
  };

  return (
    <div>
      {(layouts[layout] ?? layouts.addition)()}
      {isRevealed && explanation && (
        <div className="mt-4">
          <SolutionPanel title="Why this matters">{explanation}</SolutionPanel>
        </div>
      )}
    </div>
  );
}
