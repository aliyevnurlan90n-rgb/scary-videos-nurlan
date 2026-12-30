import sys,json; from faster_whisper import WhisperModel; import soundfile as sf,numpy as np; from scipy.signal import resample_poly
x,sr=sf.read(sys.argv[1] if len(sys.argv)>1 else "/home/user/scary-videos-nurlan/audio/mix20.wav"); x=x.mean(1); y=resample_poly(x,1,sr//16000).astype("float32")
for s in WhisperModel("small.en",compute_type="int8",cpu_threads=2).transcribe(y,condition_on_previous_text=False)[0]: print(f"{s.start:5.2f} {s.text}")
C=json.load(open("/home/user/scary-videos-nurlan/src/cut20.json")); n=sr//10; e=[20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6) for i in range(0,len(x)-n,n)]
print("loudness per half second:",[round(max(e[i:i+5])) for i in range(0,len(e),5)])
