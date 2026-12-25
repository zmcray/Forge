import { useState } from "react";
import { Link } from "react-router-dom";
import { useDialog } from "../../hooks/useDialog";
import Icon from "../practice/Icon";
import StatementPanel from "../practice/StatementPanel";
import TypeLabel from "../practice/TypeLabel";
import { CARD, SECONDARY } from "./styles";

function CaseAnswers({ company, answers }) {
  if (answers.length === 0) {
    return (
      <div className="p-4 text-sm text-on-surface-variant">
        <p>You have no answers from this case yet. Work it first and they show up here.</p>
        <Link to={`/practice/${company.id}`} className={`${SECONDARY} mt-3`}>Open the practice case</Link>
      </div>
    );
  }
  return (
    <ol
      aria-label="Your case answers"
      tabIndex={0}
      className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
    >
      {answers.map(({ question, number, text, score }) => (
        <li key={question.id} className="text-sm">
          <div className="flex items-center justify-between gap-2">
            <TypeLabel type={question.type} />
            <span className="text-xs text-on-surface-variant">You scored {score}/5</span>
          </div>
          <p className="mt-1.5 text-on-surface-variant">{question.q}</p>
          <div className="mt-1.5 pl-3 border-l-2 border-primary text-on-surface">
            {number && <p className="font-mono font-semibold">{number}</p>}
            {text && <p className="whitespace-pre-wrap break-words">{text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** What the writer may draw on: the statements, and their own answers from the case. */
function SourcesPanel({ company, answers }) {
  const [source, setSource] = useState("financials");
  const [view, setView] = useState("income");
  const tabs = [
    ["financials", "Financials"],
    ["answers", `Your case answers (${answers.length})`],
  ];
  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div role="group" aria-label="Source" className="shrink-0 flex gap-1 p-2">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSource(key)}
            aria-pressed={source === key}
            className={`flex-1 min-h-10 px-2 text-sm font-semibold rounded-lg transition-colors ${source === key ? "bg-surface-container-high text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {source === "financials" ? (
        <StatementPanel company={company} view={view} onViewChange={setView} />
      ) : (
        <CaseAnswers company={company} answers={answers} />
      )}
    </div>
  );
}

function SourcesSheet({ onClose, ...panel }) {
  const { dialogRef, dialogProps } = useDialog({ onClose });
  return (
    <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label="Financials and your answers"
        className="relative flex flex-col h-[85dvh] w-full max-w-3xl mx-auto bg-surface-container-lowest rounded-t-2xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between pl-4 pr-2 pt-2 shrink-0">
          <h2 className="text-sm font-bold">Financials and your answers</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 grid place-items-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <Icon name="close" size="lg" />
          </button>
        </div>
        <SourcesPanel {...panel} />
      </div>
    </div>
  );
}

/** Beside the memo from lg up; below that, a bar that opens the same panel as a sheet. */
export default function MemoSources(panel) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside aria-label="Sources" className={`max-lg:hidden flex flex-col sticky top-20 max-h-[calc(100dvh-6rem)] overflow-hidden ${CARD}`}>
        <SourcesPanel {...panel} />
      </aside>
      <div className="lg:hidden sticky bottom-0 z-20 -mx-4 md:-mx-8 mt-4 px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-surface border-t border-outline-variant/50">
        <button type="button" onClick={() => setOpen(true)} className={`${SECONDARY} w-full`}>
          <Icon name="table_chart" /> Financials and your answers
        </button>
      </div>
      {open && <SourcesSheet {...panel} onClose={() => setOpen(false)} />}
    </>
  );
}
