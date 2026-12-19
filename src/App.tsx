import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScrollLock } from "./useScrollLock";
import { details } from "./details";
import { IntroAnimation } from "./components/intro/IntroAnimation";
import { IntroVideo } from "./components/intro/IntroVideo";
import { Content } from "./components/sections/Content";
import { MusicToggle } from "./components/MusicToggle";

export default function App() {
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    document.title = `${details.groom} & ${details.bride} — Wedding Invitation`;
  }, []);

  // The page stays pinned to the opening until the names are fully on screen.
  useScrollLock(!revealed);

  const reveal = useCallback(() => {
    setRevealed(true);
    // Recompute scroll positions with the final layout/viewport, so the flowers start at frame 0.
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const open = () => {
    // Must run inside the tap itself: browsers only allow full screen from a user gesture.
    // Android Chrome hides the URL bar; iPhone Safari and some in-app browsers don't support it,
    // and the page simply stays as it is there.
    const el = document.documentElement;
    if (details.display.mobileFullscreen && matchMedia("(pointer: coarse)").matches && document.fullscreenEnabled && !document.fullscreenElement) {
      el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    }
    setOpened(true);
    audio.current?.play().catch(() => setMuted(true));
  };

  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setMuted(false)).catch(() => {});
    else {
      a.pause();
      setMuted(true);
    }
  };

  return (
    <>
      {details.music && <audio ref={audio} src={details.music} loop preload="auto" />}
      <div className="relative z-20">
        {details.introVideo ? <IntroVideo src={details.introVideo} namesAt={details.namesAt} onOpen={open} onReveal={reveal} /> : <IntroAnimation onOpen={open} onReveal={reveal} />}
      </div>
      {opened && <Content />}
      {details.music && opened && <MusicToggle muted={muted} onToggle={toggleMusic} />}
    </>
  );
}
