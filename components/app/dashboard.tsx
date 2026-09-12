"use client";

import { cn } from "@/lib/utils";
import { CAMPAIGN, POSTS } from "@/lib/campaign";
import {
  Icon,
  Logo,
  PLATFORMS,
  PlatformChip,
  type PlatformKey,
} from "@/components/ui/icons";
import { Pill } from "@/components/ui/primitives";
import { Media } from "./ui";

/* ------------------------------------------------------------------ *
 * The PostOS dashboard, as a real product surface.
 * Driven entirely by `state`, so the hero demo and the scroll story can
 * both point it at the same steps.
 * ------------------------------------------------------------------ */

export type DemoState =
  | "idle"
  | "thinking"
  | "creating"
  | "adapting"
  | "planning"
  | "ready";

export const DEMO_ORDER: DemoState[] = [
  "idle",
  "thinking",
  "creating",
  "adapting",
  "planning",
  "ready",
];

const NAV = [
  { label: "Home", icon: "home" as const },
  { label: "Create", icon: "compose" as const },
  { label: "Calendar", icon: "calendar" as const },
  { label: "Analytics", icon: "chart" as const },
  { label: "Campaigns", icon: "layers" as const },
  { label: "Brand", icon: "brand" as const },
  { label: "Library", icon: "grid" as const },
];

export const SUGGESTIONS = [
  "Product launch",
  "Thought leadership",
  "Event",
  "Custom",
];

const STEPS: Array<{ label: string; from: DemoState }> = [
  { label: "Understanding your goal", from: "thinking" },
  { label: "Researching trends & inspiration", from: "thinking" },
  { label: "Creating platform-native content", from: "creating" },
  { label: "Planning your calendar", from: "planning" },
  { label: "Optimizing for engagement", from: "ready" },
];

const rank = (s: DemoState) => DEMO_ORDER.indexOf(s);

