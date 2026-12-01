# Arena review

The comparison starts from Nick’s supplied ZIP and Claude’s public Arena. The copy in this branch is the starting point for an independent preview. The original builds with the supplied lockfile.

## Original scorecard

| Aspect | /10 | Observation |
| --- | ---: | --- |
| First five seconds | 7 | The halo creates a recognisable silhouette. The initial CSS hides the poster until the fallback starts. |
| Graphics | 7 | The reflected stage, booths and two-tier bowl establish a real venue. The open centre has little visual weight. |
| Glass | 7 | The rigid turn, rim and spring work. The three feeds use nearly the same wireframe language. |
| Clarity | 8 | All three services and a direct contact action are present. The opening sentence repeats itself. |
| Flow | 6 | Wheel interpolation and camera damping both affect the same gesture. Copy fades mid-read. |
| Type and UI | 7 | Archivo and the two-layer wordmark hold together. The service navigation disappears in portrait. |
| Mobile | 6 | Separate lens and pane paths help. The single fallback image and hidden links limit the tour. This was a source assessment. |
| Integrated graphics | 5 | The governor and cheaper reflections are useful. Every visible pane still triggers the live blur pass. This is a code assessment, not a measured frame rate. |
| Honesty | 10 | The original labels its footage placeholders and makes no client or performance claims. |
| Memorability | 8 | The suspended halo and stage read immediately as an esports venue. |

## Development checkpoints

Each row describes a runnable Git revision. Run `npm ci` and `npm run dev` in `arena/` after checking out a checkpoint. The comparison baseline preserves the supplied files.

| Stage | Change and where to look | Material and verification |
| --- | --- | --- |
| Camera and stage | A double-chevron sculpture is bolted to a finned plinth. Web design approaches the floor, Marketing rises past the halo, and Events comes down beside the booths. Native scrolling drives camera position directly. | Existing screen art is still placeholder. Production build passes. Physical GPU and phone performance are unmeasured. |
| Power-up | Reload at the top. The rig catches the first light, paired beams converge, the halo and fascia come on, and the bowl fills over about four seconds. Scrolling into a chapter immediately brings the venue to working light. | The first paint shows the venue while shaders compile. The desk cue uses a smooth ramp. Placeholder screens remain from the baseline at this stage. |
| Glass and media | Stop at each service or move slowly through a turn. A thicker bevel, recessed print and small overshoot give the window weight. There are three different inserts: an architecture website, a headphone campaign and a stage rehearsal captured from the 3D venue. | All three are labelled placeholders. The first two use original generated imagery. Light and low tiers allocate no glass-blur target. |
| Title, copy and navigation | The fitted metallic wordmark keeps its sweep and tilt. All service copy flows through real sections. Services, Events and Discuss your project are available in portrait, with native links, focus targets, browser history and a scroll progress line. | The direct email and 2027 positioning are preserved. The menu and written content are usable before 3D initialises. |
| Portrait, reduced motion and light hardware | Five wide and five portrait camera perspectives also drive the still edition. Try `?nogl`, `?reduced` or `?q=light`, then scroll to contact and rotate the viewport. Lighting, title movement and pane turns follow the system motion preference at runtime. | Rendered all five chapters in Chromium with SwiftShader and checked the native document at desktop, portrait, landscape and with JavaScript disabled. The light and low paths omit live glass blur and CSS backdrop filters. Physical Galaxy S23 Ultra, Intel HD 530 and Windows Direct3D remain unmeasured. |
