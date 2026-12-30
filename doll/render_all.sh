#!/bin/bash
# renders every missing frame; safe to start again
cd /home/user/scary-videos-nurlan/doll; PY=/home/user/scary-videos-nurlan/real/.venv/bin/python; D=o/final; mkdir -p $D
$PY full.py room 720 4 .13 $D all; $PY full.py porch 720 4 .13 $D all; $PY full.py bed 720 4 .13 $D all; $PY full.py run 720 4 .13 $D all; THR=.13 $PY shot.py all 720 4 $D
echo "ALLDONE $(ls $D | wc -l)"
