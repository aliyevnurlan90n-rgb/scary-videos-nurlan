#!/bin/bash
# test pictures: n1.sh <room times> <porch times> <out name>
cd /home/user/scary-videos-nurlan/doll; PY=/home/user/scary-videos-nurlan/real/.venv/bin/python; D=o/$3; mkdir -p $D
(timeout 100 $PY full.py room 432 4 .15 $D $1 & [ "$2" != "-" ] && timeout 100 $PY full.py porch 432 4 .15 $D $2; wait) 2>&1 | grep -E "^F|Error|error:|line" | grep -v CUEW | tr '\n' ' '
../.venv/bin/python - $D <<'P'
import sys,glob,os; from PIL import Image,ImageDraw
D=sys.argv[1]; fs=sorted(glob.glob(D+'/*.jpg')); I=[]
for f in fs: im=Image.open(f); im=im.resize((im.width*600//im.height,600)).point(lambda v:min(255,int(v*1.4))); ImageDraw.Draw(im).text((3,3),os.path.basename(f)[:-4],fill='yellow'); I.append(im)
S=Image.new('RGB',(sum(i.width+3 for i in I),600)); x=0
for im in I: S.paste(im,(x,0)); x+=im.width+3
S.save(D+'.png'); print(len(I),S.size)
P
