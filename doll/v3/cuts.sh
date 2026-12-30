#!/bin/bash
# after a new voice: write the scene cut times for the captions, the finishing and the sound
cd /home/user/scary-videos-nurlan/doll/v3 && /home/user/scary-videos-nurlan/real/.venv/bin/python -c "
import sys; sys.path.insert(0,'.'); import p3,json
json.dump(p3.CUT|{'morph':p3.MORPH,'bangs':p3.Bath.bangs(None),'doorop':p3.W_(7,3)-.05,'fall':p3.W_(7,8)+.16,'grab':p3.W_(9,1)-.04,'free':p3.W_(9,5)-.02,'closet':p3.W_(8,3)-.10,'walk':p3.W_(8,7)-.12,'shut':p3.W_(4,7)-.05},open('/home/user/scary-videos-nurlan/src/cut20.json','w')); print({k:(round(v,2) if not isinstance(v,list) else v) for k,v in p3.CUT.items()}); print('frames',sum(b-a for c,r in p3.JOB.values() for a,b,h in r))" 2>&1 | tail -2
