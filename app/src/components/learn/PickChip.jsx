/**
 * One number the learner can put into a formula slot: drag it, or press it
 * (tap, click, Enter, Space) and then press a slot. A div with a button role,
 * because Firefox does not start a drag from a real <button>. It sits on a row
 * that already names it, so only the value is drawn.
 */
export default function PickChip({ item, isPlaced, isSelected, onSelect }) {
  const select = () => {
    if (!isPlaced) onSelect(item.id);
  };

  const handleKeyDown = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    select();
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData("text/plain", item.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const look = isPlaced
    ? "border-transparent bg-surface-container-high text-on-surface-variant"
    : isSelected
      ? "border-primary bg-primary text-on-primary cursor-grab"
      : "border-primary/40 bg-secondary-container text-on-surface cursor-grab active:cursor-grabbing hover:border-primary";

  return (
    <div
      role="button"
      tabIndex={isPlaced ? -1 : 0}
      aria-label={`${item.label} ${item.value}`}
      aria-pressed={isSelected}
      aria-disabled={isPlaced}
      draggable={!isPlaced}
      onDragStart={handleDragStart}
      onClick={select}
      onKeyDown={handleKeyDown}
      className={`inline-flex items-center justify-center shrink-0 min-w-16 min-h-10 sm:min-h-8 px-2.5 py-1 rounded-md border text-sm font-semibold tabular-nums select-none transition-colors ${look}`}
    >
      {isPlaced ? "Used" : item.value}
    </div>
  );
}
