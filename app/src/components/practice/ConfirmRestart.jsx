import { useState } from "react";
import useFocusOnChange from "../../hooks/useFocusOnChange";

const BUTTON =
  "min-h-11 px-4 inline-flex items-center justify-center text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors";

/** A button that clears work, asked twice. Backing out returns focus to the button. */
export default function ConfirmRestart({ label, question, yes, no, onConfirm }) {
  const [asking, setAsking] = useState(false);
  const buttonRef = useFocusOnChange(asking);
  if (!asking) {
    return <button ref={buttonRef} onClick={() => setAsking(true)} className={BUTTON}>{label}</button>;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-sm text-on-surface-variant">{question}</p>
      <button autoFocus onClick={onConfirm} className={BUTTON}>{yes}</button>
      <button onClick={() => setAsking(false)} className={BUTTON}>{no}</button>
    </div>
  );
}
