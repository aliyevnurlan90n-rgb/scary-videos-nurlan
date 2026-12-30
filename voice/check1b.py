import json,re,difflib,sys,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
x,sr=sf.read("/home/user/scary-videos-nurlan/audio/mix1b.wav"); x=resample_poly(x.mean(1),160,sr//100).astype("float32"); TM=json.load(open("/home/user/scary-videos-nurlan/src/timing1b.json"))
W=[(q.start,q.word.strip()) for s in WhisperModel("base.en",compute_type="int8",cpu_threads=4).transcribe(x,word_timestamps=True,beam_size=1,condition_on_previous_text=False)[0] for q in s.words]
n=lambda s:re.sub(r"[^a-z' ]","",s.lower()).split()
for i,l in enumerate(TM["lines"]):
    h=" ".join(w for t,w in W if l["a"]-.3<=t<l["b"]); r=difflib.SequenceMatcher(None,n(l["text"]),n(h)).ratio(); print(i,round(r,2),"" if r>.95 else (l["text"],h))
