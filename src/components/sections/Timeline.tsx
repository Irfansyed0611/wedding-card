import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { details, formatDayMonth, formatTime, googleCalendarUrl, type WeddingEvent } from "../../details";
import { until, useNow } from "../../useNow";
import { Calendar, Check } from "../icons";

/** How long each function is treated as "happening now" after it starts. */
const EVENT_HOURS = 4;

type Status = "done" | "live" | "next" | "upcoming";

function statuses(events: WeddingEvent[], now: number): Status[] {
  let nextFound = false;
  return events.map((e) => {
    const start = e.start.getTime();
    if (now >= start + EVENT_HOURS * 36e5) return "done";
    if (now >= start) return "live";
    if (!nextFound) {
      nextFound = true;
      return "next";
    }
    return "upcoming";
  });
}

/** 0 → first event, 1 → last event; fractional while between two of them. */
function progress(events: WeddingEvent[], now: number) {
  const t = events.map((e) => e.start.getTime());
  if (t.length < 2 || now <= t[0]) return 0;
  if (now >= t[t.length - 1]) return 1;
  const i = t.findIndex((s, k) => now >= s && now < t[k + 1]);
  return (i + (now - t[i]) / (t[i + 1] - t[i])) / (t.length - 1);
}

const BADGE: Record<Status, string> = {
  done: "bg-sage/15 text-sage",
  live: "bg-moss text-paper",
  next: "bg-gold-light/60 text-olive",
  upcoming: "bg-line/50 text-muted",
};

export function Timeline() {
  const now = useNow(1000).getTime();
  const events = details.events;
  const state = statuses(events, now);
  const list = useRef<HTMLOListElement>(null);
  const [rail, setRail] = useState({ top: 0, height: 0 });

  // The rail runs from the first dot to the last dot; measure so it lines up at any text size.
  useLayoutEffect(() => {
    const measure = () => {
      const dots = list.current?.querySelectorAll<HTMLElement>("[data-dot]");
      if (!dots || dots.length < 2) return;
      const first = dots[0].offsetTop + dots[0].offsetHeight / 2;
      const last = dots[dots.length - 1].offsetTop + dots[dots.length - 1].offsetHeight / 2;
      setRail({ top: first, height: last - first });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Draw the rail and lift each stop in as the timeline scrolls into view.
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rail]", {
          scaleY: 0,
          transformOrigin: "top",
          ease: "none",
          scrollTrigger: { trigger: list.current, start: "top 75%", end: "bottom 60%", scrub: 0.8 },
        });
        gsap.from("[data-stop]", {
          autoAlpha: 0,
          x: 24,
          stagger: 0.15,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: list.current, start: "top 80%" },
        });
      });
    },
    { scope: list },
  );

  return (
    <ol ref={list} className="relative mx-auto max-w-sm text-left">
      <div data-rail className="absolute left-[11px] w-[2px] rounded bg-sage/20" style={{ top: rail.top, height: rail.height }}>
        <div className="w-full rounded bg-moss transition-[height] duration-700" style={{ height: `${progress(events, now) * 100}%` }} />
      </div>
      {events.map((e, i) => {
        const s = state[i];
        return (
          <li key={e.name} data-stop className="relative grid grid-cols-[24px_1fr] gap-4 py-4">
            <span
              data-dot
              className={`relative mt-3 grid h-6 w-6 place-items-center rounded-full border-2 ${
                s === "done" || s === "live" ? "border-moss bg-moss text-paper" : "border-sage bg-paper"
              }`}
            >
              {s === "done" && <Check size={12} />}
              {s === "live" && <span className="absolute inset-0 animate-ping rounded-full bg-moss/40" />}
            </span>
            <div className={s === "done" ? "opacity-60" : ""}>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h3 className="font-names text-4xl leading-tight text-moss">{e.name}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase ${BADGE[s]}`} aria-live="polite">
                  {s === "done" && "Completed"}
                  {s === "live" && "Happening now"}
                  {s === "next" && `Up next · in ${until(e.start.getTime() - now)}`}
                  {s === "upcoming" && "Upcoming"}
                </span>
              </div>
              <p className="font-display text-xs tracking-[0.18em] text-sage uppercase">
                {formatDayMonth(e.start)} · {formatTime(e.start)}
              </p>
              {s !== "done" && (
                <a
                  href={googleCalendarUrl(e.name, e.start)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-moss underline-offset-4 hover:underline"
                >
                  <Calendar size={14} /> Add {e.name} to calendar
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

