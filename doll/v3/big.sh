#!/bin/bash
# sharp full HD render, two at a time, hook first. Finished pictures are skipped, so it can be restarted
cd /home/user/scary-videos-nurlan/doll/v3; B=/home/user/scary-videos-nurlan/real/.venv/bin/python; O=/home/user/scary-videos-nurlan/doll/o/p3s; mkdir -p $O; i=$1
r(){ [ $1 = run ] && unset NOMB || export NOMB=1; $B p3.py $1 1080 2 .13 $O $2 $3 >> $O/log$i.txt 2>&1; }
r room f0-149 $i/2
if [ $i = 0 ]; then r run all 0/1; r entry all 0/1; r bath f0-800 0/1; else r room f149-600 0/1; fi
r bath all $i/2; r room all 0/1
