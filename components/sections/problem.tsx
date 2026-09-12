"use client";

import { DESKTOP, gsap, useGsap } from "@/lib/gsap";
import { SectionHead, Pill, Shell } from "@/components/ui/primitives";
import { Icon, PLATFORMS, PlatformChip } from "@/components/ui/icons";
import { Media } from "@/components/app/ui";
import { Dashboard } from "@/components/app/dashboard";
import { CAMPAIGN, MANUAL_TASKS } from "@/lib/campaign";
import { cn } from "@/lib/utils";

/** The same idea, being re-made by hand for each channel. */
const REWRITES = MANUAL_TASKS.slice(0, 6).map((t, i) => ({
  ...t,
  art: [4, 14, 22, 31, 38, 9][i],
  shape: (["circle", "arc", "column", "bars", "arc", "grid"] as const)[i],
  ratio: (["4:5", "16:9", "16:9", "9:16", "16:9", "1:1"] as const)[i],
  caption: [
    "We kept wishing this tool existed…",
    "Launch prep used to take three weeks…",
    "We just shipped Aurora AI 🧵",
    "POV: your launch plans itself",
    "Inside Aurora AI — full walkthrough",
    "A new era for builders",
  ][i],
  tilt: [-1.6, 1.2, -0.9, 1.5, -1.3, 1] [i],
}));

