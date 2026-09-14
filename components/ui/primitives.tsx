import { cn } from "@/lib/utils";
import { Icon } from "./icons";

/** Page container. One width for the whole site. */
export function Shell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-shell px-5 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

/** A chapter. `n` and `total` drive the numbering that runs down the page. */
export function SectionHead({
  label,
  title,
  lead,
  align = "left",
  className,
}: {
  label: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      data-reveal-group
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className,
      )}
    >
      <div
        data-reveal
        className={cn(
          "flex items-center gap-2.5",
          align === "center" && "justify-center",
        )}
      >
        <span className="h-[5px] w-[5px] rounded-full bg-accent" />
        <span className="eyebrow">{label}</span>
      </div>

      <h2
        data-reveal
        className="display-md mt-4 text-[clamp(1.8rem,4.4vw,2.8rem)] sm:mt-5"
      >
        {title}
      </h2>

      {lead && (
        <p
          data-reveal
          className={cn(
            "mt-4 text-[0.9375rem] leading-relaxed text-ink-2 sm:text-base",
            align === "center" && "mx-auto",
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

export function Pill({
  children,
  tone = "quiet",
  className,
}: {
  children: React.ReactNode;
  tone?: "quiet" | "accent" | "ok" | "warn" | "outline";
  className?: string;
}) {
  const tones = {
    quiet: "bg-ink/[0.055] text-ink-2",
    accent: "bg-accent-soft text-accent",
    ok: "bg-ok/10 text-ok",
    warn: "bg-warn/12 text-warn",
    outline: "border border-line/15 text-ink-2",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-[3px] text-[11px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({
  tone = "ok",
  className,
}: {
  tone?: "ok" | "warn" | "accent" | "idle";
  className?: string;
}) {
  const map = {
    ok: "bg-ok",
    warn: "bg-warn",
    accent: "bg-accent",
    idle: "bg-ink/25",
  } as const;
  return (
    <span
      className={cn("block h-1.5 w-1.5 shrink-0 rounded-full", map[tone], className)}
    />
  );
}

/** Small metric readout used across the product views. */
export function Stat({
  value,
  label,
  delta,
}: {
  value: string;
  label: string;
  delta?: string;
}) {
  return (
    <div className="inset rounded-xl px-3 py-2.5">
      <div className="flex items-baseline gap-1.5">
        <span className="num text-[17px] font-semibold leading-none tracking-tight">
          {value}
        </span>
        {delta && (
          <span className="num text-[10.5px] font-semibold text-ok">{delta}</span>
        )}
      </div>
      <div className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-ink-3">
        {label}
      </div>
    </div>
  );
}

/** A quiet, in-flow handwritten note. Never absolutely positioned. */
export function Note({
  children,
  className,
  arrow,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  arrow?: "down" | "right" | "none";
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-start gap-2", className)} {...rest}>
      {arrow && arrow !== "none" && (
        <svg
          viewBox="0 0 40 40"
          className="mt-1 h-8 w-8 shrink-0 text-ink-3/60"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          aria-hidden
        >
          {arrow === "down" ? (
            <>
              <path d="M8 6c10 3 18 12 20 28" />
              <path d="M22 28c2 3 4 5 6 6-4 0-7 0-10 1" />
            </>
          ) : (
            <>
              <path d="M4 24C10 10 24 6 36 12" />
              <path d="M28 8c4 1 7 2 8 4-3 2-5 4-6 7" />
            </>
          )}
        </svg>
      )}
      <p className="hand text-[1.1rem] leading-snug sm:text-[1.25rem]">{children}</p>
    </div>
  );
}

export function CtaRow({
  className,
  size = "lg",
}: {
  className?: string;
  size?: "lg" | "md";
}) {
  const s = size === "lg" ? "btn-lg" : "btn-md";
  const handleOpen = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("postos:open-booking"));
    }
  };
  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      <button
        type="button"
        onClick={handleOpen}
        className={cn("btn btn-primary focusable", s)}
      >
        Start creating
        <Icon name="arrow-right" className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={handleOpen}
        className={cn("btn btn-outline focusable", s)}
      >
        Book a demo
      </button>
    </div>
  );
}
