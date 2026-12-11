#!/usr/bin/env bash
# Single verification entry point. Exits 0 when every check passes, 1 otherwise.
#
#   ./scripts/verify.sh            fast checks, run after each meaningful change
#   ./scripts/verify.sh --full     fast checks plus the verifier's own tests, browser tests and Lighthouse (what CI runs)
#   ./scripts/verify.sh --root DIR check DIR instead of this repository (the tests use this)
#
# Requires bash 4.4+, git, and python3 (to read JSON). Reports where a problem is, never a secret value.
set -uo pipefail

full=0
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
while [ $# -gt 0 ]; do
  case "$1" in
    --full) full=1 ;;
    --root) root="${2:?--root needs a directory}"; shift ;;
    -h | --help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
  shift
done
root="$(cd "$root" && pwd)" || exit 2
failed=0

# check NAME FUNCTION: every line FUNCTION prints is a problem. No output and exit 0 means the check passed.
check() {
  local name="$1" out status
  out="$("$2" 2>&1)"
  status=$?
  if [ "$status" -eq 0 ] && [ -z "$out" ]; then
    echo "PASS  $name"
    return
  fi
  echo "FAIL  $name"
  [ -n "$out" ] || out="exited with status $status"
  printf '%s\n' "$out" | sed 's/^/        /'
  failed=$((failed + 1))
}

in_repo=0
if command -v git >/dev/null 2>&1 && git -C "$root" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  in_repo=1
fi

# Tracked files plus untracked files that are not ignored: everything a commit could pick up.
# Symlinks are skipped so the scans never read outside the repository.
files=()
if [ "$in_repo" -eq 1 ]; then
  while IFS= read -r -d '' f; do
    [ -f "$root/$f" ] && [ ! -L "$root/$f" ] && files+=("$f")
  done < <(git -C "$root" ls-files -z --cached --others --exclude-standard)
else
  echo "NOTE  Not a Git work tree (or git is not on PATH): checking every file under $root"
  while IFS= read -r -d '' f; do
    files+=("${f#./}")
  done < <(cd "$root" && find . -path ./.git -prune -o -type f -print0)
fi

check_settings() {
  local path="$root/.claude/settings.json"
  [ -f "$path" ] || { echo "file is missing"; return; }
  command -v python3 >/dev/null 2>&1 || { echo "python3 is required to read the settings"; return; }
  python3 -I - "$path" <<'PY'
import json, re, sys

try:
    with open(sys.argv[1], encoding="utf-8") as f:
        settings = json.load(f)
except (OSError, ValueError) as e:
    print(f"not valid JSON: {e}")
    sys.exit()
p = settings.get("permissions") or {}
allow, ask, deny = (list(p.get(k) or []) for k in ("allow", "ask", "deny"))

if p.get("disableBypassPermissionsMode") != "disable":
    print('permissions.disableBypassPermissionsMode must be "disable"')
if p.get("defaultMode") in ("bypassPermissions", "auto"):
    print(f"permissions.defaultMode must not be {p['defaultMode']}")
if p.get("blockReadsOutsideWorkingDirectories") is not True:
    print("permissions.blockReadsOutsideWorkingDirectories must be true")
whole_shell = [r for r in allow if re.fullmatch(r"\*|(Bash|PowerShell)(\(\s*(\*|:\*)?\s*\))?", r)]
if whole_shell:
    print("permissions.allow must not allow a whole shell: " + ", ".join(whole_shell))
if "Read(.env)" not in deny:
    print("permissions.deny must contain Read(.env)")
for rule in ("Bash(git push *)", "PowerShell(git push *)", "Bash(dangerouslyDisableSandbox:true)"):
    if rule not in ask + deny:
        print(f"permissions.ask or permissions.deny must contain {rule}")
if (settings.get("sandbox") or {}).get("enabled") is not True:
    print("sandbox.enabled must be true")
PY
}

check_shell_syntax() {
  local f
  for f in "${files[@]}"; do
    [[ $f == *.sh ]] || continue
    bash -n "$root/$f" 2>&1 | sed "s|^$root/||"
  done
  return 0
}

check_secret_files() {
  local f
  for f in "${files[@]}"; do
    [[ $f =~ (^|/)\.env\.example$ ]] && continue
    if [[ $f =~ (^|/)\.env(\..+)?$ || $f =~ \.(pem|key)$ || $f =~ (^|/)\.claude/settings\.local\.json$ || $f =~ (^|/)CLAUDE\.local\.md$ ]]; then
      echo "$f must not be committed"
    fi
  done
  return 0
}

