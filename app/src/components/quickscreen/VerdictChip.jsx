import { VERDICT_LABELS } from "../../data/quickScreen";

const STYLES = {
  go: "bg-tertiary-container text-on-tertiary-container",
  depends: "bg-warning-container text-on-warning-container",
  "no-go": "bg-error-container text-on-error-container",
};

export default function VerdictChip({ verdict, large = false }) {
  return (
    <span className={`inline-block font-bold rounded-full ${STYLES[verdict]} ${large ? "text-base px-4 py-1" : "text-xs px-2.5 py-0.5"}`}>
      {VERDICT_LABELS[verdict]}
    </span>
  );
}
