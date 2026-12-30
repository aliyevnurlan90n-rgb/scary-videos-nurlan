import os; os.chdir("/home/user/scary-videos-nurlan/voice"); import numpy as np,soundfile as sf; from kokoro_onnx import Kokoro
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin"); o=[]
for i,l in enumerate(open("../part3_voice_script.txt").read().split("\n\n")): x,_=k.create(l.strip(),voice="am_adam",speed=.88+.02*(i%5),lang="en-us"); o+=[x,np.zeros(int((.3+.1*(i%4))*24000))]
sf.write("fake5.wav",np.concatenate(o),24000); print(sum(map(len,o))/24000)
