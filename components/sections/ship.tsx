"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGsap } from "@/lib/gsap";
import { Chapter } from "@/components/ui/chapter";
import { SectionHead, Pill } from "@/components/ui/primitives";
import { Icon, Logo, PLATFORMS, PlatformChip } from "@/components/ui/icons";
import { AppWindow, ViewHeader } from "@/components/app/ui";
import { CAMPAIGN, POSTS } from "@/lib/campaign";
import { cn } from "@/lib/utils";

const LIFECYCLE = ["Draft", "Approved", "Scheduled", "Published"] as const;

/** Queue and publishing are one job, so they are one view with two tabs. */
type View = "queue" | "publishing";

const FEATURES = [
  { icon: "clock" as const, label: "Best time per channel" },
  { icon: "check" as const, label: "One approval, not seven" },
  { icon: "send" as const, label: "Auto-publish everywhere" },
  { icon: "loop" as const, label: "Retries and rate limits handled" },
];

export function Ship() {
  const [view, setView] = useState<View>("queue");
  const [pinned, setPinned] = useState(false);
  const paneRef = useRef<HTMLDivElement>(null);

  const scope = useGsap(({ scope }) => {
    const rows = gsap.utils.toArray<HTMLElement>("[data-slot]", scope);

    gsap.fromTo(
      rows,
      { opacity: 0, x: -14 },
      {
        opacity: 1,
        x: 0,
        duration: 0.45,
        stagger: 0.06,
        scrollTrigger: {
          trigger: scope.querySelector("[data-window]"),
          start: "top 84%",
          once: true,
        },
      },
    );

    /* Scroll walks every row Draft → Approved → Scheduled → Published, then
       flips the view to publishing so you watch it actually ship. */
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: scope.querySelector("[data-window]"),
        start: "top 78%",
        end: "bottom 52%",
        scrub: 0.6,
      },
    });

    rows.forEach((row, i) => {
      const target = Number(row.dataset.target ?? 3);
      for (let s = 1; s <= target; s++) {
        tl.call(
          () => row.setAttribute("data-step", String(s)),
          undefined,
          i * 0.2 + s * 0.24,
        );
      }
    });

    tl.call(
      () => setView((v) => (pinnedRef.current ? v : "publishing")),
      undefined,
      rows.length * 0.2 + 1.1,
    );
  }, []);

  // keep the scrub callback honest about manual selection
  const pinnedRef = useRef(false);
  useEffect(() => {
    pinnedRef.current = pinned;
  }, [pinned]);

  // cross-fade whichever view is showing
  useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    gsap.fromTo(
      el.querySelectorAll("[data-fade]"),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: "power3.out" },
    );
  }, [view]);

  return (
    <Chapter id="ship">
      <div ref={scope}>
        <div data-copy className="mx-auto max-w-3xl text-center">
          <SectionHead
            align="center"
            label="Schedule & publish"
            title={<>Approve once. It ships itself.</>}
            lead="The calendar becomes a queue, the queue becomes live posts. Best time per channel, one approval, and PostOS handles every API, format and retry."
          />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
            {FEATURES.map((f) => (
              <span
                key={f.label}
                className="flex items-center gap-2 text-[13px] font-medium text-ink-2"
              >
                <Icon name={f.icon} className="h-4 w-4 text-accent" />
                {f.label}
              </span>
            ))}
          </div>
        </div>

        <div data-window className="mt-9">
          <AppWindow
            right={
              <Pill tone={view === "publishing" ? "ok" : "quiet"}>
                {view === "publishing" ? (
                  <>
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute h-1.5 w-1.5 animate-ping2 rounded-full bg-ok" />
                      <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                    </span>
                    live
                  </>
                ) : (
                  "auto-publish on"
                )}
              </Pill>
            }
          >
            {/* one window, two views */}
            <div className="hairline-b flex items-center gap-1 px-3.5 py-2">
              {(["queue", "publishing"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setView(v);
                    setPinned(true);
                  }}
                  aria-pressed={view === v}
                  className={cn(
                    "focusable rounded-full px-3 py-1.5 text-[12.5px] font-bold capitalize transition-colors",
                    view === v
                      ? "bg-accent-soft text-accent"
                      : "text-ink-3 hover:bg-ink/[0.04] hover:text-ink",
                  )}
                >
                  {v}
                </button>
              ))}
              <span className="num ml-auto hidden text-[11px] font-semibold text-ink-3 sm:block">
                {view === "queue" ? "next in 3h 12m" : `${CAMPAIGN.totals.platforms} channels`}
              </span>
            </div>

            <div ref={paneRef} className="p-3.5 sm:p-4">
              {view === "queue" ? (
                <>
                  <ViewHeader
                    title="Launch week"
                    meta={`Approvals routed to ${CAMPAIGN.owner} · timezone-aware`}
                  />

                  <div className="mt-3 hidden items-center gap-1.5 sm:flex">
                    {LIFECYCLE.map((s, i) => (
                      <span key={s} className="flex items-center gap-1.5">
                        <span className="rounded-full bg-ink/[0.05] px-2 py-[2px] text-[10px] font-semibold text-ink-3">
                          {s}
                        </span>
                        {i < LIFECYCLE.length - 1 && (
                          <Icon
                            name="arrow-right"
                            className="h-3 w-3 text-ink-3/50"
                          />
                        )}
                      </span>
                    ))}
                  </div>

                  <ul className="mt-3 grid gap-1.5 lg:grid-cols-2">
                    {POSTS.map((p) => (
                      <li
                        key={p.id}
                        data-slot
                        data-fade
                        data-step="0"
                        data-target={p.status === "published" ? 3 : 2}
                        className="group flex items-center gap-3 rounded-xl border-2 border-edge/[0.1] px-2.5 py-2 transition-colors hover:border-edge/[0.2]"
                      >
                        <span className="flex w-11 shrink-0 flex-col items-center">
                          <span className="text-[9.5px] font-bold uppercase tracking-wide text-ink-3">
                            {p.weekday}
                          </span>
                          <span className="num text-[12px] font-bold tracking-tight">
                            {p.time.replace(" ", "")}
                          </span>
                        </span>

                        <PlatformChip platform={p.platform} size={26} radius={7} />

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold">
                            {p.title}
                          </span>
                          <span className="block truncate text-[10.5px] text-ink-3">
                            {PLATFORMS[p.platform].label} · {p.kind}
                            {p.bestTime && " · best time"}
                          </span>
                        </span>

                        <span className="relative flex h-[22px] w-[84px] shrink-0 items-center justify-center">
                          {LIFECYCLE.map((s, si) => (
                            <span
                              key={s}
                              className={cn(
                                "absolute inset-0 grid place-items-center rounded-full text-[10.5px] font-semibold transition-opacity duration-300",
                                si === 0 && "bg-ink/[0.05] text-ink-3",
                                si === 1 && "bg-accent-soft text-accent",
                                si === 2 && "bg-warn/12 text-warn",
                                si === 3 && "bg-ok/10 text-ok",
                                si === 0
                                  ? "opacity-100 group-data-[step='1']:opacity-0 group-data-[step='2']:opacity-0 group-data-[step='3']:opacity-0"
                                  : si === 1
                                    ? "opacity-0 group-data-[step='1']:opacity-100"
                                    : si === 2
                                      ? "opacity-0 group-data-[step='2']:opacity-100"
                                      : "opacity-0 group-data-[step='3']:opacity-100",
                              )}
                            >
                              {s}
                            </span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <div
                    data-fade
                    className="flex flex-wrap items-center gap-2.5 rounded-xl border-2 border-edge/[0.1] bg-sunken px-3 py-2.5"
                  >
                    <Logo className="h-6 w-6" />
                    <span className="text-[13px] font-bold tracking-tight">
                      {CAMPAIGN.name}
                    </span>
                    <span className="num text-[11px] font-semibold text-ink-3">
                      approved by {CAMPAIGN.owner}
                    </span>
                    <span className="btn btn-primary btn-md ml-auto !py-1.5 !text-[12px]">
                      <Icon name="send" className="h-3.5 w-3.5" />
                      Publish all
                    </span>
                  </div>

                  {/* one node, every channel */}
                  <ul className="mt-3 grid gap-1.5 lg:grid-cols-2">
                    {[
                      ...POSTS,
                      {
                        id: "fb",
                        platform: "facebook" as const,
                        kind: "Link post",
                        title: "A new era for builders",
                        time: "10:02 AM",
                        weekday: "Mon",
                        status: "published" as const,
                      },
                      {
                        id: "th",
                        platform: "threads" as const,
                        kind: "Reply thread",
                        title: "Community Q&A",
                        time: "12:30 PM",
                        weekday: "Fri",
                        status: "scheduled" as const,
                      },
                    ].map((p) => (
                      <li
                        key={p.id}
                        data-fade
                        className="flex items-center gap-3 rounded-xl border-2 border-edge/[0.1] px-2.5 py-2"
                      >
                        <PlatformChip platform={p.platform} size={26} radius={7} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold">
                            {PLATFORMS[p.platform].label}
                          </span>
                          <span className="block truncate text-[10.5px] text-ink-3">
                            {p.kind} · {p.title}
                          </span>
                        </span>
                        <span className="num hidden shrink-0 text-[11px] font-semibold text-ink-3 sm:block">
                          {p.weekday} {p.time}
                        </span>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1 rounded-full px-2 py-[3px] text-[10.5px] font-semibold",
                            p.status === "published"
                              ? "bg-ok/10 text-ok"
                              : "bg-warn/12 text-warn",
                          )}
                        >
                          <Icon
                            name={p.status === "published" ? "check" : "clock"}
                            className="h-3 w-3"
                          />
                          {p.status}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div
                    data-fade
                    className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-edge/[0.08] pt-3 sm:grid-cols-4"
                  >
                    {[
                      ["7", "channels live"],
                      ["1.9s", "full fan-out"],
                      ["0", "failed posts"],
                      ["99.98%", "delivery, 30d"],
                    ].map(([v, l]) => (
                      <div key={l}>
                        <div className="num text-[19px] font-bold leading-none tracking-tight">
                          {v}
                        </div>
                        <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.09em] text-ink-3">
                          {l}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </AppWindow>

          <p className="mt-3 text-center text-[11.5px] font-medium text-ink-3">
            {pinned
              ? "Pinned — switch views above"
              : "Scroll to watch the queue go live · click a tab to pin"}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
