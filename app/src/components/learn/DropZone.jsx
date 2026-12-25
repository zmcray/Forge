import { useState } from "react";

/**
 * A formula slot. Takes a dragged chip, or the selected chip when pressed. It
 * stays the same button once filled, so keyboard focus is not lost.
 */
export default function DropZone({ zone, filledItem, isIncorrect, isArmed, onDrop, onPress }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    if (filledItem) return;
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    onDrop(zone.id, e.dataTransfer.getData("text/plain"));
  };

  const look = filledItem
    ? "border-on-tertiary-container bg-tertiary-container text-on-tertiary-container cursor-default"
    : isIncorrect
      ? "border-dashed border-error bg-error-container text-on-error-container animate-[shake_0.6s_ease-in-out]"
      : isDragOver || isArmed
        ? "border-dashed border-primary bg-secondary-container text-on-surface"
        : "border-dashed border-outline-variant bg-surface-container-low text-on-surface-variant";

  return (
    <button
      type="button"
      aria-label={
        filledItem ? `Filled: ${filledItem.label} ${filledItem.value}` : `Empty slot: ${zone.hint}`
      }
      aria-disabled={Boolean(filledItem)}
      className={`w-full sm:min-w-[180px] min-h-11 rounded-lg px-4 py-2 border-2 text-sm flex items-center gap-2 transition-colors ${look}`}
      onClick={() => !filledItem && onPress(zone.id)}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {filledItem ? (
        <>
          <span className="font-medium text-left">{filledItem.label}</span>
          <span className="text-xs ml-auto">{filledItem.value}</span>
        </>
      ) : (
        <span className="flex-1 text-center">{zone.hint}</span>
      )}
    </button>
  );
}
