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

- **Static first.** The header, the hero text and all content live in `index.html`. Behind the hero,
  `.cena__still` is a still render of the real scene (`public/cena/cena-1440.webp` and
  `cena-390.webp`, the same light and layers). It is what visitors see without JavaScript, without
  WebGL, or with reduced motion, and it drifts slowly with `--hero`, which `src/main.js` writes once
  per frame. Re-render it whenever the scene changes (see "Re-rendering the still").
- **3D island.** `src/main.js` loads `src/scene/mount.jsx` only when WebGL exists and the visitor does
  not prefer reduced motion. `src/scene/Scene.jsx` renders the far layer with `@shadergradient/react`
  (`control="props"`, `lightType="3d"`, so no remote HDR files) and mid, subject and close with
  `@react-three/fiber` under one `directionalLight` that casts shadows. Scroll reaches the scene
  through `progress.hero` (`src/scene/progress.js`).
- **Swap in the real subject.** Replace `Assunto` with the product model
  (`useGLTF('/assets/assunto/modelo.glb')` from `@react-three/drei`) or, for a photograph, a plane
  with the cut-out PNG as a texture. Keep its shadow on the mid panel.
- **Motion tools.** CSS and WAAPI first (the `animate` skill's rule: cheapest tool that works). Use
  GSAP only for ScrollTrigger pinning or multi-step timelines (`gsap-scrolltrigger`,
  `gsap-timeline`, `gsap-react`). Keep to transforms and opacity. Speeds relative to scroll: far 0.1
  to 0.2, mid 0.4 to 0.6, subject 0.8 to 1, close 1.5 to 2.5.
- **Logo in motion.** For a liquid-metal logo, use `tools/liquid-logo` and ship the exported MP4 or
  PNG from `public/`; do not run the tool's shader on the live page.

## Re-rendering the still

With the dev server or `npm run preview` running, open the page in a WebGL browser at 1440x900 and at
390x844, hide `.site-header` and `.hero__texto`, wait two seconds, and screenshot `#cena`. Save them
as WebP in `public/cena/` (the Playwright or Chrome DevTools MCP can do all of this). Then run
`./scripts/verify.sh --full` and update the reference screenshots if the change is intended.

## Fallbacks (required)

- `prefers-reduced-motion: reduce`: no 3D, the still stays put, the header tightens without transition.
- No WebGL, or the import fails: the still stays.
- No JavaScript: the page reads and navigates over the still.
- Phones: the subject scales with the viewport (`escala` in `Assunto`), close elements stay at the
  edges, the hero text keeps its own panel for contrast.

## Checklist before calling a page done

- [ ] One real subject, recognisable in a 390px screenshot.
- [ ] Far, mid and close layers present and moving at different speeds.
- [ ] Highlights and shadows agree with one light direction in every layer.
- [ ] Header hugs its content, passes contrast (solid, or glass with a solid fallback), tightens on scroll.
- [ ] Scrolling 100px visibly changes the scene, and nothing else animates on scroll.
- [ ] The still in `public/cena/` matches the current scene.
- [ ] `./scripts/verify.sh --full` passes (tests, bundle budget, Lighthouse, reference screenshots).