export function Dashboard({
  state,
  prompt,
  typing = false,
  suggestion,
  onSuggestion,
  onGenerate,
  className,
  /** Full-width hero placement: show the rail earlier and spread the panel. */
  wide = false,
}: {
  state: DemoState;
  prompt: string;
  typing?: boolean;
  suggestion?: string;
  onSuggestion?: (s: string) => void;
  onGenerate?: () => void;
  className?: string;
  wide?: boolean;
}) {
  const r = rank(state);
  const working = r >= rank("thinking");
  const madePosts = r >= rank("creating");
  const generated = Math.min(
    18,
    r <= rank("thinking") ? 0 : r === rank("creating") ? 3 : r === rank("adapting") ? 11 : 18,
  );

  return (
    <div className={cn("window overflow-hidden", className)}>
      {/* top bar */}
      <div className="hairline-b flex h-12 items-center gap-3 px-4">
        <span className="flex items-center gap-2">
          <Logo className="h-[22px] w-[22px]" />
          <span className="text-[15px] font-semibold tracking-tight">PostOS</span>
        </span>

        <span className="ml-auto flex items-center gap-2">
          <Pill tone="accent">
            <Icon name="spark" className="h-3 w-3" />
            Agent mode
          </Pill>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
            M
          </span>
        </span>
      </div>

      <div className="flex">
        {/* sidebar */}
        <aside className={cn(
            "hidden shrink-0 flex-col gap-[2px] border-r border-line/[0.08] p-2",
            wide ? "w-[168px] md:flex" : "w-[132px] xl:flex",
          )}>
          {NAV.map((item) => {
            const on = item.label === "Create";
            return (
              <div
                key={item.label}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[12.5px] font-medium",
                  on ? "bg-accent-soft text-accent" : "text-ink-3",
                )}
              >
                {on && (
                  <span className="absolute -left-2.5 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r bg-accent" />
                )}
                <Icon name={item.icon} className="h-[14px] w-[14px]" />
                {item.label}
              </div>
            );
          })}
        </aside>

        {/* main */}
        <div className={cn("min-w-0 flex-1 p-3.5 sm:p-4", wide && "lg:p-6")}>
          <h3
            className={cn(
              "font-semibold tracking-tight",
              wide ? "text-[17px] lg:text-[19px]" : "text-[15px]",
            )}
          >
            What would you like to create today?
          </h3>

          {/* suggestions */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestion?.(s)}
                className={cn(
                  "focusable whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  suggestion === s
                    ? "border-accent/35 bg-accent-soft text-accent"
                    : "border-line/12 text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                {s}
              </button>
            ))}
          </div>

          {/* prompt */}
          <div className="mt-2.5 rounded-xl border border-line/12 bg-raised p-3">
            <p
              className={cn(
                "whitespace-pre-line leading-relaxed text-ink",
                wide ? "min-h-[62px] text-[14.5px]" : "min-h-[54px] text-[13px]",
              )}
            >
              {prompt || (
                <span className="text-ink-3">
                  Describe the campaign you want…
                </span>
              )}
              {typing && (
                <span className="ml-[1px] inline-block h-[14px] w-[2px] translate-y-[2px] animate-caret rounded-sm bg-accent align-middle" />
              )}
            </p>

            <div className="mt-2.5 flex items-center gap-2 border-t border-line/[0.07] pt-2.5">
              <div className="flex min-w-0 items-center gap-1">
                {CAMPAIGN.platforms.map((p) => (
                  <PlatformChip key={p} platform={p} size={22} radius={6} />
                ))}
                <span className="ml-0.5 grid h-[22px] w-[22px] place-items-center rounded-md border border-dashed border-line/20 text-ink-3">
                  <Icon name="plus" className="h-3 w-3" />
                </span>
              </div>

              <button
                type="button"
                onClick={onGenerate}
                aria-label="Generate campaign"
                className="focusable ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-accent-ink transition-transform hover:scale-105 active:scale-95"
              >
                <Icon name="send" className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Working panel. Its space is reserved at every state — the window is
              a product screenshot, and a screenshot that resizes mid-animation
              makes the whole hero jump. */}
          <div
            className={cn(
              "mt-3 transition-opacity duration-500",
              working ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={!working}
          >
            <div>
              <div className="rounded-xl border border-line/10 bg-sunken p-3">
                <div className="flex items-center gap-2">
                  <Icon name="spark" className="h-3.5 w-3.5 text-accent" />
                  <span className="text-[12.5px] font-semibold tracking-tight">
                    {state === "ready"
                      ? "Your campaign is ready"
                      : "PostOS is working on your campaign…"}
                  </span>
                </div>

                <div
                  className={cn(
                    "mt-2.5 grid gap-3",
                    wide
                      ? "sm:grid-cols-[minmax(0,1fr)_170px]"
                      : "sm:grid-cols-[minmax(0,1fr)_118px]",
                  )}
                >
                  {/* checklist */}
                  <ul className="space-y-[6px]">
                    {STEPS.map((s) => {
                      const done = r > rank(s.from);
                      const active = r === rank(s.from);
                      return (
                        <li key={s.label} className="flex min-w-0 items-center gap-2">
                          <span className="grid h-[15px] w-[15px] shrink-0 place-items-center">
                            {done ? (
                              <span className="grid h-[15px] w-[15px] place-items-center rounded-full bg-ok text-white">
                                <Icon name="check" className="h-[9px] w-[9px]" />
                              </span>
                            ) : active ? (
                              <span className="relative grid h-[15px] w-[15px] place-items-center">
                                <span className="absolute h-[15px] w-[15px] animate-ping2 rounded-full border border-accent/60" />
                                <span className="h-[7px] w-[7px] rounded-full bg-accent" />
                              </span>
                            ) : (
                              <span className="h-[9px] w-[9px] rounded-full border border-line/25" />
                            )}
                          </span>
                          <span
                            className={cn(
                              "truncate text-[12px] leading-tight transition-colors duration-300",
                              done || active ? "text-ink" : "text-ink-3",
                            )}
                          >
                            {s.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* generated thumbnails */}
                  <div>
                    <div className="grid grid-cols-3 gap-1">
                      {POSTS.slice(0, 3).map((p, i) => (
                        <Media
                          key={p.id}
                          photo
                          width={200}
                          seed={p.art}
                          shape={p.shape}
                          radius={6}
                          className={cn(
                            "aspect-square w-full transition-all duration-500",
                            madePosts
                              ? "scale-100 opacity-100"
                              : "scale-90 opacity-0",
                          )}
                        />
                      ))}
                      {POSTS.slice(3, 5).map((p) => (
                        <Media
                          key={p.id}
                          photo
                          width={200}
                          seed={p.art}
                          shape={p.shape}
                          radius={6}
                          className={cn(
                            "aspect-square w-full transition-all delay-100 duration-500",
                            r >= rank("adapting")
                              ? "scale-100 opacity-100"
                              : "scale-90 opacity-0",
                          )}
                        />
                      ))}
                      <div
                        className={cn(
                          "grid aspect-square w-full place-items-center rounded-md border border-dashed border-line/15 text-[9px] font-semibold text-ink-3 transition-opacity duration-500",
                          r >= rank("adapting") ? "opacity-100" : "opacity-0",
                        )}
                      >
                        +13
                      </div>
                    </div>

                    <div className="mt-2">
                      <div className="flex items-baseline justify-between">
                        <span className="text-[10px] font-medium text-ink-3">
                          {state === "ready" ? "Complete" : "Generating…"}
                        </span>
                        <span className="num text-[10px] text-ink-3">
                          {generated} of 18
                        </span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/[0.08]">
                        <span
                          className="block h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
                          style={{ width: `${(generated / 18) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* the payoff */}
                <div
                  className={cn(
                    "mt-3 transition-opacity duration-500",
                    state === "ready" ? "opacity-100" : "opacity-0",
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-line/[0.07] pt-3">
                      <Pill tone="ok">
                        <Icon name="check" className="h-3 w-3" />
                        18 posts created
                      </Pill>
                      <Pill tone="quiet">6 platforms</Pill>
                      <Pill tone="quiet">3 weeks planned</Pill>
                      <span className="btn btn-primary btn-md focusable ml-auto !py-1.5 !text-[12px]">
                        Review campaign
                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * The platform previews that fly out of the dashboard.
 * ------------------------------------------------------------------ */
export function PreviewCard({
  platform,
  title,
  seed,
  shape,
  adapted,
  strategy,
  className,
}: {
  platform: PlatformKey;
  title: string;
  seed: number;
  shape: "circle" | "arc" | "bars" | "column" | "grid";
  /** true once the Adapt beat has rewritten it */
  adapted?: boolean;
  strategy?: string;
  className?: string;
}) {
  const dark = platform === "x" || platform === "tiktok" || platform === "threads";

  return (
    <div
      className={cn(
        "w-[158px] shrink-0 overflow-hidden rounded-2xl border p-1.5 shadow-[0_2px_6px_rgb(var(--shadow)/0.06),0_18px_32px_-22px_rgb(var(--shadow)/0.35)] 2xl:w-full",
        dark ? "border-white/10 bg-[#0e0f14]" : "border-line/10 bg-raised",
        className,
      )}
    >
      <div className="relative">
        <Media
          photo
          width={340}
          seed={seed}
          shape={shape}
          radius={12}
          className="aspect-[4/5] w-full"
        />
        <span className="absolute left-2 top-2">
          <PlatformChip platform={platform} size={20} radius={6} />
        </span>
      </div>

      <div className="px-1.5 pb-1 pt-2">
        <p
          className={cn(
            "text-[11.5px] font-semibold leading-snug tracking-tight",
            dark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </p>
        <p
          className={cn(
            "mt-1 text-[9.5px] leading-snug transition-opacity duration-500",
            dark ? "text-white/50" : "text-ink-3",
            adapted ? "opacity-100" : "opacity-0",
          )}
        >
          {strategy ?? PLATFORMS[platform].label}
        </p>
      </div>
    </div>
  );
}
