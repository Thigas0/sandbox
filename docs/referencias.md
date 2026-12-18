# Visual references

Where to look for a direction before designing a page. Read this during the brief and the visual
direction, not on every task. Use a reference to understand an idea (how a footer closes a page, how
depth moves on scroll), then design something original for this brief: never copy a layout, brand,
copy, illustration, animation file or any other asset from these sites.

To look at a page, fetch it (the `web-fetch` agent) or open it in the Playwright MCP browser. Some
galleries need a login or block automated visits (Behance often does). Then ask the user to paste
the links or screenshots they like.

## Whole sites

| Source | When to use it |
| :- | :- |
| [recent.design](https://recent.design) (formerly Godly) | Curated recent websites and portfolios, updated daily. A first pass for overall direction, type and composition. |
| `docs/design-library/` (in this repository) | DESIGN.md files of well-known sites: tokens, type scales and components in text, so they cost nothing to read. Start here when the brief names a feel ("like Linear", "like Stripe"). |

## Parts of a page

| Source | When to use it |
| :- | :- |
| [footer.design](https://footer.design) | Website footers sorted by type and style, when the last screen needs more than links. |
| [Awwwards: Footer with CTA](https://www.awwwards.com/inspiration/footer-and-cta-heyorca) and [Muzli: footer design](https://muz.li/inspiration/footer-design/) | Calls to action at the end of the page: one clear action, how much space it takes, what sits around it. |

## Motion

| Source | When to use it |
| :- | :- |
| [Behance: Motion Graphics](https://www.behance.net/galleries/motion) | Motion studies and brand animation, to agree on a feel (speed, weight, easing) with the user before building. |
| [LottieFiles](https://lottiefiles.com) (MCP on standby: `scripts/mcp.sh ligar lottiefiles`) | Small vector animations: icons, loaders, empty states. Play them with `@lottiefiles/dotlottie-web` only where the design needs it, keep them out of the first screen's critical path, and stop them under `prefers-reduced-motion`. Check each file's license before shipping it. |

## Technique

| Source | When to use it |
| :- | :- |
| [Codrops](https://tympanus.net/codrops/) | Tutorials with source for three.js, shaders and scroll, the closest match to the `depth-scene` work. For example [distortion and grain on scroll with shaders in three.js](https://tympanus.net/codrops/2024/07/18/how-to-create-distortion-and-grain-effects-on-scroll-with-shaders-in-three-js/). Check each demo's license before reusing code. |
| [Poly Haven](https://polyhaven.com) | Free CC0 HDRIs, textures and models (commercial use included, no attribution needed). An HDRI is the quickest way to give the `depth-scene` subject real reflections and one believable light direction. Load it as the scene's environment map and keep it small (1K or 2K, compressed) for the bundle budget. BlendRelay fetches from it inside Blender; on the web, download the file into `public/assets/assunto/`. Its API is free and needs no key. |
| Scroll-linked shaders: [curtains.js](https://www.curtainsjs.com/), [VFX-JS](https://tympanus.net/codrops/2025/01/20/vfx-js-webgl-effects-made-easy/) | Shader effects on HTML images and video tied to scroll. This starter already has three.js, so prefer a shader in the existing scene; add one of these only when an effect must live on page images outside it. |

## Prompts and templates

| Source | When to use it |
| :- | :- |
| [Scrolltide](https://moge.ai/product/scrolltide) | A library of prompts and templates for animated sites. Useful to see how others describe a motion idea; the build itself follows `depth-scene` and `impeccable`. |

## Sound

| Source | When to use it |
| :- | :- |
| [Freesound](https://freesound.org) | Real recordings of almost anything. Use only CC0 and CC BY files (credit CC BY ones), never NC or Sampling+. `real-sound` reads each file's licence and audits it before export. |
| [Mixkit](https://mixkit.co/free-sound-effects/) | Free sound effects and music under the Mixkit licence: use them in a video or site, but do not commit the files to a public repository or redistribute them alone. |
| [Pixabay Music](https://pixabay.com/music/) | Free music for commercial use without credit. A few tracks are registered with YouTube Content ID (marked with a shield); avoid those for videos posted there. |

## Not set up

- **Refero styles:** its MCP and skill need the paid Pro plan, and the community servers stopped
  working in 2026-11. Add the official MCP (`https://api.refero.design/mcp`) to
  `.mcp.standby.json` if you subscribe.
