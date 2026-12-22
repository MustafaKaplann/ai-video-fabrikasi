#!/bin/sh
# parcali_render.sh — render a story in N parallel parts, join them without re-encoding, put audio/mix.wav under it.
#   sh tools/parcali_render.sh <story> <scale> <out-name> [parts=3]        (run node render.mjs --cues and mix.py first)
set -e
S=$1; SC=$2; NAME=$3; N=${4:-3}; cd "$(dirname "$0")/../engine"; O=../stories/$S/out
F=$(python -c "import json;print(round(json.load(open('../stories/$S/audio/cues.json'))['DUR']*30))")
P=""; L=$O/$NAME.txt; : > $L; i=0
while [ $i -lt $N ]; do
  a=$(python -c "print($F*$i//$N/30)"); b=$(python -c "print($F*($i+1)//$N/30)")
  node render.mjs $S --scale=$SC --from=$a --to=$b --name=${NAME}_p$i > $O/${NAME}_p$i.log 2>&1 & P="$P $!"
  echo "file '${NAME}_p$i.mp4'" >> $L; i=$((i+1))
done
for p in $P; do wait $p; done
ffmpeg -v error -y -f concat -safe 0 -i $L -i ../stories/$S/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $O/$NAME.mp4
rm -f $O/${NAME}_p*.mp4 $O/${NAME}_p*.log $L
