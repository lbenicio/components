#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_root"

cf_cli="$project_root/node_modules/.bin/cf"
if [[ ! -x "$cf_cli" ]]; then
  echo "Cloudflare CLI is missing; install the locked project dependencies first." >&2
  exit 1
fi

exec "$cf_cli" deploy --prebuilt
