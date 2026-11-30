#!/usr/bin/env bash
# compress GIFs with ffmpeg + gifsicle
set -euo pipefail

SRC_DIR="src/originals"
OUT_DIR="gifs"

if [ $# -lt 1 ]; then
  echo "Usage: $0 <source-file> [category]"
  exit 1
fi

SRC_FILE="$1"
CATEGORY="${2:-misc}"
BASE_NAME="$(basename "$SRC_FILE" | sed 's/\.[^.]*$//')"
OUT_FILE="$OUT_DIR/$CATEGORY/${BASE_NAME}.gif"

mkdir -p "$OUT_DIR/$CATEGORY"

# Convert to GIF (keep reasonable dimensions, 15fps)
ffmpeg -y -i "$SRC_FILE" -vf "fps=15,scale=480:-1:flags=lanczos" -loop 0 "$OUT_FILE.tmp.gif" -loglevel error

# Optimize with gifsicle
if command -v gifsicle >/dev/null 2>&1; then
  gifsicle -O3 --colors 256 "$OUT_FILE.tmp.gif" -o "$OUT_FILE"
else
  cp "$OUT_FILE.tmp.gif" "$OUT_FILE"
fi

rm -f "$OUT_FILE.tmp.gif"

echo "Optimized: $OUT_FILE"
