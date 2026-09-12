import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          2: "rgb(var(--ink-2) / <alpha-value>)",
          3: "rgb(var(--ink-3) / <alpha-value>)",
        },
        paper: "rgb(var(--paper) / <alpha-value>)",
        raised: "rgb(var(--raised) / <alpha-value>)",
        sunken: "rgb(var(--sunken) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          soft: "rgb(var(--accent-soft) / <alpha-value>)",
          ink: "rgb(var(--accent-ink) / <alpha-value>)",
        },
        ok: "rgb(var(--ok) / <alpha-value>)",
        edge: "rgb(var(--edge) / <alpha-value>)",
        violet: "rgb(var(--band-violet) / <alpha-value>)",
        cream: "rgb(var(--band-cream) / <alpha-value>)",
        peach: "rgb(var(--peach) / <alpha-value>)",
        mint: "rgb(var(--mint) / <alpha-value>)",
        "on-violet": "rgb(var(--on-violet) / <alpha-value>)",
        warn: "rgb(var(--warn) / <alpha-value>)",
      },
      maxWidth: {
        shell: "1296px",
      },
      keyframes: {
        marquee: {
          from: { transform: "translate3d(0,0,0)" },
          to: { transform: "translate3d(-50%,0,0)" },
        },
        caret: {
          "0%,49%": { opacity: "1" },
          "50%,100%": { opacity: "0" },
        },
        ping2: {
          "0%": { transform: "scale(1)", opacity: "0.5" },
          "80%,100%": { transform: "scale(2)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        caret: "caret 1.1s steps(1) infinite",
        ping2: "ping2 2.4s cubic-bezier(0,0,0.2,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
