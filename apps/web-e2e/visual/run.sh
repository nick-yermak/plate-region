#!/usr/bin/env bash
# Runs the visual tests in the Playwright image that matches the installed @playwright/test.
set -euo pipefail

cd "$(dirname "$0")/../../.."
version="$(node -p "require('@playwright/test/package.json').version")"

exec docker run --rm --init --ipc=host \
  --platform linux/arm64 \
  -e VISUAL_IN_DOCKER=1 \
  -v "$PWD:/work" -w /work \
  "mcr.microsoft.com/playwright:v${version}-noble" \
  node_modules/.bin/playwright test -c apps/web-e2e/playwright.visual.config.mts "$@"
