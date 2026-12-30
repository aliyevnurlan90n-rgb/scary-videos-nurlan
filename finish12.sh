#!/bin/bash
# encode the improved final (60 fps) and run every check side by side
set -e; cd "$(dirname "$0")"; D=out/frames14; O=the_doorbell_part2_final_v2.mp4; n=$(ls $D/*.jpg | wc -l); [ $n = 2776 ] || { echo "only $n frames"; exit 1; }
.venv/bin/python - <<'P'
# reused frames must be what the new code would draw: four spot checks, plus the joins
from PIL import Image,ImageChops; import numpy as np
g=lambda d,i:np.asarray(Image.open(f'out/{d}/{i:05d}.jpg').convert('L').resize((360,640)),float)
print('reuse check',[(i,round(np.abs(g('frames13',i)-g('frames14',i)).mean(),3)) for i in (700,1200,2300,2500)],'joins',[(i,round(np.abs(g('frames14',i)-g('frames14',i-1)).mean(),2),round(np.abs(g('frames13',i)-g('frames13',i-1)).mean(),2)) for i in (528,2020)])
P
ffmpeg -v error -y -framerate 60 -i $D/%05d.jpg -i audio/mix11.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 19 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $O; ls -la $O
mkdir -p out/even14 out/s45; for i in $(seq 0 1387); do ln -f $D/$(printf %05d $((i*2))).jpg out/even14/$(printf %05d $i).jpg; done
(.venv/bin/python qa12.py) & (.venv/bin/python motion.py out/even14 1388 > out/motion14.txt; awk '$2<.75{n++; printf "%s ",$1} END{print "-> stiff:",n+0}' out/motion14.txt; paste <(awk '{print $1,$2}' out/motion13.txt) <(awk '{print $2}' out/motion14.txt) | awk 'NR<=14||(NR>=58&&NR<=68)') & (.venv/bin/python out/chk.py $O base.en 2>/dev/null) & (.venv/bin/python - <<'P'
from PIL import Image,ImageDraw
r=[round(x*60) for x in [.05,.4,.75,1.0,1.1,1.3,1.55,1.7,1.95,2.2,2.4,2.6,2.8,3.2,3.6,3.8,4.0,4.6,5.2,5.8,6.4,6.6,7.6,8.6,28.9,29.3,29.7,30.0,30.5,30.8,31.2,31.7,31.9,32.2,32.6,32.9,33.1,33.4,33.6,33.8,44.0,44.2,44.4,44.7,45.0,45.2,45.6,46.1]]
o=Image.new('RGB',(12*163,4*290))
for k,i in enumerate(r): im=Image.open(f'out/frames14/{i:05d}.jpg').resize((163,290)); ImageDraw.Draw(im).text((4,4),f'{i/60:.2f}',fill='yellow'); o.paste(im,(k%12*163,k//12*290))
o.save('out/s45/all.png')
P
) &
wait
