import { useEffect, useState } from 'react';

/** Current time, refreshed at the start of every minute (or every `everyMs`). */
export function useNow(everyMs?: number): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let id: number;
    const tick = () => {
      setNow(new Date());
      const delay = everyMs ?? 60_000 - (Date.now() % 60_000) + 50;
      id = window.setTimeout(tick, delay);
    };
    id = window.setTimeout(tick, everyMs ?? 60_000 - (Date.now() % 60_000) + 50);
    return () => window.clearTimeout(id);
  }, [everyMs]);
  return now;
}
