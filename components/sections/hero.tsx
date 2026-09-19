"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { gsap, useGsap } from "@/lib/gsap";
import { Shell } from "@/components/ui/primitives";
import { Band, Wave } from "@/components/ui/band";
import { Icon, PLATFORM_ORDER, PlatformChip } from "@/components/ui/icons";
import { Dashboard, type DemoState } from "@/components/app/dashboard";
import { CAMPAIGN } from "@/lib/campaign";
import { useWorkflow } from "@/lib/workflow";
import { isPostHogEnabled } from "@/components/PostHogProvider";
import { useBookingModal } from "@/lib/booking";

const PROMPT =
  "Launch our new AI feature next Monday. Create the campaign, write the content, and schedule it everywhere.";

const PROMPTS: Record<string, string> = {
  "Product launch": PROMPT,
  "Thought leadership":
    "Write three weeks of thought leadership about why most content workflows are broken — and what we do instead.",
  Event:
    "We're hosting a launch webinar on the 21st. Build the announcement campaign and remind people twice.",
  Custom: PROMPT,
};

const SEQUENCE: Array<{ state: DemoState; hold: number }> = [
  { state: "thinking", hold: 900 },
  { state: "creating", hold: 900 },
  { state: "adapting", hold: 900 },
  { state: "planning", hold: 800 },
  { state: "ready", hold: 0 },
];

/** Platform marks parked in the band's margins, clear of the type. */
const ORBIT = [
  { p: PLATFORM_ORDER[0], x: 6, y: 17, s: 48 },
  { p: PLATFORM_ORDER[1], x: 94, y: 13, s: 44 },
  { p: PLATFORM_ORDER[2], x: 13, y: 35, s: 38 },
  { p: PLATFORM_ORDER[4], x: 87, y: 32, s: 40 },
  { p: PLATFORM_ORDER[5], x: 4, y: 52, s: 36 },
  { p: PLATFORM_ORDER[3], x: 96, y: 49, s: 34 },
];

