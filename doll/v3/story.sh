#!/bin/bash
cd /home/user/scary-videos-nurlan/doll/v3; PY=/home/user/scary-videos-nurlan/real/.venv/bin/python; T=../o/st; rm -rf $T ../o/ovs; mkdir -p $T ../o/ovs ../o/sto
g(){ timeout 175 $PY p3.py $1 540 4 .13 $T $2 2>&1 | grep -E "rror|line " | grep -v CUEW; }
g room 0.02,2.9,4.1,5.75,8.9,12.6 & (g entry 16.9,18.4; g run 24.6) & (g room 21.9,23.0; ) & g bath 26.2,28.3,33.2,38.2,41.2,43.4,45.6 & wait; ls $T | wc -l
