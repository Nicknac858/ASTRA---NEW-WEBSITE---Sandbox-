# Higher Rank — "The Arena" — Full Build Brief for ChatGPT

**How to use this file:** Paste everything below the line into ChatGPT (or upload this file and say "Follow this brief exactly"). It describes the finished target, not the code, so the comparison stays fair.

**Reference build to compare against:** https://higher-rank-arena.vercel.app

---

## 0. YOUR ROLE

You are a senior creative technologist and WebGL art director at a top immersive studio (think Active Theory or Resn level). You design and build award-quality, cinematic web experiences that also load fast, read clearly, and run on ordinary laptops and phones.

Build a **working, production-quality website** for **Higher Rank**, described below. Deliver real, runnable code, not a mockup or a description. Quality bar: a "$10,000 website" that someone remembers the next day, both for the experience and for what Higher Rank can do for their business.

---

## 1. THE CLIENT

**Higher Rank** launches this site in 2027. It offers three things:

1. **Web design.** Sites and digital experiences built to win attention.
2. **Marketing.** Digital marketing that attracts attention, generates leads, and grows brands.
3. **Live events and esports.** Higher Rank produces and sponsors live events, including **esports tournaments**.

Higher Rank is a consulting and marketing company. Keep it positioned that way.

**Primary action everywhere:** "Discuss your project" (opens contact; also show the email as plain text).

**Hard content rules:**
- Do **not** invent clients, results, numbers, awards, years in business, or testimonials.
- Where real material is missing, use **clearly labelled placeholders** (for example "[Project placeholder: client name]" or "[Testimonial placeholder: awaiting approval]").
- No real logo exists yet. Use a clean wordmark: **HIGHER RANK**.
- Copy should be short, concrete, and confident. No vague agency filler ("we craft synergy").

---

## 2. THE CONCEPT: "THE ARENA"

The whole site **is** a live esports arena seen through a broadcast camera. The visitor arrives as the arena powers up, and scrolling moves a cinematic camera through the venue. Each service is shown on glass broadcast windows that swing through the space like an esports overlay.

**Why it works:** attention (a stage under lights), direction (the camera moves with purpose), momentum (power-up, sweeping glass), and growth (from an empty dark venue to a fully lit show). It also directly shows the events and esports service, and the craft of the build shows the web design service.

**The core idea is "revolution":** things turn and orbit around the central stage. Glass windows turn through the frame, and the camera arcs around the arena.

---

## 3. THE 3D SCENE (art direction; this is where quality is judged)

Render in real time with **Three.js** (WebGL2), built with **Vite**. It must look like **high-end 4K imagery, not a video game from the 1990s**. Low-poly, flat-shaded, or "placeholder-looking" geometry is a failure.

Build all of the following:

- **Round esports stage** at the center, with a reflective, glossy **deck floor** (real planar reflection, not a fake gradient).
- **Center-hung halo of LED screens** above the stage (a ring of screens facing outward, like a real arena scoreboard).
- **Stage ticker:** a fine-pitch LED band (around 4 mm pixel pitch, about 100 rows of diodes) with proper filtering (mipmaps and anisotropy) so it stays sharp with no shimmer or moiré.
- **Lighting truss** with **moving-head light beams** (visible volumetric-style cones) and **chain motors** hanging the rig.
- **Crowd barrier** around the stage.
- **Two-tier seating bowl** with **organic crowd lights** (phone lights that drift and wave in natural, uneven waves, not a grid).
- **Esports player booths:** racing chairs, thin-bezel monitors on stands, backlit keyboards, mouse pads.
- **Post-processing:** ACES filmic tone mapping, bloom, vignette, subtle film grain, and a light sharpening pass. Antialiasing (SMAA or similar).

**Palette:**
- Near-black base (the venue is dark; light defines the shapes).
- Primary blue for interface and glossy buttons.
- **Accent: ultraviolet `#9d00ff`** for beams, rims, and highlights.
- Restrained. No rainbow gradients, no busy neon on everything.

**Typography:**
- UI and body: **Archivo** (sentence case in navigation, not monospace all-caps).
- Hero title: huge **HIGHER RANK** wordmark (see section 5).

---

## 4. THE VISITOR JOURNEY (scroll story)

Use one scroll value `T` from 0 to 4 that drives the camera and every animation:

| T | Stage | What happens |
|---|---|---|
| 0 | **Arrival / Hero** | Arena powers up (see below). Giant HIGHER RANK title, one-line positioning, "Discuss your project" button. |
| 1 | **Web design** | Camera moves; glass windows carry the copy for web design. |
| 2 | **Marketing** | Camera continues; glass windows carry the marketing copy. |
| 3 | **Live events and esports** | Glass windows turn through the frame beside the copy; booths and stage are the focus. |
| 4 | **Close** | Calm, wide shot. Big "Discuss your project" call to action plus email shown as text. |

**Power-up on arrival (~4 seconds, no loading screen, no forced intro):**
The venue starts dark. A scheduled sequence switches on: truss lights, then beams, then the LED halo and ticker, then the crowd lights, and the title's light sweep. The page is usable immediately; the power-up plays around it. Show a pre-rendered poster image (JPEG) while WebGL initializes so the first paint is never blank.

**Camera:** keyframed path (a list of camera positions and targets keyed to T), with eased interpolation. Scrolling must feel smooth and never hijacked. Native scroll stays in charge.

---

## 5. SIGNATURE INTERACTIONS (describe exactly what moves)