secret_names=('private key block' 'AWS access key id' 'GitHub token' 'Anthropic API key')
secret_patterns=('-----BEGIN [A-Z ]*PRIVATE KEY-----' '\bAKIA[0-9A-Z]{16}\b' '\bgh[pousr]_[A-Za-z0-9]{36,}\b' '\bsk-ant-[A-Za-z0-9_-]{20,}')
check_secret_content() {
  local f i line
  for f in "${files[@]}"; do
    [ "$(wc -c <"$root/$f")" -le 1048576 ] || continue
    for i in "${!secret_patterns[@]}"; do
      # Keep only the line number, so the matched text is never printed.
      grep -nIE -e "${secret_patterns[$i]}" -- "$root/$f" | cut -d: -f1 | while IFS= read -r line; do
        echo "$f:$line: possible ${secret_names[$i]}"
      done
    done
  done
  return 0
}

check_diff_whitespace() {
  # Keep the "file:line: problem" lines and drop the echoed file content.
  { git -C "$root" diff --check; git -C "$root" diff --cached --check; } | grep -v '^[+-]'
  return 0
}

check_skills() {
  python3 -I - "$root/.claude/skills" "$root/CLAUDE.md" "$root/quality-budgets.json" "$context_note" <<'PY'
import json, os, re, sys

skills, claude_md, budgets, note = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
try:
    with open(claude_md, encoding="utf-8") as f:
        routing = f.read()
except OSError:
    routing = None
try:
    with open(os.path.join(skills, "SOURCES.md"), encoding="utf-8") as f:
        sources = f.read()
except OSError:
    print(".claude/skills/SOURCES.md is missing")
    sources = ""
seen = {}
kinds = {}
for folder in sorted(os.listdir(skills)):
    path = os.path.join(skills, folder)
    if not os.path.isdir(path):
        continue
    try:
        with open(os.path.join(path, "SKILL.md"), encoding="utf-8") as f:
            text = f.read()
    except OSError:
        print(f"{folder}: SKILL.md is missing")
        continue
    m = re.match(r"---\r?\n(.*?)\r?\n---", text, re.S)
    if not m:
        print(f"{folder}: SKILL.md has no frontmatter")
        continue
    fm = m.group(1)
    if not re.search(r"^description:\s*\S", fm, re.M):
        print(f"{folder}: frontmatter has no description")
    n = re.search(r"^name:\s*['\"]?([^'\"\n]+?)['\"]?\s*$", fm, re.M)
    name = n.group(1) if n else folder
    if name in seen:
        print(f"{folder}: skill name '{name}' is also used by {seen[name]}")
    seen[name] = folder
    if sources and not re.search(rf"(?<![\w-]){re.escape(folder)}(?![\w-])", sources):
        print(f"{folder}: not listed in SOURCES.md (record its source and license)")
    manual = bool(re.search(r"^disable-model-invocation:\s*true\s*$", fm, re.M))
    kinds[folder] = kinds[name] = manual
    if routing is not None and f"`{folder}`" not in routing and f"`{name}`" not in routing:
        print(f"{folder}: missing from CLAUDE.md (add it to 'Which skill for what')")
# The routing table: column 2 is Automatic, column 3 is Standby. A skill in the wrong column
# misleads Claude about what it can load on its own.
for line in (routing or "").splitlines():
    cells = [c.strip() for c in line.strip().strip("|").split("|")] if line.startswith("|") else []
    if len(cells) < 3:
        continue
    for col, want_manual, label in ((1, False, "Automatic"), (2, True, "Standby")):
        for ref in re.findall(r"`([a-z0-9][a-z0-9-]*)`", cells[col]):
            if ref in kinds and kinds[ref] != want_manual:
                why = "has disable-model-invocation: true" if kinds[ref] else "loads automatically"
                print(f"{ref}: listed under {label} in CLAUDE.md but {why}")
automatic = sorted({f for f, m in kinds.items() if not m and os.path.isdir(os.path.join(skills, f))})
try:
    with open(budgets, encoding="utf-8") as f:
        limit = json.load(f).get("contexto", {}).get("skillsAutomaticasAviso")
except (OSError, ValueError):
    limit = None
# A warning, not a failure: it shows how much loads into every session.
if limit is not None and len(automatic) > limit:
    with open(note, "a", encoding="utf-8") as f:
        f.write(f"contexto: {len(automatic)} automatic skills load in every session (warning above "
                f"{limit} in quality-budgets.json); move the ones you rarely need to Standby\n")
PY
}

