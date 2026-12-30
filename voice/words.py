import json,os
from faster_whisper import WhisperModel
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import soundfile as sf; from scipy.signal import resample_poly; A=resample_poly(sf.read("michael.wav",dtype="float32")[0],2,3).astype("float32")
m=WhisperModel("base.en",compute_type="int8")
s,_=m.transcribe(A,word_timestamps=True)
w=[(round(x.start,2),round(x.end,2),x.word.strip()) for q in s for x in q.words]
json.dump(w,open("words.json","w")); print(" ".join(f"{a}:{t}" for a,b,t in w))
