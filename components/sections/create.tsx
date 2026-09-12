"use client";

import { DESKTOP, gsap, useGsap } from "@/lib/gsap";
import { Chapter } from "@/components/ui/chapter";
import { SectionHead, Pill } from "@/components/ui/primitives";
import { Icon, PlatformChip, type PlatformKey } from "@/components/ui/icons";
import { Media } from "@/components/app/ui";
import { CAMPAIGN, POSTS } from "@/lib/campaign";
import { cn, seeded } from "@/lib/utils";

/**
 * Create is about volume: one sentence turning into a whole content library.
 * Adapt (next) is about the per-platform rewrite — so this section deliberately
 * shows the library filling, not a single post preview.
 */
const PILLARS = [
  {
    name: "Product",
    tint: "violet" as const,
    blurb: "What it is, what changed, why now",
    count: 7,
  },
  {
    name: "Education",
    tint: "mint" as const,
    blurb: "The thinking behind the product",
    count: 7,
  },
  {
    name: "Behind the scenes",
    tint: "peach" as const,
    blurb: "The team, the process, the mess",
    count: 4,
  },
];

const TINT_BG: Record<"violet" | "mint" | "peach", string> = {
  violet: "rgb(var(--band-violet) / 0.5)",
  mint: "rgb(var(--mint) / 0.5)",
  peach: "rgb(var(--peach) / 0.5)",
};

/** 18 assets, distributed across the pillars and channels. */
const ASSETS = Array.from({ length: 18 }).map((_, i) => {
  const post = POSTS[i % POSTS.length];
  const pillarIndex = i < 7 ? 0 : i < 14 ? 1 : 2;
  return {
    id: `a${i}`,
    platform: post.platform as PlatformKey,
    kind: post.kind,
    pillar: PILLARS[pillarIndex].name,
    art: Math.floor(seeded(i * 5 + 3) * 48),
    shape: (["circle", "arc", "bars", "column", "grid"] as const)[i % 5],
    video: i % 5 === 3,
  };
});

export function Create() {
  const scope = useGsap(({ scope }) => {
    const tiles = gsap.utils.toArray<HTMLElement>("[data-asset]", scope);
    const pillars = gsap.utils.toArray<HTMLElement>("[data-pillar]", scope);
    const counter = scope.querySelector<HTMLElement>("[data-made]");
    const stage = scope.querySelector<HTMLElement>("[data-stage]");

    const build = (tl: gsap.core.Timeline) => {
      // pillars land first: the plan before the pixels
      tl.fromTo(
        pillars,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power3.out" },
      );

      // then the library fills, tile by tile
      tl.fromTo(
        tiles,
        { opacity: 0, scale: 0.86, y: 14 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.055,
          ease: "back.out(1.6)",
        },
        0.4,
      );

      const c = { v: 0 };
      tl.to(
        c,
        {
          v: ASSETS.length,
          ease: "none",
          duration: ASSETS.length * 0.055,
          onUpdate: () => {
            if (counter) counter.textContent = String(Math.round(c.v));
          },
        },
        0.4,
      );
    };

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 78%",
          end: "bottom 62%",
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
    <Chapter id="create">
      <div ref={scope}>
        <div
          data-copy
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <SectionHead
            label="Create"
            title={<>One sentence in. A month of content out.</>}
            lead="PostOS doesn't hand you one post. It builds the whole library — every pillar, every format, every channel — from the brief it just wrote."
            className="lg:max-w-2xl"
          />

          <div className="flex shrink-0 items-end gap-7">
            <div>
              <div className="num display text-[clamp(2.4rem,5vw,3.4rem)] leading-none text-accent">
                <span data-made>0</span>
              </div>
              <div className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
                Posts made
              </div>
            </div>
            <div className="h-12 w-[2px] bg-edge/[0.12]" />
            <div>
              <div className="num display text-[clamp(2.4rem,5vw,3.4rem)] leading-none">
                {CAMPAIGN.totals.platforms}
              </div>
              <div className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
                Channels
              </div>
            </div>
          </div>
        </div>

        {/* ---------------- the library ---------------- */}
        <div data-stage className="mt-9 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* pillars: the structure it decided on */}
          <div className="flex flex-col gap-3">
            {PILLARS.map((pl) => (
              <div
                key={pl.name}
                data-pillar
                style={{ opacity: 0 }}
                className="slab slab-sm overflow-hidden"
              >
                <div
                  className="flex items-center justify-between px-3.5 py-2.5"
                  style={{ background: TINT_BG[pl.tint] }}
                >
                  <span className="text-[13px] font-bold tracking-tight">
                    {pl.name}
                  </span>
                  <span className="num rounded-md border-2 border-edge/[0.9] bg-raised px-1.5 text-[11px] font-bold">
                    {pl.count}
                  </span>
                </div>
                <p className="px-3.5 py-2.5 text-[11.5px] leading-snug text-ink-2">
                  {pl.blurb}
                </p>
              </div>
            ))}

            <div className="slab slab-sm flex items-center gap-2.5 p-3">
              <Icon name="spark" className="h-4 w-4 shrink-0 text-accent" />
              <p className="text-[11.5px] leading-snug text-ink-2">
                Pillars come from what already worked — not a template.
              </p>
            </div>
          </div>

          {/* the assets */}
          <div className="slab overflow-hidden">
            <div className="hairline-b flex items-center gap-2.5 px-4 py-2.5">
              <Icon name="grid" className="h-4 w-4 text-ink-3" />
              <span className="text-[12.5px] font-bold tracking-tight">
                Content library · {CAMPAIGN.name}
              </span>
              <Pill tone="accent" className="ml-auto">
                generated in {CAMPAIGN.runtime}
              </Pill>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-4 lg:grid-cols-6">
              {ASSETS.map((a) => (
                <div
                  key={a.id}
                  data-asset
                  style={{ opacity: 0 }}
                  className="group relative overflow-hidden rounded-xl border-2 border-edge/[0.9]"
                >
                  <Media
                    photo
                    width={260}
                    seed={a.art}
                    shape={a.shape}
                    radius={0}
                    className="aspect-square w-full"
                  />
                  <span className="absolute left-1.5 top-1.5">
                    <PlatformChip platform={a.platform} size={18} radius={5} />
                  </span>
                  {a.video && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-edge/[0.9] bg-raised text-ink">
                        <Icon name="play" className="ml-[1px] h-2.5 w-2.5" />
                      </span>
                    </span>
                  )}
                  {/* the label rides in on hover, so the grid stays calm */}
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-raised/95 px-1.5 py-1 text-[9px] font-bold uppercase tracking-wide transition-transform duration-200 group-hover:translate-y-0">
                    {a.kind}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t-2 border-edge/[0.08] px-4 py-3">
              <Pill tone="quiet">Captions written</Pill>
              <Pill tone="quiet">Creative rendered</Pill>
              <Pill tone="quiet">Alt text + hashtags</Pill>
              <Pill tone="ok">
                <Icon name="check" className="h-3 w-3" />
                On brand
              </Pill>
              <span className="num ml-auto text-[11.5px] font-semibold text-ink-3">
                {CAMPAIGN.totals.posts} posts · {CAMPAIGN.totals.platforms} channels
              </span>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
