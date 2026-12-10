import { useEffect, useMemo, useState } from 'react';

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  expired: boolean;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function useCountdown(targetIso: string): CountdownParts {
  const targetMs = useMemo(() => {
    const parsed = Date.parse(targetIso);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, [targetIso]);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!targetMs) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  return useMemo(() => {
    const diff = targetMs - nowMs;
    if (!targetMs || diff <= 0) {
      return { days: '00', hours: '00', minutes: '00', seconds: '00', expired: true };
    }
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      days: pad2(days),
      hours: pad2(hours),
      minutes: pad2(minutes),
      seconds: pad2(seconds),
      expired: false,
    };
  }, [targetMs, nowMs]);
}