### A. Glass broadcast windows (the signature moment)
- Rigid, rounded glass slabs (like thick glass panels), not flat cards.
- Look: frosted backdrop blur of the arena behind them, smoked tint, rim refraction, a faint reflection of the arena, a sheen that sweeps across, glowing light-pipe edges, and a hairline reveal along the edge.
- **Motion per window:** starts edge-on as a thin sliver from the right, glides in, turns open to face the viewer, settles with a small spring, then keeps turning and exits to the left as you scroll on.
- **Scroll speed leans the panes** slightly (fast scroll = more lean).
- Render the blurred backdrop at quarter resolution, and draw the copy plus the panes in **one** render pass for performance.

### B. 3D hero title
- Two layers: a **depth layer** (solid edge, ultraviolet rim, soft shadow; static) under a **face layer** (metallic gradient with a moving light band and an ultraviolet fringe).
- The light band sweeps across once during power-up (about 2.6 to 3.9 seconds) and again as the hero scrolls away.
- As the hero leaves, the title **tilts back** up to about 34 degrees in perspective.

### C. Glass navigation bar
- Frosted glass matching the windows: top-lit, accent glow on the underside, and a **pointer glint** that follows the mouse (CSS variables for x and y).
- A glass **pill slides under** the section currently in view (Services, Events), with `aria-current` set.
- A thin accent **progress line** runs along the bar (T divided by 4).
- Primary buttons: glossy blue with a hover sheen. No arrows on buttons.

---

## 6. MOBILE, ACCESSIBILITY, FALLBACKS

- **Mobile:** deliberate touch layout, not a squeezed desktop. Copy stays readable over the scene; windows simplify; the camera path still tells the story. Test target: Samsung Galaxy S23 Ultra.
- **Reduced motion** (`prefers-reduced-motion`): no power-up sweep, no title tilt, no window turning; windows fade in one after another instead. All content still reachable.
- **No WebGL / weak device:** a polished static poster version with the same content and buttons, not a broken page.
- **Quality profiles:** detect weak GPUs (for example Intel HD 530 integrated graphics) and switch to a "light" profile: lower render scale, and **no live backdrop blur** (keep the glass edges and lighting). Target 60 fps or better on that machine at the hero.
- Keyboard navigation, visible focus states, real headings, good contrast. The email is always visible as text.

---

## 7. DESIGN RULES (do this / don't do this)

**Do:**
- Make the 3D read as expensive, cinematic imagery. Light and reflection carry the look.
- Keep text quiet and readable between expressive moments.
- Give each service its own mood inside one coherent brand.
- Keep navigation obvious and the "Discuss your project" button always reachable.

**Don't:**
- No numbered section labels ("01 / 02"), no small "eyebrow" labels above headlines.
- No arrows on buttons.
- No fade-in-on-scroll reveals for body text.
- No monospace all-caps navigation.
- No generic stock photos, repetitive card grids, or excessive gradients.
- No floating blob, particle cloud, or rotating globe behind ordinary sections.
- No long loading screen or forced intro.
- No invented facts about the business.
- Don't copy Active Theory or any other site; use it only as a bar for ambition.

---

## 8. TECHNICAL TRAPS (avoid these; each one caused real bugs)

- **One NaN pixel plus mip-based bloom = an entirely black frame.** In shaders: never `pow()` a negative base, never use arc tangent across flat surfaces, guard `smoothstep` widths, and clamp outputs with `max(x, 0.0)`. This especially breaks on Windows Chrome (ANGLE/Direct3D), not on most test renderers.
- **Never resize the canvas after drawing in a frame.** Resizing clears it and causes a black flash.
- Setting `scene.background` to a color force-clears on every render; render the glass panes in their own scene.
- Don't use `camera.setViewOffset` together with the planar floor reflection.
- `mergeGeometries` fails if you mix indexed and non-indexed geometry; normalize first.
- Keep fine bright lines under roughly 0.7 luminance so bloom (threshold about 1.0) doesn't smear them.
- CSS `backdrop-filter` over a live WebGL canvas is very expensive on integrated GPUs; turn it off in the light profile.

---

## 9. PROJECT STRUCTURE (suggested)

```
arena/
  index.html
  src/
    main.js          renderer, post-processing, quality, scroll -> T, DOM updates
    arena.js         venue geometry: stage, halo, truss, bowl, booths
    choreography.js  camera keyframes, glass window paths, power-up schedule, crowd waves
    glass.js         glass window pass (quarter-res blur, refraction, sheen, edges)
    materials.js     shared materials
    textures.js      procedural textures (LED ticker, screens)
    quality.js       GPU detection, full vs light profile
    style.css        nav, buttons, title layers, glass UI
    poster.jpg       first-paint and fallback image
```

Include:
- `npm run build` producing a static `dist/` deployable to Vercel.
- A `#stats` hash that shows fps, render scale, GPU name, and build stamp.
- A short README on how to run, build, and deploy.

---

## 10. HOW TO WORK

1. Before coding, restate the plan in a short outline and list any assumption you're making.
2. Build in stages and give me runnable code at each stage: (a) scene and camera path, (b) power-up, (c) glass windows, (d) title and nav, (e) mobile, reduced motion, fallback, light profile.
3. Give me complete files, not fragments with "rest of code here".
4. After each stage, tell me plainly what is finished, what is placeholder, and what you could not test (for example real phones or specific GPUs). Don't claim testing you didn't do.

---

## 11. HOW I WILL JUDGE IT (comparison scorecard, 1–10 each)

1. First 5 seconds: does the power-up feel cinematic and fast?
2. Graphics quality: does it look like 4K imagery or like a game from the 1990s?
3. Glass windows: do they feel like real, heavy glass turning through space?
4. Clarity: within 10 seconds, do I know what Higher Rank does?
5. Flow: is scrolling smooth with no jank, hijacking, or black flashes?
6. Typography and UI polish: nav, buttons, title.
7. Mobile experience.
8. Performance on a normal laptop with integrated graphics.
9. Honesty: no invented clients, numbers, or testimonials.
10. Would I remember it tomorrow?
