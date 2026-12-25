import { STATUS_CHIP_COLORS } from "../../utils/format";
import { formatLine } from "../../utils/lboLines";
import { nameLine } from "../../utils/lboGrading";
import { CHIP } from "./styles";

const STATUS = {
  right: { label: "Right", chip: STATUS_CHIP_COLORS.success },
  carried: { label: "Right method", chip: STATUS_CHIP_COLORS.warning },
  missed: { label: "Missed", chip: STATUS_CHIP_COLORS.error },
};

export function StatusChip({ status }) {
  return <span className={`${CHIP} ${STATUS[status].chip}`}>{STATUS[status].label}</span>;
}

function explain(line) {
  if (line.status === "carried") {
    return `Right method, carried an earlier error. Your own figures lead to ${formatLine(line.implied, line.unit)}.`;
  }
  return line.status === "missed" ? line.slip : null;
}

/** The learner's figure beside the right one, with the arithmetic behind it. */
export default function LineResult({ line, fullName = false }) {
  const note = explain(line);
  return (
    <li className="py-3 border-b border-outline-variant/50 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-on-surface">{fullName ? nameLine(line) : line.label}</p>
        <StatusChip status={line.status} />
      </div>
      <dl className="mt-1 flex flex-wrap gap-x-6 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-on-surface-variant">Yours</dt>
          <dd className="font-mono text-on-surface">{line.answer === null ? "Blank" : formatLine(line.answer, line.unit)}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-on-surface-variant">Correct</dt>
          <dd className="font-mono font-semibold text-on-surface">{formatLine(line.key, line.unit)}</dd>
        </div>
      </dl>
      {note && <p className="mt-1.5 text-sm text-on-surface border-l-2 border-warning pl-3">{note}</p>}
      <p className="mt-1 text-xs text-on-surface-variant">{line.work}</p>
    </li>
  );
}