check_mcp() {
  python3 -I - "$root/.mcp.json" "$root/.mcp.standby.json" "$root/quality-budgets.json" "$context_note" <<'PY'
import json, os, re, sys

def load(path):
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except ValueError as e:
        print(f"{os.path.basename(path)} is not valid JSON: {e}")
        return None

core = (load(sys.argv[1]) or {}).get("mcpServers", {})
standby_file = load(sys.argv[2]) or {}
standby = standby_file.get("mcpServers", {})
for name in sorted(set(core) & set(standby)):
    print(f"{name}: in both .mcp.json and .mcp.standby.json")
for name in sorted(set(standby) - set(standby_file.get("descricoes", {}))):
    print(f"{name}: no entry in .mcp.standby.json descricoes (say what it is for)")
for source, servers in ((".mcp.json", core), (".mcp.standby.json", standby)):
    for name, server in servers.items():
        if server.get("command") not in ("npx", "uvx"):
            continue
        pkgs = [a for a in server.get("args", []) if not a.startswith("-")][:1]
        if not pkgs or not re.search(r".@\d+\.\d+\.\d+$", pkgs[0]):
            print(f"{source} {name}: pin the package to an exact version (name@x.y.z)")
try:
    limit = load(sys.argv[3]).get("contexto", {}).get("mcpNucleoAviso")
except AttributeError:
    limit = None
# A warning, not a failure, like the automatic-skill count.
if limit is not None and len(core) > limit:
    with open(sys.argv[4], "a", encoding="utf-8") as f:
        f.write(f"contexto: .mcp.json loads {len(core)} MCP servers in every session (warning above "
                f"{limit} in quality-budgets.json); move the ones you rarely need to .mcp.standby.json\n")
PY
}

check_security_headers() {
  python3 -I - "$root/vercel.json" <<'PY'
import json, re, sys

try:
    with open(sys.argv[1], encoding="utf-8") as f:
        config = json.load(f)
except (OSError, ValueError) as e:
    print(f"vercel.json is not valid JSON: {e}")
    sys.exit()
rule = next((r for r in config.get("headers") or [] if r.get("source") == "/(.*)"), None)
if rule is None:
    print('vercel.json needs a headers rule for "/(.*)" so every page gets the security headers')
    sys.exit()
h = {x.get("key", "").lower(): x.get("value", "") for x in rule.get("headers") or []}
csp = h.get("content-security-policy", "")
if not csp:
    print("Content-Security-Policy is missing")
else:
    directives = {d.split()[0]: d for d in (p.strip() for p in csp.split(";")) if d}
    script = directives.get("script-src") or directives.get("default-src", "")
    for weak in ("'unsafe-inline'", "'unsafe-eval'", "*", "data:"):
        if weak in script.split():
            print(f"Content-Security-Policy: script-src allows {weak}")
    if directives.get("object-src", "") != "object-src 'none'":
        print("Content-Security-Policy needs object-src 'none'")
    if "frame-ancestors" not in directives and "x-frame-options" not in h:
        print("Content-Security-Policy needs frame-ancestors (or set X-Frame-Options)")
if h.get("x-content-type-options", "").lower() != "nosniff":
    print("X-Content-Type-Options must be nosniff")
for key in ("referrer-policy", "permissions-policy"):
    if not h.get(key):
        print(f"{key} is missing")
PY
}

check_bundle() {
  [ -f "$root/quality-budgets.json" ] || return 0
  (cd "$root" && node scripts/check-bundle.mjs "$root")
}

check_lighthouse() {
  [ -f "$root/quality-budgets.json" ] || return 0
  (cd "$root" && node scripts/lighthouse.mjs "$root")
}

# Reference screenshots render the same only inside the Playwright Docker image. Inside it (CI, where
# PLAYWRIGHT_DOCKER=1) they run with the other browser tests; outside, this runs them through Docker.
check_visual_docker() {
  local out
  if ! out="$(bash "$root/scripts/visual-docker.sh" 2>&1)"; then
    printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -n 40
  fi
}

