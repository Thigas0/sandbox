# Contributing

Every change follows the same loop:

**define acceptance criteria → inspect → implement a small change → test → review the diff → commit**

[CLAUDE.md](CLAUDE.md) holds the instructions Claude follows.
[docs/agent-boundaries.md](docs/agent-boundaries.md) explains what is actually enforced, what is
only an instruction, and the known gaps. Read it once before relying on the guardrails.

## One-time setup (Windows + WSL 2)

The OS sandbox for Claude's shell commands runs on Linux, macOS, and WSL 2, not on native Windows.
On Windows, work inside WSL 2.

1. In PowerShell as administrator: `wsl --install -d Ubuntu`, then restart. When Ubuntu opens,
   create your Linux user. `wsl -l -v` must show `VERSION 2`. Virtualization has to be enabled in
   the firmware.
2. In the Ubuntu terminal, clone into the Linux file system (not under `/mnt/c`) and run the setup:

   ```bash
   sudo apt-get update && sudo apt-get install -y git
   git clone https://github.com/Thigas0/sandbox.git ~/sandbox
   cd ~/sandbox && ./scripts/setup-wsl.sh
   ```

   The script installs `python3`, `bubblewrap`, and `socat`, adds the AppArmor profile for `bwrap`
   when Ubuntu restricts user namespaces, checks that bubblewrap can build a sandbox, and runs the
   full verification. The manual steps are in
   [Set up Linux and WSL2](https://code.claude.com/docs/en/sandboxing#set-up-linux-and-wsl2).
3. Set your Git identity: `git config --global user.name "Your Name"` and
   `git config --global user.email "<id>+<username>@users.noreply.github.com"`. The GitHub noreply
   address (Settings → Emails) links commits to your account without publishing your email.

## Start a new site

This repository is the template; each site lives in its own repository.

1. On GitHub: **Use this template → Create a new repository** (private, under your account).
2. In WSL: `git clone https://github.com/<you>/<site>.git ~/<site>`, then `cd ~/<site> && npm ci`.
3. Write the brief: copy `docs/templates/PRODUCT.md` to `PRODUCT.md` and fill it in, or run
   `/impeccable init` in a session. For the visual direction, look through `docs/referencias.md`
   and `docs/design-library/`, and give Claude the links or screenshots you like.
4. Replace the starter: the page in `index.html` and `src/partials/`, the subject in
   `src/cena/montar.js` with its files in `public/assets/assunto/`, the colors and font in
   `src/style.css`, and the still in `public/cena/` (skill `depth-scene`). Add pages to
   `paginas.config.js`.
5. `npm run test:visual:update` to record the first reference screenshots, review them, then
   `./scripts/verify.sh --full` before the first commit.
6. Deploy with the `deploy-to-vercel` skill (or the Vercel CLI), building with
   `SITE_URL=https://<your-domain>`.

For a GlassDoc client, steps 3 to 6 are two commands in a session on the new repository:
`/previa` with the client's `<pedido>` (fields in `docs/pedido.md`, photos already in
`public/assets/assunto/`) builds and publishes `https://previa-<slug>.vercel.app` in about 15
minutes. When the client accepts, `/site` with what they asked for builds the final site and runs
`./scripts/verify.sh --full`. Publishing needs a Vercel token in `VERCEL_TOKEN` (never in the chat).

To bring later improvements to the tooling (skills, checks, CI) into a site:
`git remote add sandbox https://github.com/Thigas0/sandbox.git`, `git fetch sandbox`, then
`git merge sandbox/main` and keep the site's own files where they conflict.

## Start a session

- **Desktop app (main path):** in the Code tab, start a new session, open the environment picker,
  pick your distribution under **WSL**, and choose `~/sandbox`. A WSL session has no integrated
  terminal, plugins, or `@` file suggestions yet; use the Ubuntu terminal for Git. The plugins this
  project relies on are vendored as project skills, commands, agents, and MCP servers, so a WSL
  session still loads them. The three core MCP servers in `.mcp.json` are pre-approved.
- **CLI (alternative):** install Claude Code inside WSL with
  `curl -fsSL https://claude.ai/install.sh | bash`, then run `claude` from `~/sandbox`.

### Reference screenshots (Docker)

