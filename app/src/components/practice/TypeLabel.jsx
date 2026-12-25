import { QUESTION_TYPES } from "../../data/questionTypes";
import Icon from "./Icon";

/** Question type as an icon and a name. */
export default function TypeLabel({ type, className = "" }) {
  const info = QUESTION_TYPES[type];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface ${className}`}>
      <Icon name={info?.icon ?? "help"} className="text-on-surface-variant" />
      {info?.label ?? type}
    </span>
  );
}
