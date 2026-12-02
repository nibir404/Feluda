# Feluda — marketing site v2

The marketing site for **Feluda**, Puku's AI code reviewer and agentic pentester.
Every page is a 1:1 build of the Paper file **Marketing site 2.0**, using the Puku design system, with an interaction layer on top.

## Stack

| | |
|---|---|
| Framework | Next.js (App Router, static export) · React 19 · TypeScript |
| Styling | Tailwind CSS v4 + Puku DS tokens (`app/globals.css`) |
| Motion | GSAP + ScrollTrigger, Lenis smooth scroll, Motion (Framer Motion) |
| 3D | three.js via @react-three/fiber |
| Fonts | Matter (local), IBM Plex Mono and Doto (Google Fonts) |

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to out/ (copied to dist/)
```

## Pages

| Route | Page |
|---|---|
| `/` | Home (signed out / signed in) |
| `/review` | Review |
| `/attack` | Attack |
| `/how-it-works` | How it works |
| `/pricing` | Pricing |
| `/feluda-1-0` | Feluda 1.0 model |
| `/changelog` | Changelog (+ `/changelog/rss.xml`) |
| `/roadmap` | Roadmap |
| `/about` | About & Security |
| `/docs` | Docs (no site header, “← Website” back link; signed out / signed in) |

**Signed-in preview:** add `?session=in` to any URL; `?session=out` switches back. The flag is a local hint only. Real auth lives in the Puku app.

## How it is built

```
.paper-src/            JSX exported from Paper + convert.py
components/v2/pages/   Generated page components (do not hand-edit)
components/v2/         Shared + interactive pieces
  SiteNav.tsx          Smart pill nav (active pill + glow, More menu, account menu)
  SiteFooter.tsx       Shared footer
  Fit.tsx              Renders the 1440px artboard and scales it to the viewport
  Interactions.tsx     Lenis + GSAP interaction engine (see below)
  Mounts.tsx           Mounts React islands into the Paper markup
  CasePlayer.tsx       “Watch Feluda close a case” product film
  ServerScene.tsx      three.js GPU server for Feluda 1.0
lib/session.ts         Signed-in hint
```

### Regenerating pages from Paper

1. Export an artboard's JSX from Paper into `.paper-src/<page>.jsx`.
2. Run `python3 .paper-src/convert.py`.

The converter strips the per-page nav (the shared `SiteNav` replaces it), swaps in `SiteFooter`, points image URLs at `public/paper/` and turns labelled buttons into real links. It also tags interactive parts with `data-fx` attributes, which the interaction layer uses.

### Interaction layer

`Interactions.tsx` attaches behaviour to the generated markup without changing its look:

- Lenis smooth scroll, synced with ScrollTrigger
- Section reveals; the top tab strip jumps to each section and tracks the scroll position
- Dot-matrix (Doto) numbers count up or scramble when they scroll into view, and again on hover
- Platform screens tilt in 3D, with a light sheen that follows the cursor and a scroll-scrubbed reveal
- Finding labels float and follow the cursor
- Halftone cards lift on hover and their dot art drifts
- Diagrams and maps: dashed links flow, nodes pop in and react on hover, outlines draw in
- Segmented controls and selectable cards (`data-fx="seg"`): click or use the arrow keys to select
- Terminals print line by line; status dots breathe; Copy buttons copy to the clipboard

Islands:

- **CasePlayer:** a 48-second coded film of a full case, from PR opened to fix verified. It has play/pause, scrubbing, chapters and captions. Keys: Space or K to play/pause, ← → to seek 5s, Esc to close.
- **ServerScene:** 8-GPU server. LEDs blink and packets flow while idle. Hovering a GPU lifts it out and updates the readouts. “Run a case” lights the cores wave by wave.

All motion respects `prefers-reduced-motion`.

## Notes

- Button links point to puku.sh paths (`/login`, `/feluda`, `/upgrade?plan=team`), which need confirming.
- The layout is desktop-first: the 1440px canvas scales down on smaller screens instead of reflowing.
