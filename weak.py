import subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H=90,160; raw=subprocess.run(["ffmpeg","-v","error","-i","the_doorbell_part1_v2.mp4","-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
x=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(float); d=np.abs(np.diff(x,axis=0)).mean((1,2)); d[d>9]=np.nan
print(" ".join(f"{s}:{np.nanmean(d[s*30:s*30+30]):.2f}" for s in range(49)))
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; f=lambda n:ImageFont.truetype(B,n)
P=[(20.0,"1. EMPTY SCREEN","0:19-0:21","Phone is blank while","he types. Nothing scary."),
(17.2,"2. EMPTY STAIRS","0:17-0:19","Only a light turns on.","No shadow, no threat."),
(28.6,"3. WEAK FEET","0:28-0:30","Foot shadows just slide","in. They do not walk."),
(39.2,"4. MISSING ACTION","0:39 to 0:44","He's in bed here, then","suddenly standing."),
(46.0,"5. STIFF BODY","0:44-0:47","He only turns his head.","No steps, no panic."),]
S=Image.new("RGB",(5*420+20,1010),"#12131f"); g=ImageDraw.Draw(S)
for i,(t,a,b,c,e) in enumerate(P):
    X=20+i*420; S.paste(Image.open(f"out/frames/{round(t*30):05d}.jpg").resize((400,711)),(X,20))
    g.text((X,750),a,font=f(31),fill="#ff5547"); g.text((X,797),b,font=f(27),fill="#ffd83d"); g.text((X,845),c,font=f(26),fill="white"); g.text((X,882),e,font=f(26),fill="white")
g.text((20,945),"6. VOICE (whole video): AI narrator, can't act truly scared",font=f(31),fill="#ff5547")
S.save("whats_missing.png")
