import { motion } from "framer-motion";

/** "Preparing your invitation" screen shown while the intro clip buffers. */
export function Loader() {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,#1a1a1a_40%,#0f2a22)]">
      <p className="font-display text-sm tracking-[0.2em] text-gold-light">PREPARING YOUR INVITATION</p>
      <div className="flex items-center gap-2 text-gold-light">
        <span className="h-px w-8 bg-gold-light/60" />
        <span className="text-[8px]">◆</span>
        <span className="h-px w-8 bg-gold-light/60" />
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-gold-light"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    </div>
  );
}
