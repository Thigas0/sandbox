#!/usr/bin/env bash
# Tests for scripts/verify.sh. Each case builds a temporary fixture holding a copy of the real
# .claude/settings.json, runs the verifier against it, and checks the exit code.
# Exits 1 if any case fails.
set -uo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
verify="$repo/scripts/verify.sh"
failed=0

# Assembled at run time so this file does not trip the scanner it is testing.
fake_aws_key="AKIA""ABCDEFGHIJKLMNOP"

# edit_settings DIR PYTHON: run the Python statement with the fixture's settings bound to `s`, then save.
edit_settings() {
  python3 -I - "$1/.claude/settings.json" "$2" <<'PY'
import json, sys

path, change = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as f:
    s = json.load(f)
exec(change, {"s": s})
with open(path, "w", encoding="utf-8") as f:
    json.dump(s, f, indent=2)
PY
}

# run_case NAME EXPECTED_EXIT ARRANGE [MUST_NOT_PRINT] [MUST_PRINT]
# ARRANGE is a command string evaluated with $d set to the fixture directory.
run_case() {
  local name="$1" expected="$2" arrange="$3" secret="${4:-}" wanted="${5:-}" d out status problem=""
  d="$(mktemp -d)"
  mkdir -p "$d/.claude"
  cp "$repo/.claude/settings.json" "$d/.claude/"
  if ! eval "$arrange"; then
    problem="arrange step failed"
  else
    out="$(bash "$verify" --root "$d" 2>&1)"
    status=$?
    if [ "$status" -ne "$expected" ]; then
      problem="exit code $status, expected $expected"
    elif [ -n "$secret" ] && [[ $out == *"$secret"* ]]; then
      problem="output echoed the secret value"
    elif [ -n "$wanted" ] && [[ $out != *"$wanted"* ]]; then
      problem="output lacks: $wanted"
    fi
  fi
  if [ -n "$problem" ]; then
    printf 'FAIL  %s (%s)\n%s\n' "$name" "$problem" "${out:-}"
    failed=$((failed + 1))
  else
    echo "PASS  $name"
  fi
  rm -rf "$d"
}

run_case 'clean fixture passes' 0 ':'
run_case '.env.example is allowed' 0 'echo "API_KEY=changeme" >"$d/.env.example"'
run_case 'missing settings fails' 1 'rm "$d/.claude/settings.json"'
run_case 'invalid settings JSON fails' 1 'echo "{ not json" >"$d/.claude/settings.json"'
run_case 'removing the bypass-mode lock fails' 1 \
  'edit_settings "$d" "del s[\"permissions\"][\"disableBypassPermissionsMode\"]"'
run_case 'removing the read block outside the workspace fails' 1 \
  'edit_settings "$d" "del s[\"permissions\"][\"blockReadsOutsideWorkingDirectories\"]"'
run_case 'allowing all Bash commands fails' 1 \
  'edit_settings "$d" "s[\"permissions\"][\"allow\"].append(\"Bash(*)\")"'
run_case 'allowing all PowerShell commands fails' 1 \
  'edit_settings "$d" "s[\"permissions\"][\"allow\"].append(\"PowerShell\")"'
run_case 'dropping the PowerShell git push prompt fails' 1 \
  'edit_settings "$d" "s[\"permissions\"][\"ask\"].remove(\"PowerShell(git push *)\")"'
run_case 'dropping the unsandboxed-retry prompt fails' 1 \
  'edit_settings "$d" "s[\"permissions\"][\"ask\"].remove(\"Bash(dangerouslyDisableSandbox:true)\")"'
run_case 'dropping the .env read deny fails' 1 \
  'edit_settings "$d" "s[\"permissions\"][\"deny\"].remove(\"Read(.env)\")"'
run_case 'turning the sandbox off fails' 1 \
  'edit_settings "$d" "s[\"sandbox\"][\"enabled\"] = False"'
run_case 'shell syntax error fails' 1 'printf "if then\n" >"$d/broken.sh"'
run_case '.env file fails' 1 'echo "PLACEHOLDER=1" >"$d/.env"'
run_case 'personal settings file fails' 1 'echo "{}" >"$d/.claude/settings.local.json"'
run_case 'secret-looking content fails without being echoed' 1 \
  'echo "aws_access_key_id = $fake_aws_key" >"$d/notes.txt"' "$fake_aws_key"
run_case 'ignored .env in a Git work tree passes' 0 \
  'git -C "$d" init -q && echo ".env" >"$d/.gitignore" && echo "PLACEHOLDER=1" >"$d/.env"'
run_case 'whitespace error in an uncommitted change fails' 1 \
  'git -C "$d" init -q && echo "ok" >"$d/a.txt" && git -C "$d" add a.txt && echo "trailing " >"$d/a.txt"'

# add_skill DIR FOLDER FRONTMATTER: write .claude/skills/FOLDER/SKILL.md with the given frontmatter lines.
add_skill() {
  mkdir -p "$1/.claude/skills/$2"
  printf -- '---\n%b\n---\n\nBody.\n' "$3" >"$1/.claude/skills/$2/SKILL.md"
}

