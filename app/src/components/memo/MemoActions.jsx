import { useState } from "react";
import { createPortal } from "react-dom";
import { restartMemo, reviseMemo } from "../../hooks/useMemoProgress";
import { isDenseMemo, memoToMarkdown } from "../../utils/memoFormat";
import Icon from "../practice/Icon";
import useCopyText from "../practice/useCopyText";
import MemoPage from "./MemoPage";
import { PRIMARY, QUIET, SECONDARY } from "./styles";
import "./memoPrint.css";

const COPY_LABELS = { copied: "Copied", failed: "Copy failed" };

function StartOver({ onConfirm }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return <button onClick={() => setAsking(true)} className={QUIET}>Start over</button>;
  }
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
      Clear this memo? Your scores are kept.
      <button autoFocus onClick={onConfirm} className={SECONDARY}>Yes, clear it</button>
      <button onClick={() => setAsking(false)} className={QUIET}>Keep it</button>
    </span>
  );
}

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
      <StartOver onConfirm={() => restartMemo(company.id)} />
      {createPortal(
        <div id="memo-print" data-dense={isDenseMemo(memo)}>
          <MemoPage company={company} memo={memo} submittedAt={submittedAt} />
        </div>,
        document.body,
      )}
    </div>
  );
}
