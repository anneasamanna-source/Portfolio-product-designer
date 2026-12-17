# Anneasa Manna — Kathputli story + portfolio (final merge)

Next.js 15 · React 19 · TypeScript · GSAP/ScrollTrigger · her portfolio (Space Grotesk / Instrument Serif)

    npm install
    npm run dev        # http://localhost:3000
    npm run build      # static export in ./out  (host anywhere)

## How it flows
1. **Opening** → Begin (with or without sound).
2. **Story**: the nine clips play back to back, music underneath. Pause/Play, scene dots, arrow keys, Skip story.
3. **Curtains** open on her portfolio hero. Her nav, cursor, stickers and every section follow.
4. **Replay story** is in her nav, the mobile menu and the footer.

## Where things live
| What | Where |
|---|---|
| Story clips / order | `lib/story.ts`, `public/video/` (re-encode with `scripts/encode-videos.sh`) |
| Music + future narration | `content/audio.config.ts`, `public/audio/` |
| Story engine (clip chaining, curtains) | `components/Stage.tsx` |
| **Her portfolio** (unchanged logic) | markup `components/folio-markup.ts` · styles `app/folio.css` (scoped under `.am`) · projects `public/portfolio.js` (top of file) · TVAK + wedding `public/collections-data.js` |
| Her media | `public/media/` |

## Theme (app/theme.css)
Presentation only; her data, projects, images and scripts are unchanged. Lal-paar nav border · kantha running-stitch dividers · lotus alpona ornaments · alpona mandalas · green-shuttered Kolkata windows (hero portrait + every project card open as they scroll in) · gold-fringed curtain valances · Howrah Bridge over the footer · Bengali numerals and greeting. Art lives in `public/art/`. The book cover is `public/media/human-over-product-cover.png` (swap in a higher-resolution file for sharper print on retina screens).

## Cursor, stickers, type
- The cursor is an alpona (`public/art/alpona-cursor.svg`, original artwork); it grows over links. Sized in `public/portfolio.js` (46px / 72px).
- `public/sticker-lanes.js` keeps the sticker characters off the text: each stays in its corner if free, otherwise slides to the nearest free spot (re-checked on resize).
- The outlined TVAK heading uses a static font on purpose: variable fonts have overlapping contours that a text-stroke exposes.

## Recognition section
Ten photos in `public/media/recognition/` (WebP, 1800px max). Titles/captions live in the markup (`components/folio-markup.ts`, section `#recognition`). Photos open in her lightbox; `public/recognition.js` handles that and the gentle scroll drift. Layout is a scattered, taped-print board on desktop and a staggered column on phones.

## Notes on the merge
- Her loading screen is removed: the story is the opener.
- Her CSS is scoped under `.am` so it cannot touch the story, and vice-versa. Her light/dark (OS) theme is kept.
- `scroll-behavior: smooth` was dropped (it fights GSAP); anchor links scroll through GSAP instead.
- Hero text gets horizontal padding it did not have before (its `<header>` carried a stray `section` attribute).
