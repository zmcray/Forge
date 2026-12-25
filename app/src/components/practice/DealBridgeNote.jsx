import { dealBridge, ebitdaWalk } from "../../data/dealBridge";
import { formatMoney } from "../../utils/addBackMath";
import Icon from "./Icon";

function WalkRow({ label, amount, total }) {
  return (
    <tr className={total ? "font-semibold border-y border-outline-variant" : ""}>
      <th scope="row" className={`text-left py-1.5 pr-3 ${total ? "" : "font-normal"}`}>{label}</th>
      <td className="text-right py-1.5 font-mono whitespace-nowrap">{formatMoney(amount, { signed: !total })}</td>
    </tr>
  );
}

/** How the three deal exercises on one company fit together. Only after committing. */
export default function DealBridgeNote({ companyId }) {
  const { from, steps, to } = ebitdaWalk(companyId);
  return (
    <details className="group bg-surface-container-lowest border border-outline-variant/50 rounded-xl">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-11 p-4 flex items-start gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-primary">
        <Icon name="chevron_right" size="lg" className="text-on-surface-variant group-open:rotate-90 transition-transform" />
        <span>
          <span className="block text-sm font-semibold text-on-surface">How the LBO, add-backs and memo fit together</span>
          <span className="block text-xs text-on-surface-variant mt-0.5">Gives away the answers to all three exercises on this company.</span>
        </span>
      </summary>
      <div className="px-4 pb-4 text-sm text-on-surface">
        <p className="max-w-prose">{dealBridge(companyId)}</p>
        <table className="mt-4 w-full max-w-md">
          <caption className="text-left font-semibold pb-1">From the seller&apos;s EBITDA to the supported figure</caption>
          <tbody>
            <WalkRow total label="Seller's adjusted EBITDA" amount={from} />
            {steps.map((step) => <WalkRow key={step.label} {...step} />)}
            <WalkRow total label="Supported EBITDA" amount={to} />
          </tbody>
        </table>
      </div>
    </details>
  );
}
