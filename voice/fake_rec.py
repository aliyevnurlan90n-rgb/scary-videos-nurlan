import os; os.chdir("/home/user/scary-videos-nurlan/voice"); import numpy as np,soundfile as sf; from kokoro_onnx import Kokoro
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin"); o=[]
for l in open("../part3_voice_script.txt").read().split("\n\n"): x,_=k.create(l.strip(),voice="am_michael",speed=1.0,lang="en-us"); o+=[x,np.zeros(int(.45*24000))]
sf.write("fake4.wav",np.concatenate(o),24000); print(sum(map(len,o))/24000)
