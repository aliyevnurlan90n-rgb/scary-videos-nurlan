#!/bin/bash
# horror cut: encode (60 fps) and run every check side by side
set -e; cd "$(dirname "$0")"; D=out/frames20; O=the_doorbell_part2_43s.mp4; N=2578; n=$(ls $D/*.jpg | wc -l); [ $n = $N ] || { echo "only $n frames"; exit 1; }
ffmpeg -v error -y -framerate 60 -i $D/%05d.jpg -i audio/mix16.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 23 -maxrate 15M -bufsize 30M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $O; ls -la $O
mkdir -p out/even20 out/s60; for i in $(seq 0 1288); do ln -f $D/$(printf %05d $((i*2))).jpg out/even20/$(printf %05d $i).jpg; done
sed "s/the_doorbell_part2_final_v2.mp4/$O/" qa12.py > out/qa20.py
(.venv/bin/python out/qa20.py) & (.venv/bin/python motion.py out/even20 1289 > out/motion20.txt; awk '$2<.75{n++; printf "%s ",$1} END{print "-> stiff:",n+0}' out/motion20.txt) & (.venv/bin/python out/chk.py $O base.en 2>/dev/null) & (.venv/bin/python - <<'P'
import os,shutil; os.makedirs('out/s60',exist_ok=True)
for i in range(20,2578,63): shutil.copy(f'out/frames20/{i:05d}.jpg',f'out/s60/a_{i/60:05.2f}.jpg')
P
.venv/bin/python out/sheet.py out/s60 out/s60.png 17 112) & wait
