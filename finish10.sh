#!/bin/bash
# encode v10 (60 fps), then run every check side by side
set -e; cd "$(dirname "$0")"; D=out/frames12; O=the_doorbell_part2_v10.mp4; n=$(ls $D/*.jpg | wc -l); [ $n = 2750 ] || { echo "only $n frames"; exit 1; }
ffmpeg -v error -y -framerate 60 -i $D/%05d.jpg -i audio/mix6.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 19 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $O; ls -la $O
mkdir -p out/even out/s38; for i in $(seq 0 1374); do ln -f $D/$(printf %05d $((i*2))).jpg out/even/$(printf %05d $i).jpg; done
(.venv/bin/python qa10.py) & (.venv/bin/python motion.py out/even 1375 > out/motion12.txt; awk '$2<.75{n++; printf "%s ",$1} END{print "-> stiff:",n+0}' out/motion12.txt; awk '{s+=$2} END{print "mean motion new",s/NR}' out/motion12.txt; awk '{s+=$2} END{print "mean motion old",s/NR}' out/motion11.txt) & (.venv/bin/python out/chk.py $O base.en 2>/dev/null) &
wait
