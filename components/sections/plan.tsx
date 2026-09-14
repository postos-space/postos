"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { DESKTOP, gsap, useGsap } from "@/lib/gsap";
import { SectionHead, Pill, Note, Shell } from "@/components/ui/primitives";
import { Icon, PlatformChip } from "@/components/ui/icons";
import { AppWindow, ViewHeader } from "@/components/app/ui";
import { CALENDAR, CAMPAIGN, weekOf, type CalEntry } from "@/lib/campaign";
import { cn } from "@/lib/utils";
import { isPostHogEnabled } from "@/components/PostHogProvider";

const OFFSET = 3; // 1 Oct 2025 is a Wednesday
const DAYS = 31;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const WEEK_LABELS = [
  { title: "Week 1 — tease", note: "Warm the audience up" },
  { title: "Week 2 — reveal", note: "Launch day lands here" },
  { title: "Week 3 — proof", note: "Show it working" },
  { title: "Week 4 — recap", note: "Compound the month" },
];

export function Plan() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [week, setWeek] = useState(-1);

  /* Reschedule by dragging. Overrides live in state keyed by entry id, so the
     shared campaign data stays the source of truth and the move is just a view
     on top of it.

     Two things this deliberately does not use:

     - HTML5 drag-and-drop. The calendar sits inside a pinned, transformed
       container, where the native drag image is positioned against the
       untransformed page and vanishes. A cloned ghost on `position: fixed`
       always tracks the cursor.
     - `setPointerCapture` on the chip. Committing a move re-renders the grid
       and moves the chip to another cell, so the captured element can be gone
       mid-gesture and the pointerup never arrives — leaving a ghost stuck to
       the screen. The move/up listeners live on `window` instead, so the
       gesture survives any re-render. */
  const [moves, setMoves] = useState<Record<string, number>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const dragRef = useRef<{
    id: string;
    ghost: HTMLElement;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);

  const keyOf = (e: CalEntry, k: number) => `${e.day}-${e.platform}-${k}`;

  const dayUnder = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest("[data-day]");
    const day = el?.getAttribute("data-day");
    return day ? Number(day) : null;
  };

  const endDrag = useCallback(() => {
    dragRef.current?.ghost.remove();
    dragRef.current = null;
    document.body.style.removeProperty("user-select");
    document.body.style.removeProperty("cursor");
    setDragging(null);
    setOver(null);
  }, []);

  const startDrag = (ev: React.PointerEvent<HTMLElement>, id: string) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (dragRef.current) endDrag();
    ev.preventDefault();
    ev.stopPropagation();

    const node = ev.currentTarget;
    const r = node.getBoundingClientRect();

    const ghost = node.cloneNode(true) as HTMLElement;
    ghost.removeAttribute("data-week");
    ghost.removeAttribute("data-chip");
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      margin: "0",
      opacity: "1",
      zIndex: "90",
      pointerEvents: "none",
      transform: "scale(1.35)",
      transformOrigin: "center",
      boxShadow: "0 12px 26px rgb(16 18 32 / 0.3)",
    });
    document.body.appendChild(ghost);

    dragRef.current = {
      id,
      ghost,
      dx: ev.clientX - r.left,
      dy: ev.clientY - r.top,
      moved: false,
    };
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
    setDragging(id);
    setTouched(true);
  };

  /* The gesture lives on window for as long as it lasts, so a re-render in the
     middle of it cannot orphan the ghost. */
  useEffect(() => {
    if (!dragging) return;

    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      ev.preventDefault();
      d.moved = true;
      d.ghost.style.left = `${ev.clientX - d.dx}px`;
      d.ghost.style.top = `${ev.clientY - d.dy}px`;
      setOver(dayUnder(ev.clientX, ev.clientY));
    };

    const up = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return endDrag();
      const day = dayUnder(ev.clientX, ev.clientY);
      const currentDay = moves[d.id] ?? Number(d.id.split("-")[0]);
      if (day && day !== currentDay) {
        setMoves((m) => ({ ...m, [d.id]: day }));
        if (isPostHogEnabled) {
          posthog.capture("calendar_post_rescheduled", { target_day: day });
        }
      }
      endDrag();
    };

    const key = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") endDrag();
    };

    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("blur", endDrag);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("blur", endDrag);
      window.removeEventListener("keydown", key);
    };
  }, [dragging, endDrag, moves]);

  // never leave a ghost behind if the section unmounts mid-drag
  useEffect(() => endDrag, [endDrag]);

  const scope = useGsap(({ scope }) => {
    const stage = stageRef.current;
    if (!stage) return;

    const counter = stage.querySelector<HTMLElement>("[data-planned]");

    /* Fills the month one week at a time.
       The chips are revealed by CSS from the week state, not by tweening each
       node: dropping a post re-mounts it in another cell, and a freshly mounted
       node would come back with the tween's starting opacity of 0 — i.e. the
       post you just moved would disappear. Deriving it from state means any
       node, new or old, is always drawn correctly. */
    const build = (tl: gsap.core.Timeline) => {
      [0, 1, 2, 3].forEach((w) => {
        tl.call(() => setWeek(w), undefined, w * 1);
        tl.to({}, { duration: 1 }, w * 1);
      });

      const c = { v: 0 };
      tl.to(
        c,
        {
          v: 30,
          ease: "none",
          duration: 4,
          onUpdate: () => {
            if (counter) counter.textContent = String(Math.round(c.v));
          },
        },
        0,
      );
    };

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 132px",
          end: "+=1700",
          pin: true,
          pinSpacing: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });
      build(tl);
    });

    // see analyze.tsx: a ScrollTrigger fires even when the viewport jumps past
    mm.add("(max-width: 899px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top 88%", once: true },
      });
      build(tl);
      tl.timeScale(2.2);
    });

    return () => mm.revert();
  }, []);

  /* Once the month is full, PostOS demonstrates the drag itself — nobody
     discovers a drag affordance from a caption. It only ever runs once, and
     never if the reader already grabbed a chip. */
  const demoRan = useRef(false);
  useEffect(() => {
    if (week < 3 || touched || demoRan.current) return;
    const stage = stageRef.current;
    if (!stage) return;

    const container =
      stage.querySelector<HTMLElement>("[data-calendar-body]") ?? stage;
    const chip = stage.querySelector<HTMLElement>('[data-chip^="9-"]');
    const target = stage.querySelector<HTMLElement>('[data-day="16"]');
    if (!chip || !target || !container) return;
    demoRan.current = true;

    const containerRect = container.getBoundingClientRect();
    const from = chip.getBoundingClientRect();
    const to = target.getBoundingClientRect();

    const startX = from.left - containerRect.left;
    const startY = from.top - containerRect.top;
    const endX = to.left - containerRect.left;
    const endY = to.top - containerRect.top;

    const ghost = chip.cloneNode(true) as HTMLElement;
    ghost.removeAttribute("data-week");
    Object.assign(ghost.style, {
      position: "absolute",
      left: `${startX}px`,
      top: `${startY}px`,
      width: `${from.width}px`,
      margin: "0",
      opacity: "1",
      zIndex: "90",
      pointerEvents: "none",
      boxShadow: "0 12px 26px rgb(16 18 32 / 0.25)",
    });

    const cursor = document.createElement("span");
    Object.assign(cursor.style, {
      position: "absolute",
      right: "-7px",
      bottom: "-9px",
      width: "13px",
      height: "13px",
      borderRadius: "99px",
      background: "rgb(var(--accent))",
      boxShadow: "0 0 0 3px rgb(var(--accent) / 0.25)",
    });
    ghost.appendChild(cursor);
    container.appendChild(ghost);

    const id = chip.getAttribute("data-chip") ?? "";
    const tl = gsap.timeline({ delay: 0.5 });
    tl.set(chip, { opacity: 0.35 })
      .to(ghost, { scale: 1.4, duration: 0.22, ease: "power2.out" })
      .to(
        ghost,
        {
          x: endX + 7 - startX,
          y: endY + 24 - startY,
          duration: 1,
          ease: "power2.inOut",
          onStart: () => setOver(16),
        },
      )
      .to(ghost, { scale: 1, duration: 0.18 })
      .call(() => {
        ghost.remove();
        gsap.set(chip, { opacity: 1 });
        setMoves((m) => ({ ...m, [id]: 16 }));
        setOver(null);
        setTouched(true);
      });

    return () => {
      tl.kill();
      ghost.remove();
      gsap.set(chip, { opacity: 1 });
    };
  }, [week, touched]);

  const label = WEEK_LABELS[Math.max(0, week)];

  return (
    <section ref={scope} id="plan" className="relative py-14 sm:py-16 lg:py-20">
      <div ref={stageRef} className="relative flex min-h-[520px] lg:min-h-[600px] items-center">
        <Shell className="w-full">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-center lg:gap-10">
            {/* ---------------- copy ---------------- */}
            <div>
              <SectionHead
                label="Plan"
                title={
                  <>
                    Your entire month.
                    <br />
                    Planned in minutes.
                  </>
                }
                lead="One sentence sets the whole month: the pillars, the cadence, the channel mix and where launch day sits."
              />

              <div className="mt-7 inline-flex items-center gap-2 rounded-xl border border-line/12 bg-raised px-3 py-2">
                <Icon name="spark" className="h-4 w-4 text-accent" />
                <span className="text-[13px] font-medium">
                  &ldquo;Plan our October.&rdquo;
                </span>
              </div>

              {/* the week it is filling right now */}
              <div className="mt-6 min-h-[68px]">
                <div className="rounded-xl border border-accent/22 bg-accent-soft/50 px-3.5 py-2.5 transition-colors duration-500">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.11em] text-accent">
                    {week < 0 ? "Ready to plan" : label.title}
                  </div>
                  <div className="mt-1 text-[13px] font-medium text-ink">
                    {week < 0 ? "Ask for a month and watch it fill" : label.note}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Pill tone="accent">
                  <span className="num" data-planned>
                    0
                  </span>{" "}
                  days planned
                </Pill>
                <Pill tone="quiet">{CAMPAIGN.totals.posts} posts</Pill>
                <Pill tone="quiet">{CAMPAIGN.pillars.length} pillars</Pill>
              </div>

              <Note className="mt-6 hidden lg:flex" arrow="right">
                Plan today.
                <br />
                Grow tomorrow.
              </Note>
            </div>

            {/* ---------------- the calendar ---------------- */}
            <div>
              <AppWindow
                tabs={["Calendar", "Queue", "Drafts"]}
                activeTab="Calendar"
                right={
                  <Pill tone={week >= 3 ? "ok" : "quiet"}>
                    {week >= 3 ? "month complete" : "filling…"}
                  </Pill>
                }
              >
                <div data-calendar-body className="relative p-3.5 sm:p-4">
                  <ViewHeader
                    title={CAMPAIGN.month}
                    meta={CAMPAIGN.pillars.join(" · ")}
                    right={
                      <span className="hidden items-center gap-1 rounded-lg bg-ink/[0.05] p-0.5 sm:flex">
                        {["Month", "Week"].map((t, i) => (
                          <span
                            key={t}
                            className={cn(
                              "rounded-md px-2 py-1 text-[11px] font-medium",
                              i === 0
                                ? "bg-raised text-ink shadow-sm"
                                : "text-ink-3",
                            )}
                          >
                            {t}
                          </span>
                        ))}
                      </span>
                    }
                  />

                  <div className="mt-3.5 grid grid-cols-7 gap-1 sm:gap-1.5">
                    {WEEKDAYS.map((d) => (
                      <div
                        key={d}
                        className="px-1 pb-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-3"
                      >
                        <span className="hidden sm:inline">{d}</span>
                        <span className="sm:hidden">{d[0]}</span>
                      </div>
                    ))}

                    {Array.from({ length: 35 }).map((_, cell) => {
                      const day = cell - OFFSET + 1;
                      const valid = day >= 1 && day <= DAYS;
                      const entries = CALENDAR.filter(
                        (e, k) => (moves[keyOf(e, k)] ?? e.day) === day,
                      );
                      const launch = day === CAMPAIGN.launchDay;

                      return (
                        <div
                          key={cell}
                          data-day={valid ? day : undefined}
                          className={cn(
                            "min-h-[54px] rounded-lg border-2 p-1 transition-colors sm:min-h-[74px] sm:p-1.5",
                            valid
                              ? over === day
                                ? "border-dashed border-accent bg-accent-soft/60"
                                : launch
                                  ? "border-accent/30 bg-accent-soft/40"
                                  : "border-edge/[0.08]"
                              : "border-transparent",
                          )}
                        >
                          {valid && (
                            <>
                              <span
                                className={cn(
                                  "num text-[9.5px] font-semibold",
                                  launch ? "text-accent" : "text-ink-3",
                                )}
                              >
                                {day}
                              </span>
                              <div className="mt-1 space-y-1">
                                {entries.map((e, k) => {
                                  const id = keyOf(e, CALENDAR.indexOf(e));
                                  const shown = weekOf(e.day) <= week;
                                  return (
                                  <div
                                    key={id}
                                    data-chip={id}
                                    data-week={weekOf(e.day)}
                                    onPointerDown={(ev) => startDrag(ev, id)}
                                    style={{ transitionDelay: `${k * 70}ms` }}
                                    title={`${e.title} · ${e.pillar} — drag to reschedule`}
                                    className={cn(
                                      "flex touch-none select-none items-center gap-1 rounded-md px-1 py-1 transition-[opacity,transform] duration-300 ease-out hover:scale-[1.06] active:cursor-grabbing sm:cursor-grab",
                                      shown ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0",
                                      dragging === id && "!opacity-40",
                                      e.launch ? "bg-accent/14" : "bg-ink/[0.05]",
                                    )}
                                  >
                                    <PlatformChip
                                      platform={e.platform}
                                      size={12}
                                      radius={3}
                                    />
                                    <span className="hidden truncate text-[8.5px] font-medium leading-tight text-ink-2 sm:block">
                                      {e.title}
                                    </span>
                                  </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-[11.5px] font-medium text-ink-3">
                    <Icon name="grid" className="h-3.5 w-3.5" />
                    {touched
                      ? "Dropped — PostOS re-timed it for that slot."
                      : "Drag any post to another day — PostOS re-times it for that slot."}
                    {Object.keys(moves).length > 0 && (
                      <span className="ml-auto font-semibold text-accent">
                        {Object.keys(moves).length} rescheduled
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/[0.07] pt-3">
                    {WEEK_LABELS.map((w, i) => (
                      <span
                        key={w.title}
                        className={cn(
                          "rounded-full px-2 py-[3px] text-[10.5px] font-medium transition-colors duration-500",
                          i <= week
                            ? "bg-accent-soft text-accent"
                            : "bg-ink/[0.05] text-ink-3",
                        )}
                      >
                        {w.title}
                      </span>
                    ))}
                  </div>
                </div>
              </AppWindow>
            </div>
          </div>
        </Shell>
      </div>
    </section>
  );
}
