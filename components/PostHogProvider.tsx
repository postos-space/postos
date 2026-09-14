"use client";

import posthog from "posthog-js";

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
export const isPostHogEnabled = Boolean(posthogKey && posthogHost);

const missingPostHogVariable = !posthogKey
  ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
  : !posthogHost
    ? "NEXT_PUBLIC_POSTHOG_HOST"
    : null;

if (!posthogKey || !posthogHost) {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      `${missingPostHogVariable} variable required by PostHog; events remain disabled until it is configured`,
    );
  }
} else {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    defaults: "2026-05-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  return children;
}