export function Hero() {
  const { openBookingModal } = useBookingModal();
  const { setHasCampaign } = useWorkflow();

  const [state, setState] = useState<DemoState>("idle");
  const [suggestion, setSuggestion] = useState("Product launch");
  const [prompt, setPrompt] = useState("");
  const [typing, setTyping] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const loop = useRef(true);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  /** Types the prompt, then walks the dashboard through the workflow. */
  const runRef = useRef<((t: string, o?: { instant?: boolean }) => void) | undefined>(
    undefined,
  );
  const run = useCallback(
    (text: string, { instant = false } = {}) => {
      clearTimers();
      setState("idle");

      const start = () => {
        let at = 0;
        SEQUENCE.forEach(({ state: s, hold }) => {
          timers.current.push(setTimeout(() => setState(s), at));
          at += hold;
        });
        timers.current.push(setTimeout(() => setHasCampaign(true), at));
        // hold the finished state, then run it again — there is always
        // something moving for a reader who arrives late.
        timers.current.push(
          setTimeout(() => {
            if (loop.current) runRef.current?.(text);
          }, at + 4200),
        );
      };

      if (instant) {
        setPrompt(text);
        setTyping(false);
        start();
        return;
      }

      setPrompt("");
      setTyping(true);
      let i = 0;
      const tick = () => {
        i += 1;
        setPrompt(text.slice(0, i));
        if (i < text.length) {
          timers.current.push(setTimeout(tick, text[i - 1] === " " ? 20 : 14));
        } else {
          setTyping(false);
          timers.current.push(setTimeout(start, 360));
        }
      };
      timers.current.push(setTimeout(tick, 400));
    },
    [clearTimers, setHasCampaign],
  );

  useEffect(() => {
    runRef.current = run;
  }, [run]);

  useEffect(() => {
    const reduced = !document.documentElement.classList.contains("js");
    loop.current = !reduced;
    run(PROMPT, { instant: reduced });
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectCampaignTemplate = (template: string) => {
    setSuggestion(template);
    if (isPostHogEnabled) {
      posthog.capture("campaign_template_selected", { template });
    }
    run(PROMPTS[template] ?? PROMPT);
  };

  const requestCampaignGeneration = () => {
    if (isPostHogEnabled) {
      posthog.capture("campaign_generation_requested", { template: suggestion });
    }
    run(PROMPTS[suggestion] ?? PROMPT);
  };

  const replayCampaignDemo = () => {
    if (isPostHogEnabled) {
      posthog.capture("campaign_demo_replayed", { template: suggestion });
    }
    run(PROMPTS[suggestion] ?? PROMPT);
  };

  const scope = useGsap(({ scope }) => {
    const io = new IntersectionObserver(
      (entries) => {
        loop.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.15 },
    );
    io.observe(scope);

    gsap
      .timeline({ defaults: { ease: "expo.out" } })
      .fromTo(
        scope.querySelector("[data-badge]"),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7 },
      )
      .fromTo(
        scope.querySelectorAll("[data-line] > span"),
        { yPercent: 118, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.08 },
        0.1,
      )
      .fromTo(
        scope.querySelectorAll("[data-copy]"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 },
        0.5,
      )
      .fromTo(
        scope.querySelector("[data-stage]"),
        { opacity: 0, y: 46 },
        { opacity: 1, y: 0, duration: 1.15 },
        0.55,
      )
      .fromTo(
        scope.querySelectorAll("[data-orbit]"),
        { opacity: 0, scale: 0.4 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "back.out(2)",
        },
        0.7,
      );

    // the marks drift, so the band never feels static
    gsap.utils.toArray<HTMLElement>("[data-orbit]", scope).forEach((el, i) => {
      gsap.to(el, {
        y: `+=${9 + (i % 3) * 4}`,
        rotate: i % 2 ? 5 : -5,
        duration: 3.4 + i * 0.35,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.25,
      });
    });

    // the product lifts away as the story starts
    gsap.to(scope.querySelector("[data-stage]"), {
      y: -34,
      ease: "none",
      scrollTrigger: {
        trigger: scope,
        start: "bottom 96%",
        end: "bottom 30%",
        scrub: 0.5,
      },
    });

    return () => io.disconnect();
  }, []);

  return (
    <Band tone="violet" id="top">
      <div ref={scope} className="relative overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-32">
        {/* platform marks, in the margins */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
        >
          {ORBIT.map((o) => (
            <div
              key={o.p}
              data-orbit
              className="absolute"
              style={{
                left: `${o.x}%`,
                top: `${o.y}%`,
                marginLeft: -o.s / 2,
                marginTop: -o.s / 2,
              }}
            >
              <span className="block rounded-[14px] border-2 border-edge/[0.9] shadow-[3px_3px_0_0_rgb(var(--edge)/var(--edge-a))]">
                <PlatformChip platform={o.p} size={o.s} radius={12} />
              </span>
            </div>
          ))}
        </div>

        <Shell className="relative">
          {/* ---------------- the promise ---------------- */}
          <div className="mx-auto max-w-4xl text-center">
            <span data-badge className="badge">
              <span className="h-[7px] w-[7px] rounded-full bg-accent" />
              AI social media operating system
            </span>

            <h1 className="display mt-7 text-[clamp(2.6rem,8vw,5.6rem)] leading-[0.92] tracking-[-0.045em]">
              {["One idea.", "Every platform.", "Zero busywork."].map((line) => (
                <span
                  key={line}
                  data-line
                  className="block overflow-hidden pb-[0.03em]"
                >
                  <span className="inline-block">{line}</span>
                </span>
              ))}
            </h1>

            <p
              data-copy
              className="mx-auto mt-7 max-w-2xl text-[1.0625rem] leading-relaxed opacity-80 sm:text-[1.15rem]"
            >
              PostOS turns one idea into platform-native content, plans your
              entire month, publishes everywhere, and learns what works —
              automatically.
            </p>

            <div
              data-copy
              className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn btn-primary btn-lg focusable group w-full sm:w-auto"
              >
                Start free
                <Icon
                  name="arrow-right"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn btn-outline btn-lg focusable w-full sm:w-auto"
              >
                <Icon name="play" className="h-3.5 w-3.5" />
                Watch 1 min demo
              </button>
            </div>

            <div
              data-copy
              className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] font-medium opacity-70"
            >
              {["No credit card", "Set up in minutes", "Loved by 1,000+ teams"].map(
                (t) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <Icon name="check" className="h-3.5 w-3.5" />
                    {t}
                  </span>
                ),
              )}
            </div>
          </div>

          {/* ---------------- the product, full width ---------------- */}
          <div data-stage className="relative mt-12 sm:mt-14">
            <Dashboard
              wide
              state={state}
              prompt={prompt}
              typing={typing}
              suggestion={suggestion}
              onSuggestion={selectCampaignTemplate}
              onGenerate={requestCampaignGeneration}
            />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={replayCampaignDemo}
                className="focusable slab-sm inline-flex items-center gap-1.5 border-2 border-edge/[0.9] bg-raised px-3 py-1.5 text-[12px] font-semibold text-ink"
              >
                <Icon name="replay" className="h-3.5 w-3.5" />
                Replay the demo
              </button>
              <span className="text-[12.5px] font-medium opacity-70">
                {state === "ready"
                  ? `${CAMPAIGN.totals.posts} posts · ${CAMPAIGN.totals.platforms} platforms · ${CAMPAIGN.duration} — from one sentence`
                  : state === "idle"
                    ? "Pick an example above, or hit send"
                    : "Watching PostOS build the campaign…"}
              </span>
            </div>
          </div>
        </Shell>
      </div>

      <Wave to="cream" />
    </Band>
  );
}
