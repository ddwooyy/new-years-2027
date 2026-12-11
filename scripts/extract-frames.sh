#!/usr/bin/env bash
# Helper script: Extract an MP4/MOV video into WebP frames for 1:1 Apple-style scroll scrubbing.
#
# Usage:
#   ./scripts/extract-frames.sh path/to/your-video.mp4 180
#
# Then set `mode: 'frames'` and `frameCount` in `src/config/experience.js`.

set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <input-video.mp4> [target-fps=24]"
  exit 1
fi

INPUT_VIDEO="$1"
FPS="${2:-24}"
OUT_DIR="public/frames"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg belum terpasang. Pasang via Homebrew: brew install ffmpeg"
  exit 1
fi

mkdir -p "$OUT_DIR"
rm -f "$OUT_DIR"/frame_*.webp

echo "Mengekstrak frame WebP (1920px, ${FPS}fps) dari: $INPUT_VIDEO ..."
ffmpeg -i "$INPUT_VIDEO" \
  -vf "fps=${FPS},scale=1920:-2:flags=lanczos" \
  -c:v libwebp -quality 82 \
  "$OUT_DIR/frame_%04d.webp"

COUNT=$(ls -1 "$OUT_DIR"/frame_*.webp | wc -l | tr -d ' ')
echo "Selesai! $COUNT frame tersimpan di $OUT_DIR/"
echo "Langkah berikutnya: ubah ENGINE_CONFIG.mode = 'frames' dan frameCount = $COUNT di src/config/experience.js"
