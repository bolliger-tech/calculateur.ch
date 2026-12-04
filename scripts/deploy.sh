#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

printf "\n▶ Building project...\n"
npm run build

printf "\n▶ Deploying to Cloudflare...\n"
npx wrangler deploy

printf "\n✔ Deployment complete.\n"
