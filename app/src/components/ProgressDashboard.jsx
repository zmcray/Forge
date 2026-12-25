import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import { CASE_SKILLS, QUESTION_TYPES } from "../data/questionTypes";
import { useScoringState } from "../contexts/ScoringContext";
import { answerLog, average, mastery, skillsByType } from "../utils/scoreMath";
import MasteryCard from "./MasteryCard";
import ProgressBackup from "./ProgressBackup";
import StatCard from "./StatCard";
import WeakSpotCard from "./WeakSpotCard";
import AnswerHistory from "./progress/AnswerHistory";
import RecurringGaps from "./progress/RecurringGaps";
import SkillTable from "./progress/SkillTable";

const FOCUS_BELOW = 3;

// Weakest case skills first, each with a case that asks for it (untried if possible).
function focusItems(skills, attempted) {
  return CASE_SKILLS.filter((type) => skills[type] && skills[type].recent < FOCUS_BELOW)
    .map((type) => {
      const cases = COMPANIES.filter((c) => c.questions.some((q) => q.type === type));
      return { type, recent: skills[type].recent, company: cases.find((c) => !attempted.has(c.id)) ?? cases[0] };
    })
    .sort((a, b) => a.recent - b.recent);
}

export default function ProgressDashboard() {
  const navigate = useNavigate();
  const { sessions, streak, quantitativeAccuracy, attemptedCompanyIds } = useScoringState();
  const log = useMemo(() => answerLog(sessions), [sessions]);
  const skills = useMemo(() => skillsByType(log), [log]);

  const scores = log.map((entry) => entry.score);
  const strong = scores.filter((s) => s >= 4).length;
  const avg = average(scores);
  // Consult, Learn and Quick Screen: listed once practiced.
  const otherTypes = Object.keys(QUESTION_TYPES).filter((t) => !CASE_SKILLS.includes(t) && skills[t]);
  const hasAnswers = log.length > 0;

  return (
    <div className="max-w-5xl space-y-5">
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">Progress</h2>

      <div className="grid gap-4 lg:grid-cols-2">
        <MasteryCard mastery={mastery(skills)} showRules>
          {!hasAnswers && (
            <button
              onClick={() => navigate("/practice/summit-hvac")}
              className="self-start min-h-12 px-6 rounded-lg font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity"
            >
              Start your first case
            </button>
          )}
        </MasteryCard>
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Answers scored" value={log.length} />
          <StatCard label="Average score" value={avg === null ? "None yet" : avg.toFixed(1)} note={avg === null ? null : "Out of 5, all time"} />
          <StatCard label="Strong answers" value={strong} note="Scored 4 or 5" />
          {quantitativeAccuracy ? (
            <StatCard
              label="Numeric accuracy"
              value={`${quantitativeAccuracy.within} of ${quantitativeAccuracy.total}`}
              note="Within tolerance"
            />
          ) : (
            <StatCard label="Day streak" value={streak.current} />
          )}
        </div>
      </div>

      <SkillTable
        title="Performance by Category"
        note="Average of your last five answers in each case skill. The trend compares them with the ones before."
        rows={CASE_SKILLS}
        skills={skills}
      />
      {hasAnswers && (
        <WeakSpotCard
          items={focusItems(skills, attemptedCompanyIds)}
          onPractice={(company) => navigate(`/practice/${company.id}`)}
        />
      )}
      <RecurringGaps log={log} />
      {otherTypes.length > 0 && (
        <SkillTable title="Quick Screen, Learn and Consult" note="Tracked separately. These do not change your mastery level." rows={otherTypes} skills={skills} />
      )}
      <AnswerHistory log={log} />
      <ProgressBackup />
    </div>
  );
}
