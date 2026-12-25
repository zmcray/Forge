import { useState, useEffect, useCallback, useRef } from "react";

const PACE_MILESTONES = [
  { minutes: 5, message: "5 min in. Have you checked margins and growth?" },
  { minutes: 10, message: "10 min in. Time to form your investment thesis." },
  { minutes: 15, message: "15 min. A real screening call would be wrapping up." },
];

// Elapsed time comes from the clock, not from counting ticks: browsers throttle
// intervals in background tabs, so the interval only says "look at the clock".
export default function useTimer(defaultLimit = 15) {
  const [elapsed, setElapsed] = useState(0); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const limit = defaultLimit * 60; // seconds
  const startedAt = useRef(null);
  const intervalRef = useRef(null);

  const readClock = useCallback(() => {
    if (startedAt.current === null) return;
    setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
  }, []);

  useEffect(() => {
    if (!isRunning) return undefined;
    intervalRef.current = setInterval(readClock, 1000);
    document.addEventListener("visibilitychange", readClock);
    return () => {
      clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", readClock);
    };
  }, [isRunning, readClock]);

  /** Start counting; `from` resumes a saved session at that many seconds. */
  const start = useCallback((from = 0) => {
    const offset = Number.isFinite(from) && from > 0 ? from : 0;
    startedAt.current = Date.now() - offset * 1000;
    setElapsed(offset);
    setIsRunning(true);
  }, []);

  const stop = useCallback(() => {
    readClock();
    startedAt.current = null;
    setIsRunning(false);
  }, [readClock]);

  const reset = useCallback(() => {
    startedAt.current = null;
    setElapsed(0);
    setIsRunning(false);
  }, []);

  const isExpired = elapsed >= limit;
  const elapsedMinutes = Math.floor(elapsed / 60);
  const elapsedSeconds = elapsed % 60;
  const formattedTime = `${elapsedMinutes}:${String(elapsedSeconds).padStart(2, "0")}`;

  const currentMilestone = PACE_MILESTONES
    .filter(m => elapsedMinutes >= m.minutes)
    .pop();

  const progress = Math.min(elapsed / limit, 1);

  return {
    elapsed,
    elapsedMinutes,
    formattedTime,
    isRunning,
    isExpired,
    progress,
    currentMilestone,
    start,
    stop,
    reset,
  };
}
