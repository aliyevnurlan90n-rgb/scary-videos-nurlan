import sys,os,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D,O=sys.argv[1],sys.argv[2]; fs=sorted(int(x[:4]) for x in os.listdir(D) if x.endswith(".jpg") and x[:4].isdigit()); W,H=1080,1920
FN="/home/user/scary-videos-nurlan/real/font/anton.ttf"; F=lambda s:ImageFont.truetype(FN,s)
CAP=[(0,57,"PICK A DOOR.",132,(255,255,255)),(68,100,"A OR B?",150,(255,255,255)),(107,134,"TOO SLOW",190,(225,20,16))]
def cap(txt,s,col):
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); f=F(s); w=d.textlength(txt,font=f); x=(W-w)/2; y=1385
    sh=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(sh).text((x,y),txt,font=f,fill=(0,0,0,255),stroke_width=14,stroke_fill=(0,0,0,255)); im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(16))); ImageDraw.Draw(im).text((x,y),txt,font=f,fill=(*col,255),stroke_width=5,stroke_fill=(0,0,0,255)); return im
C=[(a,b,np.asarray(cap(t,s,c)).astype(np.float32)/255) for a,b,t,s,c in CAP]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vg=1-.42*np.clip(((xx/W-.5)**2*2.2+(yy/H-.47)**2*1.8)*1.35-.12,0,1)[...,None]
def frame(f):
    im=Image.open(f"{D}/{f:04d}.jpg").convert("RGB").resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,70,2)); a=np.asarray(im).astype(np.float32)/255
    a=1-(1-np.clip(a,0,1))**1.28; a=a**.92   # lift for phones
    gl=Image.fromarray((np.clip(a-.55,0,1)*255).astype(np.uint8)).resize((W//4,H//4)).filter(ImageFilter.GaussianBlur(9)).resize((W,H)); a=a+.32*np.asarray(gl).astype(np.float32)/255
    s=3 if f<104 else 7; a=np.stack([np.roll(a[...,0],s,1),a[...,1],np.roll(a[...,2],-s,1)],-1)*vg
    R=np.random.default_rng(f); g=R.standard_normal((H//2,W//2)).astype(np.float32); g=np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC))[...,None]; a=a+g*(.022+.03*np.clip(.5-a.mean(-1,keepdims=True),0,1))
    for i in range(2): y=int((f*37+i*911)%H); a[y:y+2]+=.02
    for c0,c1,c in C:
        if c0<=f<c1:
            j=0 if c0!=107 else int(R.integers(-9,10)); m=np.roll(c,j,1) if j else c; a=a*(1-m[...,3:])+m[...,:3]*m[...,3:]
    return (np.clip(a,0,1)*255).astype(np.uint8)
if O.endswith(".mp4"):
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","24","-i","-","-i","/home/user/scary-videos-nurlan/real/o/clip.wav","-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-vf","scale=out_color_matrix=bt709","-c:a","aac","-b:a","256k","-shortest","-movflags","+faststart",O],stdin=subprocess.PIPE)
    from concurrent.futures import ThreadPoolExecutor as T
    with T(4) as ex:
        for a in ex.map(frame,fs): p.stdin.write(a.tobytes())
    p.stdin.close(); p.wait()
else:
    for f in map(int,sys.argv[3].split(",")): Image.fromarray(frame(f)).save(f"{O}_{f:03d}.jpg",quality=93)
