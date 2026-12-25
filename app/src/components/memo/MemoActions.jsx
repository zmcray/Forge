import { createPortal } from "react-dom";
import { restartMemo, reviseMemo } from "../../hooks/useMemoProgress";
import { isDenseMemo, memoToMarkdown } from "../../utils/memoFormat";
import ConfirmRestart from "../practice/ConfirmRestart";
import Icon from "../practice/Icon";
import useCopyText from "../practice/useCopyText";
import MemoPage from "./MemoPage";
import { PRIMARY, SECONDARY } from "./styles";
import "./memoPrint.css";

const COPY_LABELS = { copied: "Copied", failed: "Copy failed" };

/** What to do with a finished memo. Also mounts the print page, hidden on screen. */
export default function MemoActions({ company, record }) {
  const [copyStatus, copy] = useCopyText();
  const { memo, submittedAt } = record;
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => reviseMemo(company.id)} className={PRIMARY}>
        <Icon name="edit" /> Revise and resubmit
      </button>
      <button onClick={() => copy(memoToMarkdown(company, memo))} className={SECONDARY}>
        <Icon name="content_copy" />
        <span aria-live="polite">{COPY_LABELS[copyStatus] ?? "Copy as Markdown"}</span>
      </button>
      <button onClick={() => window.print()} className={SECONDARY}>
        <Icon name="print" /> Print
      </button>
      <ConfirmRestart
        label="Start over"
        question="Clear this memo? Your scores are kept."
        yes="Yes, clear it"
        no="Keep it"
        onConfirm={() => restartMemo(company.id)}
      />
      {createPortal(
        <div id="memo-print" data-dense={isDenseMemo(memo)}>
          <MemoPage company={company} memo={memo} submittedAt={submittedAt} />
        </div>,
        document.body,
      )}
    </div>
  );
}
