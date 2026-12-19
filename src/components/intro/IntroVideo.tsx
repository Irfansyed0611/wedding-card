import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { NAMES_IN_MS, NamesOverlay } from "./NamesOverlay";
import { Loader } from "./Loader";

type Props = { src: string; namesAt: number; onOpen: () => void; onReveal: () => void };

/**
 * Tap-to-play opening clip. The names fade in at `namesAt` seconds. When the clip ends, the video
 * fades out to reveal the live floral background underneath; the clip's last frame was generated
 * from that same artwork, so the hand-off is seamless and scrolling then drives the flowers.
 * The clip box is height-bound 9:16 (wider than a phone, so it covers; narrower than a desktop, with
 * feathered sides) and matches the background bouquet's box.
 */
export function IntroVideo({ src, namesAt, onOpen, onReveal }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [handedOff, setHandedOff] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (v.readyState >= 2) return setReady(true);
    const done = () => setReady(true);
    v.addEventListener("loadeddata", done);
    return () => v.removeEventListener("loadeddata", done);
  }, []);

  // Scrolling unlocks only once the names are completely visible and the clip has faded into the
  // live background, whichever happens later.
  const [namesIn, setNamesIn] = useState(false);
  const [handoffDone, setHandoffDone] = useState(false);
  useEffect(() => {
    if (!showNames) return;
    const id = window.setTimeout(() => setNamesIn(true), NAMES_IN_MS);
    return () => window.clearTimeout(id);
  }, [showNames]);
  useEffect(() => {
    if (!handedOff) return;
    const id = window.setTimeout(() => setHandoffDone(true), 700);
    return () => window.clearTimeout(id);
  }, [handedOff]);
  useEffect(() => {
    if (namesIn && handoffDone) onReveal();
  }, [namesIn, handoffDone, onReveal]);

  const play = async () => {
    const v = ref.current;
    if (!v || started) return;
    onOpen(); // first, while the tap still counts as a user gesture (full screen, music)
    try {
      await v.play();
      setStarted(true);
    } catch {
      /* autoplay refused — wait for the next tap */
    }
  };

  const finish = () => {
    setShowNames(true);
    setHandedOff(true);
  };

  return (
    <section
      className={`relative flex min-h-svh w-full items-center justify-center overflow-hidden ${started ? "" : "cursor-pointer"}`}
      onClick={play}
    >
      <div
        className={`absolute inset-0 bg-[url(/bg/paper.webp)] bg-cover bg-center transition-opacity duration-700 ${handedOff ? "opacity-0" : ""}`}
        aria-hidden
      />
      <video
        ref={ref}
        src={src}
        poster={src.replace(/\.mp4$/, "-poster.jpg")}
        className={`pointer-events-none absolute inset-y-0 left-1/2 h-full w-[calc(100svh*416/752)] -translate-x-1/2 object-cover transition-opacity duration-700 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] ${handedOff ? "opacity-0" : ""}`}
        playsInline
        muted
        preload="auto"
        disablePictureInPicture
        onTimeUpdate={(e) => e.currentTarget.currentTime >= namesAt && setShowNames(true)}
        onEnded={finish}
        onError={() => {
          // If the clip can't load, don't trap the guest on a blank intro.
          setReady(true);
          finish();
        }}
        aria-hidden
      />
      <NamesOverlay show={showNames} />
      {ready && !started && (
        <motion.button
          type="button"
          className="absolute bottom-[24%] z-10 rounded-full border border-sage/50 bg-paper/85 px-6 py-3 font-display text-xs tracking-[0.25em] text-moss uppercase shadow-md backdrop-blur-sm"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, scale: [1, 1.04, 1] }}
          transition={{ opacity: { duration: 0.6 }, y: { duration: 0.6 }, scale: { duration: 2.2, repeat: Infinity, ease: "easeInOut" } }}
          onClick={(e) => {
            e.stopPropagation();
            play();
          }}
        >
          Tap to open
        </motion.button>
      )}
      {!ready && <Loader />}
    </section>
  );
}
