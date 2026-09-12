"use client";

import { useId, useRef, useState } from "react";
import { gsap, useGsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ *
 * Geometry
 *
 * Everything is drawn in a 0–100 × 0–100 viewBox with
 * preserveAspectRatio="none", so a chart fits any box its parent gives it and
 * the tooltip can be positioned in plain percentages. Strokes are
 * non-scaling, otherwise the squash would show.
 * ------------------------------------------------------------------ */
export type Pt = { x: number; y: number };

function points(values: number[], pad = 6): Pt[] {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const h = 100 - pad * 2;
  return values.map((v, i) => ({
    x: (i / (values.length - 1)) * 100,
    y: pad + (1 - (v - min) / span) * h,
  }));
}

/** Catmull-Rom through the points, emitted as cubic beziers. */
function spline(pts: Pt[], tension = 0.5): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension * 2;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension * 2;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const STROKE: Record<string, string> = {
  accent: "rgb(var(--accent))",
  peach: "rgb(var(--warn))",
  mint: "rgb(var(--ok))",
  ink: "rgb(var(--ink) / 0.55)",
};

/* ------------------------------------------------------------------ *
 * Sparkline — the line inside a metric card.
 *
 * The draw is animated by the parent section's timeline, which targets
 * `[data-spark]`, so the whole panel animates off one ScrollTrigger.
 * ------------------------------------------------------------------ */
export function Spark({
  values,
  tone = "accent",
  className,
}: {
  values: number[];
  tone?: "accent" | "peach" | "mint" | "ink";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const pts = points(values, 10);
  const d = spline(pts);
  const area = `${d} L 100 110 L 0 110 Z`;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("block w-full overflow-visible", className)}
      aria-hidden
    >
      <defs>
        <clipPath id={`wipe-${uid}`}>
          {/* The draw is a left-to-right wipe, not a dash offset: with
              preserveAspectRatio="none" and a non-scaling stroke, dash lengths
              are computed in the squashed space and a "full length" dash comes
              out as a broken pattern. */}
          <rect data-wipe x="-2" y="-30" width="0" height="180" />
        </clipPath>
      </defs>
      <g clipPath={`url(#wipe-${uid})`}>
        <path d={area} fill={STROKE[tone]} opacity={0.1} />
        <path
          d={d}
          fill="none"
          stroke={STROKE[tone]}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The big engagement chart, with a readout that walks the curve.
 * ------------------------------------------------------------------ */
export function LineChart({
  values,
  label,
  unit = "K",
  dayLabel = (i: number) => `Oct ${i + 1}`,
  tone = "accent",
  className,
}: {
  values: number[];
  label: string;
  unit?: string;
  dayLabel?: (i: number) => string;
  tone?: "accent" | "peach" | "mint" | "ink";
  className?: string;
}) {
  const pts = points(values, 8);
  const d = spline(pts);
  const area = `${d} L 100 110 L 0 110 Z`;
  const max = Math.max(...values);

  const uid = useId().replace(/:/g, "");
  const plotRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const idleRef = useRef<gsap.core.Tween | null>(null);

  /** Moves the guide, the dot and the bubble to point `i`. No re-render. */
  const place = (el: HTMLElement, i: number) => {
    const p = pts[i];
    const guide = el.querySelector<HTMLElement>("[data-guide]");
    const dot = el.querySelector<HTMLElement>("[data-dot]");
    const bub = el.querySelector<HTMLElement>("[data-bubble]");
    if (guide) guide.style.left = `${p.x}%`;
    if (dot) {
      dot.style.left = `${p.x}%`;
      dot.style.top = `${p.y}%`;
    }
    if (bub) {
      bub.style.left = `${Math.min(Math.max(p.x, 9), 91)}%`;
      bub.style.top = `${p.y}%`;
      const v = bub.querySelector<HTMLElement>("[data-val]");
      const k = bub.querySelector<HTMLElement>("[data-day]");
      if (v) v.textContent = `${values[i].toFixed(1)}${unit}`;
      if (k) k.textContent = dayLabel(i);
    }
  };

  const scope = useGsap(({ scope }) => {
    const plot = plotRef.current;
    if (!plot) return;

    const tl = gsap.timeline({
      scrollTrigger: { trigger: scope, start: "top 82%", once: true },
    });

    tl.to(scope.querySelectorAll("[data-wipe]"), {
      attr: { width: 104 },
      duration: 1.6,
      ease: "power2.inOut",
    }).fromTo(
      scope.querySelectorAll("[data-readout]"),
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" },
      "-=0.4",
    );

    /* The readout walks the curve on its own until the reader takes over —
       that is what makes the number feel live rather than decorative. */
    const o = { i: 0 };
    idleRef.current = gsap.to(o, {
      i: values.length - 1,
      duration: values.length * 0.34,
      ease: "none",
      repeat: -1,
      repeatDelay: 0.6,
      paused: true,
      onUpdate: () => place(plot, Math.round(o.i)),
    });
    tl.call(() => idleRef.current?.play());

    place(plot, Math.round(values.length * 0.55));
    return () => idleRef.current?.kill();
  }, []);

  const onMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const plot = plotRef.current;
    if (!plot) return;
    const r = plot.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    const i = Math.round(f * (values.length - 1));
    idleRef.current?.pause();
    setHover(i);
    place(plot, i);
  };

  return (
    <div ref={scope} className={cn("flex flex-col", className)}>
      <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-lg border-2 border-edge/[0.9] bg-accent-soft">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" />
        </span>
        <span className="text-[13.5px] font-bold tracking-tight">{label}</span>
        <span className="num ml-auto text-[11px] font-semibold text-ink-3">
          {hover === null ? "live" : dayLabel(hover)}
        </span>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 gap-2">
        {/* y axis */}
        <div className="flex w-8 shrink-0 flex-col justify-between py-[2px] text-right text-[9.5px] font-semibold text-ink-3">
          {[max, max * 0.66, max * 0.33, 0].map((v, i) => (
            <span key={i} className="num leading-none">
              {v === 0 ? `0${unit}` : `${v.toFixed(0)}${unit}`}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          onPointerMove={onMove}
          onPointerLeave={() => {
            setHover(null);
            idleRef.current?.play();
          }}
          className="relative min-h-[168px] flex-1 cursor-crosshair"
        >
          {[0, 33.3, 66.6, 100].map((t) => (
            <span
              key={t}
              aria-hidden
              className="absolute inset-x-0 border-t-2 border-edge/[0.06]"
              style={{ top: `${t}%` }}
            />
          ))}

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-hidden"
            aria-hidden
          >
            <defs>
              <clipPath id={`wipe-${uid}`}>
                <rect data-wipe x="-2" y="-30" width="0" height="180" />
              </clipPath>
            </defs>
            <g clipPath={`url(#wipe-${uid})`}>
              <path d={area} fill={STROKE[tone]} opacity={0.12} />
              <path
                d={d}
                fill="none"
                stroke={STROKE[tone]}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          {/* the readout: dashed guide, dot, bubble */}
          <span
            data-guide
            data-readout
            aria-hidden
            className="pointer-events-none absolute inset-y-0 w-0 border-l-2 border-dashed border-edge/[0.35] opacity-0"
          />
          <span
            data-dot
            data-readout
            aria-hidden
            className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-edge/[0.9] bg-raised opacity-0"
          />
          <span
            data-bubble
            data-readout
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+14px)] rounded-xl border-2 border-edge/[0.9] bg-raised px-2.5 py-1 text-center opacity-0 shadow-[3px_3px_0_0_rgb(var(--edge)/var(--edge-a))]"
          >
            <span
              data-day
              className="block text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-3"
            >
              Oct 1
            </span>
            <span data-val className="num block text-[18px] font-bold leading-tight">
              0.0{unit}
            </span>
          </span>
        </div>
      </div>

      {/* x axis */}
      <div className="mt-2 flex pl-10">
        {[0, 4, 9, 14, 19, 24, 29].map((i) => (
          <span
            key={i}
            className="num flex-1 text-center text-[9.5px] font-bold text-ink-3"
          >
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  );
}
