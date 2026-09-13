"use client";

import { useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { gsap, useGsap } from "@/lib/gsap";
import { Chapter } from "@/components/ui/chapter";
import { SectionHead, Pill } from "@/components/ui/primitives";
import { Icon, PLATFORMS, PlatformChip } from "@/components/ui/icons";
import { Media } from "@/components/app/ui";
import { CAMPAIGN, POSTS } from "@/lib/campaign";
import { cn } from "@/lib/utils";
import { isPostHogEnabled } from "@/components/PostHogProvider";

/** The four things that actually differ between channels. */
const CHANGES = [
  ["Length", "48 → 280 → 1,300 chars"],
  ["Hook", "First frame vs first line"],
  ["Ratio", "4:5 · 16:9 · 9:16"],
  ["Voice", "Identical everywhere"],
] as const;

export function Adapt() {
  const [i, setI] = useState(0);
  const [pinned, setPinned] = useState(false);
  const paneRef = useRef<HTMLDivElement>(null);
  const seen = useRef(false);

  const scope = useGsap(({ scope }) => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          seen.current = true;
          io.disconnect();
        }
      },
      { rootMargin: "-20% 0px -20% 0px" },
    );
    const el = scope.querySelector("[data-pane]");
    if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (pinned) return;
    const id = setInterval(() => {
      if (seen.current) setI((v) => (v + 1) % POSTS.length);
    }, 4200);
    return () => clearInterval(id);
  }, [pinned]);

  /* The core idea stays put; the wrapper around it morphs. Only the parts that
     actually differ per platform animate, so the post stays recognisable. */
  useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    gsap.fromTo(
      el.querySelectorAll("[data-morph]"),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power3.out" },
    );
    gsap.fromTo(
      el.querySelector("[data-frame]"),
      { scale: 0.985, opacity: 0.72 },
      { scale: 1, opacity: 1, duration: 0.55, ease: "power2.out" },
    );
  }, [i]);

  const selectPlatformPreview = (index: number) => {
    setI(index);
    setPinned(true);
    if (isPostHogEnabled) {
      posthog.capture("platform_preview_selected", {
        platform: POSTS[index].platform,
      });
    }
  };

  const p = POSTS[i];

  return (
    <Chapter id="adapt">
      <div ref={scope}>
        {/* The switcher used to be a tall list beside a short card, which left a
            column of dead space. It is a tab strip on the preview now, so the
            product surface owns the whole right-hand side and both columns end
            at the same line. */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-stretch lg:gap-10">
          {/* ---------------- copy ---------------- */}
          <div data-copy className="flex flex-col">
            <SectionHead
              label="Adapt"
              title={
                <>
                  Same idea.
                  <br />
                  Different platform.
                  <br />
                  Perfectly native.
                </>
              }
              lead="Length, tone, format, hook and aspect ratio all change. The message and the brand voice do not."
            />

            <dl className="mt-7 grid grid-cols-2 gap-2.5">
              {CHANGES.map(([k, v]) => (
                <div key={k} className="slab slab-sm p-3">
                  <dt className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                    {k}
                  </dt>
                  <dd className="mt-1 text-[12.5px] font-semibold leading-snug">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            {/* the constant, promoted out of the card so the copy column ends on
                something instead of trailing off */}
            <div className="slab mt-2.5 flex flex-1 flex-col justify-center gap-2 bg-accent-soft/45 p-4">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.11em] text-ink-3">
                The idea underneath, every time
              </span>
              <p className="display-md text-[clamp(1.15rem,2vw,1.5rem)] leading-tight">
                {CAMPAIGN.name}
              </p>
              <p className="text-[12px] leading-snug text-ink-2">
                Written once, rewritten {POSTS.length} times by PostOS — never
                copy-pasted.
              </p>
            </div>
          </div>

          {/* ---------------- the morphing post ---------------- */}
          <div data-pane className="min-w-0">
            <div
              ref={paneRef}
              className="window flex h-full flex-col overflow-hidden"
            >
              {/* platform tabs */}
              <div className="hairline-b no-bar flex shrink-0 items-center gap-1 overflow-x-auto px-2.5 py-2">
                {POSTS.map((x, idx) => {
                  const on = idx === i;
                  return (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => selectPlatformPreview(idx)}
                      aria-pressed={on}
                      className={cn(
                        "focusable flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1.5 text-[12.5px] font-bold transition-colors",
                        on
                          ? "bg-accent-soft text-accent"
                          : "text-ink-3 hover:bg-ink/[0.04] hover:text-ink",
                      )}
                    >
                      <PlatformChip
                        platform={x.platform}
                        size={20}
                        radius={6}
                        tone={on ? "brand" : "quiet"}
                      />
                      <span className="hidden sm:block">
                        {PLATFORMS[x.platform].label}
                      </span>
                      <span className="num text-[10.5px] font-semibold opacity-70">
                        {x.ratio}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid min-h-0 flex-1 gap-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)]">
                {/* the copy it wrote for this channel */}
                <div className="flex min-w-0 flex-col p-4">
                  <div data-morph className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[12px] font-bold text-paper">
                      A
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold leading-tight">
                        Aurora Labs
                      </div>
                      <div className="text-[10.5px] text-ink-3">
                        {PLATFORMS[p.platform].label} · {p.weekday} {p.time}
                      </div>
                    </div>
                    <Pill tone="accent" className="ml-auto shrink-0">
                      <Icon name="spark" className="h-3 w-3" />
                      rewritten
                    </Pill>
                  </div>

                  <p
                    data-morph
                    className="mt-3.5 whitespace-pre-line text-[14px] leading-relaxed text-ink"
                  >
                    {p.body}
                  </p>

                  {p.tail && (
                    <p data-morph className="mt-2.5 text-[12.5px] text-accent">
                      {p.tail}
                    </p>
                  )}

                  <dl data-morph className="mt-auto grid grid-cols-2 gap-2 pt-4">
                    <div className="rounded-xl border-2 border-edge/[0.1] p-2.5">
                      <dt className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                        Format
                      </dt>
                      <dd className="mt-0.5 text-[12px] font-semibold">{p.kind}</dd>
                    </div>
                    <div className="rounded-xl border-2 border-edge/[0.1] p-2.5">
                      <dt className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                        Why this shape
                      </dt>
                      <dd className="mt-0.5 text-[12px] font-semibold leading-snug">
                        {p.strategy}
                      </dd>
                    </div>
                  </dl>

                  <div
                    data-morph
                    className="mt-3 flex items-center gap-4 border-t-2 border-edge/[0.08] pt-3 text-[11.5px] text-ink-3"
                  >
                    <span>{p.engagement}</span>
                    <span className="num ml-auto font-semibold">{p.reach}</span>
                  </div>
                </div>

                {/* the creative, cropped for this channel */}
                <div className="flex min-h-0 flex-col gap-2 border-t-2 border-edge/[0.08] bg-sunken p-3 sm:border-l-2 sm:border-t-0">
                  <div
                    data-frame
                    className="relative min-h-0 flex-1 overflow-hidden rounded-xl border-2 border-edge/[0.9]"
                  >
                    <Media
                      photo
                      width={520}
                      seed={p.art}
                      shape={p.shape}
                      radius={0}
                      className="h-full min-h-[220px] w-full"
                    />
                    <span className="num absolute bottom-1.5 right-1.5 rounded-md border-2 border-edge/[0.9] bg-raised px-1.5 py-[1px] text-[10px] font-bold">
                      {p.ratio}
                    </span>
                    {p.video && (
                      <span className="absolute inset-0 grid place-items-center">
                        <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-edge/[0.9] bg-raised text-ink">
                          <Icon name="play" className="ml-0.5 h-4 w-4" />
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="shrink-0 rounded-xl border-2 border-edge/[0.1] bg-raised p-2.5">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                      Crop
                    </span>
                    <p data-morph className="mt-0.5 text-[12px] font-semibold">
                      {p.ratio} · {PLATFORMS[p.platform].label}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {POSTS.map((x, idx) => (
                <button
                  key={x.id}
                  type="button"
                  aria-label={PLATFORMS[x.platform].label}
                  onClick={() => selectPlatformPreview(idx)}
                  className={cn(
                    "focusable h-1.5 rounded-full transition-all",
                    idx === i ? "w-8 bg-accent" : "w-3.5 bg-ink/15 hover:bg-ink/30",
                  )}
                />
              ))}
              <span className="ml-auto text-[11.5px] font-medium text-ink-3">
                {pinned ? "Pinned" : "Auto-cycling · click to pin"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
