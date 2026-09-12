"use client";

import { DESKTOP, gsap, useGsap } from "@/lib/gsap";
import { Chapter } from "@/components/ui/chapter";
import { SectionHead, Pill } from "@/components/ui/primitives";
import { Icon, Logo } from "@/components/ui/icons";
import { AppWindow } from "@/components/app/ui";
import { LEARNED } from "@/lib/campaign";
import { cn } from "@/lib/utils";

/**
 * Grow is the compounding, not the diagram.
 *
 * Two earlier versions drew the loop — a dotted ring, then a row of six boxes
 * and a return arrow — and both just restated the step list that is already in
 * the left rail. What is actually interesting is the curve: the same team, the
 * same idea, six months of the system learning. So this section shows the six
 * laps as real numbers, and what changed between them.
 */
const LAPS = [
  { label: "Jun", lap: "Lap 1", mult: 1, note: "Baseline month" },
  { label: "Jul", lap: "Lap 2", mult: 1.2, note: "Cut two dead slots" },
  { label: "Aug", lap: "Lap 3", mult: 1.4, note: "Educational up to 40%" },
  { label: "Sep", lap: "Lap 4", mult: 1.7, note: "Moved to the 9 AM window" },
  { label: "Oct", lap: "Lap 5", mult: 2.0, note: "Founder posts added" },
  { label: "Nov", lap: "Lap 6", mult: 2.4, note: "Written before you asked" },
];

const MAX = 2.4;

