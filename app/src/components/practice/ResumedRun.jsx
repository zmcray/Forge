/** Shown on a run begun on an earlier day: it is kept until the user starts over. */
export default function ResumedRun({ session }) {
  const { entries, startOver } = session;
  const scored = entries.filter((e) => e.status === "scored").length;
  return (
    <div className="bg-surface-container-low rounded-lg px-4 py-2 mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p className="text-sm text-on-surface-variant">
        You started this case on an earlier day. {scored} of {entries.length} questions scored.
      </p>
      <button
        onClick={startOver}
        className="min-h-10 px-4 rounded-lg text-sm font-semibold border border-outline-variant text-on-surface hover:bg-surface-container transition-colors"
      >
        Start over
      </button>
    </div>
  );
}
