import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Doors, Badge } from "./Doors";
import { Garden, Tassel, Valance } from "./Stage";
import { NAMES_IN_MS, NamesOverlay } from "./NamesOverlay";

/** Seconds after the tap. Names land during the last second of the curtains parting. */
const T = { doorsDelay: 0.3, doors: 1.8, curtainsDelay: 1.6, curtains: 3, names: 3.6 };

const curtainEase = [0.45, 0, 0.2, 1] as const;
/* Curtain outlines as polygons with matching point counts, so framer can morph between them.
   The open shape sweeps from the valance in a curve to the tie-back, then flares out to the floor. */
const q = (a: number[], c: number[], b: number[], t: number) =>
  [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);
const STEPS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const openEdge = [
  ...STEPS.map((t) => q([46, 0], [34, 40], [11, 58], t)),
  ...STEPS.slice(1).map((t) => q([11, 58], [12, 84], [26, 100], t)),
];
const poly = (pts: number[][]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(", ")})`;
const shape = (edge: number[][], side: "left" | "right") => {
  const pts = side === "left" ? [[0, 0], ...edge, [0, 100]] : [...edge.map(([x, y]) => [100 - x, y]), [100, 100], [100, 0]];
  return poly(pts);
};
const CLOSED = {
  left: shape(openEdge.map(([, y]) => [100, y]), "left"),
  right: shape(openEdge.map(([, y]) => [100, y]), "right"),
};
const OPEN = { left: shape(openEdge, "left"), right: shape(openEdge, "right") };

const fabric =
  "linear-gradient(to bottom, rgba(255,255,255,.25), transparent 30%, rgba(120,100,70,.14)), repeating-linear-gradient(90deg, #ece2cd 0px, #f8f2e5 9px, #e4d7bf 17px, #ece2cd 24px)";

function Curtain({ side, open, instant }: { side: "left" | "right"; open: boolean; instant: boolean }) {
  return (
    <>
      <motion.div
        className={`absolute top-0 h-full w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
        style={{ background: fabric }}
        initial={false}
        animate={{ clipPath: open ? OPEN[side] : CLOSED[side] }}
        transition={instant ? { duration: 0 } : { delay: T.curtainsDelay, duration: T.curtains, ease: curtainEase }}
      />
      <motion.div
        className="absolute top-[52%] z-[1] w-[5vw] min-w-6 max-w-12"
        style={side === "left" ? { left: "4%" } : { right: "4%" }}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={instant ? { duration: 0 } : { delay: T.curtainsDelay + T.curtains * 0.8, duration: 0.6 }}
      >
        <Tassel />
      </motion.div>
    </>
  );
}

/** Coded take on the original intro: doors slide apart, curtains part, names appear. */
export function IntroAnimation({ onOpen, onReveal }: { onOpen: () => void; onReveal: () => void }) {
  const reduce = !!useReducedMotion();
  const [open, setOpen] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (open) return;
    setOpen(true);
    onOpen();
    timer.current = window.setTimeout(() => {
      setShowNames(true);
      timer.current = window.setTimeout(onReveal, reduce ? 0 : NAMES_IN_MS);
    }, reduce ? 0 : T.names * 1000);
  };

  return (
    <section
      className={`linen relative flex min-h-svh w-full items-center justify-center overflow-hidden ${open ? "" : "cursor-pointer"}`}
      onClick={start}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && start()}
      role={open ? undefined : "button"}
      tabIndex={open ? -1 : 0}
      aria-label={open ? undefined : "Tap to open the invitation"}
    >
      <div className="absolute inset-0">
        <Curtain side="left" open={open} instant={reduce} />
        <Curtain side="right" open={open} instant={reduce} />
      </div>
      <Garden />
      <Valance />
      <NamesOverlay show={showNames} />
      <Doors open={open} delay={reduce ? 0 : T.doorsDelay} duration={reduce ? 0 : T.doors} />
      <Badge show={!open} />
    </section>
  );
}
