# liquid-logo (vendored)

Turns a logo (PNG with a transparent background works best) into a liquid-metal WebGL animation and
exports it as an image or MP4. Source: [collidingScopes/liquid-logo](https://github.com/collidingScopes/liquid-logo)
at `c733c38`, MIT (`LICENSE.txt`). It bundles `mp4-muxer` (MIT, `mp4-muxer-main/LICENSE`).

Run it from the repository root with any static server, for example:

    npx vite tools/liquid-logo --port 5174

Changes from upstream: the Umami analytics script and the example image are removed, and the demo
logos are reduced to the neutral umbrella icon (the others were third-party trademarks). It still
loads dat.GUI from cdnjs.cloudflare.com and Google Fonts. Use the exported MP4 or PNG in `public/`.
