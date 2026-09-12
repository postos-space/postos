"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
}

export { gsap, ScrollTrigger };

export const DESKTOP = "(min-width: 900px)";
export const REDUCED = "(prefers-reduced-motion: reduce)";

/** True once mounted on the client. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/**
 * One coordinated ScrollTrigger.refresh() per burst of mounts.
 *
 * Sections mount in order, and a pinned section only adds its pin spacer when
 * its own effect runs — so every trigger created before it has a stale start
 * position and can fire at the wrong scroll offset (or never). Debouncing a
 * single refresh until all sections have mounted fixes the whole page at once.
 */
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleRefresh() {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    ScrollTrigger.refresh();
  }, 140);
}

if (typeof window !== "undefined") {
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready?.then(() => ScrollTrigger.refresh()).catch(() => {});
}

/**
 * Smooth scrolling, driven by GSAP's own ticker.
 *
 * A wheel event on a normal page jumps the scroll position in one step, so
 * every scrub'd timeline lands on a new value instantly and the whole page
 * looks steppy. Lenis interpolates the position and ScrollTrigger reads the
 * interpolated value, which is what makes the scrubbing feel continuous.
 *
 * It has to run on the same tick as GSAP — one rAF, never two — or the pinned
 * sections judder by a frame.
 */
export function startSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.matchMedia(REDUCED).matches) return () => {};

  const lenis = new Lenis({
    // ~0.9s to settle: enough glide to feel smooth, not enough to feel laggy
    duration: 0.9,
    easing: (t: number) => 1 - Math.pow(1 - t, 3),
    wheelMultiplier: 1,
    // native touch scrolling stays native — smoothing it fights the OS
    syncTouch: false,
  });

  /* Exposed so tooling (and anchor links) can jump without fighting Lenis:
     a bare window.scrollTo is corrected back on the next frame. */
  (window as unknown as { lenis?: Lenis }).lenis = lenis;

  const onTick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  /* Lenis drives the real window scroll, so ScrollTrigger needs no scroller
     proxy — it only needs to be told to re-read on every interpolated step. */
  lenis.on("scroll", ScrollTrigger.update);
  const onRefresh = () => lenis.resize();
  ScrollTrigger.addEventListener("refresh", onRefresh);

  return () => {
    delete (window as unknown as { lenis?: Lenis }).lenis;
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    gsap.ticker.remove(onTick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

/**
 * Runs `fn` inside a gsap.context scoped to `scope`, and reverts everything on
 * unmount. This is the only way animations are created in this project.
 */
export function useGsap(
  fn: (ctx: { self: gsap.Context; scope: HTMLElement }) => void,
  deps: unknown[] = [],
) {
  const scope = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const ctx = gsap.context((self) => fn({ self, scope: el }), el);
    scheduleRefresh();
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}

/**
 * The house entrance: elements marked `[data-reveal]` inside `scope` rise and
 * fade in once, in DOM order. Children of `[data-reveal-group]` stagger.
 */
export function revealIn(scope: HTMLElement) {
  const groups = scope.querySelectorAll<HTMLElement>("[data-reveal-group]");
  groups.forEach((group) => {
    const items = group.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!items.length) return;
    gsap.fromTo(
      items,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: "power3.out",
        scrollTrigger: { trigger: group, start: "top 88%", once: true },
      },
    );
  });

  const loose = scope.querySelectorAll<HTMLElement>(
    "[data-reveal]:not([data-reveal-group] [data-reveal])",
  );
  loose.forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      },
    );
  });
}

/** Line-by-line headline entrance. Expects `[data-line]` children. */
export function revealLines(el: HTMLElement, delay = 0) {
  const lines = el.querySelectorAll<HTMLElement>("[data-line] > span");
  if (!lines.length) return;
  gsap.fromTo(
    lines,
    { yPercent: 112, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: 1.05,
      delay,
      stagger: 0.075,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    },
  );
}
