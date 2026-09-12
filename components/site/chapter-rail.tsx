"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The flow through the page, made explicit and navigable.
 * Replaces the old drawn "thread": same job (show one idea moving through the
 * system) without a line crossing the content.
 */
export const STAGES = [
  { n: "01", label: "Idea", id: "agent" },
  { n: "02", label: "Create", id: "create" },
  { n: "03", label: "Adapt", id: "adapt" },
  { n: "04", label: "Plan", id: "plan" },
  { n: "05", label: "Schedule", id: "schedule" },
  { n: "06", label: "Publish", id: "publish" },
  { n: "07", label: "Analyze", id: "learn" },
  { n: "08", label: "Grow", id: "loop" },
];

export function ChapterRail() {
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const els = STAGES.map((s) => document.getElementById(s.id));

    /**
     * Whichever chapter contains the middle of the viewport is the active one.
     * Reading geometry directly beats IntersectionObserver here: ratios are
     * ambiguous when a chapter is taller than the viewport, and a chapter with
     * a zero ratio must never win.
     */
    const onScroll = () => {
      const mid = window.innerHeight * 0.45;
      let current = -1;
      els.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) current = i;
      });
      if (current !== -1) setActive(current);

      const first = els[0];
      const last = els[els.length - 1];
      if (!first || !last) return;
      setVisible(
        first.getBoundingClientRect().top < window.innerHeight * 0.55 &&
          last.getBoundingClientRect().bottom > window.innerHeight * 0.3,
      );
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const pct = active < 0 ? 0 : ((active + 1) / STAGES.length) * 100;

  return (
    <>
      {/* ---------- desktop: fixed rail in the left margin ---------- */}
      <nav
        aria-label="Page sections"
        className={cn(
          "fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 transition-all duration-500 xl:block",
          visible ? "opacity-100" : "pointer-events-none translate-x-[-8px] opacity-0",
        )}
      >
        <div className="relative pl-4">
          <span className="absolute left-0 top-1 h-[calc(100%-8px)] w-px bg-line/12" />
          <span
            className="absolute left-0 top-1 w-px bg-accent transition-[height] duration-500 ease-out"
            style={{ height: `calc(${pct}% - 8px)` }}
          />

          <ul className="flex flex-col gap-3.5">
            {STAGES.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="focusable group flex items-center gap-2.5 rounded"
                  >
                    <span
                      className={cn(
                        "num text-[10px] font-semibold tabular-nums transition-colors duration-300",
                        on ? "text-accent" : done ? "text-ink-3" : "text-ink-3/55",
                      )}
                    >
                      {s.n}
                    </span>
                    <span
                      className={cn(
                        "text-[12.5px] font-medium transition-all duration-300",
                        on
                          ? "text-ink"
                          : "text-ink-3/70 group-hover:text-ink-2",
                      )}
                    >
                      {s.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* ---------- small screens: slim progress + current stage ---------- */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 transition-transform duration-500 xl:hidden",
          visible ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="blur-bar border-t border-line/10">
          <div className="mx-auto flex max-w-shell items-center gap-3 px-5 py-2.5 sm:px-6">
            <span className="num text-[10.5px] font-semibold text-accent">
              {active < 0 ? "01" : STAGES[active].n}
            </span>
            <span className="text-[12.5px] font-medium">
              {active < 0 ? STAGES[0].label : STAGES[active].label}
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              {STAGES.map((s, i) => (
                <span
                  key={s.id}
                  className={cn(
                    "block h-1 rounded-full transition-all duration-500",
                    i === active
                      ? "w-4 bg-accent"
                      : i < active
                        ? "w-1 bg-ink/30"
                        : "w-1 bg-ink/12",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
