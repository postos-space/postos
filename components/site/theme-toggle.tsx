"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setReady(true);
  }, []);

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      const root = document.documentElement;
      root.classList.toggle("dark", next);
      root.style.colorScheme = next ? "dark" : "light";
      try {
        localStorage.setItem("postos-theme", next ? "dark" : "light");
      } catch {
        /* private mode — the choice just won't persist */
      }
      return next;
    });
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={ready ? `Switch to ${dark ? "light" : "dark"} theme` : "Switch theme"}
      className={cn(
        "focusable grid h-9 w-9 place-items-center rounded-[10px] border-2 border-edge/[0.9] text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[17px] w-[17px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        aria-hidden
      >
        {dark ? (
          <path d="M20.4 14.5A8.5 8.5 0 1 1 9.5 3.6a7 7 0 0 0 10.9 10.9Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4.1" />
            <path d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.4 5.4 6.9 6.9M17.1 17.1l1.5 1.5M18.6 5.4 17.1 6.9M6.9 17.1 5.4 18.6" />
          </>
        )}
      </svg>
    </button>
  );
}
