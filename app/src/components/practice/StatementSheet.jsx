import { useDialog } from "../../hooks/useDialog";
import Icon from "./Icon";
import StatementPanel from "./StatementPanel";

/** Statements as a bottom sheet, for widths with no room beside the question. */
export default function StatementSheet({ onClose, ...panelProps }) {
  const { dialogRef, dialogProps } = useDialog({ onClose });
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label="Statements"
        className="relative flex flex-col h-[85dvh] w-full max-w-3xl mx-auto bg-surface-container-lowest rounded-t-2xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between pl-4 pr-2 pt-2 shrink-0">
          <h2 className="text-sm font-bold">Statements</h2>
          <button
            onClick={onClose}
            aria-label="Close statements"
            className="w-11 h-11 grid place-items-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <Icon name="close" size="lg" />
          </button>
        </div>
        <StatementPanel {...panelProps} />
      </div>
    </div>
  );
}
