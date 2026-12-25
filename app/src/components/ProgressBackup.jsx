import { useRef, useState } from "react";
import { exportProgress, importProgress, parseBackup } from "../utils/progressBackup";

const BUTTON =
  "min-h-10 px-4 text-sm font-semibold rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-colors";

function download() {
  const blob = new Blob([JSON.stringify(exportProgress(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `forge-progress-${new Date().toLocaleDateString("en-CA")}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

const reload = () => window.location.reload();

/** Self-contained card: place it anywhere. `onImported` defaults to a page reload. */
export default function ProgressBackup({ onImported = reload }) {
  const inputRef = useRef(null);
  const [error, setError] = useState(null);

  const handleFile = async (event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      parseBackup(text); // refuse a bad file before asking anything
      if (
        window.confirm(
          "Replace your progress on this device with this backup? A copy of the current progress is kept first.",
        )
      ) {
        importProgress(text);
        onImported();
      }
    } catch (err) {
      console.warn("[Forge] Import failed:", err);
      setError(err.message);
    } finally {
      input.value = ""; // allow choosing the same file again
    }
  };

  return (
    <div className="bg-surface-container-lowest ghost-border rounded-xl p-5">
      <h3 className="text-lg font-bold font-headline text-on-surface">Back up your progress</h3>
      <p className="text-sm text-on-surface-variant mt-1 mb-3">
        Scores live only in this browser. Export a file to keep a copy or move to another device.
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={download} className={BUTTON}>
          Export progress
        </button>
        <button onClick={() => inputRef.current.click()} className={BUTTON}>
          Import progress
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          aria-label="Progress backup file"
          onChange={handleFile}
          className="hidden"
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
