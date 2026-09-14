import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Inter,
  JetBrains_Mono,
  Caveat,
} from "next/font/google";
import "./globals.css";
import { PostHogProvider } from "@/components/PostHogProvider";
import { BookingProvider } from "@/lib/booking";
import { CalBookingModal } from "@/components/booking/cal-booking-modal";

const sans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

/** Display face. Tight, high-contrast, a little characterful. */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "PostOS — the AI social media operating system",
  description:
    "PostOS turns one idea into platform-ready content, plans the month, publishes everywhere and learns what works — automatically.",
  openGraph: {
    title: "PostOS — one idea. Every platform. Zero busywork.",
    description:
      "The AI-native social media operating system for startups, brands and marketing teams.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0d" },
  ],
};

/** Sets the theme and the `js` flag before first paint (no flash, no FOUC). */
const boot = `(function(){try{var s=localStorage.getItem("postos-theme");var d=s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches;var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";if(!matchMedia("(prefers-reduced-motion: reduce)").matches)r.classList.add("js");}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <PostHogProvider>
          <BookingProvider>
            {children}
            <CalBookingModal />
          </BookingProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
