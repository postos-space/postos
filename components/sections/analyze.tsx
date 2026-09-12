"use client";

import { DESKTOP, gsap, useGsap } from "@/lib/gsap";
import { Chapter } from "@/components/ui/chapter";
import { SectionHead, Pill } from "@/components/ui/primitives";
import { Icon, Logo, PLATFORMS, PlatformChip } from "@/components/ui/icons";
import { AppWindow } from "@/components/app/ui";
import { LineChart, Spark } from "@/components/app/charts";
import { ENGAGEMENT, INSIGHTS, METRICS, POSTS } from "@/lib/campaign";
import { cn } from "@/lib/utils";

/** When the audience actually shows up. 7 days × 6 slots. */
const HOURS = ["7a", "9a", "11a", "1p", "4p", "7p"];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const HEAT = [
  [1, 4, 4, 2, 2, 1],
  [2, 5, 4, 2, 3, 2],
  [2, 4, 5, 3, 2, 1],
  [2, 5, 5, 2, 2, 3],
  [1, 4, 3, 2, 1, 2],
  [0, 2, 2, 1, 1, 2],
  [0, 1, 2, 1, 1, 1],
];

/* A whole grid of violet said nothing — every slot looked equally good. The
   quiet slots are neutral now and the ramp only climbs into accent, so the
   9–11 AM band is the thing you actually see. */
const HEAT_BG = [
  "rgb(var(--ink) / 0.04)",
  "rgb(var(--ink) / 0.09)",
  "rgb(var(--accent) / 0.22)",
  "rgb(var(--accent) / 0.42)",
  "rgb(var(--accent) / 0.68)",
  "rgb(var(--accent) / 0.95)",
];

const TONE_TEXT: Record<string, string> = {
  accent: "text-accent",
  peach: "text-warn",
  mint: "text-ok",
  ink: "text-ink",
};

