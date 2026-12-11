#!/usr/bin/env bash
# Runs the reference-screenshot tests (tests/e2e/visual.spec.js) inside the official Playwright Docker
# image, the same image CI runs in, so the screenshots render the same on every machine.
#
#   ./scripts/visual-docker.sh            compare against the committed references
#   ./scripts/visual-docker.sh --update   rewrite the references (review them before committing)
#
# Needs Docker running (see CONTRIBUTING.md). The image tag follows the installed @playwright/test.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
update=()
case "${1:-}" in
  --update) update=(--update-snapshots) ;;
  '') ;;
  *) echo "unknown argument: $1" >&2; exit 2 ;;
esac

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is not installed. Install it (CONTRIBUTING.md, 'Reference screenshots') and run again."
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  echo "Docker is installed but not running (or this user cannot reach it). Start Docker and run again."
  exit 1
fi

version="$(cd "$root" && node -p "require('@playwright/test/package.json').version" 2>/dev/null)" || {
  echo "node_modules is missing: run npm ci"
  exit 1
}
image="mcr.microsoft.com/playwright:v${version}-noble"

# Run as the calling user so dist/ and test-results/ stay owned by them; HOME points somewhere
# writable for npm's cache.
docker run --rm --ipc=host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e PLAYWRIGHT_DOCKER=1 -e CI="${CI:-}" \
  -v "$root:/work" -w /work \
  "$image" \
  npx playwright test tests/e2e/visual.spec.js --project=desktop --trace off "${update[@]}"
