#!/bin/bash
# tst.sh <outname> <room times> <entry> <run> <bath> [width]: small test pictures, sets side by side
cd /home/user/scary-videos-nurlan/doll/v3; PY=/home/user/scary-videos-nurlan/real/.venv/bin/python; T=../o/$1; rm -rf $T; mkdir -p $T; W=${6:-270}
g(){ [ -n "$2" ] && timeout 170 $PY p3.py $1 $W 4 .15 $T $2 2>&1 | grep -E "rror|line " | grep -v CUEW; }
g room "$2" & g entry "$3" & (g run "$4") & g bath "$5" & wait
../../.venv/bin/python ../sh1.py $T ../o/$1.png ${7:-12}; ls $T/*.jpg | wc -l