export function Analyze() {
  const scope = useGsap(({ scope }) => {
    const cells = gsap.utils.toArray<HTMLElement>("[data-cell]", scope);
    const insights = gsap.utils.toArray<HTMLElement>("[data-insight]", scope);
    const cards = gsap.utils.toArray<HTMLElement>("[data-metric]", scope);
    const rec = scope.querySelector<HTMLElement>("[data-rec]");
    const stage = scope.querySelector<HTMLElement>("[data-panel]");

    const build = (tl: gsap.core.Timeline) => {
      // the metric cards land, then their lines draw themselves
      tl.fromTo(
        cards,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "power3.out" },
      )
        .to(
          cards.flatMap((c) =>
            gsap.utils.toArray<SVGRectElement>("[data-wipe]", c),
          ),
          {
            attr: { width: 104 },
            duration: 1.1,
            stagger: 0.1,
            ease: "power2.inOut",
          },
          0.2,
        );

      // each metric counts up to its own number
      cards.forEach((card, i) => {
        const out = card.querySelector<HTMLElement>("[data-value]");
        const target = METRICS[i];
        if (!out || !target) return;
        const digits = Number(target.value.replace(/[^0-9.]/g, ""));
        const suffix = target.value.replace(/[0-9.,]/g, "");
        const grouped = target.value.includes(",");
        const o = { v: 0 };
        tl.to(
          o,
          {
            v: digits,
            duration: 0.9,
            ease: "power2.out",
            onUpdate: () => {
              const n = grouped
                ? Math.round(o.v).toLocaleString("en-US")
                : o.v.toFixed(target.value.includes(".") ? 1 : 0);
              out.textContent = `${n}${suffix}`;
            },
          },
          0.2 + i * 0.08,
        );
      });

      // the heatmap fills in, revealing the 9–11 AM band
      tl.fromTo(
        cells,
        { opacity: 0, scale: 0.6 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.28,
          stagger: 0.012,
          ease: "back.out(2)",
        },
        0.6,
      );

      tl.fromTo(
        insights,
        { opacity: 0, x: -14 },
        { opacity: 1, x: 0, duration: 0.45, stagger: 0.1 },
        1,
      ).fromTo(rec, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 }, 1.4);
    };

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 80%",
          end: "bottom 68%",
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
    <Chapter id="analyze">
      <div ref={scope}>
        <div data-copy className="mx-auto max-w-3xl text-center">
          <SectionHead
            align="center"
            label="Analyze"
            title={<>Then PostOS watches what happens.</>}
            lead="Not a wall of vanity metrics. It finds the two or three things that actually moved, and says what to do about them."
          />
        </div>

        {/* ---------------- the analytics panel ---------------- */}
        <div data-panel className="mt-9">
          <AppWindow
            right={
              <Pill tone="ok">
                <Icon name="trend" className="h-3 w-3" />
                +62% this month
              </Pill>
            }
          >
            <div className="p-3.5 sm:p-4">
              <div className="flex items-center gap-2.5 px-1 pb-3">
                <Icon name="chart" className="h-4 w-4 text-ink-3" />
                <span className="text-[12.5px] font-bold tracking-tight">
                  Analytics
                </span>
                <span className="ml-auto text-[11px] font-semibold text-ink-3">
                  October · all channels
                </span>
              </div>

              <div className="grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                {/* the curve, with a readout that walks it */}
                <div className="slab slab-sm min-w-0 p-3.5">
                  <LineChart
                    values={ENGAGEMENT}
                    label="Posts engagement"
                    className="h-full"
                  />
                </div>

                {/* the metric cards */}
                <div className="grid grid-cols-2 gap-3">
                  {METRICS.map((m) => (
                    <div
                      key={m.label}
                      data-metric
                      style={{ opacity: 0 }}
                      className="slab slab-sm flex flex-col justify-between overflow-hidden p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.09em] text-ink-3">
                          {m.label}
                        </span>
                        <span
                          className={cn(
                            "num ml-auto text-[10.5px] font-bold",
                            TONE_TEXT[m.tone],
                          )}
                        >
                          {m.delta}
                        </span>
                      </div>

                      <Spark
                        values={m.series}
                        tone={m.tone}
                        className="mt-2.5 h-[52px]"
                      />

                      <div
                        data-value
                        className="num display mt-2 text-[clamp(1.25rem,2.1vw,1.7rem)] leading-none"
                      >
                        0
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* per-post results, from the same campaign */}
              <ul className="mt-3 grid gap-1.5 border-t-2 border-edge/[0.08] pt-3 sm:grid-cols-3">
                {POSTS.map((p) => (
                  <li
                    key={p.id}
                    data-insight
                    style={{ opacity: 0 }}
                    className="flex items-center gap-2 rounded-xl border-2 border-edge/[0.1] px-2 py-1.5"
                  >
                    <PlatformChip platform={p.platform} size={22} radius={6} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-semibold">
                        {PLATFORMS[p.platform].label}
                      </span>
                      <span className="num block text-[10.5px] text-ink-3">
                        {p.reach}
                      </span>
                    </span>
                    {p.lift && (
                      <span className="num shrink-0 rounded bg-ok/10 px-1.5 py-[2px] text-[10px] font-bold text-ok">
                        {p.lift}
                      </span>
                    )}
                  </li>
                ))}
                <li className="flex items-center gap-2 rounded-xl border-2 border-dashed border-edge/[0.14] px-2 py-1.5 text-[11px] font-semibold text-ink-3">
                  <Icon name="chart" className="h-3.5 w-3.5" />
                  Every post, every channel
                </li>
              </ul>
            </div>
          </AppWindow>
        </div>

        {/* ---------------- when, and what to do about it ---------------- */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <AppWindow right={<Pill tone="accent">best time</Pill>}>
            <div className="p-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
                When your audience is awake
              </div>

              <div className="mt-3 flex gap-2">
                <div className="flex flex-col justify-around pt-4 text-[9px] font-bold text-ink-3">
                  {DAYS.map((d, i) => (
                    <span key={i} className="h-[18px] leading-[18px]">
                      {d}
                    </span>
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex gap-1">
                    {HOURS.map((h) => (
                      <span
                        key={h}
                        className="num flex-1 text-center text-[9px] font-bold text-ink-3"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="mt-1 flex flex-col gap-1">
                    {HEAT.map((row, r) => (
                      <div key={r} className="flex gap-1">
                        {row.map((v, c) => (
                          <span
                            key={c}
                            data-cell
                            style={{ opacity: 0, background: HEAT_BG[v] }}
                            title={`${DAYS[r]} ${HOURS[c]}`}
                            className="h-[18px] flex-1 rounded-[4px] border-2 border-edge/[0.08]"
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11.5px] leading-snug text-ink-2">
                Peak is <span className="font-bold text-ink">9–11 AM</span>,
                Monday to Thursday. Every slot PostOS picks lands inside it.
              </p>
            </div>
          </AppWindow>

          <div className="slab p-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
              What it found
            </span>
            <ul className="mt-3 space-y-2.5">
              {INSIGHTS.map((ins) => (
                <li
                  key={ins.metric}
                  data-insight
                  style={{ opacity: 0 }}
                  className="flex items-start gap-2.5"
                >
                  <span className="num shrink-0 rounded-md border-2 border-edge/[0.9] bg-accent-soft px-1.5 py-[2px] text-[11px] font-bold text-accent">
                    {ins.metric}
                  </span>
                  <span className="text-[12px] leading-snug text-ink">
                    {ins.text}
                  </span>
                </li>
              ))}
            </ul>

            <div
              data-rec
              style={{ opacity: 0 }}
              className="mt-4 rounded-xl border-2 border-edge/[0.9] bg-accent-soft/60 p-3"
            >
              <div className="flex items-center gap-2">
                <Logo className="h-[18px] w-[18px]" />
                <span className="text-[12px] font-bold">
                  Applied to November automatically
                </span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {INSIGHTS.map((i) => (
                  <li
                    key={i.action}
                    className="flex items-start gap-2 text-[11.5px] leading-snug text-ink-2"
                  >
                    <Icon
                      name="check"
                      className="mt-[2px] h-3.5 w-3.5 shrink-0 text-accent"
                    />
                    {i.action}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
