import { useEffect, useState } from 'react';

const UNITS: [string, number][] = [
  ['days', 86400],
  ['hours', 3600],
  ['min', 60],
  ['sec', 1],
];

/** The time left until a date, as days, hours, minutes and seconds, two digits each. */
export function useCountdown(to: string): { unit: string; value: string }[] {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((new Date(to).getTime() - now) / 1000));
  return UNITS.map(([unit, size], i) => ({
    unit,
    value: String(Math.floor((i ? left % UNITS[i - 1][1] : left) / size)).padStart(2, '0'),
  }));
}
