import { useEffect, useState } from 'react';
import { ENGINE_CONFIG } from '../config/experience';

function computeState() {
  const target = new Date(ENGINE_CONFIG.targetDateISO).getTime();
  const startOf2026 = new Date('2026-01-01T00:00:00').getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const yearElapsed = Math.max(0, Math.min(1, (now - startOf2026) / (target - startOf2026)));

  return {
    days,
    hours,
    minutes,
    seconds,
    isNewYear: diff <= 0,
    yearProgressPct: (yearElapsed * 100).toFixed(2),
  };
}

export function useCountdown() {
  const [state, setState] = useState(computeState);

  useEffect(() => {
    const id = setInterval(() => {
      setState(computeState());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return state;
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}
