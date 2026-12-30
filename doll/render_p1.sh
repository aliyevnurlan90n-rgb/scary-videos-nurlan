#!/bin/bash
# renders every missing frame of part 1; safe to start again
cd /home/user/scary-videos-nurlan/doll; PY=/home/user/scary-videos-nurlan/real/.venv/bin/python; D=o/p1; mkdir -p $D
for k in cam stairs lock mine sleep; do $PY p1.py $k 720 4 .13 $D all; done
echo "ALLDONE $(ls $D/*.jpg | wc -l)"
