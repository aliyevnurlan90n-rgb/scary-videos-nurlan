import soundfile as sf,numpy as np; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
x,sr=sf.read("voice/eleven2.wav"); m=WhisperModel("base.en",compute_type="int8")
for s in m.transcribe(resample_poly(x,1,3).astype("float32"),word_timestamps=True)[0]: print(" ".join(f"{w.start:.2f}:{w.word.strip()}" for w in s.words))
h=480; e=np.sqrt(np.convolve(x**2,np.ones(960)/960,"same")[::h]); q=e<.006; print("peak",abs(x).max()); a=None
for i,b in enumerate(list(q)+[False]):
    if b and a is None: a=i
    if not b and a is not None:
        if i-a>=18: print(f"sil {a/100:.2f}-{i/100:.2f}",end=" | ")
        a=None