run_case 'a listed skill with a description passes' 0 \
  'add_skill "$d" alpha "name: alpha\ndescription: Does a." && echo "| alpha | src |" >"$d/.claude/skills/SOURCES.md"'
run_case 'a skill missing from SOURCES.md fails' 1 \
  'add_skill "$d" alpha "name: alpha\ndescription: Does a." && echo "nothing" >"$d/.claude/skills/SOURCES.md"'
run_case 'two skills with the same name fail' 1 \
  'add_skill "$d" alpha "name: same\ndescription: A." && add_skill "$d" beta "name: same\ndescription: B." && echo "alpha beta" >"$d/.claude/skills/SOURCES.md"'
run_case 'a skill without a description fails' 1 \
  'add_skill "$d" alpha "name: alpha" && echo "alpha" >"$d/.claude/skills/SOURCES.md"'

run_case 'an automatic skill missing from CLAUDE.md fails' 1 \
  'add_skill "$d" alpha "name: alpha\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "# Rules" >"$d/CLAUDE.md"'
run_case 'an automatic skill routed in CLAUDE.md passes' 0 \
  'add_skill "$d" alpha "name: alpha\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "| Task | \`alpha\` |" >"$d/CLAUDE.md"'
run_case 'a standby skill missing from CLAUDE.md fails' 1 \
  'add_skill "$d" alpha "name: alpha\ndisable-model-invocation: true\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "# Rules" >"$d/CLAUDE.md"'
run_case 'a standby skill in the Standby column passes' 0 \
  'add_skill "$d" alpha "name: alpha\ndisable-model-invocation: true\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "| Task | | \`alpha\` |" >"$d/CLAUDE.md"'
run_case 'an automatic skill in the Standby column fails' 1 \
  'add_skill "$d" alpha "name: alpha\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "| Task | | \`alpha\` |" >"$d/CLAUDE.md"'
run_case 'a standby skill in the Automatic column fails' 1 \
  'add_skill "$d" alpha "name: alpha\ndisable-model-invocation: true\ndescription: Does a." && echo "alpha" >"$d/.claude/skills/SOURCES.md" && echo "| Task | \`alpha\` | |" >"$d/CLAUDE.md"'
run_case 'more automatic skills than the warning level passes with a note' 0 \
  'add_skill "$d" alpha "name: alpha\ndescription: A." && add_skill "$d" beta "name: beta\ndescription: B." && echo "alpha beta" >"$d/.claude/skills/SOURCES.md" && echo "| Task | \`alpha\`, \`beta\` | |" >"$d/CLAUDE.md" && echo "{\"contexto\": {\"skillsAutomaticasAviso\": 1}}" >"$d/quality-budgets.json"' '' 'NOTE  contexto: 2 automatic skills'

# write_mcp DIR CORE_JSON STANDBY_JSON: write .mcp.json and .mcp.standby.json into the fixture.
write_mcp() {
  printf '%s' "$2" >"$1/.mcp.json"
  printf '%s' "$3" >"$1/.mcp.standby.json"
}
pinned='{"command":"npx","args":["-y","pkg@1.2.3"]}'
run_case 'pinned core and described standby MCP servers pass' 0 \
  'write_mcp "$d" "{\"mcpServers\":{\"a\":$pinned}}" "{\"descricoes\":{\"b\":\"B\"},\"mcpServers\":{\"b\":$pinned}}"'
run_case 'an unpinned MCP package fails' 1 \
  'write_mcp "$d" "{\"mcpServers\":{\"a\":{\"command\":\"npx\",\"args\":[\"-y\",\"pkg@latest\"]}}}" "{}"'
run_case 'a server in both MCP files fails' 1 \
  'write_mcp "$d" "{\"mcpServers\":{\"a\":$pinned}}" "{\"descricoes\":{\"a\":\"A\"},\"mcpServers\":{\"a\":$pinned}}"'
run_case 'a standby MCP server without a description fails' 1 \
  'write_mcp "$d" "{}" "{\"mcpServers\":{\"b\":$pinned}}"'
run_case 'a core MCP list over the warning level passes with a note' 0 \
  'write_mcp "$d" "{\"mcpServers\":{\"a\":$pinned,\"b\":$pinned}}" "{}" && echo "{\"contexto\": {\"mcpNucleoAviso\": 1}}" >"$d/quality-budgets.json"' '' 'NOTE  contexto: .mcp.json loads 2'

