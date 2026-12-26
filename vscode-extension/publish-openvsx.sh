#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm test
npm run syntax-check
npx --yes @vscode/vsce package --out aws-finops-guard.vsix
if [[ -z "${OVSX_PAT:-}" ]]; then
  echo "Packaged aws-finops-guard.vsix. Export OVSX_PAT from open-vsx.org and rerun to publish."
  exit 0
fi
npx --yes ovsx publish aws-finops-guard.vsix -p "$OVSX_PAT"
