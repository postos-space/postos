import type { ReactElement } from "react";

import { cn } from "@/lib/utils";

export type PlatformKey =
  | "instagram"
  | "linkedin"
  | "x"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "threads";

export const PLATFORMS: Record<
  PlatformKey,
  { label: string; short: string; tint: string; chip: string }
> = {
  instagram: { label: "Instagram", short: "IG", tint: "#E1306C", chip: "#E1306C" },
  linkedin: { label: "LinkedIn", short: "LI", tint: "#0A66C2", chip: "#0A66C2" },
  x: { label: "X", short: "X", tint: "#111318", chip: "#111318" },
  facebook: { label: "Facebook", short: "FB", tint: "#1877F2", chip: "#1877F2" },
  tiktok: { label: "TikTok", short: "TT", tint: "#111318", chip: "#111318" },
  youtube: { label: "YouTube", short: "YT", tint: "#E8092A", chip: "#E8092A" },
  threads: { label: "Threads", short: "TH", tint: "#111318", chip: "#111318" },
};

export const PLATFORM_ORDER: PlatformKey[] = [
  "instagram",
  "linkedin",
  "x",
  "facebook",
  "tiktok",
  "youtube",
  "threads",
];

const GLYPHS: Record<PlatformKey, ReactElement> = {
  instagram: (
    <>
      <rect
        x="2.7"
        y="2.7"
        width="18.6"
        height="18.6"
        rx="5.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <circle
        cx="12"
        cy="12"
        r="4.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <circle cx="17.3" cy="6.8" r="1.25" fill="currentColor" />
    </>
  ),
  linkedin: (
    <path
      fill="currentColor"
      d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.86-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
    />
  ),
  x: (
    <path
      fill="currentColor"
      d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.63 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z"
    />
  ),
  facebook: (
    <path
      fill="currentColor"
      d="M24 12.07C24 5.45 18.63.07 12 .07S0 5.45 0 12.07c0 5.99 4.39 10.96 10.13 11.86v-8.39H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.95.93-1.95 1.88v2.25h3.33l-.54 3.47h-2.79v8.39C19.61 23.03 24 18.06 24 12.07Z"
    />
  ),
  tiktok: (
    <path
      fill="currentColor"
      d="M16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03C3.23 21.77 1.81 19.59 1.6 17.25c-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07 1.31-.02 2.61-.01 3.91-.02Z"
    />
  ),
  youtube: (
    <path
      fill="currentColor"
      d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"
    />
  ),
  threads: (
    <path
      fill="currentColor"
      d="M12.19 24h-.01c-3.58-.02-6.33-1.2-8.18-3.51C2.35 18.44 1.5 15.59 1.47 12.01v-.02c.03-3.58.88-6.43 2.53-8.48C5.85 1.2 8.6.02 12.18 0h.01c2.75.02 5.05.72 6.83 2.1 1.68 1.29 2.86 3.13 3.51 5.47l-2.04.57c-1.1-3.97-3.9-6-8.3-6.03-2.91.02-5.11.94-6.54 2.72-1.34 1.67-2.03 4.08-2.06 7.17.03 3.09.72 5.5 2.06 7.17 1.43 1.78 3.63 2.7 6.54 2.72 2.62-.02 4.36-.63 5.8-2.05 1.65-1.61 1.62-3.59 1.09-4.8-.31-.71-.87-1.3-1.63-1.75-.19 1.35-.62 2.45-1.28 3.27-.89 1.1-2.14 1.7-3.73 1.79-1.2.07-2.36-.22-3.26-.8-1.06-.69-1.69-1.74-1.75-2.96-.07-1.19.41-2.29 1.33-3.08.88-.76 2.12-1.21 3.58-1.29 1.08-.06 2.09-.01 3.02.14-.13-.74-.38-1.33-.75-1.76-.51-.59-1.31-.88-2.36-.89h-.03c-.84 0-1.99.23-2.72 1.32L7.73 7.85c.98-1.45 2.57-2.26 4.48-2.26h.04c3.19.02 5.1 1.98 5.29 5.39.11.05.22.09.32.14 1.49.7 2.58 1.76 3.15 3.07.8 1.82.87 4.79-1.55 7.16C17.62 23.16 15.37 23.98 12.19 24Zm1-11.69c-.24 0-.49.01-.74.02-1.84.1-2.98.95-2.92 2.14.07 1.26 1.45 1.84 2.78 1.77 1.22-.07 2.82-.54 3.09-3.71-.72-.15-1.46-.22-2.21-.22Z"
    />
  ),
};