# The security-header check runs inside the site checks, which need a package.json; call it alone.
headers_case() {
  local name="$1" expected="$2" json="$3" d out status
  d="$(mktemp -d)"
  printf '%s' "$json" >"$d/vercel.json"
  out="$(bash -c 'source <(sed -n "/^check_security_headers() {/,/^}/p" "$1"); root="$2"; check_security_headers' _ "$verify" "$d" 2>&1)"
  if { [ "$expected" -eq 0 ] && [ -z "$out" ]; } || { [ "$expected" -eq 1 ] && [ -n "$out" ]; }; then
    echo "PASS  $name"
  else
    printf 'FAIL  %s (output: %s)\n' "$name" "${out:-none}"
    failed=$((failed + 1))
  fi
  rm -rf "$d"
}
good_headers='{"headers":[{"source":"/(.*)","headers":[{"key":"Content-Security-Policy","value":"default-src '"'"'self'"'"'; script-src '"'"'self'"'"'; object-src '"'"'none'"'"'; frame-ancestors '"'"'none'"'"'"},{"key":"X-Content-Type-Options","value":"nosniff"},{"key":"Referrer-Policy","value":"strict-origin-when-cross-origin"},{"key":"Permissions-Policy","value":"camera=()"}]}]}'
headers_case 'complete security headers pass' 0 "$good_headers"
headers_case 'a missing CSP fails' 1 "${good_headers/Content-Security-Policy/X-Other}"
headers_case "script-src 'unsafe-inline' fails" 1 "${good_headers/script-src \'self\'/script-src \'self\' \'unsafe-inline\'}"
headers_case 'no headers rule for every page fails' 1 '{"headers":[]}'

# scripts/publicar-previa.sh, offline: a fake build and a fake Vercel CLI that records what it saw.
# publish_case NAME EXPECTED_EXIT ARGS CLI_BODY CHECK
# CHECK is evaluated with $d (fixture), $out (stdout+stderr) and $seen (the CLI's record).
publish_case() {
  local name="$1" expected="$2" args="$3" cli_body="$4" check="$5" d out status seen problem=""
  d="$(mktemp -d)"
  mkdir -p "$d/repo/scripts" "$d/bin"
  cp "$repo/scripts/publicar-previa.sh" "$d/repo/scripts/"
  printf '{"scripts":{"build":"mkdir -p dist && cp -R public/. dist/ && echo page > dist/index.html"}}\n' >"$d/repo/package.json"
  printf '{"headers":[]}\n' >"$d/repo/vercel.json"
  git -C "$d/repo" init -q
  printf '#!/usr/bin/env bash\n%s\n' "$cli_body" >"$d/bin/vercel"
  chmod +x "$d/bin/vercel"
  out="$(cd "$d/repo" && VERCEL_TOKEN=tok-secret-123 VERCEL_CLI="$d/bin/vercel" SEEN="$d/seen" \
    bash scripts/publicar-previa.sh $args 2>&1)"
  status=$?
  seen="$(cat "$d/seen" 2>/dev/null)"
  if [ "$status" -ne "$expected" ]; then
    problem="exit code $status, expected $expected"
  elif [[ $out == *tok-secret-123* ]]; then
    problem="output echoed the token"
  elif ! eval "$check"; then
    problem="check failed: $check"
  fi
  if [ -n "$problem" ]; then
    printf 'FAIL  %s (%s)\n%s\n%s\n' "$name" "$problem" "$out" "$seen"
    failed=$((failed + 1))
  else
    echo "PASS  $name"
  fi
  rm -rf "$d"
}
record='{ echo "cwd=$PWD"; echo "args=$*"; echo "telemetry=$VERCEL_TELEMETRY_DISABLED"; ls -a; cat previa.json; } >"$SEEN"; echo "https://x-123.vercel.app"'
publish_case 'publish deploys from outside the repo with vercel.json and previa.json' 0 'baddogs --lead 1550' "$record" \
  '[[ $out == *"https://previa-baddogs.vercel.app"* && $seen != *"cwd=$d/repo"* && $seen == *vercel.json* && $seen == *index.html* && $seen == *"{\"lead\":1550,\"slug\":\"baddogs\"}"* && $seen == *telemetry=1* && $seen == *"--name previa-baddogs"* ]]'
publish_case 'publish honours --nome' 0 'baddogs --nome previa-baddogs-teste' "$record" \
  '[[ $out == *"https://previa-baddogs-teste.vercel.app"* && $seen == *"--name previa-baddogs-teste"* ]]'
publish_case 'publish refuses a slug with unsafe characters' 2 '../x' "$record" '[ -z "$seen" ]'
publish_case 'a failed deploy exits 1 without echoing the token' 1 'baddogs' \
  'echo "Error: token=$VERCEL_TOKEN is invalid" >&2; exit 1' '[[ $out == *"deploy failed"* ]]'

# scripts/fotos-google.mjs, with a fake Google (no network)
if out="$(node --test "$repo/tests/fotos-google.test.mjs" 2>&1)"; then
  echo "PASS  fotos-google.mjs tests"
else
  printf 'FAIL  fotos-google.mjs tests\n%s\n' "$out"
  failed=$((failed + 1))
fi

if [ "$failed" -gt 0 ]; then
  printf '\n%s test(s) failed.\n' "$failed"
  exit 1
fi
printf '\nAll tests passed.\n'
exit 0
