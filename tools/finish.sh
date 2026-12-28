#!/usr/bin/env bash
# Encode rendered frames + mix -> 1080x1920 mp4, then run blocking QC.
# Usage: bash finish.sh "Title Of Short" [timeline.json]
set -e
T="${1:-short}"
TL="${2:-work/timeline.json}"
F="out/${T// /-}.mp4"
mkdir -p out

ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 2 mix.wav

# Measure rendered frame count so audio is padded to the exact video duration (zero A/V drift)
FRAME_COUNT=$(ls -1 frames/f*.jpg 2>/dev/null | wc -l | tr -d ' ')
VID_DUR=$(python3 -c "print(f'{int(\"$FRAME_COUNT\")/30.0:.3f}')")

ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -af "apad" \
  -t "$VID_DUR" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -color_range tv \
  -c:a aac -b:a 192k -movflags +faststart "$F"

ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x10" -frames:v 1 out/qa_sheet.jpg

# Blocking: more than 0.8s of dead silence at the end means the tail was cut
LAST=$(ffmpeg -i "$F" -vn -af silencedetect=n=-50dB:d=0.8 -f null - 2>&1 | grep -o 'silence_end: [0-9.]*' | tail -1 | cut -d' ' -f2)
if [ -n "$LAST" ] && python3 -c "import sys; sys.exit(0 if abs($LAST - $VID_DUR) < 0.15 else 1)"; then
  echo "FAIL: dead silence at the end of the video"; exit 1
fi

if [ -f "$TL" ]; then
  python3 tools/qc_validate.py "$F" --timeline "$TL" --out out/qc_report
else
  python3 tools/qc_validate.py "$F" --out out/qc_report
fi
echo "$F"
