#!/bin/bash
# horror cut: encode (60 fps) and run every check side by side
set -e; cd "$(dirname "$0")"; D=out/frames16; O=the_doorbell_part2_horror_preview.mp4; N=4290; n=$(ls $D/*.jpg | wc -l); [ $n = $N ] || { echo "only $n frames"; exit 1; }
ffmpeg -v error -y -framerate 60 -i $D/%05d.jpg -i audio/mix12.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 23 -maxrate 9M -bufsize 18M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $O; ls -la $O
mkdir -p out/even16 out/s50; for i in $(seq 0 2144); do ln -f $D/$(printf %05d $((i*2))).jpg out/even16/$(printf %05d $i).jpg; done
sed "s/the_doorbell_part2_final_v2.mp4/$O/" qa12.py > out/qa16.py
(.venv/bin/python out/qa16.py) & (.venv/bin/python motion.py out/even16 2145 > out/motion16.txt; awk '$2<.75{n++; printf "%s ",$1} END{print "-> stiff:",n+0}' out/motion16.txt) & (.venv/bin/python out/chk.py $O base.en 2>/dev/null) & (.venv/bin/python - <<'P'
import os,shutil; os.makedirs('out/s50',exist_ok=True); [os.remove('out/s50/'+x) for x in os.listdir('out/s50')]
for i in range(20,4290,63): shutil.copy(f'out/frames16/{i:05d}.jpg',f'out/s50/a_{i/60:05.2f}.jpg')
P
.venv/bin/python out/sheet.py out/s50 out/s50.png 17 112) & wait
