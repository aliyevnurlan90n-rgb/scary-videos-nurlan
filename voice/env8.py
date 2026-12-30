# how open the mouth is, 30 times a second, from the real sound: 0 shut, 1 half, 2 open
import json,numpy as np,soundfile as sf
def env(x,sr):
    n=sr//30; q=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); q=np.convolve(q,[.25,.5,.25],'same')/q.max(); l=np.where(q>.5,2,np.where(q>.17,1,0)); return [int(v) for v in np.repeat(l[::2],2)[:len(l)]]
T=json.load(open('src/timing6.json')); x,sr=sf.read('voice/p6.wav'); w=[l for l in T['lines'] if l['whisper']][-1]
o=dict(a=w['a'],w=env(x[int(w['a']*sr):int(w['b']*sr)],sr)); json.dump(o,open('src/env8.json','w')); print(len(o['w']),''.join(map(str,o['w'])))
