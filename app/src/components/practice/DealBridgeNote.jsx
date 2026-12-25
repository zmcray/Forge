import { dealBridge } from "../../data/dealBridge";
import Icon from "./Icon";

/** How the three deal exercises on one company fit together. Only after committing. */
export default function DealBridgeNote({ companyId }) {
  return (
    <details className="group bg-surface-container-lowest border border-outline-variant/50 rounded-xl">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-11 p-4 flex items-start gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-primary">
        <Icon name="chevron_right" size="lg" className="text-on-surface-variant group-open:rotate-90 transition-transform" />
        <span>
          <span className="block text-sm font-semibold text-on-surface">How the LBO, add-backs and memo fit together</span>
          <span className="block text-xs text-on-surface-variant mt-0.5">Gives away the answers to all three exercises on this company.</span>
        </span>
      </summary>
      <p className="px-4 pb-4 text-sm text-on-surface max-w-prose">{dealBridge(companyId)}</p>
    </details>
  );
}
