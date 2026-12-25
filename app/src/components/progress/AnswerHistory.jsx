import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { QUESTION_TYPES } from "../../data/questionTypes";
import { QUICK_SCREENS, VERDICT_LABELS, quickScreenAtomId } from "../../data/quickScreen";
import { getScoreChipClass } from "../../utils/format";
import { resolveAtom } from "../../utils/resolveAtom";

const PAGE = 10;

function describe(entry) {
  if (entry.atomType === "quick-screen") {
    const company = COMPANIES.find((c) => quickScreenAtomId(c.id) === entry.atomId);
    if (!company) return null;
    const { verdict, rationale } = QUICK_SCREENS[company.id];
    return {
      title: company.name,
      model: `${VERDICT_LABELS[verdict]}. ${rationale}`,
      link: `/practice/${company.id}`,
      linkLabel: "Open the full case",
    };
  }
  const atom = entry.atomId ? resolveAtom(entry.atomId, entry.atomType) : null;
  if (!atom) return null;
  if (atom.question) {
    const { company, question } = atom;
    const scenario = company._scenarioId ? `?scenario=${company._scenarioId}` : "";
    return {
      title: question.q, context: company.name, model: question.answer,
      link: `/practice/${company.id}${scenario}`, linkLabel: "Open this case",
    };
  }
  return atom;
}

function TextBlock({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-on-surface">{label}</p>
      <div className="text-sm text-on-surface-variant mt-0.5 whitespace-pre-line break-words">{children}</div>
    </div>
  );
}

function Feedback({ feedback }) {
  const list = (value) => (Array.isArray(value) && value.length > 0 ? value.map((v) => `• ${v}`).join("\n") : null);
  const strengths = list(feedback.strengths);
  const gaps = list(feedback.gaps);
  return (
    <>
      {strengths && <TextBlock label="What worked">{strengths}</TextBlock>}
      {gaps && <TextBlock label="What was missing">{gaps}</TextBlock>}
      {typeof feedback.suggestion === "string" && feedback.suggestion && (
        <TextBlock label="Suggestion">{feedback.suggestion}</TextBlock>
      )}
    </>
  );
}

function AnswerRow({ entry }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const info = useMemo(() => describe(entry), [entry]);
  const typeLabel = QUESTION_TYPES[entry.type]?.label ?? entry.type;
  const title = info?.title ?? typeLabel;

  return (
    <li>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full min-h-12 py-3 flex items-start gap-3 text-left hover:bg-surface-container-low"
      >
        <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded ${getScoreChipClass(entry.score)}`}>{entry.score}/5</span>
        <span className="min-w-0 flex-1">
          <span className={`block text-sm text-on-surface ${open ? "" : "line-clamp-2"}`}>{title}</span>
          <span className="block text-xs text-on-surface-variant mt-0.5">
            {[info?.context, info ? typeLabel : null, entry.date].filter(Boolean).join(", ")}
          </span>
        </span>
        <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden="true">
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>
      {open && (
        <div className="pb-4 sm:pl-12 space-y-3 max-w-prose">
          <TextBlock label="Your answer">{entry.answer || "Not saved. Answers are kept from this version on."}</TextBlock>
          {entry.feedback && <Feedback feedback={entry.feedback} />}
          {info?.model && <TextBlock label="Model answer">{info.model}</TextBlock>}
          {info?.link && (
            <button onClick={() => navigate(info.link)} className="min-h-10 text-sm font-semibold text-primary hover:underline">
              {info.linkLabel}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

/** Every scored answer, newest first, re-readable with its feedback and model answer. */
export default function AnswerHistory({ log }) {
  const [type, setType] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const types = useMemo(() => [...new Set(log.map((e) => e.type))], [log]);
  const entries = useMemo(
    () => log.filter((e) => type === "all" || e.type === type).reverse(),
    [log, type],
  );
  if (log.length === 0) return null;

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h3 className="text-lg font-bold font-headline text-on-surface">Past answers</h3>
        <select
          aria-label="Show answers for"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setShown(PAGE);
          }}
          className="min-h-10 px-3 text-sm rounded-lg bg-surface-container-low text-on-surface border border-outline-variant"
        >
          <option value="all">All types</option>
          {types.map((t) => <option key={t} value={t}>{QUESTION_TYPES[t]?.label ?? t}</option>)}
        </select>
      </div>
      <ul className="divide-y divide-outline-variant/40">
        {entries.slice(0, shown).map((entry, i) => (
          <AnswerRow key={`${entry.timestamp ?? entry.date}-${entry.atomId}-${entries.length - i}`} entry={entry} />
        ))}
      </ul>
      {entries.length > shown && (
        <button
          onClick={() => setShown((n) => n + PAGE)}
          className="mt-3 min-h-10 px-4 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low"
        >
          Show {Math.min(PAGE, entries.length - shown)} more
        </button>
      )}
    </section>
  );
}
