import { useEffect } from "react";

const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Spacebar"]);

/**
 * Pins the page while `locked`. CSS alone isn't reliable: `overflow: hidden` on <body> stops
 * applying to the page once <html> has its own overflow (we clip overflow-x there), and mobile
 * browsers have their own quirks. So we lock the root element directly and also cancel the
 * gestures that scroll (touch swipes, wheel, scroll keys). On unlock the page is put back at
 * the very top, so scroll-driven animations start from their first frame.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const prev = { root: root.style.overflow, body: document.body.style.overflow };
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => SCROLL_KEYS.has(e.key) && e.preventDefault();
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("keydown", blockKeys);

    return () => {
      window.removeEventListener("touchmove", block);
      window.removeEventListener("wheel", block);
      window.removeEventListener("keydown", blockKeys);
      window.scrollTo(0, 0);
      root.style.overflow = prev.root;
      document.body.style.overflow = prev.body;
    };
  }, [locked]);
}
