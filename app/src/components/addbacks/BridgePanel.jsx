import { formatMoney } from "../../utils/addBackMath";
import { formatMultiple, formatValue } from "../../utils/format";

const NUMBER = "text-right font-mono py-2 pl-2 whitespace-nowrap";

function TotalRow({ label, seller, yours, strong }) {
  const tone = strong ? "font-semibold text-on-surface" : "text-on-surface-variant";
  return (
    <tr className="border-t border-outline-variant/60">
      <th scope="row" className={`text-left py-2 px-1 ${tone}`}>{label}</th>
      <td className={`${NUMBER} text-on-surface-variant`}>{seller}</td>
      <td className={`${NUMBER} pr-1 ${tone}`}>{yours}</td>
    </tr>
  );
}

/** The bridge from reported EBITDA to price, seller beside learner. Each item opens its card. */
export default function BridgePanel({ schedule, bridge, index, onOpen }) {
  const { items, multiple } = schedule;
  return (
    <section aria-labelledby="bridge-title" className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-4">
      <h2 id="bridge-title" className="text-base font-bold font-headline text-on-surface">EBITDA bridge</h2>
      <table className="w-full text-sm mt-2">
        <thead>
          <tr className="text-xs text-on-surface-variant">
            <th scope="col" className="text-left font-semibold py-1"><span className="sr-only">Item</span></th>
            <th scope="col" className="text-right font-semibold py-1 pl-2">Seller</th>
            <th scope="col" className="text-right font-semibold py-1 pl-2 pr-1">You</th>
          </tr>
        </thead>
        <tbody>
          <TotalRow label="Reported EBITDA" seller={formatMoney(bridge.reported)} yours={formatMoney(bridge.reported)} />
          {items.map((item, i) => (
            <tr key={item.id} className={`border-t border-outline-variant/60 ${i === index ? "bg-surface-container" : ""}`}>
              <th scope="row" className="text-left font-normal">
                <button
                  onClick={() => onOpen(i)}
                  aria-current={i === index ? "true" : undefined}
                  className="w-full min-h-10 py-1 px-1 text-left text-on-surface underline decoration-outline-variant underline-offset-4 hover:decoration-primary"
                >
                  {item.title}
                </button>
              </th>
              <td className={`${NUMBER} text-on-surface-variant`}>
                {item.offSchedule ? "None" : formatMoney(item.claimed, { signed: true })}
              </td>
              <td className={`${NUMBER} pr-1 text-on-surface`}>
                {bridge.amounts[i] === null ? (
                  <span className="font-body text-xs text-on-surface-variant">To rule</span>
                ) : (
                  formatMoney(bridge.amounts[i], { signed: true })
                )}
              </td>
            </tr>
          ))}
          <TotalRow strong label="Adjusted EBITDA" seller={formatMoney(bridge.seller)} yours={formatMoney(bridge.yours)} />
          <TotalRow
            strong
            label={`Price at ${formatMultiple(multiple)}`}
            seller={formatValue(bridge.seller * multiple, "$M")}
            yours={formatValue(bridge.yours * multiple, "$M")}
          />
        </tbody>
      </table>
    </section>
  );
}
