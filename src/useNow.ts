import { useEffect, useState } from "react";

/* Current time, ticking. Append ?now=2026-12-28T19:00+05:30 to the URL to preview any moment
   (the countdown and the live timeline both follow it). */
const override = new URLSearchParams(window.location.search).get("now");
const skew = override && !Number.isNaN(Date.parse(override)) ? Date.parse(override) - Date.now() : 0;

const current = () => new Date(Date.now() + skew);

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(current);
  useEffect(() => {
    const id = window.setInterval(() => setNow(current()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** "2d 4h", "3h 12m", "45s": compact time-until label. */
export function until(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor(s / 3600) % 24;
  const m = Math.floor(s / 60) % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return m ? `${m}m ${s % 60}s` : `${s}s`;
}
