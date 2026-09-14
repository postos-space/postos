"use client";

import { Shell } from "@/components/ui/primitives";
import { Logo, PlatformGlyph, PLATFORM_ORDER, Icon } from "@/components/ui/icons";
import { useBookingModal } from "@/lib/booking";

const SOCIALS = [
  PLATFORM_ORDER[0],
  PLATFORM_ORDER[1],
  PLATFORM_ORDER[2],
  PLATFORM_ORDER[5],
];

const LINKS = [
  { label: "Product", href: "#problem" },
  { label: "How it works", href: "#create" },
  { label: "Calendar", href: "#plan" },
  { label: "Publishing", href: "#ship" },
  { label: "Analytics", href: "#learn" },
];

export function Footer() {
  const { openBookingModal } = useBookingModal();

  return (
    <footer className="border-t border-line/[0.07] bg-sunken/50 pb-20 pt-12 sm:pb-12">
      <Shell>
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          {/* Brand & Tagline */}
          <div>
            <div className="flex items-center gap-2">
              <Logo className="h-[26px] w-[26px]" />
              <span className="text-[18px] font-semibold tracking-tight">
                PostOS
              </span>
            </div>
            <p className="mt-2 max-w-[22rem] text-[13.5px] leading-relaxed text-ink-2">
              The AI social media operating system. One idea in, a whole month of
              content out.
            </p>

            <div className="mt-4 flex items-center gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s}
                  href="#top"
                  aria-label={s}
                  className="focusable grid h-8 w-8 place-items-center rounded-[8px] border border-line/12 text-ink-3 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  <PlatformGlyph platform={s} className="h-[13px] w-[13px]" />
                </a>
              ))}
            </div>
          </div>

          {/* Clean Navigation & Cal.com Demo Action */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="focusable text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => openBookingModal()}
              className="btn btn-outline btn-md focusable !rounded-full shrink-0"
            >
              Book a demo
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-line/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[12.5px] text-ink-3">
            <span>© {new Date().getFullYear()} PostOS. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-ink-3/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems normal
            </span>
          </div>
          <div className="flex items-center gap-5 text-[12.5px] text-ink-3">
            {["Privacy", "Terms", "Security"].map((l) => (
              <a
                key={l}
                href="#top"
                className="focusable transition-colors hover:text-ink"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </Shell>
    </footer>
  );
}
