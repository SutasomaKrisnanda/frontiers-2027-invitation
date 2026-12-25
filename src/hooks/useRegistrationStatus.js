import { useEffect, useState } from 'react';
import { REGISTRATION_DEADLINE_MS } from '../config/registration';

// Maximum delay supported by window.setTimeout (~24.8 days).
const MAX_TIMEOUT_MS = 2147483647;
const COUNTDOWN_TICK_MS = 15000;

/**
 * Tracks whether registration is still open against an absolute deadline.
 *
 * - Schedules a timeout aimed exactly at the deadline so the CTA flips to
 *   its closed state live, even if the page is left open across 23.59 WITA.
 * - Re-syncs on visibility/focus changes to recover from throttled timers.
 * - Re-renders every 15s so the remaining-time countdown stays fresh.
 */
export function useRegistrationStatus(deadlineMs = REGISTRATION_DEADLINE_MS) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let deadlineTimer = null;
    let tickTimer = null;

    const clearDeadlineTimer = () => {
      if (deadlineTimer !== null) {
        window.clearTimeout(deadlineTimer);
        deadlineTimer = null;
      }
    };

    const scheduleDeadlineFlip = () => {
      clearDeadlineTimer();
      const remaining = deadlineMs - Date.now();
      if (remaining <= 0) return;

      if (remaining > MAX_TIMEOUT_MS) {
        deadlineTimer = window.setTimeout(() => {
          setNow(Date.now());
          scheduleDeadlineFlip();
        }, MAX_TIMEOUT_MS);
        return;
      }

      // Small buffer so the state flips just past the deadline instant.
      deadlineTimer = window.setTimeout(() => {
        setNow(Date.now());
      }, remaining + 25);
    };

    const sync = () => {
      const current = Date.now();
      setNow(current);
      if (current < deadlineMs) {
        scheduleDeadlineFlip();
      } else {
        clearDeadlineTimer();
      }
    };

    sync();
    tickTimer = window.setInterval(sync, COUNTDOWN_TICK_MS);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('focus', sync);

    return () => {
      clearDeadlineTimer();
      window.clearInterval(tickTimer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('focus', sync);
    };
  }, [deadlineMs]);

  const remainingMs = Math.max(0, deadlineMs - now);

  return {
    status: remainingMs > 0 ? 'open' : 'closed',
    isOpen: remainingMs > 0,
    remainingMs,
    deadlineMs,
  };
}

export default useRegistrationStatus;
