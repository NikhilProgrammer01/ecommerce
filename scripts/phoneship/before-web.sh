#!/usr/bin/env bash
# "Before" evidence for web: run THIS PR's journey tests against the BASE commit's app.
# New screen → shows it doesn't exist yet. Bug → shows the bug. Failures are expected here.
set -uo pipefail
: "${BASE_SHA:?BASE_SHA is required}"
ROOT="$(pwd)"
BASE_DIR="$ROOT/../phoneship-base"
OUT="$ROOT/evidence/before/web"
TEST_DIR="$(node -e "console.log(require('./phoneship.config.json').web.testDir || 'e2e')")"

rm -rf "$BASE_DIR"
git worktree add --detach "$BASE_DIR" "$BASE_SHA" >/dev/null 2>&1 || { echo "[phoneship] could not check out base"; exit 0; }
rm -rf "$BASE_DIR/$TEST_DIR"
mkdir -p "$(dirname "$BASE_DIR/$TEST_DIR")"
cp -R "$ROOT/$TEST_DIR" "$BASE_DIR/$TEST_DIR"

R="node $ROOT/scripts/phoneship/run.mjs"
$R install --cwd "$BASE_DIR" || { echo "[phoneship] base install failed, no before evidence"; exit 0; }
$R web.build --cwd "$BASE_DIR" || { echo "[phoneship] base build failed, no before evidence"; exit 0; }
PHONESHIP_OUT="$OUT" $R web.e2e --cwd "$BASE_DIR" || echo "[phoneship] some journeys fail on the base commit (expected for new or fixed behaviour)"
git worktree remove --force "$BASE_DIR" >/dev/null 2>&1 || true
exit 0
