"use client";

import { Shell } from "@/components/ui/primitives";
import { revealIn, useGsap } from "@/lib/gsap";

const NAMES = [
  "Ramp",
  "Notion",
  "Perplexity",
  "Duolingo",
  "Linear",
  "Vercel",
  "Swiggy",
  "Zepto",
  "Figma",
  "Retool",
];

export function Logos() {
  const scope = useGsap(({ scope }) => revealIn(scope), []);

  return (
    <section ref={scope} className="relative border-y border-line/[0.07] py-8">
      <Shell>
        <p data-reveal className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-3">
          Trusted by 1,000+ marketing teams
        </p>
      </Shell>

      <div className="fade-edges-x mt-5 overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-12 pr-12 sm:gap-16 sm:pr-16">
          {[...NAMES, ...NAMES].map((n, i) => (
            <span
              key={`${n}-${i}`}
              className="select-none whitespace-nowrap text-[17px] font-semibold tracking-tight text-ink/35 sm:text-[19px]"
            >
              {n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
