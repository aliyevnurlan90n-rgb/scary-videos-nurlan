#!/bin/bash
# after the main render: redo the third jump and the clock shot, then the finished video
cd /home/user/scary-videos-nurlan/doll; while pgrep -f render_p1.sh > /dev/null; do sleep 5; done
mkdir -p o/p1_old; for f in $(seq 26 39) $(seq 241 278); do p=$(printf "%04d.jpg" $f); [ -e o/p1/$p ] && mv o/p1/$p o/p1_old/; done
./render_p1.sh > o/p1b.log 2>&1; tail -1 o/p1b.log
../.venv/bin/python finish1.py /home/user/scary-videos-nurlan/the_doorbell_part1_3D.mp4 2>&1 | tail -1; ls -la ../the_doorbell_part1_3D.mp4; date -u +%H:%M
