import { useState } from "react";
import { restartLbo } from "../../hooks/useLboProgress";
import { SECONDARY } from "./styles";

export default function RestartLbo({ companyId }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return <button onClick={() => setConfirming(true)} className={SECONDARY}>Start this deal again</button>;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-sm text-on-surface-variant">Clear these figures? Past scores are kept, and the new run counts as a retry.</p>
      <button autoFocus onClick={() => restartLbo(companyId)} className={SECONDARY}>Yes, start again</button>
      <button onClick={() => setConfirming(false)} className={SECONDARY}>Keep them</button>
    </div>
  );
}
