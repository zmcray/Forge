// Consecutive practice days. Days are local "YYYY-MM-DD" strings.
function dayBefore(day) {
  const d = new Date(day + "T00:00:00");
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("en-CA");
}

/** The stored streak is only true if the user practised today or yesterday. */
export function liveStreak(streak, today) {
  const alive = streak.lastDate === today || streak.lastDate === dayBefore(today);
  return alive ? streak : { ...streak, current: 0 };
}

export function updateStreak(streak, today) {
  if (streak.lastDate === today) return streak;

  if (streak.lastDate === dayBefore(today)) {
    return { current: streak.current + 1, lastDate: today };
  }

  return { current: 1, lastDate: today };
}
