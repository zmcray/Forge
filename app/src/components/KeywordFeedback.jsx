import { STATUS_CHIP_COLORS } from "../utils/format";

export default function KeywordFeedback({ text, keywords }) {
  const lower = text.toLowerCase();
  const found = keywords.filter((k) => lower.includes(k.toLowerCase()));

  return (
    <div className="bg-secondary-container/50 border border-outline-variant/30 rounded-lg p-3 mb-3 text-sm">
      <p className="font-semibold text-on-secondary-container mb-1">
        Key Factors: {found.length}/{keywords.length} identified
      </p>
      <div className="flex flex-wrap gap-1.5 mt-1">
        {keywords.map((k) => (
          <span
            key={k}
            className={`text-xs px-2 py-0.5 rounded-full ${found.includes(k) ? STATUS_CHIP_COLORS.success : STATUS_CHIP_COLORS.error}`}
          >
            {found.includes(k) ? "\u2713" : "\u2717"} {k}
          </span>
        ))}
      </div>
    </div>
  );
}
