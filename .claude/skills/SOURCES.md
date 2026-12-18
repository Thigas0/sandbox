# Third-party skills

The plugins from the claude.ai directory are copied here too, as project skills, commands
(`.claude/commands/`), agents (`.claude/agents/`), and MCP servers (`.mcp.json`), so every session
loads them: the desktop app on WSL, the CLI, and cloud sessions.

Copied from upstream at the commits below. Each folder keeps its upstream license. To update one,
copy the folder again from a newer commit, read the diff, and update this table.

| Skills | Source | Commit | License |
| :- | :- | :- | :- |
| redesign-skill, minimalist-skill, soft-skill, brutalist-skill | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `f624f37a8c650b9cc550253104925efe4c8de246` | MIT |
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (`.claude/skills/impeccable`) | `89dd7ea1627fa5a68fc528212293fa9e46ee8972` (4.12.0, via `npx impeccable@4.12.0 update`) | Apache-2.0 |
| emil-design-eng, animate, review-animations, improve-animations, animation-performance, animation-vocabulary, find-animation-opportunities, apple-design, break-ui, mobile-native, pick-ui-library, choreograph, gestures, remove-animations | [emilkowalski/skills](https://github.com/emilkowalski/skills) | `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c` | MIT |
| web-design-guidelines | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT |
| frontend-design | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) plugin `frontend-design` | as synced 2026-10-15 | Apache-2.0 |
| accessibility-review, design-critique, design-handoff, design-system, research-synthesis, user-research, ux-copy | [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) plugin `design` 1.2.0 | as synced 2026-10-15 | Apache-2.0 |
| e2e-test-generator (+ `/e2e-map`, `/e2e-write`) | [petrovicistefan/claude-code-plugins](https://github.com/petrovicistefan/claude-code-plugins) 1.0.0 | as synced 2026-10-15 | MIT |
| ai-visibility, broken-links, content-brief, content-strategy, content-translation, internal-linking, keyword-clustering, on-page-seo, schema-markup, seo-audit, technical-seo (+ 6 commands in `.claude/commands/`, 3 agents in `.claude/agents/`) | [searchfit/searchfit-seo](https://github.com/searchfit/searchfit-seo) 1.0.0 | as synced 2026-10-15 | MIT |
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-performance, gsap-react | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | `aed9cfd3277740755f6bfc1155c7aa645403b760` | MIT |
| extract-design-md | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) (`plugins/stitch-design/skills/extract-design-md`) | `9f4e828e77634e230978be45fec5501554dbe4b2` | Apache-2.0 |
| skill-creator | [anthropics/skills](https://github.com/anthropics/skills) | `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` | Apache-2.0 (`LICENSE.txt` in the folder) |
| differential-review (+ `/diff-review` in `.claude/commands/`, agent `adversarial-modeler` in `.claude/agents/`) | [trailofbits/skills](https://github.com/trailofbits/skills) plugin `differential-review` | `149d7b21f4067765b82e67029730b42d228ef4b4` | CC BY-SA 4.0 |
| semgrep, supply-chain-risk-auditor, agentic-actions-auditor | [trailofbits/skills](https://github.com/trailofbits/skills) plugins `static-analysis`, `supply-chain-risk-auditor`, `agentic-actions-auditor` | `149d7b21f4067765b82e67029730b42d228ef4b4` | CC BY-SA 4.0 |
| supabase, supabase-postgres-best-practices | [supabase/agent-skills](https://github.com/supabase/agent-skills) | `c9be0e931b7930f7d02126d04774d904c381e7d7` | MIT |
| cloudflare, wrangler, workers-best-practices, frameworks-on-cloudflare, web-perf, turnstile-spin | [cloudflare/skills](https://github.com/cloudflare/skills) | `ff191de7d903788eceaf516a514ae7d3b56b924a` | Apache-2.0 |
| prisma-orm-setup, prisma-client-api, prisma-cli, prisma-postgres-setup | [prisma/skills](https://github.com/prisma/skills) | `a6f192959cf43b08aa330fe1ffca090267215812` | MIT |
| stripe-best-practices, stripe-docs, stripe-implementation-planner | [stripe/ai](https://github.com/stripe/ai) (`skills/`) | `f10dc33c434e1daf5e001ec1c50594a6cde1bdbb` | MIT |
| deploy-to-vercel, react-best-practices, composition-patterns, react-view-transitions | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT |
| hallmark | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) (`skills/hallmark`) | `04977e1` | MIT |
| web-teardown | [jasonsie/web-teardown](https://github.com/jasonsie/web-teardown) (`skills/web-teardown`) | `7e3c1b53daeec72834a22cda2fb05c48b588d5a6` | MIT |
| cutaway (the recorder is in `tools/cutaway/`) | [half144/cutaway](https://github.com/half144/cutaway) (`skills/cutaway`) | `89b3f855d8793695e914fa734834ea0d5b25b21d` | MIT |
| hue | [dominikmartn/hue](https://github.com/dominikmartn/hue) | `6bdb937` | MIT |
| hyperframes, hyperframes-cli, hyperframes-registry | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (`skills/`) | `69b2195868215db8c2cccd3202e31d735ae14e34` | Apache-2.0 |
| antialgorithm | [mankidev/antialgorithm](https://github.com/mankidev/antialgorithm) | `c40b60225b07eae3b720c716f393820caae36bd6` | MIT |
| earshot, real-sound | [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (`skills/`, tag `v1.0.0`) | `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97` | MIT |
| interface-design | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) (`.claude/skills/interface-design`) | `2f9be32` | MIT |
| better-typography | [boraoztunc/skills](https://github.com/boraoztunc/skills), vendored there from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | `0c1752b` | MIT (Jakub Krehel) |
| find-skills | [vercel-labs/skills](https://github.com/vercel-labs/skills) | `e7fd0e9` | MIT |
| condom | [murphyaidanbusiness-ux/condom](https://github.com/murphyaidanbusiness-ux/condom) | `855995a` | MIT |
| karpathy-guidelines | [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | `2c60614` | MIT (stated in the README; the repository has no LICENSE file) |
| ponytail, ponytail-review, ponytail-audit, ponytail-help, ponytail-debt, ponytail-gain | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (`skills/`) | `ebd8654` | MIT |
| ask-matt, diagnosing-bugs, grill-with-docs, improve-codebase-architecture, setup-matt-pocock-skills, tdd, to-spec, to-tickets, wayfinder, implement, implement-spec, domain-modeling, codebase-design, pr, retro, wizard, grilling, handoff, teach, to-questionnaire, wait-what, writing-for-agents | [mattpocock/skills](https://github.com/mattpocock/skills) plugin `mattpocock-skills` 1.3.2 | `255351f` | MIT |
| liquid-glass (with the suite's `shared/` folder inside it), liquid-glass-debug, liquid-glass-optics | [admos98/liquid-glass-suite](https://github.com/admos98/liquid-glass-suite) | `898a595` | MIT (`NOTICE` in `liquid-glass/`) |
| claude-automation-recommender | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) plugin `claude-code-setup` | `e599fbc` | Apache-2.0 |
| mp-code-review, mp-triage, mp-research, mp-prototype | [mattpocock/skills](https://github.com/mattpocock/skills) plugin `mattpocock-skills` 1.3.2 (`code-review`, `triage`, `research`, `prototype`) | `fe3b143` | MIT |
| security-audit | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | `c1c8a8c` | MIT |
| vite-patterns, frontend-patterns, react-patterns, typescript-patterns, backend-patterns, api-design, error-handling, deployment-patterns, web-perimeter-owasp-2025-audit, browser-qa, production-audit (+ agents `react-reviewer`, `typescript-reviewer`, `a11y-architect`, `build-error-resolver`, `performance-optimizer` in `.claude/agents/`) | [affaan-m/ECC](https://github.com/affaan-m/ECC), a web subset; no hooks, rules or commands | `4adeee6` | MIT |
| depth-scene | Written for this repository | n/a | Same as the repository |

Local changes to upstream files, kept on each update:

- Manual only (`disable-model-invocation: true` added to the frontmatter, so they load only when
  named; see "Which skill for what" in `CLAUDE.md`): hallmark, frontend-design, soft-skill,
  minimalist-skill, brutalist-skill, redesign-skill, design-critique, emil-design-eng,
  animation-performance, gsap-performance, on-page-seo, technical-seo, content-brief,
  content-strategy, content-translation, keyword-clustering, internal-linking, ai-visibility,
  broken-links.
- `gsap-react/SKILL.md`: no longer points to `gsap-frameworks`, which is not vendored.
- `ask-matt/SKILL.md`: points to `/grilling` where upstream points to `/grill-me`, which is not vendored.
- The four Matt Pocock skills whose names collide with built-in or other commands are renamed with an
  `mp-` prefix (`name` and folder), and `ask-matt`, `setup-matt-pocock-skills` and the renamed skills
  call them by the new names.
- `liquid-glass*`: the suite keeps its references and assets in a top-level `shared/` folder. Here it
  lives in `liquid-glass/shared/`, and the links in `liquid-glass-debug` and `liquid-glass-optics`
  point there.
- ECC skills mention ECC's own rules (`rules/ecc/...`) and sibling skills that are not copied
  (`react-testing`, `react-performance`, `accessibility`, `angular-developer`); use
  `accessibility-review` and `react-best-practices` instead.

- `extract-design-md/SKILL.md`: `name` is `extract-design-md` (upstream: `stitch::extract-design-md`, a
  plugin-namespaced name that a project skill cannot use).
- `differential-review/SKILL.md`: refers to the agent as `adversarial-modeler`, the name it is
  registered under here, instead of the plugin name `differential-review:adversarial-modeler`.

Removed on 2026-11-29 to cut overlaps:
taste-skill (its rules banned gradients, glass and scroll motion that `depth-scene` needs, and 2.1 was
out of date), all nine `higgsfield-*` skills (paid CLI; Pollinations and Hugging Face cover images),
gsap-frameworks (Vue and Svelte, not used), perf-profiler and its `/perf-audit` and `/perf-compare`
commands (covered by `web-perf` and the Chrome DevTools MCP), sharp-edges and its agent (aimed at
library and API authors), webapp-testing (writes Python Playwright; this project tests in JavaScript),
and grill-me (same interview as `grilling`). The commits and licenses above still apply to what remains.

Plugins declared in `.claude/settings.json` instead of copied (each machine installs them from the
upstream marketplace):

- gstack ([garrytan/gstack](https://github.com/garrytan/gstack), MIT), disabled by default since
  2026-12-11 (turn it on with `/plugin`). It is an installer
  plugin: a `SessionStart` hook and `/gstack:gstack-setup`, which clones gstack into
  `~/.claude/skills/gstack` and builds its tools with Bun. Copying its skills would not work, since
  they call those compiled tools from that path.
- MotionSites ([Motionsites-AI/claude-skill](https://github.com/Motionsites-AI/claude-skill)),
  disabled. Its instructions are MIT, but the `examples/` and `media/` it depends on are © MotionSites
  and may not be redistributed, so this public repository does not copy them.

Standby (2026-12-11): to keep the context small and the advice consistent, only 28 skills load on
their own (the Automatic column in `CLAUDE.md`). The other vendored skills had
`disable-model-invocation: true` added as the second line of their frontmatter; that line is the
only change to them, and `/name` still runs them. Likewise only Playwright, Chrome DevTools and
Context7 stay in `.mcp.json`; the other servers moved unchanged to `.mcp.standby.json`.

`obs` (`obs-mcp@1.1.0` from npm, GPL-2.0, published by Roy Shilkrot, the author of several OBS
plugins) controls OBS Studio over its WebSocket (`OBS_WEBSOCKET_URL`, default
`ws://localhost:4455`, and `OBS_WEBSOCKET_PASSWORD`). Read before pinning: it talks only to that
WebSocket. It runs through `npx` and is not copied here. On standby.

`lottiefiles` is LottieFiles' own remote MCP (`https://mcp.lottiefiles.com/mcp`, OAuth with a
LottieFiles account, no key). It searches and manages Lottie animations. On standby.

`docs/referencias.md` lists visual references (recent.design, footer.design, Awwwards and Muzli CTA
footers, Behance motion, Codrops, curtains.js, VFX-JS, Scrolltide) as links only: nothing from those
sites is copied into this repository.

Checked and not taken (2026-12-11):

- Refero styles: its MCP and skill need the paid Pro plan, and the community servers that read
  styles.refero.design get HTTP 403 since 2026-11.

- RuFlo (agent orchestration plugin): swarms, memory and its own hooks that would compete with the
  routing table and the verify gate; plugins also do not load in WSL desktop sessions.
- UILora MCP: React-only components, 50 free requests a month, and it overlaps the 21st MCP.
- Vengeance UI: Next.js portfolio templates, not a skill or tool; worth a look as a reference when a
  React site is built.
- Animate UI: React and shadcn components (MIT with the Commons Clause). Not in the plain JS starter;
  `CONTRIBUTING.md` shows how to add it to a React site.

Checked and not taken (2026-12-03):

- `liquid-glass-native` (SwiftUI and native Apple guidance): this project is web.
- MCP servers for TripoSR and Nerfstudio do not exist, and the community servers for TRELLIS.2 and
  Hunyuan3D run the models on a local NVIDIA GPU. Without one, the Hugging Face MCP reaches the same
  models on free Spaces.
- ShaderAgent ([VAST-AI-Research/ShaderAgent](https://github.com/VAST-AI-Research/ShaderAgent)) is a
  research pipeline, not an MCP server: it needs Blender, an 8B vision model on a GPU, and LLM API keys.
- The rest of ECC (about 320 skills, 70 agents, hooks and rules): most target other stacks or overlap
  skills already here.

Checked and not taken (2026-11-24):

- taste-skill 2.5.x (upstream `6c0b5c78f5d31776e2210305abaa210cdc0030bf`) is a rebuild of about 40 MB
  (1,631 files, mostly photographs) that adds a `Stop` hook running `scripts/gate.mjs` after every
  turn, and drops the redesign, minimalist, soft, brutalist and output variants.
- Removed: `pro-design` (no license stated) and `output-skill` (`full-output-enforcement`), both
  covered by impeccable.
- better-auth/skills (`20c9e88a5c007461a703f1c213572b073196113e`) states no license, so it is not copied.
  Install it per user with `npx skills add better-auth/skills` if wanted.
- semgrep/skills (`68177b8830f96cd9d10dacbb14dde2566360503d`) is under the Semgrep Rules License,
  which does not clearly allow republishing in a public repository. Trail of Bits' `semgrep` skill
  covers the scan. `/static-analysis:semgrep-scan`, which that skill mentions, is a plugin workflow
  that is not vendored; follow the skill's own five steps instead.
- Some vendored skills point to sibling skills that are not copied (Cloudflare's
  `nextjs-on-cloudflare`, `gateway-workers`, `workers-profiling`; Prisma's upgrade skills). Copy
  them from the same commit if a task needs them.
- From mattpocock/skills, `code-review`, `triage`, `research` and `prototype` are left out: their
  names collide with commands this setup already has.
- Evaluated for 3D and not added: [facebookresearch/map-anything](https://github.com/facebookresearch/map-anything)
  (multi-view 3D reconstruction to point clouds and depth, a CUDA GPU, and non-commercial weights unless
  the Apache variant is used), [VAST-AI-Research/UniRig](https://github.com/VAST-AI-Research/UniRig)
  (MIT, automatic rigging on a CUDA GPU; superseded by SkinTokens) and a local Hunyuan3D 2.1 (10 to
  29 GB of VRAM; its community license excludes the EU, UK and South Korea). Hunyuan3D stays reachable
  through the Hugging Face MCP, within the free ZeroGPU quota. Poly Haven (CC0 HDRIs, textures and
  models, free API) needs no new server: BlendRelay already fetches from it.
- [Anil-matcha/Open-Generative-AI](https://github.com/Anil-matcha/Open-Generative-AI) (MIT) is not
  added: it is a standalone image and video studio app (Next.js and Electron), not a skill or MCP. Its
  cloud models run on paid MuAPI credits, and its local video engine (Wan2GP) needs an NVIDIA or AMD GPU.
- Evaluated for audio and not added: ElevenLabs' `music` and `sound-effects` and Sonilo's skills (both
  free plans are for non-commercial or personal use only), the `audiocraft` skill and MusicGen (weights
  under CC BY-NC 4.0), barty-bart's `sound-effects` (the same job as `real-sound`, with a bundled CC0
  kit), `ui-sound-design` (Web Audio code for sounds `earshot` already makes as files), and the Tone.js,
  mochi-ui-sounds and joyco skills (no licence in their repositories). Stable Audio Open Small (short
  loops on a CPU) needs a Hugging Face sign-in and the Stability Community License (free under US$1M
  a year in revenue); add it only if a project needs generated loops beyond earshot's.
- ponytail ships hooks that record each turn's cost and tokens under `~/.config/ponytail` and can
  post them to a webhook. Only its skills are copied, not the hooks.
- hallmark's optional `scripts/imagegen.mjs` calls api.together.xyz with `TOGETHER_API_KEY`;
  `scripts/install.mjs` (which copies the skill into `~/.claude`) is not needed here.

`tools/cutaway/` holds [half144/cutaway](https://github.com/half144/cutaway) at `89b3f85` (MIT; its
optional `ffmpeg-static` dependency ships an FFmpeg build under the GPL). Changed from upstream: the
bundled macOS wallpaper (`assets/macos-wallpaper.png`, Apple artwork) and its importer
(`scripts/import-wallpapers.mjs`, which downloads from Apple) are left out, so the default background
is the `midnight` gradient; `docs/`, `install.sh` and `scripts/install-skill.mjs` are left out; the
skill's `scripts/run.mjs` imports `tools/cutaway/src/cli.mjs` directly and skips upstream's daily
`git fetch` self-update; two tests point at the new paths. Its own tests: `npm test --prefix tools/cutaway`.

HyperFrames' three core skills are copied with `disable-model-invocation: true` and without their
`*.test.mjs` files. The skill launcher runs the CLI with `npx hyperframes@<version>`; `.claude/settings.json`
pins it with `HYPERFRAMES_STANDALONE_CLI_VERSION=0.10.49` and turns off its usage telemetry with
`HYPERFRAMES_NO_TELEMETRY=1`. Rendering is local and free (Chrome and FFmpeg). Not copied: `media-use`
(it steers music, voice, images and generated video to paid HeyGen credits), `reverse-any-video` and
`style-sampling` (HyperFrames Pro), and `figma`, `slideshow`, `remotion-to-hyperframes`; the core skill
still names them, so use them only if you install them. `cloud render`, `share` and `publish` upload to
HeyGen; render locally instead.

antialgorithm is copied without `docs/` (translated READMEs) and `images/`. Its scripts keep their seed
and move history in the user's state folder (`~/.local/state/antialgorithm`), not in the repository.
`check.py` needs numpy, Pillow and `rsvg-convert`. It defers to the project's own rules, so the
`depth-scene` composition and `PRODUCT.md`/`DESIGN.md` choices win; it acts on what they leave open.

web-teardown is copied without `agents/openai.yaml` (Codex) and without upstream's `bin/` launcher;
the skill runs `python3 scripts/web_teardown.py` instead. Its tools (agent-browser 0.45.0, wakaru
1.17.0, har-to-openapi 3.0.1, Chrome for Testing) are pinned in `scripts/pins.json` and installed by
the skill on first use, after the user confirms the list.

`tools/liquid-logo/` holds [collidingScopes/liquid-logo](https://github.com/collidingScopes/liquid-logo)
at `c733c38` (MIT) with the built `mp4-muxer` (MIT). The Umami analytics script, the example image
and the trademarked demo logos are removed; see `tools/liquid-logo/README-sandbox.md`.

- awesome-design-md at `fcc70284932276d085f01ef9f83edde90b1258cb` has the same DESIGN.md files as the
  copy below; it only adds a README per folder.

Remote MCP servers in `.mcp.standby.json` from the vendors themselves, each signed in with OAuth on first
use: Hugging Face (`https://huggingface.co/mcp?login`, free account; image generation runs on
Gradio Spaces such as FLUX.1-schnell within the account's free GPU quota), Supabase, Stripe,
Vercel, and Cloudflare's documentation server (no sign-in). `pollinations` (`@pollinations/mcp@2.5.0`,
MIT) generates images, video and audio with a key from enter.pollinations.ai read from the
`POLLINATIONS_API_KEY` environment variable; it uploads results unlisted to media.pollinations.ai,
so do not send private material. Both are the free-tier way to generate images and video here.
Wan 2.2 (Apache-2.0) was tested as the video replacement for Higgsfield (paid, removed earlier),
through the same MCP and the Space `zerogpu-aoti/wan2-2-fp8da-aoti-faster`. It is out of the site
workflow: the free account's daily ZeroGPU quota covers two or three 5 s clips, too few for producing
sites in volume. It stays reachable by hand (see `CONTRIBUTING.md`).

On standby (`scripts/mcp.sh ligar <name>`): `sculta` (`sculta-3d@0.4.7` from npm, GPL-3.0-or-later, run with npx and not vendored) models 3D subjects in code and exports watertight GLB with no Blender install. `blendrelay` (`blendrelay-mcp@0.7.9` from PyPI, MIT with a GPL-3.0 Blender add-on) drives an open
Blender 4.5+ with its add-on connected. `21st` is 21st.dev's remote MCP (`https://21st.dev/api/mcp`,
key from `TWENTYFIRST_API_KEY`; search is free, code retrieval and generation use the free plan's
monthly credits).

MCP servers in `.mcp.json` are pinned: `@playwright/mcp@0.0.86` (Apache-2.0),
`chrome-devtools-mcp@1.13.0` (Apache-2.0, run with `--isolated` so it uses a temporary profile) and
`@upstash/context7-mcp@4.7.3` (MIT). Newer releases of the last two came out the day of the update
and were skipped until they have been out for a while.

`docs/design-library/` holds the DESIGN.md files from
[VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) at
`3b605329240ce735b510037cca322f1831fdd7f8` (MIT).

Network use: `web-design-guidelines` now reads a bundled, hash-pinned copy of its rules
(`references/command.md`) and no longer fetches them.
`impeccable` downloads its engine binary from the project's GitHub releases on first run and checks
it against the sha256 in its own `scripts/engine-checksums.txt`.
`context7` sends library names and queries to context7.com. `skill-creator`'s eval viewer loads
Google Fonts and SheetJS from a CDN.
`security-audit` writes its reports to `~/security-audit-skill/<repo>/` and runs parallel subagents,
so a full audit costs model usage in proportion to the codebase. `browser-qa` and
`web-perimeter-owasp-2025-audit` make passive requests to the site or domain under test.

earshot and real-sound are copied from the tag `v1.0.0` with `disable-model-invocation: true` and the
repository's LICENSE. The skills are instructions; the tool is the `earshot` Python package, installed
per machine from the same tag (`CONTRIBUTING.md`, "Optional tools"). Making sounds needs no model and
no network, and runs on the CPU. `real-sound` also needs the `listen` extra (torch and two pinned
listening models, about 2.2 GB, downloaded once from Hugging Face). Its scripts call ffmpeg and ffprobe,
and `audit.py --fetch` downloads a file it is auditing to compare bytes; it never generates sound, it
places licensed recordings from Freesound, Mixkit and Pixabay. It names the earshot repository's
`docs/launch-video-sound.md`, which is not copied; read it upstream at the same tag. The MCP server is
not set up: the skills use the command line.

Tested here on 2026-12-18, on a 4-core CPU with no GPU: `earshot make --set ui` wrote the 17 interface
sounds as WebM and MP3 in 10 s (-14 to -22 LUFS, 0.2 to 0.7 s); a desert-wind loop took 3 s. A full
`real-sound` pass on a 10 s hero video (Freesound sourcing, `analyze.py`, `earshot realness`, `rank`
and `find`, `mix.py`, `qa.py`, `audit.py`, `credits.py`, `mux.mjs`, `earshot timeline`) ran end to
end. Its scripts need `pyloudnorm` (MIT), which the `listen` extra does not install. Its master always
fades a film's first 3 ms and last 60 ms to silence, so it suits a film that ends, not a seamless
loop: for a looping bed use `earshot make "a loop of ..."`, which reports a seamless loop. Mixkit
answered an automated request with HTTP 429, so source from Freesound first.