export function PlatformGlyph({
  platform,
  className = "h-4 w-4",
}: {
  platform: PlatformKey;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {GLYPHS[platform]}
    </svg>
  );
}

/** Flat brand square. No gradients — the brand colour does the work. */
export function PlatformChip({
  platform,
  size = 28,
  radius,
  tone = "brand",
  className,
}: {
  platform: PlatformKey;
  size?: number;
  radius?: number;
  tone?: "brand" | "quiet" | "outline";
  className?: string;
}) {
  const meta = PLATFORMS[platform];
  const mono = platform === "x" || platform === "tiktok" || platform === "threads";

  const styles =
    tone === "brand"
      ? mono
        ? undefined // handled by .chip-mono so it can adapt to dark mode
        : { background: meta.chip, color: "#fff" }
      : tone === "quiet"
        ? { background: "rgb(var(--ink) / 0.06)", color: "rgb(var(--ink-2))" }
        : {
            background: "rgb(var(--raised))",
            color: mono ? "rgb(var(--ink))" : meta.tint,
            boxShadow: "inset 0 0 0 1px rgb(var(--line) / 0.14)",
          };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        tone === "brand" && mono && "chip-mono",
        className,
      )}
      style={{
        width: size,
        height: size,
        borderRadius: radius ?? Math.round(size * 0.3),
        ...styles,
      }}
      title={meta.label}
    >
      {/* glyph scales with the chip so one component covers every size */}
      <svg
        viewBox="0 0 24 24"
        style={{ width: Math.round(size * 0.54), height: Math.round(size * 0.54) }}
        aria-hidden
      >
        {GLYPHS[platform]}
      </svg>
    </span>
  );
}

/**
 * The PostOS short logo / mark: ribbon 'p' gradient icon.
 * Used wherever a compact icon mark is needed (dashboard, status badges, app tiles).
 */
export function Logo({
  className = "h-7 w-7",
  flat = false,
  variant = "short",
  alt = "PostOS logo",
}: {
  className?: string;
  flat?: boolean;
  variant?: "short" | "full";
  alt?: string;
}) {
  if (variant === "full") {
    return <PostOSLogo className={className} alt={alt} />;
  }

  return (
    <img
      src="/short-logo.png"
      alt={alt}
      className={cn("inline-block shrink-0 object-contain select-none pointer-events-none", className)}
      loading="eager"
      decoding="async"
    />
  );
}

/**
 * The full PostOS logo: ribbon 'p' mark + 'ostos' wordmark.
 * Adapts dynamically to light and dark modes with transparent background.
 */
export function PostOSLogo({
  className = "h-7 w-auto",
  alt = "PostOS",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <span className={cn("inline-flex items-center shrink-0 select-none", className)}>
      <img
        src="/postos-logo.png"
        alt={alt}
        className="h-full w-auto object-contain pointer-events-none dark:hidden"
        loading="eager"
        decoding="async"
      />
      <img
        src="/postos-logo-dark.png"
        alt={alt}
        className="hidden h-full w-auto object-contain pointer-events-none dark:block"
        loading="eager"
        decoding="async"
      />
    </span>
  );
}

/** The mark on a dark tile — used where the product UI shows an app icon. */
export function LogoTile({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-[9px] bg-ink",
        className,
      )}
    >
      <Logo className="h-[68%] w-[68%]" />
    </span>
  );
}

