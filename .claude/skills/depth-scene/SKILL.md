---
name: depth-scene
description: This project's default art direction for public web pages (landing pages, heroes, marketing and product pages, portfolios). One real subject, depth built behind it in three layers (far, mid, close), a single light source, a header that hugs its content and stays legible, and one continuous scroll-linked depth motion. Use whenever you build, redesign or review a public-facing page or hero in this repository, together with impeccable. Not for dashboards, settings or data-dense app screens (use interface-design there).
---

# Depth scene

The house direction for public pages in this repository. Five rules, then how to build them here.

## Precedence

This skill decides the **composition of the first screen and how the page moves**. `impeccable` (the
design engine) decides type, palette, spacing, copy and component craft, and its craft floor applies
everywhere else. Where the two meet, read them this way:

- The scroll-linked depth motion below **is** the page's one authored moment. Do not stack section
  entrances, reveals or other scroll effects on top of it.
- The far layer may be a shader or photographic gradient (it is atmosphere, not decoration). Gradient
  text, gradient buttons and gradient cards stay banned.
- Glass only where it earns its place. A surface that sits over the scene (the header, a card, a
  sheet) may be liquid glass when the design calls for it: the scene behind it is part of the
  composition and the glass shows it. Build it with the `liquid-glass` skill, keep text at WCAG AA
  over the busiest part of the scene, and fall back to the solid surface where the browser cannot
  render it or the visitor asks for reduced transparency. Glass as decoration, glass cards in a grid,
  or glass over a flat background stays out. The starter header is solid.
- The subject is real: a model, a cut-out photograph or a still render. Never a CSS circle or a
  radial-gradient shape standing in for it.

Manual-only skills (hallmark, frontend-design, soft-skill and the rest listed in `CLAUDE.md`) do not
override these rules unless the user names them for this task.

Before choosing the subject, palette and motion, read `docs/referencias.md` (galleries, motion
references, three.js and shader tutorials) and `docs/design-library/` if the brief names a feel.
Take ideas from them, never layouts or assets.

## Preview mode

When `/previa` builds a client preview, these rules replace the build details below:

- **The subject is a real photograph** of the client's product, place or work, cut out or softly
  blurred into the three layers with CSS. No three.js unless it shows something the photo cannot.
- **Food, drink and places to sit or stay** do not use this skill: their top is full-screen real
  photos crossfading slowly under a dark veil (`/previa` step 4).
- **No usable photo:** the top is type and colour alone, layered in CSS. Never a 3D object built
  from primitives (a hot dog, a wheel, a hanger) and never an AI-generated image standing in for one.
- **Contrast first:** on desktop the subject sits in the right third and nothing light sits behind
  the h1; on phones it moves behind a veil. The h1 passes WCAG AA over its busiest backdrop.
- The still, the sound and the full fallback set wait for `/site`; `prefers-reduced-motion` still
  stops the motion.

## The five rules

1. **One real subject.** The first screen is about one thing the visitor recognises: the actual
   product, a photograph of the place or person, the real object. Not an abstract blob, not a collage
   of five things. Put the files in `public/assets/assunto/` (see its README). If the client has no
   asset, ask for one or use a licensed stand-in photograph of the same kind of thing, and say so.
   The starter's sphere is a placeholder only.
2. **Depth behind it: far, mid, close.** Three layers at three distances, each with one job.
   - *Far*: the atmosphere. Soft, low contrast, slow (sky, blurred room, ShaderGradient).
   - *Mid*: what grounds the subject. A surface that receives its shadow, a horizon, a few supporting
     shapes. Medium contrast.
   - *Close*: one to three out-of-focus or oversized elements in front of the subject, partly cropped
     by the frame. They move fastest.
   The subject sits between mid and close, sharpest and highest in contrast.
3. **One light source.** Pick a direction (this project: top right, `LUZ = [4, 5, 6]`) and make every
   layer agree: highlights on that side, shadows falling away from it, the far layer brighter on that
   side. No second fill light. Lift the shadow side with a low emissive tone (`REBATIDA`), not another
   lamp.
4. **The header hugs and stays clear.** A compact bar sized to its content (`width: fit-content`),
   centred or on one side, never a full-width slab over the subject. Solid background by default
   (`--header-bg`), or liquid glass when the design calls for it (see Precedence), with a hairline
   border, a visible focus ring, and it tightens a little once the page scrolls
   (`.site-header--rolado`).
5. **One continuous depth motion, on every scroll.** Every scroll step moves the scene: layers drift at
   different speeds (close fastest, far slowest), the camera dollies, the subject turns. It is tied to
   scroll position, never a timer, and it is the page's single authored motion.

