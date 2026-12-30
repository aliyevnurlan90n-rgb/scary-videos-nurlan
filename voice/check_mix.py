# is every line still understandable under the effects and music?
import soundfile as sf; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
x,_=sf.read("audio/mix.wav"); m=WhisperModel("base.en",compute_type="int8")
for q in m.transcribe(resample_poly(x.mean(1),1,3).astype("float32"))[0]: print(round(q.start,1),q.text)
