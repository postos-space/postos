"use client";

import { useRef, useState } from "react";
import posthog from "posthog-js";
import { gsap, revealIn, useGsap } from "@/lib/gsap";
import { Shell, Pill, Note } from "@/components/ui/primitives";
import { Icon, PLATFORM_ORDER, PlatformChip } from "@/components/ui/icons";
import { isPostHogEnabled } from "@/components/PostHogProvider";
import { useBookingModal } from "@/lib/booking";

const DEMO_POINTS = [
  "A 20-minute walkthrough on your own brand",
  "We plug in your channels and generate a real week",
  "Bring your team — no slides, just the product",
];

export function Cta() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const { openBookingModal } = useBookingModal();

  const submitDemoBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPostHogEnabled) {
      posthog.capture("demo_booking_submitted");
    }
    openBookingModal(email);
  };

  const scope = useGsap(({ scope }) => {
    revealIn(scope);

    const scene = sceneRef.current;
    if (!scene) return;

    gsap.fromTo(
      scene.querySelector("[data-sun]"),
      { yPercent: 18 },
      {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: scene,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.5,
        },
      },
    );

    // headline lines
    gsap.fromTo(
      scope.querySelectorAll("[data-line] > span"),
      { yPercent: 112, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1.05,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: {
          trigger: scope.querySelector("[data-headline]"),
          start: "top 85%",
          once: true,
        },
      },
    );
  }, []);

  return (
    <section
      ref={scope}
      id="get-started"
      className="relative overflow-hidden bg-paper"
    >
      {/* One flat band, one soft glow. No layered gradients. */}
      <div ref={sceneRef} className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          data-sun
          className="absolute left-1/2 top-[36%] h-[380px] w-[720px] -translate-x-1/2 rounded-full opacity-60 blur-[90px] dark:opacity-30"
          style={{
            background:
              "radial-gradient(closest-side, rgb(var(--band-violet) / 0.55), transparent)",
          }}
        />
      </div>

      {/* ---------------- content ---------------- */}
      <Shell className="relative pb-28 pt-20 sm:pb-36 sm:pt-24 lg:pb-44 lg:pt-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-7" data-reveal-group>
            <Note className="mb-6 hidden lg:flex" arrow="none">
              More reach. More impact.
              <br />
              A brighter tomorrow.
            </Note>

            <h2
              data-headline
              className="display max-w-[19ch] text-[clamp(2rem,5vw,3.3rem)]"
            >
              <span data-line className="block overflow-hidden">
                <span className="inline-block">Stop managing posts.</span>
              </span>
              <span data-line className="block overflow-hidden">
                <span className="inline-block">
                  Start building{" "}
                  <span className="text-accent">momentum.</span>
                </span>
              </span>
            </h2>

            <p
              data-reveal
              className="mt-5 max-w-[34rem] text-[15.5px] leading-relaxed text-ink-2 sm:text-base"
            >
              Give PostOS the repetitive work. Keep your team focused on the
              ideas that matter.
            </p>

            <div data-reveal className="mt-8 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn btn-primary btn-lg focusable"
              >
                Start creating with PostOS
                <Icon name="arrow-right" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn btn-outline btn-lg focusable"
              >
                <Icon name="play" className="h-3.5 w-3.5" />
                Watch the 60-second demo
              </button>
            </div>

            <div
              data-reveal
              className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-ink-3"
            >
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check" className="h-3.5 w-3.5 text-accent" />
                No credit card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="lock" className="h-3.5 w-3.5 text-accent" />
                SOC 2 Type II
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check" className="h-3.5 w-3.5 text-accent" />
                Cancel anytime
              </span>
            </div>

            <div data-reveal className="mt-8 flex flex-wrap items-center gap-2">
              {PLATFORM_ORDER.map((p) => (
                <PlatformChip key={p} platform={p} size={26} tone="outline" />
              ))}
              <span className="ml-1 text-[12px] text-ink-3">
                connect in one click
              </span>
            </div>
          </div>

          {/* book a demo */}
          <div className="min-w-0 lg:col-span-5">
            <div
              id="demo"
              data-reveal
              className="window scroll-mt-24 p-5 backdrop-blur-sm sm:p-6"
            >
              <Pill tone="accent">Talk to us</Pill>
              <h3 className="mt-3 text-[20px] font-semibold tracking-tight">
                Book a demo
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
                See PostOS run on your own brand before you commit to anything.
              </p>

              <ul className="mt-4 space-y-2">
                {DEMO_POINTS.map((d) => (
                  <li
                    key={d}
                    className="flex items-start gap-2.5 text-[13px] leading-snug text-ink-2"
                  >
                    <Icon
                      name="check"
                      className="mt-[2px] h-4 w-4 shrink-0 text-accent"
                    />
                    {d}
                  </li>
                ))}
              </ul>

              <form
                className="mt-5 flex flex-col gap-2"
                onSubmit={submitDemoBooking}
              >
                <label className="sr-only" htmlFor="work-email">
                  Work email
                </label>
                <input
                  id="work-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com (optional)"
                  className="focusable w-full rounded-[10px] border border-line/14 bg-raised px-3 py-2.5 text-[14px] text-ink placeholder:text-ink-3"
                />
                <button
                  type="submit"
                  className="btn btn-accent btn-lg focusable w-full"
                >
                  Book a demo
                  <Icon name="arrow-right" className="h-4 w-4" />
                </button>
                <p className="mt-1 text-[11.5px] text-ink-3">
                  Usually booked within one working day.
                </p>
              </form>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
