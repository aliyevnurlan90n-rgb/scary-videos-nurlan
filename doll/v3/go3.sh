#!/bin/bash
# final part 3 from the user's recording. go3.sh voice <mp3> [tempo] | render <0|1> | finish
set -e; cd /home/user/scary-videos-nurlan; PV=.venv/bin/python; O=doll/o/p3; mkdir -p $O doll/o/ov3
case $1 in
 voice) $PV voice/p20.py "$2" ${3:-1.10}; doll/v3/cuts.sh; (FPS=24 node render20o.mjs video doll/o/ov3 4 | tail -1) & $PV audio/make_mix20.py | tail -1; wait; $PV voice/chk20.py;;
 render) cd doll/v3; B=/home/user/scary-videos-nurlan/real/.venv/bin/python
   if [ "$2" = 0 ]; then for k in "room 0/2" "entry 0/1" "run 0/1"; do set -- $k; $B p3.py $1 720 4 .13 ../o/p3 all $2 2>&1 | grep -E "Error|line " | grep -v CUEW || true; done
   else for k in "bath 0/1" "room 1/2"; do set -- $k; $B p3.py $1 720 4 .13 ../o/p3 all $2 2>&1 | grep -E "Error|line " | grep -v CUEW || true; done; fi;;
 finish) $PV doll/v3/finish3.py the_doorbell_part3_3D.mp4 audio/mix20.wav; doll/checks.sh /home/user/scary-videos-nurlan/the_doorbell_part3_3D.mp4;;
esac
