import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { details } from "../../details";
import { Heart, ChevronDown } from "../icons";

const ease = [0.16, 1, 0.3, 1] as const;

/** Time from `show` until every line is fully visible (bride: 1.05s delay + 1.1s fade), plus a small margin. */
export const NAMES_IN_MS = 2600;
const glow = (blur: number, a = 0.6) => `0 2px ${blur}px rgba(255,255,255,${a})`;

/** Parents line under a name — opening only. */
const Parents = ({ text }: { text: string }) =>
  text ? (
    <span className="mt-2 block font-serif text-base leading-snug tracking-wide text-olive/85 italic md:text-lg" style={{ textShadow: glow(8) }}>
      {text}
    </span>
  ) : null;

/** Couple names faded in over the opened stage — timings mirror the original template. */
export function NamesOverlay({ show }: { show: boolean }) {
  const on = (v: TargetAndTransition, off: TargetAndTransition) => (show ? v : off);
  return (
    <>
      <motion.div
        className="relative -top-16 md:-top-20 z-10 flex w-full flex-col items-center px-6 text-center pointer-events-none text-olive"
        initial={{ opacity: 0, y: 30 }}
        animate={on({ opacity: 1, y: 0 }, { opacity: 0, y: 30 })}
        transition={{ duration: 1.6, ease }}
      >
        <motion.div
          className="mb-3"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={on({ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.8 })}
          transition={{ delay: 0.2, duration: 1 }}
        >
          <Heart size={26} />
        </motion.div>
        <motion.p
          className="mb-3 font-script text-2xl md:text-4xl"
          style={{ textShadow: glow(12) }}
          initial={{ opacity: 0, y: 14 }}
          animate={on({ opacity: 1, y: 0 }, { opacity: 0, y: 14 })}
          transition={{ delay: 0.4, duration: 1 }}
        >
          {details.tagline}
        </motion.p>
        <div className="my-3 flex items-center gap-3">
          <div className="h-px w-16 bg-olive/45" />
          <Heart size={10} />
          <div className="h-px w-16 bg-olive/45" />
        </div>
        <motion.h1
          className="font-script text-6xl leading-none md:text-9xl"
          style={{ textShadow: glow(14) }}
          initial={{ opacity: 0, y: 24 }}
          animate={on({ opacity: 1, y: 0 }, { opacity: 0, y: 24 })}
          transition={{ delay: 0.6, duration: 1.1 }}
        >
          {details.groom}
          <Parents text={details.groomParents} />
        </motion.h1>
        <motion.p
          className="my-2 font-script text-3xl md:text-4xl text-olive/80"
          style={{ textShadow: glow(10, 0.55) }}
          initial={{ opacity: 0 }}
          animate={{ opacity: show ? 0.85 : 0 }}
          transition={{ delay: 0.85, duration: 1 }}
        >
          &amp;
        </motion.p>
        <motion.h1
          className="font-script text-6xl leading-none md:text-9xl"
          style={{ textShadow: glow(14) }}
          initial={{ opacity: 0, y: 24 }}
          animate={on({ opacity: 1, y: 0 }, { opacity: 0, y: 24 })}
          transition={{ delay: 1.05, duration: 1.1 }}
        >
          {details.bride}
          <Parents text={details.brideParents} />
        </motion.h1>
      </motion.div>

      <AnimatePresence>
        {show && (
          <motion.div
            className="absolute inset-x-0 bottom-20 z-10 flex flex-col items-center gap-2 pointer-events-none text-olive"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 8, 0] }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { delay: 1.4, duration: 0.8 }, y: { duration: 2, repeat: Infinity } }}
          >
            <span className="text-xs uppercase tracking-widest text-olive/70" style={{ textShadow: glow(6) }}>
              Scroll
            </span>
            <ChevronDown size={20} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
