"use client";

import { useEffect, useRef, useState } from "react";
import { useBookingModal } from "@/lib/booking";
import { Pill } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import posthog from "posthog-js";
import { isPostHogEnabled } from "@/components/PostHogProvider";

function getUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const searchParams = new URLSearchParams(window.location.search);
  const utmKeys = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ] as const;
  const utmRecord: Record<string, string> = {};
  for (const key of utmKeys) {
    const val = searchParams.get(key);
    if (val) {
      utmRecord[key] = val;
    }
  }
  return utmRecord;
}

export function CalBookingModal() {
  const { isOpen, prefillEmail, closeBookingModal } = useBookingModal();
  const [hasOpened, setHasOpened] = useState(false);
  const [CalComponent, setCalComponent] =
    useState<(typeof import("@calcom/embed-react"))["default"]>();
  const [isDark, setIsDark] = useState(false);
  const [utmParams, setUtmParams] = useState<Record<string, string>>({});
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const calModulePromiseRef =
    useRef<Promise<typeof import("@calcom/embed-react")> | null>(null);

  // Lazy load embed on first open
  useEffect(() => {
    if (isOpen && !hasOpened) {
      (async () => {
        if (!calModulePromiseRef.current) {
          calModulePromiseRef.current = import("@calcom/embed-react");
        }
        const calModule = await calModulePromiseRef.current;
        setCalComponent(() => calModule.default);
        setHasOpened(true);
        setUtmParams(getUtmParams());
      })();
    }
  }, [isOpen, hasOpened]);

  // Track analytics on open
  useEffect(() => {
    if (isOpen && isPostHogEnabled) {
      posthog.capture("demo_modal_opened");
    }
  }, [isOpen, prefillEmail]);

  // Track light/dark mode and update Cal.com UI
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkDark = () => {
      const dark = document.documentElement.classList.contains("dark");
      setIsDark(dark);
      return dark;
    };

    checkDark();

    const observer = new MutationObserver(() => {
      const dark = checkDark();
      (async () => {
        try {
          if (!calModulePromiseRef.current) {
            calModulePromiseRef.current = import("@calcom/embed-react");
          }
          const calModule = await calModulePromiseRef.current;
          const cal = await calModule.getCalApi({ namespace: "30min" });
          cal("ui", {
            theme: dark ? "dark" : "light",
            styles: {
              branding: {
                brandColor: dark ? "#8d80ff" : "#5847f5",
              },
            },
            hideEventTypeDetails: false,
            layout: "month_view",
          });
        } catch {
          // Embed may still be initializing
        }
      })();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Initialize Cal API configurations and event listeners
  useEffect(() => {
    if (!hasOpened) return;

    (async () => {
      try {
        if (!calModulePromiseRef.current) {
          calModulePromiseRef.current = import("@calcom/embed-react");
        }
        const calModule = await calModulePromiseRef.current;
        const cal = await calModule.getCalApi({ namespace: "30min" });
        const dark = document.documentElement.classList.contains("dark");

        cal("ui", {
          theme: dark ? "dark" : "light",
          styles: {
            branding: {
              brandColor: dark ? "#8d80ff" : "#5847f5",
            },
          },
          hideEventTypeDetails: false,
          layout: "month_view",
        });

        // Listen for booking success event
        cal("on", {
          action: "bookingSuccessfulV2",
          callback: (event: unknown) => {
            if (typeof window !== "undefined") {
              const detail =
                typeof event === "object" && event !== null && "detail" in event
                  ? (event as { detail: unknown }).detail
                  : event;
              if (isPostHogEnabled) {
                posthog.capture("demo_booking_successful");
              }
              window.dispatchEvent(
                new CustomEvent("postos:booking-successful", { detail }),
              );
            }
          },
        });
      } catch (err) {
        console.warn("Failed to initialize Cal.com API:", err);
      }
    })();
  }, [hasOpened]);

  // Keep focus constrained inside the dialog while open
  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const selector =
      'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(selector),
      ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex >= 0);

      if (focusableElements.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!activeElement || activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else if (activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Manage body scroll and Lenis smoothly when open/closed
  useEffect(() => {
    if (typeof window === "undefined") return;

    const win = window as unknown as {
      lenis?: { stop: () => void; start: () => void };
    };
    let focusTimeout: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement | null;

      win.lenis?.stop();
      document.body.style.overflow = "hidden";
      document.documentElement.classList.add("lenis-stopped");

      focusTimeout = setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 50);
    } else {
      win.lenis?.start();
      document.body.style.overflow = "";
      document.documentElement.classList.remove("lenis-stopped");

      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    }

    return () => {
      if (focusTimeout) {
        clearTimeout(focusTimeout);
      }
      win.lenis?.start();
      document.body.style.overflow = "";
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeBookingModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeBookingModal]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={cn("fixed inset-0 z-[100] transition-opacity duration-200")}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/65 backdrop-blur-sm transition-opacity"
        onClick={closeBookingModal}
        aria-hidden="true"
      />

      {/* Centered Modal Container */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-hidden">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          aria-describedby="booking-modal-desc"
          tabIndex={-1}
          data-lenis-prevent="true"
          className={cn(
            "relative flex flex-col w-full max-w-[1020px] max-h-[94vh] sm:max-h-[90vh]",
            "rounded-2xl sm:rounded-3xl border-2 border-edge/[0.9] bg-raised",
            "shadow-[6px_6px_0_0_rgb(var(--edge)/var(--edge-a))] sm:shadow-[8px_8px_0_0_rgb(var(--edge)/var(--edge-a))]",
            "overflow-hidden transition-all duration-200",
            isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0",
          )}
        >
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-edge/[0.9] bg-paper px-4 py-3.5 sm:px-6 sm:py-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Pill tone="accent">Talk to us</Pill>
                <span className="text-[12px] font-medium text-ink-3">
                  30-min walkthrough
                </span>
              </div>
              <h2
                id="booking-modal-title"
                className="mt-1.5 text-[18px] sm:text-[22px] font-bold tracking-tight text-ink font-display"
              >
                Book a PostOS Demo
              </h2>
              <p
                id="booking-modal-desc"
                className="text-[12.5px] sm:text-[13.5px] text-ink-2 mt-0.5 line-clamp-1 sm:line-clamp-none"
              >
                Pick a time that works best for you. We&apos;ll walk through PostOS on your own brand.
              </p>
            </div>

            {/* Accessible Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeBookingModal}
              aria-label="Close booking modal"
              className="focusable grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-edge/[0.9] bg-raised text-ink transition-all hover:bg-ink/[0.06] hover:scale-105 active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          {/* Cal.com Embed Content Area */}
          <div
            data-lenis-prevent="true"
            className="w-full flex-1 min-h-[520px] sm:min-h-[580px] md:min-h-[640px] overflow-y-auto overscroll-contain bg-raised"
          >
            {hasOpened && CalComponent && (
              <CalComponent
                namespace="30min"
                calLink="postos-boj5jc/30min"
                style={{ width: "100%", height: "100%", overflow: "scroll" }}
                config={{
                  layout: "month_view",
                  useSlotsViewOnSmallScreen: "true",
                  theme: isDark ? "dark" : "light",
                  ...(prefillEmail ? { email: prefillEmail } : {}),
                  ...utmParams,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
