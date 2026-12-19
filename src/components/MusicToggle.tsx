import { Music } from "./icons";

export function MusicToggle({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="fixed right-4 bottom-4 z-50 grid h-11 w-11 place-items-center rounded-full border border-gold-light bg-paper/85 text-moss shadow-lg backdrop-blur"
      aria-label={muted ? "Play music" : "Mute music"}
      aria-pressed={!muted}
    >
      <Music muted={muted} />
    </button>
  );
}
