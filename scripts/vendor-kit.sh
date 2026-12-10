#!/usr/bin/env bash
# Refresh the vendored FDE Delivery Kit under backend/fdep-kit/.
#
# Usage: scripts/vendor-kit.sh [git-ref]
#
# Clones aws-samples/sample-fdep-mcp-server at the given ref (default: main),
# builds it, and copies only the runtime pieces (compiled core, catalog,
# schemas, launcher) into backend/fdep-kit/. The kit's runtime npm
# dependencies are declared in backend/package.json, which the Kiro Crew
# gateway installs before it starts the backend; keep those versions in sync
# with the kit's package.json and core/package.json.
set -euo pipefail

REF="${1:-main}"
REPO_URL="https://github.com/aws-samples/sample-fdep-mcp-server.git"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/backend/fdep-kit"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

git clone --quiet "$REPO_URL" "$WORK/kit"
git -C "$WORK/kit" checkout --quiet "$REF"
COMMIT="$(git -C "$WORK/kit" rev-parse HEAD)"

(cd "$WORK/kit" && npm ci --no-audit --no-fund >/dev/null && npm run build >/dev/null)

rm -rf "$DEST"
mkdir -p "$DEST/core" "$DEST/adapters"
cp -R "$WORK/kit/bin" "$DEST/bin"
cp -R "$WORK/kit/core/dist" "$DEST/core/dist"
rm -f "$DEST/core/dist/tsconfig.tsbuildinfo"
cp "$WORK/kit/core/package.json" "$DEST/core/package.json"
cp -R "$WORK/kit/programs" "$WORK/kit/lenses" "$WORK/kit/schemas" "$WORK/kit/pipelines" "$DEST/"
cp "$WORK/kit/adapters/manifest.json" "$DEST/adapters/manifest.json"
cp "$WORK/kit/package.json" "$WORK/kit/LICENSE" "$WORK/kit/README.md" "$WORK/kit/CHANGELOG.md" "$DEST/"

KIT_VERSION="$(node -p "require('$WORK/kit/package.json').version")"
cat > "$DEST/VENDORED.json" <<EOF
{
  "upstream": "$REPO_URL",
  "ref": "$REF",
  "commit": "$COMMIT",
  "version": "$KIT_VERSION",
  "license": "MIT-0"
}
EOF

echo "Vendored FDE Delivery Kit $KIT_VERSION ($COMMIT) into $DEST"
echo "Check backend/package.json dependencies against:"
node -e "const a=require('$WORK/kit/package.json').dependencies, b=require('$WORK/kit/core/package.json').dependencies; console.log(JSON.stringify({...a,...b}, null, 2))"
