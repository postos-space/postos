"use client";

import { useEffect, useState } from "react";
import { Logo, Icon } from "@/components/ui/icons";
import { Shell } from "@/components/ui/primitives";
import { ThemeToggle } from "./theme-toggle";
import { useBookingModal } from "@/lib/booking";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Product", href: "#agent" },
  { label: "How it works", href: "#create" },
  { label: "Analytics", href: "#learn" },
  { label: "Pricing", href: "#get-started" },
];

export function Nav() {
  const { openBookingModal } = useBookingModal();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the page while the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
      {/* A floating pill with a real edge. Its width never changes on scroll,
          so nothing shifts horizontally. */}
      <Shell>
        <div
          className={cn(
            "flex h-14 items-center justify-between gap-4 rounded-full border-2 border-edge/[0.9] bg-raised px-3 transition-shadow duration-300 sm:px-4",
            solid
              ? "shadow-[4px_4px_0_0_rgb(var(--edge)/var(--edge-a))]"
              : "shadow-[2px_2px_0_0_rgb(var(--edge)/var(--edge-a))]",
          )}
        >
          <a href="#top" className="focusable flex shrink-0 items-center gap-2">
            <Logo className="h-[26px] w-[26px]" />
            <span className="text-[17px] font-extrabold tracking-tight">
              PostOS
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="focusable rounded-full px-3 py-2 text-[14px] font-semibold text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden !rounded-full sm:grid" />
            <button
              type="button"
              onClick={() => openBookingModal()}
              className="btn btn-outline btn-md focusable hidden !rounded-full sm:inline-flex"
            >
              Book a demo
            </button>
            <button
              type="button"
              onClick={() => openBookingModal()}
              className="btn btn-primary btn-md focusable !rounded-full"
            >
              Start free
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="focusable grid h-9 w-9 place-items-center rounded-full border-2 border-edge/[0.9] text-ink sm:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden
              >
                {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
        </div>
      </Shell>

      {/* mobile sheet */}
      <Shell>
        <div
          className={cn(
            "mt-2 overflow-hidden rounded-3xl border-2 border-edge/[0.9] bg-raised transition-[max-height,opacity] duration-300 sm:hidden",
            open
              ? "max-h-[80vh] opacity-100 shadow-[4px_4px_0_0_rgb(var(--edge)/var(--edge-a))]"
              : "max-h-0 border-transparent opacity-0",
          )}
        >
          <div className="p-4">
          <nav className="flex flex-col">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="focusable border-b border-line/8 py-3 text-[15px] font-medium text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openBookingModal();
              }}
              className="btn btn-primary btn-lg focusable w-full"
            >
              Start free
              <Icon name="arrow-right" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openBookingModal();
              }}
              className="btn btn-outline btn-lg focusable w-full"
            >
              Book a demo
            </button>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[13px] text-ink-3">Appearance</span>
              <ThemeToggle />
            </div>
          </div>
          </div>
        </div>
      </Shell>
    </header>
  );
}