export function Problem() {
  const scope = useGsap(({ scope }) => {
    const cards = gsap.utils.toArray<HTMLElement>("[data-post]", scope);
    const freeze = scope.querySelector<HTMLElement>("[data-freeze]");
    const payoff = scope.querySelector<HTMLElement>("[data-payoff]");
    const board = scope.querySelector<HTMLElement>("[data-board]");
    const counter = scope.querySelector<HTMLElement>("[data-tasks]");
    const clock = scope.querySelector<HTMLElement>("[data-clock]");
    const stage = scope.querySelector<HTMLElement>("[data-stage]");
    const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", scope);
    const cost = scope.querySelector<HTMLElement>("[data-cost]");
    const payoffInner = scope.querySelector<HTMLElement>("[data-payoff-inner]");

    /* The product shot has to land inside the board box, whatever the viewport
       is. Measuring beats guessing a breakpoint-by-breakpoint scale. */
    const fitPayoff = () => {
      if (!board || !payoffInner) return 1;
      const avail = board.getBoundingClientRect().height;
      const natural = payoffInner.scrollHeight;
      if (!avail || !natural) return 1;
      return Math.min(1, avail / natural);
    };

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope,
          start: "top top",
          end: "+=1900",
          pin: stage,
          pinSpacing: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      // 1. the same idea, remade six times
      cards.forEach((el, i) => {
        tl.fromTo(
          el,
          { opacity: 0, y: 30, scale: 0.92, rotate: 0 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: Number(el.dataset.tilt),
            duration: 0.5,
            ease: "back.out(1.4)",
          },
          i * 0.26,
        );
      });

      const c = { v: 0, m: 0 };
      tl.to(
        c,
        {
          v: MANUAL_TASKS.length,
          m: 185,
          ease: "none",
          duration: cards.length * 0.26,
          onUpdate: () => {
            if (counter) counter.textContent = String(Math.round(c.v));
            if (clock) {
              const m = Math.round(c.m);
              clock.textContent = `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
            }
          },
        },
        0,
      );

      // 2. freeze
      tl.to(freeze, { opacity: 1, scale: 1, duration: 0.35 }, "+=0.3").to(
        cards,
        { filter: "grayscale(1)", opacity: 0.4, duration: 0.35 },
        "<",
      );

      // 3. the pile collapses and PostOS takes its place
      tl.to(freeze, { opacity: 0, scale: 0.97, duration: 0.3 }, "+=0.4");
      cards.forEach((el, i) => {
        tl.to(
          el,
          {
            x: () => {
              if (!board) return 0;
              const b = board.getBoundingClientRect();
              const r = el.getBoundingClientRect();
              return b.left + b.width / 2 - (r.left + r.width / 2);
            },
            y: () => {
              if (!board) return 0;
              const b = board.getBoundingClientRect();
              const r = el.getBoundingClientRect();
              return b.top + b.height / 2 - (r.top + r.height / 2);
            },
            rotate: 0,
            scale: 0.3,
            opacity: 0,
            filter: "blur(5px)",
            duration: 0.55,
            ease: "power2.inOut",
          },
          `<${i * 0.03}`,
        );
      });
      tl.fromTo(
        payoff,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
        "-=0.15",
      );
      tl.fromTo(
        payoffInner,
        { scale: () => fitPayoff() * 0.96 },
        { scale: () => fitPayoff(), duration: 0.65, ease: "power3.out" },
        "<",
      );

      const swapAt = cards.length * 0.26 + 0.85;
      tl.to(beats[0], { opacity: 0, y: -20, duration: 0.35 }, swapAt)
        .to(cost, { opacity: 0, y: -14, duration: 0.35 }, swapAt)
        .to(beats[1], { opacity: 1, y: 0, duration: 0.4 }, swapAt + 0.15);
    });

    mm.add("(max-width: 899px)", () => {
      gsap.set(beats, { opacity: 1, y: 0 });
      gsap.set(payoffInner, { scale: 1 });
      gsap.set(payoff, { opacity: 1, y: 0, scale: 1 });
      gsap.fromTo(
        cards,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
          scrollTrigger: { trigger: board, start: "top 84%", once: true },
        },
      );
      if (counter) counter.textContent = String(MANUAL_TASKS.length);
      if (clock) clock.textContent = "3h 05m";
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={scope} id="problem" className="relative py-20 sm:py-24">
      {/* On desktop the stage is pinned, so it has to fit the viewport exactly:
          one screen, copy on top, the feed filling whatever is left. Anything
          taller and the bottom row of cards is pinned off-screen. */}
      <div
        data-stage
        className="lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-4"
      >
        <Shell className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          {/* ---------------- the copy ---------------- */}
          <div className="relative mx-auto max-w-3xl shrink-0 text-center">
            <div data-beat>
              <SectionHead
                align="center"
                label="The old way"
                title={
                  <>
                    Same idea.
                    <br />
                    Seven workflows.
                  </>
                }
                lead="Different platforms. Different formats. Different audiences. The same manual work — again and again."
              />
            </div>

            {/* beat 2 takes the same slot */}
            <div
              data-beat
              className="mt-8 lg:absolute lg:inset-x-0 lg:top-0 lg:mt-0 lg:translate-y-5 lg:opacity-0"
            >
              <span className="badge">
                <span className="h-[7px] w-[7px] rounded-full bg-accent" />
                One system instead
              </span>
              <h3 className="display-md mx-auto mt-5 max-w-[24ch] text-[clamp(1.8rem,4vw,2.8rem)]">
                Seven workflows collapse into one.
              </h3>
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-ink-2">
                PostOS keeps the idea and throws away the busywork. One brief in,
                every platform handled.
              </p>
            </div>

            {/* the running cost */}
            <div
              data-cost
              className="mt-7 flex items-end justify-center gap-8 lg:mt-6"
            >
              <div>
                <div className="num display text-[clamp(2rem,4.6vw,3rem)] leading-none text-warn">
                  <span data-clock>0h 00m</span>
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.11em] text-ink-3">
                  Per campaign, by hand
                </div>
              </div>
              <div className="h-12 w-[2px] bg-edge/[0.12]" />
              <div>
                <div className="num display text-[clamp(2rem,4.6vw,3rem)] leading-none">
                  <span data-tasks>0</span>
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.11em] text-ink-3">
                  Open tasks
                </div>
              </div>
            </div>
          </div>

          {/* ---------------- the pile of hand-made posts ---------------- */}
          <div data-board className="relative mt-8 lg:min-h-0 lg:flex-1">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-full lg:grid-cols-3 lg:grid-rows-2 lg:gap-3">
              {REWRITES.map((r) => (
                <article
                  key={r.label}
                  data-post
                  data-tilt={r.tilt}
                  style={{ opacity: 0 }}
                  className="slab slab-lift flex min-h-0 flex-col overflow-hidden"
                >
                  {/* post header */}
                  <div className="flex shrink-0 items-center gap-2.5 px-3 py-2">
                    <PlatformChip platform={r.platform} size={30} radius={9} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold tracking-tight">
                        {r.label}
                      </span>
                      <span className="block text-[10.5px] text-ink-3">
                        {PLATFORMS[r.platform].label} · {r.ratio} · draft
                      </span>
                    </span>
                    <span className="num flex shrink-0 items-center gap-1 rounded-md bg-warn/15 px-1.5 py-[3px] text-[10.5px] font-bold text-warn">
                      <Icon name="clock" className="h-3 w-3" />
                      {r.cost}
                    </span>
                  </div>

                  {/* the creative being remade */}
                  <div className="relative min-h-0 flex-1 border-y-2 border-edge/[0.9]">
                    <Media
                      photo
                      width={560}
                      seed={r.art}
                      shape={r.shape}
                      radius={0}
                      className="aspect-[16/11] w-full lg:aspect-auto lg:h-full"
                    />
                    <span className="absolute left-2 top-2 rounded-md border-2 border-edge/[0.9] bg-raised px-1.5 py-[2px] text-[9.5px] font-bold uppercase tracking-wide">
                      {r.ratio}
                    </span>
                  </div>

                  {/* caption + engagement */}
                  <div className="shrink-0 px-3 py-2">
                    <p className="truncate text-[12px] font-medium text-ink">
                      {r.caption}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[10.5px] text-ink-3">
                      <span>♡ —</span>
                      <span>↺ —</span>
                      <span className="ml-auto font-semibold text-warn">
                        not posted
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* the freeze */}
            <div
              data-freeze
              className="pointer-events-none absolute inset-0 z-20 hidden scale-95 place-items-center opacity-0 lg:grid"
            >
              <div className="slab bg-raised px-8 py-6 text-center">
                <p className="display-md text-[clamp(1.4rem,3vw,2.2rem)]">
                  Too much work.
                  <br />
                  For the same idea.
                </p>
              </div>
            </div>

            {/* what replaces all of it: the product itself */}
            <div
              data-payoff
              className="absolute inset-0 z-30 hidden place-items-center opacity-0 lg:grid"
            >
              <div data-payoff-inner className="w-full origin-center">
                <Dashboard state="ready" prompt={PROMPT_SNIPPET} suggestion="Product launch" />
                <p className="mt-3 text-center text-[13px] font-semibold text-ink-2">
                  One prompt · {CAMPAIGN.totals.posts} posts ·{" "}
                  {CAMPAIGN.totals.platforms} platforms ·{" "}
                  <span className="text-accent">4 minutes</span>
                </p>
              </div>
            </div>
          </div>

          {/* the same payoff, in flow, on small screens */}
          <div className="mt-6 lg:hidden">
            <Pill tone="accent">One system instead</Pill>
            <div className="mt-3">
              <Dashboard state="ready" prompt={PROMPT_SNIPPET} suggestion="Product launch" />
            </div>
          </div>
        </Shell>
      </div>
    </section>
  );
}

const PROMPT_SNIPPET =
  "Launch our new AI feature next Monday. Create the campaign, write the content, and schedule it everywhere.";
