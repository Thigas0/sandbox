---
name: depth-scene
description: This project's default art direction for public web pages (landing pages, heroes, marketing and product pages, portfolios). One real subject, depth built behind it in three layers (far, mid, close), a single light source, a header that hugs its content and stays legible, and motion tied to every scroll. Use whenever you build, redesign or review a public-facing page or hero in this repository, alongside taste-skill, impeccable or hallmark. Not for dashboards, settings or data-dense app screens (use interface-design there).
---

# Depth scene

The house direction for public pages in this repository. Five rules, then how to build them here.
Other design skills (taste-skill, impeccable, hallmark) still decide type, palette and copy; this
skill decides the composition of the first screen and how the page moves.

## The five rules

1. **One real subject.** The first screen is about one thing the visitor recognises: the actual
   product, a photograph of the place or person, the real object. Not an abstract blob, not a
   collage of five things. If the client has no asset, ask for one or use a licensed stand-in
   photograph of the same kind of thing, and say so. The starter's sphere is a placeholder only.
2. **Depth behind it: far, mid, close.** Three layers at three distances, each with one job.
   - *Far*: the atmosphere. Soft, low contrast, slow (gradient, sky, blurred room, ShaderGradient).
   - *Mid*: what grounds the subject. A surface that receives its shadow, a horizon, a few
     supporting shapes. Medium contrast.
   - *Close*: one to three out-of-focus or oversized elements in front of the subject, partly
     cropped by the frame. They move fastest.
   The subject sits between mid and close, sharpest and highest in contrast.
3. **One light source.** Pick a direction (this project: top right, `LUZ = [4, 5, 6]`) and make
   every layer agree: highlights on that side, shadows falling away from it, the far gradient
   brighter on that side. No second fill light. Lift the shadow side with a low emissive or
   ambient-occlusion tone (`REBATIDA`), not another lamp.
4. **The header hugs and stays clear.** A compact bar sized to its content (`width: fit-content`,
   pill or tight rectangle), centred or on one side, never a full-width slab over the subject.
   Solid or near-solid background (`--header-bg` at 86% plus blur) so it passes contrast over any
   layer, a visible focus ring, and it tightens a little once the page scrolls
   (`.site-header--rolado`).
5. **It moves on every scroll.** Every scroll step changes something: layers drift at different
   speeds (close fastest, far slowest), the camera dollies, the subject turns, the header tightens.
   Motion is tied to scroll position, never on a timer that runs away from the reader.

## How it is built here

- **Static first.** The header, the hero text and all content live in `index.html`. The CSS layers
  in `.cena` (`.camada--longe`, `--meio`, `--assunto`, `--perto`) are the complete scene without
  JavaScript or WebGL. They move with `--hero`, which `src/main.js` writes once per frame.
- **3D island.** `src/main.js` loads `src/scene/mount.jsx` only when WebGL exists and the visitor
  does not prefer reduced motion. `src/scene/Scene.jsx` renders the far layer with
  `@shadergradient/react` (`control="props"`, `lightType="3d"`, so no remote HDR files) and mid,
  subject and close with `@react-three/fiber` under one `directionalLight` that casts shadows.
  Scroll reaches the scene through `progress.hero` (`src/scene/progress.js`).
- **Swap in the real subject.** Replace `Assunto` with the product model
  (`useGLTF('/modelo.glb')` from `@react-three/drei`, file in `public/`) or, for a photograph, a
  plane with the cut-out image as a texture. Keep its shadow on the mid panel.
- **Scroll choreography.** Keep to transforms and opacity. For more than parallax use GSAP
  ScrollTrigger (`gsap-scrolltrigger`, `gsap-react` skills) or CSS `animation-timeline: view()`
  behind `@supports`. Speeds: far 0.1 to 0.2, mid 0.4 to 0.6, subject 0.8 to 1, close 1.5 to 2.5
  (relative to scroll).
- **Logo in motion.** For a liquid-metal logo, use `tools/liquid-logo` and ship the exported MP4
  or PNG from `public/`; do not run the tool's shader on the live page.

## Fallbacks (required)

- `prefers-reduced-motion: reduce`: no 3D, layers static, header still tightens without transition.
- No WebGL, or the import fails: the CSS layers stay (they are in the DOM from the start).
- No JavaScript: the page reads and navigates; the layers show the composed still.
- Phones: the subject scales with the viewport (`escala` in `Assunto`), close elements stay at the
  edges, the hero text keeps its own background panel for contrast.

## Checklist before calling a page done

- [ ] One subject, recognisable in a 390px screenshot.
- [ ] Far, mid and close layers present and moving at different speeds.
- [ ] Highlights and shadows agree with one light direction in every layer.
- [ ] Header hugs its content, passes contrast over the busiest part of the scene, tightens on scroll.
- [ ] Scrolling 100px visibly changes the scene; reduced motion shows a composed still.
- [ ] `./scripts/verify.sh --full` passes, including the no-JS and reduced-motion tests in
      `tests/e2e/home.spec.js`. Screenshots checked at 1440 and 390.
