# test narrator (only for timing and sound tests) + the brother's two final lines, same whisper as before
import json,os,sys; os.chdir("/home/user/scary-videos-nurlan/voice"); import numpy as np,soundfile as sf; from scipy.signal import resample_poly,stft,istft; from kokoro_onnx import Kokoro
SR=24000; k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin"); s=open("p6.py").read(); i=s.index("def texter(x):"); exec(s[i:s.index("with ThreadPoolExecutor",i)])
def say(t,sp): x,_=k.create(t,voice="am_michael",speed=sp,lang="en-us"); i=np.where(np.abs(x)>.012)[0]; return x[max(0,i[0]-480):i[-1]+1400]
for n,t,sp in (("w1","Now nobody will find you.",.92),("w2","Show me your hands!",1.08)): y=texter(say(t,sp)); sf.write(f"p20_{n}.wav",y/np.abs(y).max()*.9,SR); print(n,len(y)/SR)
