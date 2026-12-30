#!/bin/bash
# encode v10 (60 fps), then run every check side by side
set -e; cd "$(dirname "$0")"; D=out/frames13; O=the_doorbell_part2_final.mp4; n=$(ls $D/*.jpg | wc -l); [ $n = 2776 ] || { echo "only $n frames"; exit 1; }
ffmpeg -v error -y -framerate 60 -i $D/%05d.jpg -i audio/mix10.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 19 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $O; ls -la $O
mkdir -p out/even13 out/s41; for i in $(seq 0 1387); do ln -f $D/$(printf %05d $((i*2))).jpg out/even13/$(printf %05d $i).jpg; done
(.venv/bin/python qa11.py) & (.venv/bin/python motion.py out/even13 1388 > out/motion13.txt; awk '$2<.75{n++; printf "%s ",$1} END{print "-> stiff:",n+0}' out/motion13.txt; awk '{s+=$2} END{print "mean motion new",s/NR}' out/motion13.txt; awk '{s+=$2} END{print "mean motion old",s/NR}' out/motion12.txt) & (.venv/bin/python out/chk.py $O base.en 2>/dev/null) &
wait
