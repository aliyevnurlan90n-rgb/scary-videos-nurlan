#!/bin/bash
# all checks on the finished file, side by side
V=$1; cd /home/user/scary-videos-nurlan
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate:format=duration,size -of default=nw=1 "$V" > doll/o/k1.txt 2>&1 &
ffmpeg -hide_banner -i "$V" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 > doll/o/k2.txt &
ffmpeg -hide_banner -i "$V" -vf "scale=180:-2,freezedetect=n=0.0012:d=0.4,blackdetect=d=0.15:pix_th=.06" -an -f null - 2>&1 | grep -oE "freeze_(start|duration): [0-9.]+|black_start:[0-9.]+ black_end:[0-9.]+" > doll/o/k3.txt &
.venv/bin/python out/chk.py "$V" base.en > doll/o/k4.txt 2>&1 &
wait; tail -n +1 doll/o/k1.txt doll/o/k2.txt doll/o/k3.txt doll/o/k4.txt
