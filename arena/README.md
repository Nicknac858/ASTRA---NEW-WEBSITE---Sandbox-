# Higher Rank — The Arena

A native-scroll tour through a real-time esports venue for Higher Rank’s 2027 consulting and marketing site. The five shots cover arrival, web design, marketing, live events and contact. The complete written site works with JavaScript or WebGL unavailable.

## Run locally

Use Node 22.12 or newer and run the following in `arena/`.

```sh
npm ci
npm run dev
```

`npm run build` creates `dist/` for a static host. `npm run preview` serves that production build locally. `npm run build:single` creates a self-contained `dist-single/index.html` that opens directly from disk. A new static host could serve `dist/` as its document root. No hosting credentials are required for local review.

## Edit the experience

| File | Responsibility |
| --- | --- |
| `index.html`, `src/style.css` | Content, real section links, contact email, typography, native mobile and fallback layouts. |
| `src/choreography.js` | Desktop and portrait cameras, the lighting sequence, screen paths and springs. |
| `src/arena.js`, `src/materials.js`, `src/reflection.js` | Arena geometry, emblem, lights, crowd, filtered LED walls and reflected stage. |
| `src/glass.js` | Bevelled glass, inset image, refraction, light-pipe edge and optional quarter-resolution backdrop pass. |
| `src/media/` | Three 16:9 service inserts. The architectural website and headphone campaign are original concept illustrations. The rehearsal is a capture of this simulated venue. All are labelled placeholders. |
| `src/plates/` | Five real scene views in wide and portrait formats. To regenerate, capture the deterministic renderer with `plates: true` and hide the UI with `?poster`. |
| `src/main.js`, `src/quality.js` | Renderer lifecycle, motion preference, composition, device profiles, diagnostics and resolution governor. |

The camera follows actual section positions. The tabs and scroll wheel use native browser navigation. The desktop and portrait shots have independent lens and target settings. The full profile frosts the backdrop behind the glass. Light and low profiles retain the inset image, edge light and sheen and omit the backdrop-blur pass. The light profile also removes CSS backdrop filters and reduces the reflection, crowd and lighting costs.

The still edition uses the same contact action, content, service artwork and venue. The system’s reduced-motion preference turns off animation, holds the camera between discrete shots and keeps glass changes in place. At rest, the still edition and reduced-motion mode render on demand. The original handoff poster remains in `src/poster.jpg` for comparison.

## Review and diagnostics

| Option | What to inspect |
| --- | --- |
| `#services`, `#marketing`, `#events`, `#contact` | Direct chapter navigation and browser history. |
| `#stats` | Frame rate, drawing resolution, quality profile, renderer name and build timestamp during live rendering. |
| `#bench` | On-device comparisons of rendering costs at the opening camera. |
| `?q=low`, `?q=mid`, `?q=high`, `?q=light` | Select a quality budget. |
| `?nogl`, `?reduced` | Force the still layout or reduced motion. |
| `?test` | Deterministic WebGL capture. `window.__hr.renderAt({T: 2, time: 12, elapsed: 12, frames: 2})` draws Marketing. `window.__hr.liveGlassBlur` reports the actual blur-pass choice. |
| `?force` | Allow live rendering on a detected software GPU for review. |

For capture with Python Playwright, run `python tools/shoot.py dist /tmp/arena-shots both 0,1,2,3,4`. Set `CHROME_PATH` to select a Chromium executable. The generated shots validate software rendering. A frame-rate claim for a particular laptop or phone requires a run on that hardware.

The [review notes](REVIEW.md) cover the supplied version and the changes at each checkpoint.
