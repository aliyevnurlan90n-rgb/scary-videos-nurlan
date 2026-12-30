#!/bin/bash
# corrected pictures only (doors, elbow, collar, bolt, ending) into p3f; two at a time; restartable
cd /home/user/scary-videos-nurlan/doll/v3; B=/home/user/scary-videos-nurlan/real/.venv/bin/python; O=/home/user/scary-videos-nurlan/doll/o/p3f; OLD=/home/user/scary-videos-nurlan/doll/o/p3s; mkdir -p $O; i=$1; export NOMB=1
r(){ $B p3.py $1 1080 2 .13 $O $2 $i/2 >> $O/log$i.txt 2>&1; }
r room f149-230; r room f458-581; r entry f417-458
L=$(python3 - <<'P'
import os
s=set(range(601,638))|set(range(654,664))|set(range(732,742))|set(range(757,807))|set(range(815,825))|set(range(950,960))|set(range(967,1101))
s|={f for f in range(810,967) if not os.path.exists(f'/home/user/scary-videos-nurlan/doll/o/p3s/{f:04d}.jpg')}
print(','.join(f'{(f+.5)/24:.5f}' for f in sorted(s)))
P
)
r bath $L
