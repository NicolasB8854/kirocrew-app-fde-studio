"""Launch the vendored FDE Delivery Kit MCP server (stdio) for a Kiro Crew session.

Kiro Crew rewrites a Python launch target in an app's ``mcpServers`` entry to its
absolute path inside the installed app, but leaves a ``node`` entry's relative
script path as authored, which would then resolve against each session's project
folder. This stdlib-only shim anchors everything on its own location and replaces
itself with ``node <app>/backend/fdep-kit/bin/fdep-mcp.mjs``.
"""

import os
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = HERE / "fdep-kit"
ENTRY = KIT / "bin" / "fdep-mcp.mjs"

# Where Node.js usually lives when the gateway was started from the Dock and
# PATH is minimal. Checked after PATH.
CANDIDATE_DIRS = [
    "/opt/homebrew/bin",
    "/usr/local/bin",
    "/usr/bin",
    str(Path.home() / ".volta" / "bin"),
    str(Path.home() / ".local" / "share" / "mise" / "shims"),
    str(Path.home() / ".asdf" / "shims"),
    str(Path.home() / ".fnm" / "aliases" / "default" / "bin"),
]


def find_node() -> str | None:
    override = os.environ.get("FDE_NODE")
    if override and os.access(override, os.X_OK):
        return override
    found = shutil.which("node")
    if found:
        return found
    nvm = Path.home() / ".nvm" / "versions" / "node"
    if nvm.is_dir():
        versions = sorted(nvm.iterdir(), key=lambda p: p.name, reverse=True)
        CANDIDATE_DIRS[:0] = [str(v / "bin") for v in versions]
    for d in CANDIDATE_DIRS:
        p = Path(d) / "node"
        if p.is_file() and os.access(p, os.X_OK):
            return str(p)
    return None


def main() -> int:
    if not ENTRY.is_file():
        print(f"[fde-kit] missing {ENTRY}", file=sys.stderr)
        return 1
    node = find_node()
    if not node:
        print("[fde-kit] Node.js 22+ not found on PATH or in the usual install locations; set FDE_NODE", file=sys.stderr)
        return 1
    env = dict(os.environ)
    env["FDE_WORKSPACE"] = str(KIT)
    os.execve(node, [node, str(ENTRY), *sys.argv[1:]], env)
    return 0  # not reached


if __name__ == "__main__":
    sys.exit(main())
