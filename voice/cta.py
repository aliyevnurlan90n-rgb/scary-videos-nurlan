import os,sys; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel; from scipy.signal import resample_poly
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin"); m=WhisperModel("base.en",compute_type="int8")
print(k.tokenizer.phonemize("Comment A or B.","en-us"))
for t in ["Comment A or B. Only one of them keeps you alive.","Comment: A, or B. Only one of them keeps you alive.","Comment eight or B.","Comment Ay or B. Only one of them keeps you alive."]:
    x,sr=k.create(t,voice="am_michael",speed=1.04); s,_=m.transcribe(resample_poly(x,2,3).astype("float32")); print(repr(t),k.tokenizer.phonemize(t,"en-us")[:26],round(len(x)/sr,2),"->"," ".join(q.text for q in s))
