#!/bin/bash
cd /home/user/scary-videos-nurlan/doll/v3; O=/home/user/scary-videos-nurlan/doll/o/p3s
until [ "$(ls $O/0[01]*.jpg | sed 's/.*\///' | awk '{f=$0+0; if(f<149&&$0!~/M/)n++; if($0~/M/&&f<149)m++} END{print (n>=149&&m>='$1')?1:0}')" = 1 ]; do sleep 5; done
NF=146 SRC=$O OV=/home/user/scary-videos-nurlan/doll/o/ov3u ../../.venv/bin/python finish3.py /home/user/scary-videos-nurlan/part3_hook_sharp.mp4 /home/user/scary-videos-nurlan/audio/mix20.wav
../../.venv/bin/python finish3.py still ../o/hdc/k 0 2>/dev/null; ls -la /home/user/scary-videos-nurlan/part3_hook_sharp.mp4
