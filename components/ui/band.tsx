import { cn } from "@/lib/utils";

type Tone = "violet" | "cream" | "dark" | "paper";

const BG: Record<Tone, string> = {
  violet: "rgb(var(--band-violet))",
  cream: "rgb(var(--band-cream))",
  dark: "rgb(var(--band-dark))",
  paper: "rgb(var(--paper))",
};

/**
 * The wave that separates two colour bands. It is filled with the colour of
 * the band *below* and sits at the bottom of the band above, so the seam is a
 * curve instead of a hard line.
 */
export function Wave({
  to,
  className,
  flip = false,
}: {
  to: Tone;
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none relative z-[1] -mb-px w-full", className)}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={cn("block h-[42px] w-full sm:h-[64px]", flip && "rotate-180")}
      >
        <path
          d="M0 28 C 210 -2, 420 46, 660 30 C 900 14, 1130 58, 1440 22 L1440 72 L0 72 Z"
          fill={BG[to]}
        />
      </svg>
    </div>
  );
}

/**
 * A zig-zag seam — the same job as `Wave`, cut with straight strokes. Used at
 * the top of the closing section so the last edge on the page is sharp instead
 * of another curve.
 */
export function Zigzag({
  to,
  className,
  teeth = 24,
}: {
  to: Tone;
  className?: string;
  /** How many peaks across the full width. */
  teeth?: number;
}) {
  const step = 1440 / teeth;
  let d = "M0 40";
  for (let i = 0; i < teeth; i++) {
    d += ` L ${step * (i + 0.5)} 4 L ${step * (i + 1)} 40`;
  }
  d += " L1440 48 L0 48 Z";

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none relative z-[1] -mb-px w-full", className)}
    >
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="block h-[22px] w-full sm:h-[34px]"
      >
        <path d={d} fill={BG[to]} />
      </svg>
    </div>
  );
}

/** A full-bleed colour band. Text colour flips with the tone. */
export function Band({
  tone,
  children,
  className,
  id,
}: {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative",
        tone === "violet" && "text-on-violet",
        tone === "dark" && "text-[rgb(var(--on-dark))]",
        className,
      )}
      style={{ background: BG[tone] }}
    >
      {children}
    </section>
  );
}
