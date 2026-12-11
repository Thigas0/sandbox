# sandbox

A starting point for building websites with Claude Code, used as a GitHub template: a Vite site
(plain HTML, CSS, and JavaScript, with a three.js scene behind the hero), 120+ vendored skills with a
routing table, MCP servers, and one verification gate (formatting, lint, build, bundle and scene
budgets, security headers, browser and accessibility tests, reference screenshots, dependency audit,
Lighthouse). Each new site is a repository created from this template.

- [CONTRIBUTING.md](CONTRIBUTING.md): one-time setup (Windows + WSL 2), starting a session, and the daily loop.
- [CLAUDE.md](CLAUDE.md): the instructions Claude follows in this repository.
- [docs/agent-boundaries.md](docs/agent-boundaries.md): what is enforced, what is only guidance, and known gaps.

## Start a new site

On GitHub, **Use this template → Create a new repository**, then follow "Start a new site" in
[CONTRIBUTING.md](CONTRIBUTING.md).

## Set up this repository (inside WSL 2 or Linux)

```bash
git clone https://github.com/Thigas0/sandbox.git ~/sandbox
cd ~/sandbox && ./scripts/setup-wsl.sh
```

## Develop

```bash
npm run dev        # local server with live reload: http://localhost:5173
npm run build      # production build in dist/
npm run test:e2e   # Playwright tests on desktop and phone, with an axe accessibility check
```

## Verify

```bash
./scripts/verify.sh          # fast checks, after each meaningful change
./scripts/verify.sh --full   # plus the verifier's own tests; CI runs this
```

Requires bash 4.4+, git, python3, and Node.js 22+. Exits nonzero when a check fails.
