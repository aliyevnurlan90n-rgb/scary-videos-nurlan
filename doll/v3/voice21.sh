#!/bin/bash
# voice21.sh <mp3> [tempo]: voice -> words, captions and sound on top of the finished pictures
set -e; cd /home/user/scary-videos-nurlan; P=.venv/bin/python; OUTT=/home/user/scary-videos-nurlan/voice/tmp21.json OUTW=/home/user/scary-videos-nurlan/voice/tmp21.wav $P voice/p20.py "$1" ${2:-1.10}; $P voice/fit21.py
mkdir -p doll/o/ov21; (cd doll/o/ov21 && find . -maxdepth 1 -name '*.png' -delete); FPS=24 node render21o.mjs video doll/o/ov21 2 | tail -1; $P audio/make_mix21.py | tail -1; $P voice/chk20.py /home/user/scary-videos-nurlan/audio/mix21.wav
