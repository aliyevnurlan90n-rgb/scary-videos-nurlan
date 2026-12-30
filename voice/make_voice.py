import json, sys, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
os.chdir(os.path.dirname(os.path.abspath(__file__)))
# (id, text, speed, pause after in s)
L=[("hook1","Your doorbell camera just caught someone walking into your house.",1.05,.22),
("hook2","It's you.",.88,.60),
("bed","But you've been in bed for two hours.",1.02,.35),
("replay","You replay the clip. Same jacket. Same face.",1.05,.18),
("key","It unlocks the door with your key.",1.03,.22),
("smile","Then it looks up at the camera, and smiles.",.95,.50),
("eleven","That was eleven minutes ago.",.95,.50),
("light","Downstairs, a light clicks on.",.98,.40),
("text","You text your brother in the next room: Is someone in the house?",1.08,.25),
("yes","He answers instantly. Yes. Don't make a sound.",1.0,.35),
("stairs","The stairs creak.",.95,1.35),
("under","Another text: It's outside your door. Hide under the bed. Now.",1.05,.40),
("snore","But through the wall, you can hear your brother snoring.",1.0,.50),
("who","So who is texting you?",.9,.55),
("handle","The door handle starts to turn.",1.0,.30),
("A","Option A: hide under the bed.",1.04,.20),
("B","Option B: open the door, and run.",1.04,.28),
("cta","Comment: A, or B. Only one of them keeps you alive.",1.04,1.0)]
voice=sys.argv[1]; out=sys.argv[2]
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
def one(l):
    x,sr=k.create(l[1],voice=voice,speed=l[2],lang="en-us"); 
    i=np.where(np.abs(x)>.012)[0]; return x[max(0,i[0]-480):i[-1]+1400]
with ThreadPoolExecutor(2) as ex: xs=list(ex.map(one,L))
sr=24000; t=.12; seg=[np.zeros(int(t*sr))]; meta=[]
for l,x in zip(L,xs):
    f=np.minimum(1,np.arange(len(x))[::-1]/700); x=x*f
    meta.append(dict(id=l[0],text=l[1],a=round(t,3),b=round(t+len(x)/sr,3)))
    seg+=[x,np.zeros(int(l[3]*sr))]; t+=(len(x)+int(l[3]*sr))/sr
y=np.concatenate(seg); sf.write(out+".wav",y/np.abs(y).max()*.9,sr)
json.dump(dict(dur=round(len(y)/sr,3),lines=meta),open(out+".json","w"),indent=1); print(voice,len(y)/sr)
