import { formatMoney, rulingWord } from "../../utils/addBackMath";
import { STATUS_CHIP_COLORS, formatMultiple, formatValue } from "../../utils/format";
import Icon from "../practice/Icon";
import EvidenceList from "./EvidenceList";

const VERDICTS = {
  right: { label: "Right", chip: STATUS_CHIP_COLORS.success },
  over: { label: "Allowed too much", chip: STATUS_CHIP_COLORS.error },
  under: { label: "Cut too much", chip: STATUS_CHIP_COLORS.warning },
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function Side({ label, item, ruling, amount, className, children }) {
  return (
    <div className={`rounded-lg p-3 text-sm min-w-0 ${className}`}>
      <p className="text-xs font-semibold text-on-surface-variant">{label}</p>
      <p className="mt-1 font-semibold text-on-surface">
        {capitalize(rulingWord(item, ruling))}
        <span className="font-mono ml-2">{formatMoney(amount, { signed: true })}</span>
      </p>
      {children}
    </div>
  );
}

/** One ruling beside the supported one. Misses start open. */
export default function ResultItem({ row, multiple }) {
  const { item, entry, amount, error, verdict } = row;
  const { label, chip } = VERDICTS[verdict];
  const size = Math.abs(error);
  const range = item.range?.map(Math.abs).sort((a, b) => a - b).map((value) => formatMoney(value));

  return (
    <li className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl overflow-hidden">
      <details open={verdict !== "right"} className="group">
        <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-11 p-3 sm:p-4 flex items-start gap-2 hover:bg-surface-container-low">
          <Icon name="chevron_right" size="lg" className="text-on-surface-variant group-open:rotate-90 transition-transform" />
          <span className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-sm font-semibold text-on-surface">{item.title}</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap ${chip}`}>{label}</span>
          </span>
        </summary>
        <div className="px-3 sm:px-4 pb-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Side label="You" item={item} ruling={entry?.ruling} amount={amount} className="bg-surface-container-low">
              {entry?.reason && <p className="mt-1 text-on-surface-variant break-words">{entry.reason}</p>}
            </Side>
            <Side label="Supported" item={item} ruling={item.ruling} amount={item.supported} className="bg-secondary-container">
              {range && <p className="mt-1 text-on-surface-variant">Anything from {range[0]} to {range[1]} counts as right.</p>}
            </Side>
          </div>
          {error !== 0 && (
            <p className="mt-3 text-sm font-semibold text-on-surface">
              {formatMoney(size)} {error > 0 ? "too high" : "too low"} at {formatMultiple(multiple)} is{" "}
              {formatValue(size * multiple, "$M")} {error > 0 ? "overpaid" : "off your bid"}.
            </p>
          )}
          <p className="mt-3 text-sm text-on-surface">{item.reason}</p>
          <p className="mt-2 text-sm text-on-surface-variant">
            <span className="font-semibold text-on-surface">Lesson:</span> {item.lesson}
          </p>
          <details className="mt-2 group/evidence">
            <summary className="min-h-10 flex items-center gap-1 cursor-pointer text-sm font-medium text-on-surface-variant hover:text-on-surface">
              <Icon name="expand_more" className="group-open/evidence:rotate-180 transition-transform" />
              Show the evidence again
            </summary>
            <p className="text-sm text-on-surface mb-2"><span className="font-semibold">Seller:</span> {item.seller}</p>
            <EvidenceList evidence={item.evidence} />
          </details>
        </div>
      </details>
    </li>
  );
}
