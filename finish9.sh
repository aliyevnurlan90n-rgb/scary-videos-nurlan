#!/bin/bash
set -e; cd "$(dirname "$0")"; n=$(ls out/frames11/*.jpg | wc -l); [ $n = $(python3 -c "import json;print(json.load(open('src/timing6.json'))['frames'])") ] || { echo "only $n frames"; exit 1; }
ffmpeg -v error -y -framerate 30 -i out/frames11/%05d.jpg -i audio/mix6.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest the_doorbell_part2_v9.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 the_doorbell_part2_v9.mp4; ls -la the_doorbell_part2_v9.mp4