export function Learn() {
  const scope = useGsap(({ scope }) => {
    const bars = gsap.utils.toArray<HTMLElement>("[data-lap]", scope);
    const rows = gsap.utils.toArray<HTMLElement>("[data-learned]", scope);
    const big = scope.querySelector<HTMLElement>("[data-mult]");
    const stage = scope.querySelector<HTMLElement>("[data-stage]");

    const build = (tl: gsap.core.Timeline) => {
      // the curve grows lap by lap
      tl.to(bars, {
        scaleY: 1,
        duration: 0.5,
        stagger: 0.12,
        ease: "power3.out",
      });

      if (big) {
        const o = { v: 1 };
        tl.to(
          o,
          {
            v: MAX,
            duration: bars.length * 0.12 + 0.5,
            ease: "none",
            onUpdate: () => {
              big.textContent = `×${o.v.toFixed(1)}`;
            },
          },
          0,
        );
      }

      tl.fromTo(
        rows,
        { opacity: 0, x: -14 },
        { opacity: 1, x: 0, duration: 0.45, stagger: 0.1 },
        0.35,
      );
    };

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 82%",
          end: "bottom 66%",
          scrub: 0.6,
        },
      });
      build(tl);
    });

    /* Mobile plays the same build once, unscrubbed. This is a ScrollTrigger and
       not an IntersectionObserver on purpose: an observer that disconnects on
       first intersection never fires if the viewport *jumps* past the section
       (an anchor link, a restored scroll position), which leaves the whole
       panel on its starting frame — invisible. */
    mm.add("(max-width: 899px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top 88%", once: true },
      });
      build(tl);
      tl.timeScale(2);
    });

    return () => mm.revert();
  }, []);

  return (
    <Chapter id="learn" fade={false}>
      <div ref={scope}>
        <div
          data-copy
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <SectionHead
            label="Grow"
            title={<>Every campaign makes the next one smarter.</>}
            lead="Results don't sit in a dashboard. They change what PostOS writes, when it posts, and how much of each pillar next month gets — before you ask."
            className="lg:max-w-2xl"
          />

          <div className="flex shrink-0 items-end gap-7">
            <div>
              <div
                data-mult
                className="num display text-[clamp(2.6rem,5.5vw,3.8rem)] leading-none text-accent"
              >
                ×1.0
              </div>
              <div className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
                Engagement, six laps in
              </div>
            </div>
          </div>
        </div>

        <div data-stage className="mt-9 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          {/* ---------------- the compounding ---------------- */}
          <AppWindow
            className="flex h-full flex-col"
            right={<Pill tone="ok">no extra headcount</Pill>}
          >
            <div className="flex min-h-0 flex-1 flex-col p-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
                Six months of the same loop
              </div>

              <div className="relative mt-5 min-h-[190px] flex-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="absolute inset-x-0 border-t-2 border-edge/[0.06]"
                    style={{ top: `${i * 33.3}%` }}
                  />
                ))}

                <div className="absolute inset-0 flex items-end gap-2 sm:gap-3">
                  {LAPS.map((l, i) => {
                    const last = i === LAPS.length - 1;
                    return (
                      <div
                        key={l.label}
                        className="group relative flex h-full flex-1 flex-col justify-end"
                      >
                        {/* the note, on hover, so the chart stays quiet */}
                        <span className="pointer-events-none absolute -top-1 left-1/2 z-10 w-[132px] -translate-x-1/2 rounded-lg border-2 border-edge/[0.9] bg-raised px-2 py-1 text-center text-[10.5px] font-semibold leading-tight opacity-0 transition-opacity group-hover:opacity-100">
                          {l.note}
                        </span>

                        <span
                          className={cn(
                            "num mb-1.5 block text-center text-[11.5px] font-bold transition-colors",
                            last ? "text-accent" : "text-ink-3",
                          )}
                        >
                          ×{l.mult.toFixed(1)}
                        </span>
                        <span
                          data-lap
                          style={{
                            height: `${(l.mult / MAX) * 88}%`,
                            transform: "scaleY(0)",
                          }}
                          className={cn(
                            "w-full origin-bottom rounded-t-lg border-2 border-b-0 border-edge/[0.9]",
                            last ? "bg-accent" : "bg-accent/25",
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2 flex gap-2 sm:gap-3">
                {LAPS.map((l, i) => (
                  <div key={l.label} className="flex-1 text-center">
                    <div className="num text-[11px] font-bold">{l.label}</div>
                    <div className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                      {i === LAPS.length - 1 ? "next" : l.lap}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-edge/[0.08] pt-3">
                <Pill tone="quiet">Runs weekly without a prompt</Pill>
                <Pill tone="quiet">Learns your brand voice</Pill>
                <Pill tone="accent">You stay in approval</Pill>
              </div>
            </div>
          </AppWindow>

          {/* ---------------- what it changed by itself ---------------- */}
          <div className="flex flex-col gap-4">
            <div className="slab flex flex-1 flex-col overflow-hidden">
              <div className="hairline-b flex items-center gap-2.5 px-4 py-2.5">
                <Logo className="h-[18px] w-[18px]" />
                <span className="text-[12.5px] font-bold tracking-tight">
                  November, already changed
                </span>
                <Pill tone="ok" className="ml-auto">
                  no one asked
                </Pill>
              </div>

              <dl className="flex flex-1 flex-col">
                {LEARNED.map((l, i) => (
                  <div
                    key={l.label}
                    data-learned
                    style={{ opacity: 0 }}
                    className={cn(
                      "flex flex-1 items-center gap-3 px-4 py-3.5",
                      i > 0 && "border-t-2 border-edge/[0.08]",
                    )}
                  >
                    <dt className="min-w-0 flex-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                      {l.label}
                    </dt>
                    <dd className="flex shrink-0 items-center gap-2">
                      <span className="num text-[13px] text-ink-3 line-through">
                        {l.from}
                      </span>
                      <Icon name="arrow-right" className="h-3.5 w-3.5 text-accent" />
                      <span className="num text-[19px] font-bold tracking-tight">
                        {l.to}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="slab flex items-start gap-3 bg-accent-soft/50 p-4">
              <Icon name="loop" className="mt-[2px] h-5 w-5 shrink-0 text-accent" />
              <p className="text-[12.5px] font-semibold leading-snug">
                Next month&rsquo;s brief is already written from this month&rsquo;s
                results.
                <span className="block font-medium text-ink-2">
                  Same team. Same idea. The loop did the rest.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