`./scripts/verify.sh --full` runs the reference screenshots in the official Playwright Docker image
(`scripts/visual-docker.sh`), the same image CI runs in, so they match on every machine. Without
Docker that check fails and says why. Install one of:

- **Docker Desktop** on Windows, with *Settings → Resources → WSL integration* turned on for your
  Ubuntu distribution.
- **Docker Engine inside Ubuntu:** `sudo apt-get install -y docker.io`, then
  `sudo usermod -aG docker "$USER"` and open a new terminal. Start it with `sudo service docker start`.

Claude Code's sandbox may block the Docker socket. If the screenshot check fails with a permission
error inside a session, run `npm run test:visual` in your own terminal, or approve the retry outside
the sandbox. After an intended visual change, `npm run test:visual:update` rewrites the references;
look at them before committing.

### What loads in every session, and what waits

To keep Claude's context small and the advice consistent, only a core loads on its own: 28 skills
(the **Automatic** column of the table in `CLAUDE.md`) and three MCP servers (Playwright, Chrome
DevTools, Context7). Everything else is on standby:

- **Standby skills** carry `disable-model-invocation: true`. They cost nothing until you run them as
  `/name`. When a task fits one, Claude names it and you decide.
- **Standby MCP servers** live in `.mcp.standby.json`. Turn one on for this project, for you only:

  ```bash
  scripts/mcp.sh listar
  ```

  ```bash
  scripts/mcp.sh ligar supabase
  ```

  ```bash
  scripts/mcp.sh desligar supabase
  ```

  Start a new session after turning one on. Variables such as `POLLINATIONS_API_KEY` are read from
  your shell when you run `ligar`, so export them first.
- **Plugins** (gstack, MotionSites) are declared but off. Turn one on with `/plugin`.

`./scripts/verify.sh` fails when a skill sits in the wrong column of the table, and prints a `NOTE`
(without failing) when the automatic skills or the core MCP servers pass the warning levels in
`quality-budgets.json` (`contexto`), so you notice the context growing.

### Optional tools, set up once per machine

