import { useState, useCallback, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router-dom";
import useReviewQueue from "../hooks/useReviewQueue";
import { useScoringDispatch } from "../contexts/ScoringContext";
import { resolveAtom } from "../utils/resolveAtom";
import { clearDraft, draftStore, getDraft, openDraft } from "../utils/draftStore";
import { buildCompanyContext } from "../utils/buildCompanyContext";
import QuestionCard from "./QuestionCard";

// Again/Good/Easy self-marks map onto the 1-5 score scale so review outcomes
// flow through the exact same addScore -> watermark -> SRS path as practice.
const SELF_MARKS = [
  { label: "Again", score: 2, classes: "bg-error-container text-on-error-container" },
  { label: "Good", score: 4, classes: "bg-primary-container text-on-primary-container" },
  { label: "Easy", score: 5, classes: "bg-tertiary-container text-on-tertiary-container" },
];

function SelfMarkCard({ atom, resolved, onMark }) {
  return (
    <div className="bg-surface-container-lowest ghost-border rounded-2xl p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant mb-2">
        {resolved.kind}
      </p>
      <h3 className="text-lg font-bold text-on-surface mb-3">{resolved.title}</h3>
      <p className="text-sm text-on-surface-variant mb-4">
        Recall what you know, then revisit the material if you need it.{" "}
        <Link to={resolved.link} className="text-primary font-medium hover:underline">
          {resolved.linkLabel}
        </Link>
      </p>
      <div className="flex gap-2">
        {SELF_MARKS.map(({ label, score, classes }) => (
          <button
            key={label}
            onClick={() => onMark(atom, score)}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity ${classes}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

const draftKeyFor = (atomId) => `review:${atomId}`;

// Resume a half-typed review, but never one that was already scored: if the
// user left before pressing Next, this is a new review of the same question.
function openReviewDraft(atomId) {
  const key = draftKeyFor(atomId);
  const card = getDraft(key)?.cards[atomId];
  if (card && (card.phase === "scored" || card.retry)) clearDraft(key);
  openDraft(key);
}

/**
 * v1 review session: walks due atoms in priority order. Company questions
 * replay through QuestionCard against the real company; learn and consult atoms
 * self-mark. A replayed question stays on screen, feedback and all, until the
 * user presses Next, even though its atom has already left the due queue.
 */
export default function ReviewScreen() {
  const navigate = useNavigate();
  const { dueAtoms } = useReviewQueue();
  const { addScore } = useScoringDispatch();
  const [reviewedCount, setReviewedCount] = useState(0);
  // Guards against re-surfacing mid-propagation; the SRS reschedule removes
  // reviewed atoms from dueAtoms on the next snapshot anyway.
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [held, setHeld] = useState(null); // { atom, resolved }
  // Read from the draft, not a callback: a grade can be recorded by an earlier
  // visit's card and still land on this one.
  const heldId = held?.atom.atomId;
  const heldCard = useSyncExternalStore(draftStore.subscribe, () =>
    heldId ? (getDraft(draftKeyFor(heldId))?.cards[heldId] ?? null) : null,
  );
  const scored = heldCard?.phase === "scored" || Boolean(heldCard?.retry);

  const remaining = dueAtoms.filter(
    (a) => !reviewedIds.has(a.atomId) && resolveAtom(a.atomId, a.atomType),
  );

  // Pin the question being answered so queue changes cannot swap it out.
  if (!held && remaining[0]) {
    const atom = remaining[0];
    const resolved = resolveAtom(atom.atomId, atom.atomType);
    if (resolved.kind === "company-question") {
      openReviewDraft(atom.atomId);
      setHeld({ atom, resolved });
    }
  }

  const current = held?.atom ?? remaining[0] ?? null;
  const resolved = held?.resolved ?? (current && resolveAtom(current.atomId, current.atomType));

  const markReviewed = useCallback((atomId) => {
    setReviewedIds((prev) => new Set(prev).add(atomId));
    setReviewedCount((c) => c + 1);
  }, []);

  const handleSelfMark = useCallback(
    (atom, score) => {
      addScore({
        companyId: "review",
        questionType: atom.atomType,
        score,
        atomId: atom.atomId,
        atomType: atom.atomType,
      });
      markReviewed(atom.atomId);
    },
    [addScore, markReviewed],
  );

  const handleQuestionScore = (type, score, meta) => {
    const { company } = held.resolved;
    addScore({
      companyId: company._scenarioId || company.id,
      questionType: type,
      score,
      delta: meta?.delta ?? null,
      unit: meta?.unit ?? null,
      band: meta?.band ?? null,
      atomId: meta?.atomId ?? held.atom.atomId,
      atomType: meta?.atomType ?? "company-question",
      feedback: meta?.feedback ?? null,
      answer: meta?.answer ?? null,
      retry: meta?.retry ?? false,
    });
    if (meta?.retry) return;
    markReviewed(held.atom.atomId);
  };

  const handleNext = () => {
    if (!reviewedIds.has(held.atom.atomId)) markReviewed(held.atom.atomId);
    clearDraft(draftKeyFor(held.atom.atomId));
    setHeld(null);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface tracking-tight">
            Review
          </h2>
          <p className="text-sm text-on-surface-variant mt-2">
            {remaining.length > 0
              ? `${remaining.length} due, spaced by how well you knew them`
              : current ? "That was the last one due" : "Queue clear"}
          </p>
        </div>
        <button
          onClick={() => navigate("/learn")}
          className="px-4 py-2 text-sm font-medium bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container transition-colors"
        >
          Done
        </button>
      </div>

      {!current ? (
        <div className="bg-surface-container-lowest ghost-border rounded-2xl p-8 text-center">
          <span className="material-symbols-outlined text-4xl text-primary mb-2">
            task_alt
          </span>
          <p className="text-lg font-bold text-on-surface">
            {reviewedCount > 0
              ? `Nice. ${reviewedCount} atom${reviewedCount === 1 ? "" : "s"} reviewed.`
              : "Nothing due for review."}
          </p>
          <p className="text-sm text-on-surface-variant mt-1">
            Keep practicing; atoms come due as their intervals lapse.
          </p>
        </div>
      ) : resolved.kind === "company-question" ? (
        <>
          <QuestionCard
            key={current.atomId}
            draftKey={draftKeyFor(current.atomId)}
            question={resolved.question}
            index={reviewedIds.has(current.atomId) ? reviewedCount - 1 : reviewedCount}
            companyContext={buildCompanyContext(resolved.company)}
            company={resolved.company}
            onScore={handleQuestionScore}
          />
          {scored && (
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-4 py-2 text-sm font-semibold bg-primary text-on-primary rounded-lg hover:opacity-90 transition-opacity"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <SelfMarkCard atom={current} resolved={resolved} onMark={handleSelfMark} />
      )}
    </div>
  );
}
