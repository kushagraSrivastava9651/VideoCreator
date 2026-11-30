#!/usr/bin/env bash
# One-time tool install (shared with the pencil-explainer skill: same cache folder, nothing is installed twice). Safe to re-run; skips what is already there.
# Everything goes into one cache folder (default ~/.cache/pencil-explainer) so projects stay small.
set -euo pipefail
H="${PENCIL_HOME:-$HOME/.cache/pencil-explainer}"
mkdir -p "$H"
for tool in ffmpeg ffprobe node npm; do
  command -v "$tool" >/dev/null || { echo "missing: $tool — install it first (macOS: brew install ffmpeg node)"; exit 1; }
done
if [ ! -x "$H/venv/bin/python" ]; then
  PYBIN=""
  for p in python3.13 python3.12 python3.11 python3.10 python3; do command -v "$p" >/dev/null && { PYBIN="$p"; break; }; done
  [ -n "$PYBIN" ] || { echo "missing: python3"; exit 1; }
  echo "creating python env with $PYBIN"
  "$PYBIN" -m venv "$H/venv"
fi
"$H/venv/bin/python" -c "import faster_whisper, numpy, scipy, PIL" 2>/dev/null || {
  echo "installing python packages (speech-to-text, audio maths, images)…"
  "$H/venv/bin/pip" install -q --upgrade pip
  "$H/venv/bin/pip" install -q faster-whisper numpy scipy pillow
}
if [ ! -d "$H/node_modules/playwright" ]; then
  echo "installing the headless browser used for rendering…"
  (cd "$H" && { [ -f package.json ] || npm init -y >/dev/null; } && npm install --silent playwright@1.63.0)
fi
(cd "$H" && npx --no-install playwright install chromium-headless-shell >/dev/null 2>&1) || (cd "$H" && npx --no-install playwright install chromium)
# photo cut-outs: Apple Vision (macOS 14+) through a tiny Swift helper, compiled once
SK="$(cd "$(dirname "$0")" && pwd)"
if [ "$(uname)" = "Darwin" ] && command -v swiftc >/dev/null && [ ! -x "$H/bin/cs-cutout" ]; then
  mkdir -p "$H/bin"
  echo "compiling the photo cut-out helper (Apple Vision)…"
  swiftc -O "$SK/cutout.swift" -o "$H/bin/cs-cutout" 2>/dev/null || echo "note: could not compile the cut-out helper — photos will be used without cut-out"
fi
echo "pencil-explainer tools ready in $H"
