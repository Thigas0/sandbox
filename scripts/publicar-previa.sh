#!/usr/bin/env bash
# Publishes a preview on Vercel: writes public/previa.json, builds, copies dist/ and vercel.json to a
# folder OUTSIDE the repository, and deploys from there. Deploying from outside keeps the Vercel CLI
# from reading the last commit (a commit not authored by a team member is refused) and keeps the
# security headers, which live in vercel.json and are lost when only dist/ is uploaded.
#
# Usage: scripts/publicar-previa.sh <slug> [--lead N] [--nome previa-<slug>] [--escopo glassdoc-thigas]
# Needs VERCEL_TOKEN in the environment. Behind a proxy that adds the real token, any letters-and-digits
# placeholder works (the CLI refuses one with a hyphen). Prints only the preview URL.
# VERCEL_CLI overrides the CLI command (the tests use a fake one).
set -uo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
vercel_cli="${VERCEL_CLI:-npx --yes vercel@68.6.0}"

slug="" lead="" nome="" escopo="glassdoc-thigas"
while [ $# -gt 0 ]; do
  case "$1" in
    --lead) lead="${2:-}"; shift 2 ;;
    --nome) nome="${2:-}"; shift 2 ;;
    --escopo) escopo="${2:-}"; shift 2 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) slug="$1"; shift ;;
  esac
done

if ! [[ $slug =~ ^[a-z0-9]([a-z0-9-]{0,40}[a-z0-9])?$ ]]; then
  echo "usage: scripts/publicar-previa.sh <slug> [--lead N] [--nome NAME] (slug: lowercase letters, digits, hyphens)" >&2
  exit 2
fi
if [ -n "$lead" ] && ! [[ $lead =~ ^[0-9]+$ ]]; then
  echo "--lead must be a number" >&2
  exit 2
fi
nome="${nome:-previa-$slug}"
if ! [[ $nome =~ ^[a-z0-9][a-z0-9-]{0,62}$ ]]; then
  echo "--nome must be lowercase letters, digits and hyphens" >&2
  exit 2
fi

cd "$repo" || exit 1
mkdir -p public
if [ -n "$lead" ]; then
  printf '{"lead":%s,"slug":"%s"}\n' "$lead" "$slug" >public/previa.json
else
  printf '{"slug":"%s"}\n' "$slug" >public/previa.json
fi

if ! npm run build >/dev/null 2>&1; then
  echo "build failed: run npm run build to see why" >&2
  exit 1
fi

saida="$(mktemp -d)"
trap 'rm -rf "$saida"' EXIT
cp -R dist/. "$saida/"
cp vercel.json "$saida/"

log="$saida/.deploy.log"
url="$(cd "$saida" && VERCEL_TELEMETRY_DISABLED=1 $vercel_cli deploy --prod --yes \
  --scope "$escopo" --name "$nome" 2>"$log")"
status=$?
if [ "$status" -ne 0 ]; then
  echo "deploy failed (exit $status). Last lines of the CLI output:" >&2
  tail -n 15 "$log" | sed -E 's/(token|TOKEN)[=: ]+[^ ]+/\1=<hidden>/g' >&2
  exit 1
fi

echo "https://$nome.vercel.app"
# The CLI's own deployment URL, for vercel inspect.
deploy_url="$(printf '%s\n' "$url" | grep -oE 'https://[a-z0-9.-]+\.vercel\.app' | head -n 1)"
[ -n "$deploy_url" ] && echo "deployment: $deploy_url" >&2
exit 0
