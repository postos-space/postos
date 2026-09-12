import { cn, seeded } from "@/lib/utils";
import { photoUrl } from "@/lib/imagery";
import {
  Icon,
  Logo,
  PlatformChip,
  PLATFORMS,
  type PlatformKey,
} from "@/components/ui/icons";
import { Pill } from "@/components/ui/primitives";

/* ------------------------------------------------------------------ *
 * Post creative. `photo` renders real imagery (the feed has to look like
 * a feed); without it you get the flat editorial stand-in, which is also
 * what shows underneath a photo while it loads.
 * ------------------------------------------------------------------ */
const TINTS: Array<{ bg: string; fg: string; ink: string }> = [
  { bg: "#E4DEFB", fg: "#8F7DEE", ink: "#3B2F8F" },
  { bg: "#DBE7F6", fg: "#7FA6D8", ink: "#1F4670" },
  { bg: "#F0E6D4", fg: "#C9AE7E", ink: "#6A5225" },
  { bg: "#DCEBE1", fg: "#7FB596", ink: "#265138" },
  { bg: "#F5E1E1", fg: "#D79B9B", ink: "#7A3535" },
];

export function Media({
  seed = 1,
  className,
  radius = 10,
  shape = "circle",
  label,
  rich = false,
  photo = false,
  width = 480,
}: {
  seed?: number;
  className?: string;
  radius?: number;
  shape?: "circle" | "arc" | "bars" | "column" | "grid";
  label?: string;
  /** Layered composition — used where the art has to carry a whole card. */
  rich?: boolean;
  /** Real photography instead of the abstract stand-in. */
  photo?: boolean;
  /** Requested pixel width of the photo — keep it near the rendered size. */
  width?: number;
}) {
  const t = TINTS[Math.floor(seeded(seed) * TINTS.length)];
  const alt = TINTS[Math.floor(seeded(seed + 11) * TINTS.length)];

  /* A photo needs the tint underneath it: it shows while the image loads, so
     the card never flashes empty mid-animation. */
  if (photo) {
    return (
      <div
        className={cn("relative overflow-hidden", className)}
        style={{
          borderRadius: radius,
          background: t.bg,
          boxShadow: "inset 0 0 0 1px rgb(16 18 32 / 0.05)",
        }}
        aria-hidden
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl(seed, width)}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {label && (
          <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-[2px] text-[9px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        borderRadius: radius,
        background: t.bg,
        boxShadow: "inset 0 0 0 1px rgb(16 18 32 / 0.05)",
      }}
      aria-hidden
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        {rich && (
          <>
            {/* a second colour and a light sweep, so it reads as art */}
            <circle cx="82" cy="16" r="26" fill={alt.fg} opacity="0.55" />
            <path d="M-10 96 L46 12 L64 12 L8 96 Z" fill="#fff" opacity="0.22" />
          </>
        )}
        {shape === "circle" && (
          <circle cx="50" cy="46" r="24" fill={t.fg} />
        )}
        {shape === "column" && (
          <rect x="38" y="30" width="24" height="52" rx="12" fill={t.fg} />
        )}
        {shape === "arc" && (
          <path
            d="M12 76 A 38 38 0 0 1 88 76"
            fill="none"
            stroke={t.fg}
            strokeWidth="13"
            strokeLinecap="round"
          />
        )}
        {shape === "bars" && (
          <>
            <rect x="24" y="52" width="12" height="30" rx="4" fill={t.fg} />
            <rect x="44" y="36" width="12" height="46" rx="4" fill={t.fg} />
            <rect x="64" y="46" width="12" height="36" rx="4" fill={t.fg} />
          </>
        )}
        {shape === "grid" && (
          <>
            <rect x="24" y="24" width="22" height="22" rx="5" fill={t.fg} />
            <rect x="54" y="24" width="22" height="22" rx="5" fill={t.fg} />
            <rect x="24" y="54" width="22" height="22" rx="5" fill={t.fg} />
            <rect x="54" y="54" width="22" height="22" rx="5" fill={t.fg} />
          </>
        )}
      </svg>

      {label && (
        <span
          className="absolute inset-x-0 bottom-0 px-2 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
          style={{ color: t.ink }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Window chrome
 * ------------------------------------------------------------------ */
export function AppWindow({
  children,
  className,
  tabs,
  activeTab,
  right,
}: {
  children: React.ReactNode;
  className?: string;
  tabs?: string[];
  activeTab?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className={cn("window overflow-hidden", className)}>
      <div className="hairline-b flex h-10 items-center gap-3 px-3.5">
        <span className="flex shrink-0 items-center gap-[5px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-[9px] w-[9px] rounded-full bg-ink/[0.13]" />
          ))}
        </span>

        {tabs && (
          <div className="no-bar flex min-w-0 items-center gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <span
                key={t}
                className={cn(
                  "whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors",
                  t === activeTab
                    ? "bg-ink/[0.06] text-ink"
                    : "text-ink-3",
                )}
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2">{right}</div>
      </div>
      {children}
    </div>
  );
}

const NAV = [
  { label: "Home", icon: "home" as const },
  { label: "Compose", icon: "compose" as const },
  { label: "Calendar", icon: "calendar" as const },
  { label: "Queue", icon: "queue" as const },
  { label: "Analytics", icon: "chart" as const },
  { label: "Brand", icon: "brand" as const },
];

export function AppSidebar({
  active = "Compose",
  className,
}: {
  active?: string;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "hidden w-[164px] shrink-0 flex-col border-r border-line/[0.08] p-2.5 md:flex",
        className,
      )}
    >
      <div className="mb-3 flex items-center gap-2 rounded-lg px-1.5 py-1">
        <Logo className="h-[19px] w-[19px]" />
        <span className="text-[13px] font-semibold tracking-tight">PostOS</span>
        <span className="num ml-auto rounded bg-ink/[0.06] px-1 py-[1px] text-[9px] font-semibold text-ink-3">
          PRO
        </span>
      </div>

      <div className="flex flex-col gap-[2px]">
        {NAV.map((item) => {
          const on = item.label === active;
          return (
            <div
              key={item.label}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[12.5px] font-medium",
                on ? "bg-ink/[0.06] text-ink" : "text-ink-3",
              )}
            >
              <Icon name={item.icon} className="h-[14px] w-[14px]" />
              {item.label}
            </div>
          );
        })}
      </div>

      {/* connected channels — fills the rail the way the real product does */}
      <div className="mt-4">
        <span className="px-2 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-3">
          Channels
        </span>
        <div className="mt-1.5 flex flex-col gap-[2px]">
          {(["instagram", "linkedin", "x", "tiktok"] as PlatformKey[]).map((p) => (
            <div
              key={p}
              className="flex items-center gap-2 rounded-lg px-2 py-[5px] text-[11.5px] text-ink-2"
            >
              <PlatformChip platform={p} size={15} radius={4} />
              {PLATFORMS[p].label}
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-ok" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto rounded-lg border border-line/[0.08] p-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[10px] font-bold text-paper">
            A
          </span>
          <div className="min-w-0">
            <div className="truncate text-[11px] font-semibold leading-tight">
              Aurora Labs
            </div>
            <div className="text-[9.5px] text-ink-3">6 channels</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function ViewHeader({
  title,
  meta,
  right,
  className,
}: {
  title: string;
  meta?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="truncate text-[14px] font-semibold tracking-tight">
          {title}
        </h3>
        {meta && <p className="mt-0.5 text-[11px] text-ink-3">{meta}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Draft card — the unit of content across the product
 * ------------------------------------------------------------------ */
export function DraftCard({
  platform,
  kind,
  copy,
  seed = 2,
  shape = "circle",
  status,
  className,
  compact = false,
}: {
  platform: PlatformKey;
  kind: string;
  copy: string;
  seed?: number;
  shape?: "circle" | "arc" | "bars" | "column" | "grid";
  status?: { label: string; tone: "ok" | "warn" | "accent" | "quiet" };
  className?: string;
  compact?: boolean;
}) {
  return (
    <article
      className={cn(
        "card flex flex-col overflow-hidden p-2",
        className,
      )}
    >
      <Media
        photo
        width={340}
        seed={seed}
        shape={shape}
        radius={9}
        className={compact ? "aspect-[16/10] w-full" : "aspect-[4/3] w-full"}
      />

      <div className="flex flex-1 flex-col px-1 pb-0.5 pt-2">
        <div className="flex items-center gap-1.5">
          <PlatformChip platform={platform} size={16} radius={4} />
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">
            {kind}
          </span>
          {status && (
            <Pill tone={status.tone} className="ml-auto !px-1.5 !text-[9.5px]">
              {status.label}
            </Pill>
          )}
        </div>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-snug text-ink">
          {copy}
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ *
 * Channel row — "publishing to" strip used in the composer
 * ------------------------------------------------------------------ */
export function ChannelRow({
  channels,
  className,
}: {
  channels: PlatformKey[];
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {channels.map((c) => (
        <span
          key={c}
          className="flex items-center gap-1.5 rounded-full border border-line/10 bg-raised py-[3px] pl-[3px] pr-2"
        >
          <PlatformChip platform={c} size={16} radius={4} />
          <span className="text-[10.5px] font-medium text-ink-2">
            {PLATFORMS[c].label}
          </span>
        </span>
      ))}
    </div>
  );
}
