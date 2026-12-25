import { useDialog } from "../../hooks/useDialog";
import Icon from "../practice/Icon";
import DealBrief from "./DealBrief";

/** The deal brief as a bottom sheet, for widths with no room beside the work. */
export default function BriefSheet({ onClose, ...brief }) {
  const { dialogRef, dialogProps } = useDialog({ onClose });
  return (
    <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label="Deal brief"
        className="relative flex flex-col h-[85dvh] w-full max-w-3xl mx-auto bg-surface-container-lowest rounded-t-2xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between pl-4 pr-2 pt-2 shrink-0">
          <h2 className="text-sm font-bold">Deal brief</h2>
          <button
            onClick={onClose}
            aria-label="Close deal brief"
            className="w-11 h-11 grid place-items-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <Icon name="close" size="lg" />
          </button>
        </div>
        <div
          role="region"
          aria-label="Deal brief details"
          tabIndex={0}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <DealBrief {...brief} />
        </div>
      </div>
    </div>
  );
}