/* ------------------------------ UI icons ------------------------------ */

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function Icon({
  name,
  className = "h-4 w-4",
}: {
  name:
    | "check"
    | "clock"
    | "arrow-right"
    | "arrow-down"
    | "plus"
    | "spark"
    | "home"
    | "compose"
    | "calendar"
    | "queue"
    | "chart"
    | "brand"
    | "play"
    | "loop"
    | "lock"
    | "search"
    | "send"
    | "grid"
    | "layers"
    | "replay"
    | "trend";
  className?: string;
}) {
  const paths: Record<string, ReactElement> = {
    check: <path d="M20 6.5 9.4 17.5 4 12.2" strokeWidth={2.2} />,
    clock: (
      <>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M12 7.4v5l3.2 1.9" />
      </>
    ),
    "arrow-right": <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />,
    "arrow-down": <path d="M12 4v15m0 0 5.5-5.5M12 19l-5.5-5.5" />,
    plus: <path d="M12 5.5v13M5.5 12h13" />,
    spark: (
      <path
        d="M12 3.2c.4 3.1 1.7 5.2 4 6.4 1.2.6 2.6 1 4.4 1.2v2.4c-1.8.2-3.2.6-4.4 1.2-2.3 1.2-3.6 3.3-4 6.4-.4-3.1-1.7-5.2-4-6.4-1.2-.6-2.6-1-4.4-1.2v-2.4c1.8-.2 3.2-.6 4.4-1.2 2.3-1.2 3.6-3.3 4-6.4Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    home: <path d="M4.5 10.5 12 4.6l7.5 5.9V19a.9.9 0 0 1-.9.9h-4.2v-5.6H9.6v5.6H5.4a.9.9 0 0 1-.9-.9Z" />,
    compose: (
      <>
        <path d="M4.5 19.5h15" />
        <path d="M15.6 4.9a1.9 1.9 0 0 1 2.7 2.7L9.9 16 6.3 17l1-3.6Z" />
      </>
    ),
    calendar: (
      <>
        <rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.6" />
        <path d="M3.6 10h16.8M8.2 3.6v3.1M15.8 3.6v3.1" />
      </>
    ),
    queue: <path d="M4.5 7h15M4.5 12h11M4.5 17h7" />,
    chart: <path d="M4.5 19.5V11M10 19.5V5M15.5 19.5v-6M21 19.5H3" />,
    brand: (
      <>
        <circle cx="12" cy="12" r="8.4" />
        <path d="M12 3.6v16.8M3.6 12h16.8" />
      </>
    ),
    play: <path d="M8.5 5.6 19 12 8.5 18.4Z" fill="currentColor" stroke="none" />,
    loop: (
      <>
        <path d="M4.6 12a7.4 7.4 0 0 1 12.6-5.2M19.4 12a7.4 7.4 0 0 1-12.6 5.2" />
        <path d="M17.2 3.4v3.4h-3.4M6.8 20.6v-3.4h3.4" />
      </>
    ),
    lock: (
      <>
        <rect x="4.6" y="10.4" width="14.8" height="9.8" rx="2.4" />
        <path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="6.4" />
        <path d="m15.8 15.8 3.6 3.6" />
      </>
    ),
    send: <path d="M4.6 12 20 5.2l-3 14.6-5-4.4-2.6 3.2-.3-4.6Z" />,
    grid: (
      <>
        <rect x="4.4" y="4.4" width="6" height="6" rx="1.6" />
        <rect x="13.6" y="4.4" width="6" height="6" rx="1.6" />
        <rect x="4.4" y="13.6" width="6" height="6" rx="1.6" />
        <rect x="13.6" y="13.6" width="6" height="6" rx="1.6" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3.4 8.6 4.7-8.6 4.7-8.6-4.7 8.6-4.7Z" />
        <path d="m3.4 12.6 8.6 4.7 8.6-4.7" />
      </>
    ),
    replay: (
      <>
        <path d="M4.4 12a7.6 7.6 0 1 1 2.4 5.5" />
        <path d="M4 7.4v4.2h4.2" />
      </>
    ),
    trend: (
      <>
        <path d="M4 16.5 9 11l3.4 3.2L20 6.8" />
        <path d="M15.2 6.8H20v4.8" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" className={className} {...S} aria-hidden>
      {paths[name]}
    </svg>
  );
}