## How it is built here

- **Static first.** The header, the hero text and all content live in the HTML. Behind the hero,
  `.cena__still` shows the scene's first frame (`public/cena/cena-1440.webp` and `cena-390.webp`).
  It is what visitors see without JavaScript, without WebGL, or with reduced motion, and the Open
  Graph image. Re-render it whenever the scene changes (see "Re-rendering the still").
- **The scene.** `src/main.js` loads `src/cena/montar.js` only when WebGL exists and the visitor does
  not prefer reduced motion, on the first real interaction (a pointer that did not move does not
  count). It is plain three.js in one canvas behind the hero:
  - far: a full-screen gradient, brighter on the light's side;
  - mid: a panel that receives the subject's shadow, and two rings;
  - the subject: a placeholder sphere. Replace it with the real model
    (`GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js`, file in
    `public/assets/assunto/`) or a plane with the cut-out photograph as a texture;
  - close: two spheres in front, moving fastest;
  - one `DirectionalLight` at `LUZ` that casts shadows, and `REBATIDA` as the low emissive tone on
    the shadow side;
  - it renders on demand: scroll reaches it through `progresso.hero` and `progresso.aoMudar`
    (`src/cena/progresso.js`), and an idle page draws nothing. It adds `cena--3d` when the canvas
    goes in and `cena--pronta` after the first frame (the tests and `scripts/medir-cena.mjs` wait
    for it).
- **Budgets.** `tests/e2e/desempenho.spec.js` scrolls the scene and fails when the p95 frame or the
  median fps leaves `quality-budgets.json`; recalibrate there (in CI) when the scene changes on
  purpose. `scripts/medir-cena.mjs` measures it on a real GPU.
- **Motion tools.** CSS and WAAPI first (the `animate` skill's rule: cheapest tool that works). Use
  GSAP only for ScrollTrigger pinning or multi-step timelines (`gsap-scrolltrigger`,
  `gsap-timeline`). Keep to transform, opacity and filter.
- **Logo in motion.** For a liquid-metal logo, use `tools/liquid-logo` and ship the exported MP4 or
  PNG from `public/`; do not run the tool's shader on the live page.

## Re-rendering the still

Build and serve the site (`npm run build && npm run preview`). In a WebGL browser at 1440x900 and at
390x844 with device scale 2, open the home with the CSP bypassed for the capture (Playwright:
`bypassCSP: true`), press a key so the scene mounts, and wait for `#cena.cena--pronta`. Hide
`.site-header`, `.hero__texto`, `.pular` and `.cena__still`, screenshot `#cena`, and save the shots as
WebP in `public/cena/`. Then run `./scripts/verify.sh` and `npm run test:visual:update`, and check the
new reference screenshots before committing.

## Sound

The page is silent unless the brief asks for sound. When it does:

- Three to six sounds, only for things the visitor does on purpose and what comes of it (a button
  pressed, a form sent, an error, a menu opened). None for scrolling, hovering, page load or the scene
  moving.
- Nothing plays before the first interaction, and a visible sound switch in the header turns it all
  off; remember the choice.
- Short, quiet files (about -18 LUFS, well under a second) in `public/assets/som/`, as WebM (Opus) with
  an MP3 fallback. `earshot` makes them (`earshot make --set ui -o public/assets/som --format webm,mp3`
  writes all 17 interface sounds, about 0.2 to 0.7 s each; keep the ones the page uses); the CSP already
  allows `media-src 'self'`.
- The hero video stays muted: browsers only autoplay muted video.

## Fallbacks (required)

- `prefers-reduced-motion: reduce`: no 3D, the still stays put, the header tightens without transition.
- No WebGL, or the import fails: the still stays.
- No JavaScript: the page reads and navigates over the still.
- Phones: the subject scales with the viewport's aspect, close elements stay at the edges, and the
  hero text keeps its own panel for contrast.

## Checklist before calling a page done

- [ ] One real subject, recognisable in a 390px screenshot.
- [ ] Far, mid and close layers present and moving at different speeds.
- [ ] Highlights and shadows agree with one light direction in every layer.
- [ ] Header hugs its content, passes contrast (solid, or glass with a solid fallback), tightens on scroll.
- [ ] Scrolling 100px visibly changes the scene, and nothing else animates on scroll.
- [ ] The still in `public/cena/` matches the current scene.
- [ ] `./scripts/verify.sh --full` passes (tests, bundle budget, Lighthouse, reference screenshots).