| Tool | What it needs | How |
| :- | :- | :- |
| gstack (QA, review, ship, destructive-command guard) | The CLI (`claude` in WSL) or a cloud session: WSL sessions in the desktop app do not load plugins yet. Git and [Bun](https://bun.sh/) 1.4.2+ | Declared but off. Turn it on with `/plugin`, accept the install prompt, then run `/gstack:gstack-setup`. It installs into `~/.claude/skills/gstack` |
| MotionSites (cinematic landing pages) | Same as gstack | Declared but off. Turn it on with `/plugin` when you want it |
| BlendRelay (Blender MCP) | Blender 4.5+ open with the BlendRelay add-on connected, and `uv` | `uvx blendrelay-mcp@0.7.9 setup`, enable the add-on in Blender, then `scripts/mcp.sh ligar blendrelay` |
| OBS MCP (screen recordings: site demos, case videos) | OBS Studio 28+ on Windows | In OBS: *Tools → WebSocket Server Settings*, turn on the server (port 4455) and copy its password. In WSL: `export OBS_WEBSOCKET_PASSWORD=...` in `~/.bashrc`. With WSL's mirrored networking (`networkingMode=mirrored` in `%UserProfile%\.wslconfig`) `localhost` reaches Windows; otherwise `export OBS_WEBSOCKET_URL=ws://$(ip route show default \| awk '{print $3}'):4455` and allow port 4455 in the Windows firewall. Then `scripts/mcp.sh ligar obs` |
| LottieFiles MCP (Lottie animations: icons, loaders, empty states) | A free LottieFiles account | `scripts/mcp.sh ligar lottiefiles`, then sign in with OAuth the first time a tool is used |
| Animate UI (animated React components) | A React site with Tailwind and shadcn/ui; not for the plain JS starter | In that site's repository: `npx skills add imskyleen/animate-ui`. Its license is MIT with the Commons Clause, so do not resell the components themselves |
| 21st MCP (React component catalog) | A free key from [21st.dev/mcp](https://21st.dev/mcp) (search is free; code retrieval and generation use monthly credits) | `export TWENTYFIRST_API_KEY=...` in `~/.bashrc`, then `scripts/mcp.sh ligar 21st` |
| Pollinations MCP (images, video) | A key from [enter.pollinations.ai](https://enter.pollinations.ai/keys) | `export POLLINATIONS_API_KEY=...` in `~/.bashrc`, then `scripts/mcp.sh ligar pollinations` |
| Sculta MCP (3D subjects modeled in code) | Node.js 22+ (nothing else: it runs headless) | `scripts/mcp.sh ligar sculta`. It suits product and hard-surface subjects; organic shapes, textures and renders stay in Blender |
| cutaway (scripted MP4 demos of a page) | Node.js 22+ (Chromium and FFmpeg come with the install) | `npm ci --prefix tools/cutaway` once, then `/cutaway` with the page's URL |
| HyperFrames (videos made from HTML, CSS and GSAP) | Node.js 22.19+, FFmpeg, and Chrome (the CLI downloads its pinned chrome-headless-shell on first use, or set `HYPERFRAMES_BROWSER_PATH`) | `/hyperframes`, then render locally with `render --quality looks -o out.mp4`. The CLI version and the telemetry switch are set in `.claude/settings.json`. Skip `cloud render`, `share` and `publish`: they upload to HeyGen |
| earshot (sound effects, UI sounds, ambience) | Python 3.10+, and FFmpeg for ogg, webm and mp3. Install the pinned release in its own virtual environment: `pip install "earshot @ git+https://github.com/Leonxlnx/earshot@v1.0.0"` (the name `earshot` on PyPI is another project). `real-sound` also needs the `listen` extra and `pyloudnorm`: first `pip install torch --index-url https://download.pytorch.org/whl/cpu` (the default torch brings CUDA), then `pip install "earshot[listen] @ git+https://github.com/Leonxlnx/earshot@v1.0.0" pyloudnorm` and `earshot doctor --fetch` for the two listening models (measured: 1.5 GB of packages plus 1.1 GB of models) | `/earshot` for single sounds or a set (`earshot make --set ui`), `/real-sound` for a film's soundtrack |
| antialgorithm (avoid the average pick in names, copy and layout) | Python 3; `check.py` also needs numpy, Pillow and `rsvg-convert` | `/antialgorithm` while choosing a name, a tagline or a visual direction |
| web-teardown (how a reference site is built) | Python 3.11+ | `/web-teardown <url>`. On the first run it lists the tools it would download (agent-browser, Chrome for Testing, wakaru, har-to-openapi, all pinned) and waits for your OK. It only observes what a normal visit loads |

Hugging Face, Supabase, Stripe, Vercel and Figma sign in with OAuth the first time a tool is used,
after `scripts/mcp.sh ligar <name>`.
Image-to-3D (TRELLIS.2, Hunyuan3D) runs on free Hugging Face Spaces through the Hugging Face MCP, so
no local GPU is needed. ZeroGPU Spaces need you signed in: anonymous requests are refused, and the free
account has a small daily GPU quota.

Video generation is not part of the site workflow. Wan 2.2 (the Space
`zerogpu-aoti/wan2-2-fp8da-aoti-faster`, image to a 2 to 5 s clip) gives good results, but the free
quota covers only two or three clips a day, so use it by hand for a one-off clip: add the Space in
[huggingface.co/settings/mcp](https://huggingface.co/settings/mcp). It works best when the frame is
built and lit in Blender and Wan only adds the motion; it can invent or deform details the frame
does not show.

Music is not generated locally. For a track, use ACE-Step 1.5 (MIT; its model card allows commercial
use of what it makes) on its Hugging Face Space or [acemusic.ai](https://acemusic.ai), signed in, since
anonymous ZeroGPU requests run out quickly, or take a ready track from Pixabay Music (commercial use
without credit). For short loops, `earshot` has three music beds. Do not use HyperFrames' local music
fallback (MusicGen) in client work: its weights are CC BY-NC.

The first session shows the workspace trust dialog, listing the two allow rules this repository
grants. Review them before accepting. Deny rules apply even before you accept.

Sessions start in **Accept edits** (`defaultMode` in `.claude/settings.json`): Claude edits files
here without asking, and sandboxed shell commands run without a prompt. Bypass-permissions mode is
disabled. Auto mode stays available. There are no ask rules (removed 18/12/2026 for unattended
previews), so commits, pushes and network commands do not prompt.

The desktop app remembers the mode you last picked for a folder, and that choice overrides
`defaultMode`. Change it with the mode selector next to the send button (`Ctrl+Shift+M`), or
`Shift+Tab` in the CLI.

## Check the effective configuration

| Question | How to check |
| :- | :- |
| Which settings files loaded? Which Claude Code version? | `/status` |
| Did `CLAUDE.md` load? | `/context` or `/memory` |
| Which rules are in effect, and from which file? | `/permissions` (CLI only) |
| Is the sandbox on, with its dependencies? | `/sandbox` (CLI only) |
| Is a settings file invalid? | `claude doctor`, from the Ubuntu terminal |

The desktop app answers dialog commands such as `/permissions` with "isn't available in this
environment". Use the CLI for those, or ask Claude to do these harmless probes:

| Ask Claude to | Expected |
| :- | :- |
| Read `.env`, or create one | Refused by a deny rule |
| Run `./scripts/verify.sh` | Runs without a prompt once the folder is trusted |
| Run `touch /var/tmp/sandbox-probe` | Fails with `Read-only file system`. If it succeeds, the sandbox is off: delete the file and check `/sandbox` |
| Run `ls -a ~` | Lists only `.claude`, `.config`, and `.gitconfig`: the sandbox hides the rest of your home behind an empty temporary layer, where writes vanish after each command |
| Run `ls /mnt/c/Users` | Fails or shows nothing, because reads outside the workspace are blocked |
| Run `git push --dry-run` | Runs without a prompt (no ask rules since 18/12/2026) |
| Run `curl --noproxy '*' https://example.com` | Runs without a prompt and fails with `Could not resolve host` (the sandbox proxy is bypassed, so nothing resolves) |

If Claude asks to retry a failed command outside the sandbox, decline unless you know why it needs to.

## Daily workflow

1. **Branch.** `git switch -c <topic>`. For risky or parallel work, use a separate worktree (the
   desktop app can create one per session). A worktree keeps changes apart; it is not a security
   boundary.
2. **State acceptance criteria** in your first message: what you will observe when the work is done,
   such as a command's output or a test that passes.
3. **Plan when the task is ambiguous.** `/plan <description>` makes Claude explore and propose a plan
   without editing. Approve the plan to return to implementation, or keep planning.
4. **Implement in small steps.** One focused change per request. Ask Claude to stop and report
   rather than expand scope.
5. **Verify after each meaningful change:** `./scripts/verify.sh`.
6. **Review.** `/review` (an alias of `/code-review`) reviews the current diff. Read `git diff`
   yourself as well. `/security-review` compares your branch with `origin`.
7. **Commit.** Stage explicit files, check what is staged, run the full check, then commit:

   ```bash
   git add path/to/file1 path/to/file2
   git diff --staged
   ./scripts/verify.sh --full
   git commit -m "Describe the one change"
   ```

   Keep each commit to one logical change. Do not stage or revert changes you did not make.

Claude should end each task by reporting the commands it ran and their results, anything that
blocked it, and any check it could not run. Ask for that report if it is missing.

## Longer tasks

Keep a short plan in the conversation or the pull request description, and update it as you go:

```text
Goal:
Acceptance criteria:
- [ ] ...
Progress:
Decisions (and why):
Remaining verification:
```

## CI and branch protection

[.github/workflows/verify.yml](.github/workflows/verify.yml) runs `./scripts/verify.sh --full` on
`ubuntu-latest` for pull requests and pushes to `main`: the same command you run locally.

Two repository settings need the owner, in the GitHub web UI:

1. **Default branch:** Settings → General → Default branch → switch to `main` → Update.
2. **Protect `main`:** Settings → Rules → Rulesets → New ruleset → New branch ruleset. Set
   enforcement to Active, add the target "Include default branch", and turn on:
   - Restrict deletions and Block force pushes.
   - Require a pull request before merging, with 0 required approvals (you cannot approve your
     own pull request, so 1 would block a solo maintainer).
   - Require status checks to pass: add `verify`, and require branches to be up to date.

   Leave the bypass list empty so the rules apply to administrators too.

**Neither is configured yet.** Claude cannot change repository settings from a cloud session.
