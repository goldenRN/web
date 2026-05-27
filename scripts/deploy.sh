#!/usr/bin/env bash

set -euo pipefail

APP_NAME="${APP_NAME:-sosmedica-web}"
APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"

echo "==> Deploying ${APP_NAME}"
cd "${APP_DIR}"

if [ ! -f package.json ]; then
  echo "package.json not found in ${APP_DIR}" >&2
  exit 1
fi

echo "==> Installing dependencies"
npm ci

echo "==> Building Next.js app"
npm run build

echo "==> Restarting PM2 app"
if pm2 describe "${APP_NAME}" >/dev/null 2>&1; then
  pm2 reload ecosystem.config.js --only "${APP_NAME}" --update-env
else
  pm2 start ecosystem.config.js --only "${APP_NAME}"
fi

echo "==> Saving PM2 process list"
pm2 save

echo "==> Done"
