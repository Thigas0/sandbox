#!/usr/bin/env bash
# Turn the standby MCP servers in .mcp.standby.json on or off for this project, for you only.
#
#   scripts/mcp.sh listar            list the core and standby servers, and which are on
#   scripts/mcp.sh ligar NAME        add NAME to this project (claude mcp, local scope)
#   scripts/mcp.sh desligar NAME     remove it again
#
# Local scope lives in ~/.claude.json, so nothing here is committed. ${VAR} and ${VAR:-default} in
# the standby file are filled from your environment when you turn a server on; their values are
# never printed. Restart Claude Code (or start a new session) to load the change.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
standby="$root/.mcp.standby.json"

usage() {
  sed -n '2,10p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit 2
}

[ -f "$standby" ] || {
  echo "Missing $standby" >&2
  exit 1
}
command -v python3 >/dev/null || {
  echo "python3 is required" >&2
  exit 1
}

# server_json NAME: print NAME's config from the standby file with ${VAR} filled in, and warn on
# stderr about each variable that is empty.
server_json() {
  python3 -I - "$standby" "$1" <<'PY'
import json, os, re, sys

path, name = sys.argv[1], sys.argv[2]
servers = json.load(open(path, encoding="utf-8")).get("mcpServers", {})
if name not in servers:
    print(f"'{name}' is not a standby server. Choose one of: {', '.join(servers)}", file=sys.stderr)
    sys.exit(1)
empty = []

def fill(value):
    if isinstance(value, str):
        def sub(m):
            got = os.environ.get(m.group(1)) or (m.group(3) or "")
            if not got:
                empty.append(m.group(1))
            return got
        return re.sub(r"\$\{([A-Za-z_][A-Za-z0-9_]*)(:-([^}]*))?\}", sub, value)
    if isinstance(value, list):
        return [fill(v) for v in value]
    if isinstance(value, dict):
        return {k: fill(v) for k, v in value.items()}
    return value

config = fill(servers[name])
for var in sorted(set(empty)):
    print(f"warning: {var} is empty; set it in your shell and run this again if the server needs it", file=sys.stderr)
print(json.dumps(config))
PY
}

cmd="${1:-}"
case "$cmd" in
  listar)
    python3 -I - "$root/.mcp.json" "$standby" <<'PY'
import json, sys

core = json.load(open(sys.argv[1], encoding="utf-8")).get("mcpServers", {})
data = json.load(open(sys.argv[2], encoding="utf-8"))
print("Core (every session):", ", ".join(core))
print("Standby (scripts/mcp.sh ligar NAME):")
for name in data.get("mcpServers", {}):
    print(f"  {name:16} {data.get('descricoes', {}).get(name, '')}")
PY
    if command -v claude >/dev/null; then
      echo "On in this project (claude mcp list):"
      (cd "$root" && claude mcp list 2>/dev/null) | sed 's/^/  /'
    fi
    ;;
  ligar)
    [ $# -eq 2 ] || usage
    command -v claude >/dev/null || {
      echo "The claude CLI is not on PATH. Install Claude Code, or add the server by hand from $standby" >&2
      exit 1
    }
    json="$(server_json "$2")" || exit 1
    (cd "$root" && claude mcp add-json --scope local "$2" "$json") >/dev/null || {
      echo "claude mcp add-json failed for $2 (is it already on? try: scripts/mcp.sh desligar $2)" >&2
      exit 1
    }
    echo "$2 is on for this project. Start a new Claude Code session to load it."
    ;;
  desligar)
    [ $# -eq 2 ] || usage
    command -v claude >/dev/null || {
      echo "The claude CLI is not on PATH" >&2
      exit 1
    }
    (cd "$root" && claude mcp remove --scope local "$2") >/dev/null || {
      echo "$2 was not on for this project" >&2
      exit 1
    }
    echo "$2 is off for this project."
    ;;
  *) usage ;;
esac
