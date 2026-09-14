# PostOS — landing page

The AI social media operating system. Next.js 14 (App Router) · Tailwind · GSAP.

```bash
npm run dev      # http://localhost:3000
npm run build && npm start
```

## The idea

The page is one product story, not fourteen sections. A single campaign is
created in the hero and then followed all the way through the system:

```
IDEA → CREATE → ADAPT → PLAN → SHIP → ANALYZE → GROW → NEXT IDEA ↺
```

Two rules make that hold together:

1. **One campaign object.** `lib/campaign.ts` holds the brief, the five posts,
   the month, the insights and what the loop learned. Every section imports
   from it — no section invents its own numbers. The Instagram carousel written
   in the hero is the same one adapted in Adapt, placed in Plan, queued and
   shipped in Ship, and measured in Analyze. Ship is one section on purpose —
   the queue and the publishing view are two tabs of one window, not two
   near-identical chapters.

2. **One workflow state.** `lib/workflow.tsx` derives the current stage from
   scroll position on rAF and only commits to React when the stage changes, so
   scrolling never causes a render storm. The hero's stage strip and the left
   `StepRail` read it (with a slim bottom pill below `2xl`); both hide
   themselves outside the story via `inStory`. Nothing keeps competing
   animation state.

## Layout

- `app/` — layout, tokens (`globals.css`), page composition.
- `components/site/` — nav, footer, stage strip + left step rail.
- `components/ui/` — icons, platform marks, primitives, `Chapter`, and
  `band.tsx` (`Band` full-bleed colour sections joined by `Wave` / `Zigzag`
  dividers).
- `components/app/` — the product surfaces (`dashboard.tsx` is the hero demo,
  `ui.tsx` the window chrome, media and cards).
- `components/sections/` — one file per chapter.
- `lib/gsap.ts` — the only place animations are created.

## Imagery

`lib/imagery.ts` maps a seed to one of eighteen fixed Unsplash photo ids, and
`<Media photo />` renders it. The ids are pinned, not random: a reshuffle on
every render would make the scroll animations look broken. The flat tinted
stand-in still renders underneath, so a card never flashes empty while the
photo loads.

## Design tokens

Everything comes from CSS custom properties on `:root` / `.dark`: surfaces
(`--paper`, `--raised`, `--sunken`), text (`--ink`, `--ink-2`, `--ink-3`),
hairlines (`--line`) and a **single accent** (`--accent`). Change the accent and
the whole page follows. Gradients are deliberate and rare — the logo, and one
soft glow behind the closing CTA.

On top of the tokens sits a chunky layer: `--edge` (border colour) drives `.slab`
and `.window` — 2px borders with hard offset shadows, no blur — plus `.badge`,
`.btn-primary` (peach) and the band colours (`--band-violet`, `--band-cream`,
`--band-dark`). Sections sit in colour bands; a `Wave` at the bottom of each band
is filled with the *next* band's colour; the last seam, above the CTA, is a
`Zigzag` instead.

Display type is Bricolage Grotesque (`.display`, `.display-md`), body is Inter,
run logs are JetBrains Mono, annotations are Caveat.

## Animation rules

- Scrolling is smoothed by **Lenis**, started once in `WorkflowProvider` via
  `startSmoothScroll()`. It runs on GSAP's ticker (one rAF, never two) and calls
  `ScrollTrigger.update` on every interpolated step — that interpolation is what
  makes scrubbed timelines feel continuous instead of steppy. It opts out
  entirely under `prefers-reduced-motion`, and exposes `window.lenis` so the
  screenshot scripts can jump without being corrected back on the next frame.
- Scrubbed properties are transforms (`scaleY`, `x`/`y`, `scale`), never `height`
  or `width` — a layout pass per frame is what jank is made of.
- Line charts (`components/app/charts.tsx`) draw with a clip-path wipe, not
  `strokeDashoffset`. They are drawn in a 0–100 viewBox with
  `preserveAspectRatio="none"` so they fit any box, and in that squashed space a
  `pathLength`-normalised dash comes out as a broken pattern.
- Anything revealed by scroll that can also be **re-parented** by an interaction
  (the calendar chips) is revealed by CSS from React state, never by tweening the
  node. A dropped chip re-mounts in its new cell, and a fresh node would come
  back with the tween's starting `opacity: 0` — the post you just moved would
  vanish.
- All animation lives inside `useGsap(...)`, which scopes it to the section and
  reverts on unmount.
- Pinning is desktop-only via `gsap.matchMedia(DESKTOP)`. Small screens get
  plain in-view reveals, so nothing is ever pinned into a clipped box.
- `useGsap` debounces one `ScrollTrigger.refresh()` per mount burst. Without
  it, every trigger created before a pinned section has a stale start position
  and can fire at the wrong offset — or never.
- Entrances are opt-in with `data-reveal` / `data-reveal-group`;
  `data-float="0.5"` adds parallax; `data-copy` gets the chapter exit fade.
- `prefers-reduced-motion` drops the `js` class at boot, so content renders in
  its final state and the hero demo plays instantly.

## Dev scripts

```bash
node scripts/check-layout.mjs      # overflow / nav stability / chapters, at 7 widths
node scripts/shots-light.mjs 0 0.5 1
node scripts/shots-dark.mjs 0 0.5
node scripts/shots-mobile.mjs 0 0.5
```

They drive local Chrome via puppeteer-core against `next start -p 3947`
(or set `URL=`). Build with the server **stopped** — starting `next start`
while a build is replacing `.next` serves a stale manifest and 500s the CSS.

Run build → start → scripts as **one** shell command. A `next dev` anywhere
(an editor task, another terminal) rewrites `.next` in place and deletes
`BUILD_ID`, after which `next start` reports "no production build" and every
404 500s. `ls .next/BUILD_ID` is the quick sanity check.

## Automatic PR AI review

The repository includes `/home/runner/work/postos/postos/.github/workflows/ai-code-review.yml`, which runs on
`pull_request` `opened`, `synchronize`, and `reopened` events.

- It skips draft pull requests.
- It uses least-privilege permissions (`contents: read`, `pull-requests: write`,
  `checks: write`).
- It ignores generated artifacts (`.next/**`, `**/*.tsbuildinfo`) and excludes
  non-code paths from review.

### Required secret

Set `OPENAI_API_KEY` in repository secrets before enabling branch protection for
this check, or the workflow will fail by design.

### Branch protection

In GitHub repository settings, add a branch protection rule for your target
branch (for example `main`) and require the `AI PR Code Review` status check to
pass before merge.
