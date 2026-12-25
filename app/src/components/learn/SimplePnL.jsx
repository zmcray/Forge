import { useId, useState } from "react";
import PickChip from "./PickChip";

const DEFAULT_PNL_LINES = [
  { id: "revenue", label: "Revenue", value: "$32.5M" },
  { id: "cogs", label: "COGS", value: "($20.8M)" },
  { id: "gross-profit", label: "Gross Profit", value: "$11.7M", isSummary: true },
  { id: "sga", label: "SG&A", value: "($7.3M)" },
  { id: "depreciation", label: "Depreciation", value: "($1.1M)" },
  { id: "amortization", label: "Amortization", value: "($0.1M)" },
  { id: "interest", label: "Interest Expense", value: "($0.3M)" },
  { id: "other-income", label: "Other Income", value: "$0.2M" },
  { id: "net-income", label: "Net Income", value: "$3.1M", isSummary: true },
];

function LineValue({ item, chip }) {
  return chip || <span className="text-sm tabular-nums text-on-surface">{item.value}</span>;
}

/**
 * The statement the numbers come from. Lines the formula could use are chips.
 * Add-backs are only marked once the formula is built (`showAddBacks`).
 */
export default function SimplePnL({
  draggables,
  supplementalItems = [],
  placedItemIds,
  selectedId,
  onSelect,
  sgaBreakdown = [],
  showAddBacks = false,
  pnlLines = DEFAULT_PNL_LINES,
  title = "Summit Mechanical Services (2025)",
}) {
  const [sgaExpanded, setSgaExpanded] = useState(false);
  const sgaId = useId();
  const hasSgaBreakdown = sgaBreakdown.length > 0;

  const chipFor = (id) => {
    const item = draggables.find((d) => d.id === id);
    return (
      item && (
        <PickChip
          item={item}
          isPlaced={placedItemIds.has(id)}
          isSelected={selectedId === id}
          onSelect={onSelect}
        />
      )
    );
  };

  const renderLine = (line) => {
    const expandable = line.id === "sga" && hasSgaBreakdown;
    return (
      <div key={line.id}>
        <div
          className={`flex items-center justify-between gap-3 px-4 py-1.5 ${line.isSummary ? "bg-surface-container-low" : ""}`}
        >
          {expandable ? (
            <button
              type="button"
              onClick={() => setSgaExpanded((open) => !open)}
              aria-expanded={sgaExpanded}
              aria-controls={sgaId}
              className="flex items-center gap-1 py-1 text-sm text-on-surface text-left"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                {sgaExpanded ? "expand_less" : "expand_more"}
              </span>
              {line.label}
              <span className="text-xs text-primary font-medium underline underline-offset-2 ml-1">
                {sgaExpanded ? "Hide detail" : "Show detail"}
              </span>
            </button>
          ) : (
            <span
              className={`text-sm ${line.isSummary ? "font-semibold text-on-surface" : "text-on-surface-variant"}`}
            >
              {line.label}
            </span>
          )}
          <LineValue item={line} chip={chipFor(line.id)} />
        </div>
        {expandable && (
          <div id={sgaId} hidden={!sgaExpanded} className="bg-surface-container-low py-1">
            {showAddBacks && (
              <p className="px-4 pl-8 py-1 text-xs font-medium text-warning">
                * = potential add-back
              </p>
            )}
            {sgaBreakdown.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 pl-8 py-1">
                <span
                  className={`text-xs ${showAddBacks && item.isAddBack ? "text-warning font-medium" : "text-on-surface-variant"}`}
                >
                  {showAddBacks && item.isAddBack && "* "}
                  {item.label}
                </span>
                <LineValue item={item} chip={chipFor(item.id)} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg overflow-hidden">
      <div className="bg-inverse-surface text-inverse-on-surface px-4 py-2 text-sm font-semibold">
        {title}
      </div>
      {pnlLines.length > 0 && (
        <div className="divide-y divide-outline-variant/40">{pnlLines.map(renderLine)}</div>
      )}
      {supplementalItems.length > 0 && (
        <div className="border-t border-outline-variant">
          <p className="bg-surface-container px-4 py-1.5 text-xs font-semibold text-on-surface">
            Additional Items
          </p>
          <div className="divide-y divide-outline-variant/40">
            {supplementalItems.map((item) => (
              <div key={item.id} className="px-4 py-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-on-surface-variant">{item.label}</span>
                  <LineValue item={item} chip={chipFor(item.id)} />
                </div>
                {item.note && (
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{item.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
