import { AnimatePresence, motion } from "framer-motion";

const GOLD = "#b8975a";
const doorEase = [0.65, 0, 0.35, 1] as const;

/** One leaf sprig, reused by the embossed door pattern. */
const Sprig = ({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0 C6 -20 10 -38 6 -60" fill="none" stroke="currentColor" strokeWidth={1.4} />
    {[-10, -22, -34, -46].map((ly, i) => (
      <ellipse key={ly} cx={i % 2 ? 9 : -3} cy={ly} rx="9" ry="3.6" transform={`rotate(${i % 2 ? -35 : 35} ${i % 2 ? 9 : -3} ${ly})`} fill="currentColor" />
    ))}
    <ellipse cx="6" cy="-62" rx="3.4" ry="8" fill="currentColor" />
  </g>
);

function DoorPanel({ side, open, delay, duration }: { side: "left" | "right"; open: boolean; delay: number; duration: number }) {
  const left = side === "left";
  return (
    <motion.div
      className={`absolute top-0 h-full w-1/2 ${left ? "left-0" : "right-0"}`}
      initial={false}
      animate={{ x: open ? (left ? "-101%" : "101%") : "0%" }}
      transition={{ delay, duration, ease: doorEase }}
      style={{ boxShadow: open ? "none" : left ? "inset -12px 0 24px rgba(0,0,0,.18)" : "inset 12px 0 24px rgba(0,0,0,.18)" }}
    >
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="100%" height="100%" fill="url(#door-grad)" />
        <rect width="100%" height="100%" fill="url(#door-leaves-shadow)" />
        <rect width="100%" height="100%" fill="url(#door-leaves)" />
      </svg>
      {/* gold piping along the meeting edge, plus a thin inset frame */}
      <div
        className={`absolute top-0 h-full w-[7px] ${left ? "right-0" : "left-0"}`}
        style={{ background: `linear-gradient(90deg, #8a6d3b, #e6cf96 45%, #9c7b43)` }}
      />
      <div className={`absolute inset-y-3 ${left ? "left-3 right-4" : "left-4 right-3"} border border-[#c9ad73]/45`} />
    </motion.div>
  );
}

export function Doors({ open, delay, duration }: { open: boolean; delay: number; duration: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="door-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7a8866" />
            <stop offset="0.55" stopColor="#6c7a5a" />
            <stop offset="1" stopColor="#56634a" />
          </linearGradient>
          <pattern id="door-leaves" width="260" height="300" patternUnits="userSpaceOnUse">
            <g style={{ color: "rgba(214,224,190,.22)" }}>
              <Sprig x={50} y={170} r={-20} s={1.7} />
              <Sprig x={200} y={290} r={25} s={1.5} />
              <Sprig x={170} y={110} r={160} s={1.2} />
            </g>
          </pattern>
          <pattern id="door-leaves-shadow" width="260" height="300" patternUnits="userSpaceOnUse" patternTransform="translate(1.5 1.5)">
            <g style={{ color: "rgba(40,50,30,.28)" }}>
              <Sprig x={50} y={170} r={-20} s={1.7} />
              <Sprig x={200} y={290} r={25} s={1.5} />
              <Sprig x={170} y={110} r={160} s={1.2} />
            </g>
          </pattern>
        </defs>
      </svg>
      <DoorPanel side="left" open={open} delay={delay} duration={duration} />
      <DoorPanel side="right" open={open} delay={delay} duration={duration} />
    </div>
  );
}

const Fleuron = ({ y, flip }: { y: number; flip?: boolean }) => (
  <g transform={`translate(100 ${y}) ${flip ? "scale(1 -1)" : ""}`} fill={GOLD} stroke={GOLD}>
    <path d="M0 -14 C5 -6 5 0 0 6 C-5 0 -5 -6 0 -14 Z" stroke="none" />
    <path d="M0 4 C-8 6 -16 0 -12 -6 C-10 -9 -6 -8 -6 -5 M0 4 C8 6 16 0 12 -6 C10 -9 6 -8 6 -5" fill="none" strokeWidth={1.4} strokeLinecap="round" />
  </g>
);

/** Cream cartouche with "TAP TO OPEN", centred over the closed doors. */
export function Badge({ show }: { show: boolean }) {
  const shape =
    "M100 8 C130 8 150 30 172 30 C172 60 192 80 192 125 C192 170 172 190 172 220 C150 220 130 242 100 242 C70 242 50 220 28 220 C28 190 8 170 8 125 C8 80 28 60 28 30 C50 30 70 8 100 8 Z";
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 w-[min(46vw,210px)] -translate-x-1/2 -translate-y-1/2"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: [1, 1.03, 1] }}
          exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.4 } }}
          transition={{ opacity: { duration: 0.6 }, scale: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}
        >
          <svg viewBox="0 0 200 250" className="w-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)]" aria-hidden>
            <path d={shape} fill="#f4ecdc" stroke={GOLD} strokeWidth={2.5} />
            <path d={shape} fill="none" stroke={GOLD} strokeWidth={1} transform="translate(12 15) scale(0.88)" />
            <Fleuron y={78} />
            <text x="100" y="131" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="15" letterSpacing="2" fill="#6b5a35">
              TAP TO OPEN
            </text>
            <Fleuron y={176} flip />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
