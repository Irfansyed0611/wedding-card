import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Heart } from "../icons";
import { details } from "../../details";

const CARD =
  "my-10 w-[calc(100%-2rem)] max-w-xl rounded-[2rem] border border-white/70 bg-paper/80 px-6 py-12 shadow-[0_10px_40px_rgba(60,70,50,0.10)] backdrop-blur-[3px] sm:px-10 md:my-16";
const OPEN = "legible my-20 w-[calc(100%-3rem)] max-w-lg px-2 py-6 md:my-28";

/**
 * "open": text floats straight over the moving florals. Readability comes from the background's
 *   reading window (florals soften in the middle of the screen, see FloralBackground) plus a tight
 *   paper-coloured glow on the letters. No filters or overlays sit under the text, so it stays
 *   crisp while scrolling.
 * "cards": the earlier frosted paper panels. Switch under "## Display" in wedding-details.md.
 */
export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  const open = details.display.openSections;
  return (
    <motion.section
      className={`relative z-10 mx-auto text-center ${open ? OPEN : CARD} ${className}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.section>
  );
}

export function Divider({ color = "#6b7d55", width = "w-16" }: { color?: string; width?: string }) {
  return (
    <div className="flex items-center justify-center gap-3" style={{ color }}>
      <span className={`h-px ${width}`} style={{ background: `linear-gradient(to right, transparent, ${color})` }} />
      <Heart size={12} />
      <span className={`h-px ${width}`} style={{ background: `linear-gradient(to left, transparent, ${color})` }} />
    </div>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="font-display text-lg tracking-[0.18em] text-moss uppercase md:text-xl">{children}</h2>
      <div className="mt-3">
        <Divider width="w-12" />
      </div>
    </div>
  );
}

export const buttonPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-moss px-6 py-3 font-display text-xs tracking-[0.16em] text-paper uppercase shadow-md transition hover:bg-olive active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss";
export const buttonGhost =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sage px-6 py-3 font-display text-xs tracking-[0.16em] text-moss uppercase transition hover:bg-sage/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss";
