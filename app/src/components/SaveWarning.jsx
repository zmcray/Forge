import { useState, useSyncExternalStore } from "react";
import { hasSaveFailed, subscribeSaveFailure } from "../utils/storage";

/** Tells the user, once, that the browser is refusing to keep their work. */
export default function SaveWarning() {
  const failed = useSyncExternalStore(subscribeSaveFailure, hasSaveFailed);
  const [dismissed, setDismissed] = useState(false);
  if (!failed || dismissed) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:max-w-sm z-[60] bg-error-container text-on-error-container rounded-xl shadow-lg p-4 text-sm"
    >
      <p className="font-semibold">Your progress is not being saved</p>
      <p className="mt-1">
        This browser refused to store data (storage full or blocked). Free up space or leave private
        browsing before you close the tab.
      </p>
      <button onClick={() => setDismissed(true)} className="mt-2 font-semibold underline">
        Dismiss
      </button>
    </div>
  );
}
