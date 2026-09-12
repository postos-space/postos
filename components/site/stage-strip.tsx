"use client";

import { STAGES, type StageId } from "@/lib/campaign";
import { useWorkflow } from "@/lib/workflow";
import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/**
 * The flow, shown once in the hero and then carried through the page as a
 * compact bar. This is the persistent connection between sections — no line
 * running down the left margin, no numbers stamped on each chapter.
 */
export function StageStrip({
  active,
  className,
}: {
  /** Force a stage (the hero pins it to the first one). */
  active?: StageId;
  className?: string;
}) {
  const { stage } = useWorkflow();
  const current = active ?? stage;
  const currentIndex = STAGES.findIndex((s) => s.id === current);

  return (
    <div className={cn("relative", className)}>
      {/* the rail the stages sit on */}
      <div
        aria-hidden
        className="absolute left-0 right-0 top-[26px] h-px bg-line/10 sm:top-[30px]"
      />
      <div
        aria-hidden
        className="absolute left-0 top-[26px] h-px bg-accent/50 transition-[width] duration-700 ease-out sm:top-[30px]"
        style={{
          width: `${((Math.max(0, currentIndex) + 0.5) / STAGES.length) * 100}%`,
        }}
      />

      <ol className="no-bar relative flex snap-x items-start gap-1 overflow-x-auto pb-2 sm:gap-2 sm:overflow-visible">
        {STAGES.map((s, i) => {
          const on = i === currentIndex;
          const done = i < currentIndex;
          return (
            <li key={s.id} className="w-[80px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:flex-1">
              <a
                href={`#${s.section}`}
                className="focusable group flex flex-col items-center gap-2 rounded-lg px-1 py-1"
              >
                <span
                  className={cn(
                    "grid h-[52px] w-[52px] place-items-center rounded-2xl border transition-all duration-500 sm:h-[60px] sm:w-[60px]",
                    on
                      ? "border-accent/35 bg-accent-soft text-accent shadow-[0_8px_24px_-12px_rgb(var(--accent)/0.55)]"
                      : done
                        ? "border-line/12 bg-raised text-ink-2"
                        : "border-line/10 bg-raised text-ink-3 group-hover:text-ink-2",
                  )}
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="text-center leading-tight">
                  <span
                    className={cn(
                      "block whitespace-nowrap text-[12px] font-semibold tracking-tight transition-colors duration-500 sm:text-[13px]",
                      on ? "text-accent" : "text-ink",
                    )}
                  >
                    {s.label}
                  </span>
                  <span className="hidden whitespace-nowrap text-[11px] text-ink-3 sm:block">
                    {s.sub}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The flow as a vertical step list in the left margin. Sticky, so it stays
 * with the reader; it only appears where the page actually has margin for it,
 * with a slim progress pill as the fallback on narrower screens.
 */
export function StepRail() {
  const { stage, progress, inStory } = useWorkflow();
  const currentIndex = STAGES.findIndex((s) => s.id === stage);
  const current = STAGES[Math.max(0, currentIndex)];

  return (
    <>
      <nav
        aria-label="Workflow steps"
        className="pointer-events-none sticky top-1/2 z-30 hidden h-0 -translate-y-1/2 2xl:block"
      >
        <div
          className={cn(
            "pointer-events-auto absolute left-6 top-0 -translate-y-1/2 transition-opacity duration-300",
            inStory ? "opacity-100" : "opacity-0",
          )}
        >
          <ol className="relative flex flex-col gap-1">
            {/* the line the steps sit on */}
            <span
              aria-hidden
              className="absolute left-[15px] top-3 h-[calc(100%-24px)] w-[2px] bg-edge/[0.12]"
            />
            <span
              aria-hidden
              className="absolute left-[15px] top-3 w-[2px] bg-accent transition-[height] duration-500 ease-out"
              style={{
                height: `calc((100% - 24px) * ${
                  STAGES.length > 1
                    ? Math.max(0, currentIndex) / (STAGES.length - 1)
                    : 0
                })`,
              }}
            />

            {STAGES.map((s, i) => {
              const on = i === currentIndex;
              const done = i < currentIndex;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.section}`}
                    className="focusable group flex items-center gap-2.5 rounded-full py-1 pr-2"
                  >
                    <span
                      className={cn(
                        "relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-all duration-300",
                        on
                          ? "border-edge/[0.9] bg-accent text-accent-ink shadow-[2px_2px_0_0_rgb(var(--edge)/var(--edge-a))]"
                          : done
                            ? "border-edge/[0.9] bg-raised text-ink"
                            : "border-edge/[0.25] bg-raised text-ink-3",
                      )}
                    >
                      <Icon name={s.icon} className="h-[15px] w-[15px]" />
                    </span>
                    <span
                      className={cn(
                        "whitespace-nowrap text-[12.5px] font-bold tracking-tight transition-colors duration-300",
                        on ? "text-ink" : done ? "text-ink-2" : "text-ink-3",
                      )}
                    >
                      {s.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      {/* fallback: one slim pill, bottom-centre */}
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center transition-all duration-300 2xl:hidden",
          inStory
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border-2 border-edge/[0.9] bg-raised px-3 py-1.5 shadow-[3px_3px_0_0_rgb(var(--edge)/var(--edge-a))]">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-accent-ink">
            <Icon name={current.icon} className="h-3.5 w-3.5" />
          </span>
          <span className="whitespace-nowrap text-[12px] font-bold">
            {current.label}
            <span className="ml-1.5 font-medium text-ink-3">{current.sub}</span>
          </span>
          <span className="num ml-1 text-[11px] font-semibold text-ink-3">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>
    </>
  );
}
