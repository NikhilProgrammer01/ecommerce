#!/usr/bin/env bash
# Run every Maestro flow on the running Android emulator, with a screen recording per flow.
# Usage: bash scripts/phoneship/android-run.sh <output-dir>
set -uo pipefail
OUT="$(realpath -m "${1:-evidence/after/android}")"
ROOT="$(pwd)"
APK="$(node -e "console.log(require('./phoneship.config.json').android.apk)")"
FLOWS="$(node -e "console.log(require('./phoneship.config.json').android.flows || '.maestro')")"
APP_ID="$(node -e "console.log(require('./phoneship.config.json').android.appId)")"
mkdir -p "$OUT"

adb install -r "$APK" || { echo "[phoneship] could not install $APK"; exit 1; }

failed=0
shopt -s nullglob
for flow in "$ROOT/$FLOWS"/*.yaml "$ROOT/$FLOWS"/*.yml; do
  name="$(basename "${flow%.*}")"
  [[ "$name" == _* ]] && continue
  mkdir -p "$OUT/$name"
  adb shell rm -f "/sdcard/$name.mp4" >/dev/null 2>&1
  adb shell screenrecord --time-limit 170 --bit-rate 2000000 "/sdcard/$name.mp4" &
  rec=$!
  sleep 1
  ( cd "$OUT/$name" && maestro test -e APP_ID="$APP_ID" --test-output-dir "$OUT/$name/maestro" "$flow" ) || { echo "[phoneship] FAILED: $name"; failed=1; }
  adb shell pkill -INT screenrecord >/dev/null 2>&1 || true
  wait "$rec" 2>/dev/null || true
  sleep 2
  adb pull "/sdcard/$name.mp4" "$OUT/$name/recording.mp4" >/dev/null 2>&1 || true
done
exit $failed
