"use client";

import { gsap, useGsap, revealIn } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Shell } from "./primitives";

/**
 * One chapter of the story.
 *
 * No number, no rail, no line down the margin — the flow is carried by the
 * stage strip instead. This just owns the chapter's rhythm: reveals on enter,
 * a quiet parallax on the product visual, and a soft exit so two headlines
 * never share the screen at full strength.
 */
export function Chapter({
  id,
  children,
  className,
  fade = true,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  /** Fade the chapter out as the next one takes over. */
  fade?: boolean;
}) {
  const scope = useGsap(({ scope }) => {
    revealIn(scope);

    // Product visuals drift a little slower than the copy beside them.
    gsap.utils.toArray<HTMLElement>("[data-float]", scope).forEach((el) => {
      const depth = Number(el.dataset.float || 1);
      gsap.fromTo(
        el,
        { y: 22 * depth },
        {
          y: -22 * depth,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    // ENTER → ACTIVE → EXIT for the chapter's copy column.
    if (fade) {
      const copy = scope.querySelector<HTMLElement>("[data-copy]");
      if (copy) {
        gsap.to(copy, {
          opacity: 0,
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: scope,
            start: "bottom 72%",
            end: "bottom 34%",
            scrub: true,
          },
        });
      }
    }
  }, []);

  return (
    <section
      ref={scope}
      id={id}
      className={cn("relative py-14 sm:py-16 lg:py-20", className)}
    >
      <Shell>{children}</Shell>
    </section>
  );
}
