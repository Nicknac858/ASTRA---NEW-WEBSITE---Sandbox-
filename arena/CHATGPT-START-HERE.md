# START HERE — Instructions for ChatGPT

You've been given a working copy of **"The Arena,"** a real-time WebGL website concept for Higher Rank (Three.js + Vite). Your job: **make your own version that is better than this one.**

## 1. Ground rules (non-negotiable)

- **Work ONLY in the GitHub repository I give you.** This package is a standalone copy. It has no git history and no link to any other repository or hosting project.
- **Do not** try to find, clone, push to, open pull requests on, or deploy to any other repository or Vercel project, including the original this was copied from. If you find any reference to another repo or deployment, ignore it.
- **Do not** invent clients, results, numbers, awards, or testimonials. Use clearly labelled placeholders.
- Keep the contact email in `index.html` as it is.
- Don't claim you tested on a device, GPU, or browser unless you actually did.

## 2. Setup

1. Put the contents of this folder at the root of my repository (or in an `arena/` folder; tell me which).
2. Run:
   ```
   npm install
   npm run dev      # local preview
   npm run build    # static site in dist/
   ```
3. Hosting (only if I ask): any static host works. On Vercel: framework **Vite**, build `npm run build`, output `dist`. Use a **new** project in my own account.

## 3. What to read first

1. `BRIEF.md`: the full creative and technical brief, including the do's and don'ts, technical traps, and the scorecard I'll use to judge your version.
2. `README.md`: how this build is organised, where to change things, quality profiles, testing, and diagnostics (`#stats`, `#bench`).
3. The `src/` files, in this order: `main.js`, `choreography.js`, `arena.js`, `glass.js`, `quality.js`, `style.css`.

## 4. Your task

1. **Audit first.** Before changing code, give me a short, honest review of this version: its 5 biggest strengths and its 5 biggest weaknesses, scored with the scorecard in `BRIEF.md`.
2. **Propose your improvements.** List what you'd change and why, ranked by impact. Focus on graphics quality, the glass windows, flow and pacing, mobile, and performance on integrated graphics.
3. **Wait for my OK**, then build in small stages. Commit after each stage with a clear message, so any stage can be rolled back.
4. After each stage, tell me: what changed, what's placeholder, what you couldn't test, and how to see it.

## 5. Don't break these

- The NaN / black-frame protections in the shaders (see "Technical traps" in `BRIEF.md`).
- Reduced-motion behaviour and the no-WebGL fallback.
- The light profile for weak GPUs (no live backdrop blur).
- The design rules: no numbered labels, no eyebrow labels, no arrows on buttons, no fade-in text on scroll, sentence-case nav.
