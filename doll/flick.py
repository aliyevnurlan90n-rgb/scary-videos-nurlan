# how much does a part of the picture that should be still change in brightness from frame to frame?
import sys,numpy as np; from PIL import Image,ImageFilter
D=sys.argv[1]; O=sys.argv[2]
def L(f,s=""): return np.asarray(Image.open(f"{D}/{f:04d}{s}.jpg").convert("L").resize((180,320),Image.BOX)).astype(np.float32)
for n,a,s in (("bed",150,""),("bed mon",240,""),("bed room",425,""),("closet",470,""),("closet bro",515,""),("both L",800,"L"),("both R",800,"R"),("room 2",700,""),("run",375,"")):
    try: A=np.stack([L(f,s) for f in range(a,a+9)])
    except Exception as e: print(n,"skip",e); continue
    d=np.abs(A[1:]-A[:-1]); d2=np.abs(A[2:]-A[:-2]); sd=A-A.mean(0); lo=A.mean(0)<70
    # flicker = change that goes back and forth (second difference), in dark areas, relative to brightness
    j=np.abs(A[2:]-2*A[1:-1]+A[:-2])/2; print(f"{n:10s} mean lum {A.mean():5.1f}  back-and-forth dark {j[:,lo].mean():.3f} = {100*j[:,lo].mean()/max(1,A.mean(0)[lo].mean()):.1f}% of the dark tone   worst 5% {np.percentile(j.max(0)[lo],95):.2f}")
