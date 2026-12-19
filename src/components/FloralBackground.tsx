import { useRef, type CSSProperties, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Floral clusters cut from the reference frames (public/bg/*.webp). Each is pinned to a screen
   edge; sizes cap by both width and height so phones and desktops keep similar proportions. */
const SPRITES: { id: string; src: string; style: CSSProperties; origin: string }[] = [
  // Same box as the opening clip (height-bound 9:16), so its last frame hands off onto this bouquet exactly.
  { id: "bouquet", src: "/bg/bouquet-bottom.webp", style: { left: "50%", bottom: 0, width: "calc(100svh * 416 / 752)", translate: "-50% 0" }, origin: "50% 100%" },
  { id: "bl", src: "/bg/cluster-bottom-left.webp", style: { left: 0, bottom: 0, width: "min(52vw, 34vh)" }, origin: "0% 100%" },
  { id: "right", src: "/bg/cluster-right.webp", style: { right: 0, top: "39%", width: "min(40vw, 26vh)" }, origin: "100% 50%" },
  { id: "tl", src: "/bg/corner-top-left.webp", style: { left: 0, top: 0, width: "min(36vw, 24vh)" }, origin: "0% 0%" },
  { id: "br", src: "/bg/corner-bottom-right.webp", style: { right: 0, bottom: 0, width: "min(40vw, 27vh)" }, origin: "100% 100%" },
];

/**
 * Fixed backdrop behind the content. Scrolling the page scrubs one timeline that replays the
 * reference clip: the bottom bouquet dissolves, clusters gather bottom-left and on the right,
 * the right cluster climbs, and everything settles into the top-left / bottom-right corners.
 * Independently, each cluster sways on a slow loop so the page breathes when idle.
 */
/**
 * Reading window: florals fade to about a quarter strength in the middle of the screen, where people
 * hold the line they are reading, and stay at full strength toward the top, bottom and outer edges.
 * The window is fixed to the screen, so whatever text is centred always sits on calm paper.
 */
const READING_WINDOW =
  "radial-gradient(ellipse min(120vw, 400px) 34vh at 50% 50%, rgb(0 0 0 / 0.22) 0%, rgb(0 0 0 / 0.22) 55%, #000 100%)";

export function FloralBackground({ trigger, readingWindow = false }: { trigger: RefObject<HTMLElement>; readingWindow?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = (id: string) => root.current!.querySelector(`[data-s="${id}"]`)!;
      const [bouquet, bl, right, tl, br] = ["bouquet", "bl", "right", "tl", "br"].map(el);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([bouquet, bl, right], { autoAlpha: 0 });
        gsap.set([tl, br], { autoAlpha: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(bl, { autoAlpha: 0, yPercent: 60 });
        gsap.set(right, { autoAlpha: 0, xPercent: 70 });
        gsap.set(tl, { autoAlpha: 0, xPercent: -70, yPercent: -25 });
        gsap.set(br, { autoAlpha: 0, yPercent: 55 });

        gsap
          .timeline({
            defaults: { ease: "none" },
            // start: 0 = page top, so the timeline is exactly at its first frame when scrolling unlocks
            scrollTrigger: { trigger: trigger.current, start: 0, end: "bottom bottom", scrub: 1 },
          })
          .to(bouquet, { yPercent: 45, scale: 0.92, autoAlpha: 0, duration: 0.2 }, 0)
          .to(bl, { yPercent: 0, autoAlpha: 1, duration: 0.18 }, 0.06)
          .to(right, { xPercent: 0, autoAlpha: 1, duration: 0.18 }, 0.08)
          .to(right, { y: () => -window.innerHeight * 0.3, rotate: -6, duration: 0.32 }, 0.28)
          .to(bl, { yPercent: 35, autoAlpha: 0, duration: 0.2 }, 0.36)
          .to(right, { xPercent: 45, autoAlpha: 0, duration: 0.14 }, 0.6)
          .to(tl, { xPercent: 0, yPercent: 0, autoAlpha: 1, duration: 0.18 }, 0.58)
          .to(br, { yPercent: 0, autoAlpha: 1, duration: 0.18 }, 0.62)
          .to({}, { duration: 0.2 }, 0.8);

        root.current!.querySelectorAll<HTMLElement>("[data-sway]").forEach((img, i) => {
          gsap.to(img, {
            rotate: i % 2 ? 1.8 : -1.8,
            y: i % 2 ? 7 : -7,
            duration: 4.5 + i * 0.6,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });
      });

      // Positions depend on image and font sizes; recompute once they have loaded.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts.ready.then(refresh);
      window.addEventListener("load", refresh);
      return () => window.removeEventListener("load", refresh);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <img src="/bg/paper.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="grain absolute inset-0" />
      <div
        className="absolute inset-0"
        style={readingWindow ? { maskImage: READING_WINDOW, WebkitMaskImage: READING_WINDOW } : undefined}
      >
        {SPRITES.map((s) => (
          <div key={s.id} data-s={s.id} className="absolute will-change-transform" style={s.style}>
            <img
              src={s.src}
              alt=""
              data-sway
              className="block h-auto w-full select-none"
              style={{ transformOrigin: s.origin }}
              draggable={false}
              onLoad={() => ScrollTrigger.refresh()}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
