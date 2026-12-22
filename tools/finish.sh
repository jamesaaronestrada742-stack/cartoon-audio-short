#!/usr/bin/env bash
# Encode frames + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"
mkdir -p out
[[ -f mix_raw.wav ]] || { echo "mix_raw.wav missing in $(pwd):" >&2; ls -la >&2; exit 1; }
LOUDNESS=$(ffmpeg -hide_banner -nostats -i mix_raw.wav -filter_complex ebur128=peak=true -f null - 2>&1 | awk '/^[[:space:]]*I:/ {v=$2} END {print v}')
[[ "$LOUDNESS" =~ ^-?[0-9]+([.][0-9]+)?$ ]] || { echo "Could not measure integrated loudness: '$LOUDNESS'" >&2; ffmpeg -hide_banner -i mix_raw.wav -f null - 2>&1 | tail -20 >&2; exit 1; }
GAIN=$(awk -v i="$LOUDNESS" 'BEGIN { printf "%.6f", -14 - i }')
echo "Integrated loudness: $LOUDNESS LUFS; applying linear gain: ${GAIN} dB"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${GAIN}dB,alimiter=limit=0.8912509:level=disabled" -ar 48000 -ac 2 mix.wav
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg; echo "$F"