# Only what ships to visitors (dependencies, not devDependencies) blocks, from high severity up.
check_dependency_audit() {
  local out status
  out="$(cd "$root" && npm audit --omit=dev --audit-level=high 2>&1)"
  status=$?
  [ "$status" -eq 0 ] && return 0
  if printf '%s' "$out" | grep -qiE 'ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|network'; then
    echo "could not reach the npm registry to audit dependencies; run it again when online"
  else
    printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -n 30
  fi
}

check_self_tests() {
  local out
  [ -f "$root/tests/verify_test.sh" ] || { echo "tests/verify_test.sh is missing"; return; }
  out="$(bash "$root/tests/verify_test.sh" 2>&1)" || printf '%s\n' "$out"
}

check 'Claude Code guardrails (.claude/settings.json)' check_settings
check 'Shell scripts parse (bash -n)' check_shell_syntax
check 'No secret or personal files in the commit set' check_secret_files
check 'No secret-looking content' check_secret_content
if [ "$in_repo" -eq 1 ]; then
  check 'No whitespace errors or conflict markers in uncommitted changes' check_diff_whitespace
fi
# Notes that inform without failing: the context warnings and the 3D scene's frame measurement.
context_note="$(mktemp)"
scene_note="$(mktemp)"
trap 'rm -f "$context_note" "$scene_note"' EXIT
if [ -d "$root/.claude/skills" ]; then
  check 'Skills: unique names, a description, a source in SOURCES.md, the right column in CLAUDE.md' check_skills
fi
if [ -f "$root/.mcp.json" ] || [ -f "$root/.mcp.standby.json" ]; then
  check 'MCP servers: pinned versions, standby described, no duplicates' check_mcp
fi
[ -s "$context_note" ] && sed 's/^/NOTE  /' "$context_note"

# Site checks (Node). They run only where a package.json exists, so the verifier's own fixtures skip them.
# run_npm SCRIPT: run an npm script quietly; on failure print the end of its output (where test
# runners and linters put their summary) and the command to run for the rest.
run_npm() {
  local out
  [ -d "$root/node_modules" ] || { echo "node_modules is missing: run npm ci"; return; }
  if ! out="$(cd "$root" && npm run --silent "$1" 2>&1)"; then
    printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -n 40
    echo "npm run $1 failed; run it for the full output"
  fi
}
check_format() { run_npm format:check; }
check_lint() { run_npm lint; }
check_build() { run_npm build; }
# The browser tests also print the 3D scene's frame measurement; keep it to show after the check.
check_e2e() {
  local out
  [ -d "$root/node_modules" ] || { echo "node_modules is missing: run npm ci"; return; }
  out="$(cd "$root" && npm run --silent test:e2e 2>&1)"
  local status=$?
  printf '%s\n' "$out" | grep -o 'desempenho da cena: .*' | head -n 1 >"$scene_note"
  if [ "$status" -ne 0 ]; then
    printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -n 40
    echo "npm run test:e2e failed; run it for the full output"
  fi
}

has_site=0
[ -f "$root/package.json" ] && has_site=1
if [ "$has_site" -eq 1 ]; then
  check 'Formatting (prettier --check)' check_format
  check 'Lint (eslint)' check_lint
  check 'Build (vite build)' check_build
  check 'Bundle within budget (quality-budgets.json)' check_bundle
  if [ -f "$root/vercel.json" ]; then
    check 'Security headers in vercel.json (CSP, nosniff, framing, referrer, permissions)' check_security_headers
  fi
fi

if [ "$full" -eq 1 ]; then
  check 'Verifier self-tests (tests/verify_test.sh)' check_self_tests
  if [ "$has_site" -eq 1 ]; then
    if [ "${PLAYWRIGHT_DOCKER:-}" = "1" ]; then
      check 'Browser, accessibility and reference-screenshot tests (playwright + axe)' check_e2e
    else
      check 'Browser and accessibility tests (playwright + axe)' check_e2e
      check 'Reference screenshots in the Playwright Docker image (scripts/visual-docker.sh)' check_visual_docker
    fi
    [ -s "$scene_note" ] && sed 's/^/NOTE  /' "$scene_note"
    check 'Dependencies shipped to visitors: no high or critical advisories (npm audit)' check_dependency_audit
    check 'Lighthouse scores within budget (quality-budgets.json)' check_lighthouse
  fi
fi

if [ "$failed" -gt 0 ]; then
  printf '\n%s check(s) failed.\n' "$failed"
  exit 1
fi
printf '\nAll checks passed.\n'
exit 0
