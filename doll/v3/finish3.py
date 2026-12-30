# part 3 finishing: clean picture (no grain, no flashing), the melt into the monster, rewind, captions, sound
import sys,os,json,subprocess,numpy as np; from PIL import Image,ImageDraw,ImageFilter
R0="/home/user/scary-videos-nurlan/"; D=os.environ.get("SRC",R0+"doll/o/p3").split(":"); OV=os.environ.get("OV",R0+"doll/o/ov3"); W,H,FPS=1080,1920,24; C=json.load(open(R0+"src/cut20.json")); T=json.load(open(R0+"src/timing20.json")); N=round(C["end"]*FPS); fr=lambda t:round(t*FPS); WA=T["lines"][19]["a"]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vg=1-.20*np.clip(((xx/W-.5)**2*2.0+(yy/H-.47)**2*1.6)*1.3-.14,0,1)[...,None]
R=np.random.default_rng(5); DI=((R.random((H,W,1))+R.random((H,W,1))-1)*.55/255).astype(np.float32) # still dither: smooth dark tones, never moves
def nzmap(): a=sum(np.asarray(Image.fromarray(R.random((h,w)).astype(np.float32)).resize((W,H),Image.BICUBIC))*k for h,w,k in ((8,5,1.),(24,14,.5),(70,40,.22))); return (a-a.min())/(a.max()-a.min())
NZ=nzmap(); INK_=yy/H*.55+NZ*.45
def src(f,s=""):
    for d in D:
        for g in (f,f-1,f+1) if os.environ.get("NEAR") else (f,):
            p=f"{d}/{g:04d}{s}.jpg"
            if os.path.exists(p): return Image.open(p).convert("RGB")
    raise FileNotFoundError(f"{f}{s}")
def up(im): return np.asarray((im if im.size==(W,H) else im.resize((W,H),Image.LANCZOS)).filter(ImageFilter.UnsharpMask(1.2,45,1))).astype(np.float32)/255
def lo(x,r,k): return np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8)).resize((W//k,H//k),Image.BILINEAR).filter(ImageFilter.GaussianBlur(r)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
def tone(a,glow=0.):
    a=a**.84; a=a+.10*(a*a*(3-2*a)-a); g=a.mean(-1,keepdims=True); a=g+(a-g)*1.10
    if glow>0: hi=np.clip(a.min(-1,keepdims=True)-.90,0,1)*9*np.ones(3,np.float32); a=a+glow*(.35*lo(hi,6,4)*np.array((.80,.93,1.))+.30*lo(hi,16,6)*np.array((.68,.86,1.)))
    return a.astype(np.float32)
def scene(f):
    t=(f+.5)/FPS
    for m0,m1,end in ((C["morph"],.62,C["cl1"]),(WA+.12,.55,C["lun"])):
        if m0<=t and f<fr(end): # he melts: the dark runs down over him
            q=(t-m0)/m1*1.25-.12; b=tone(up(src(f,"M")),1.)
            if q>=1.05: return b
            a=tone(up(src(f))); m=np.clip((q-INK_)/.045,0,1)[...,None]; e=np.clip(1-np.abs(q-INK_)/.05,0,1)[...,None]; return a*(1-m)+b*m-.25*e*a*(1-m)
    return tone(up(src(f)),1. if fr(C["lun"])<=f<fr(C["dead"]) else 0.)
def roll(a,amp,R_,n):
    for _ in range(n): y=int(R_.integers(0,H-90)); h=int(R_.integers(10,70)); a[y:y+h]=np.roll(a[y:y+h],int(R_.normal()*amp),1)
    return a
def frame(f):
    t=(f+.5)/FPS
    if fr(C["dead"])<=f<fr(C["rw"]): a=np.zeros((H,W,3),np.float32)
    elif fr(C["rw"])<=f<fr(C["en"]): # rewind: back out of the closet. The brightness stays even
        q=(t-C["rw"])/(C["en"]-C["rw"]); q=q*q*(3-2*q); a=scene(int(round(lerp(fr(C["cl2"])-2,fr(C["cl1"])+2,q)))).copy(); g=a.mean(-1,keepdims=True); a=g+(a-g)*.55; a=roll(a,46,np.random.default_rng(f),9); a=np.stack([np.roll(a[...,0],7,1),a[...,1],np.roll(a[...,2],-7,1)],-1)
        im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im); [d.polygon([(100+x,330),(170+x,285),(170+x,375)],fill=(255,255,255)) for x in (0,72)]; a=np.asarray(im).astype(np.float32)/255
    else: a=scene(f)
    a=a*vg+DI; p=f"{OV}/{f:05d}.png"
    if os.path.exists(p): o=np.asarray(Image.open(p).convert("RGBA").resize((W,H))).astype(np.float32)/255; m=o[...,3:]; a=a*(1-m)+o[...,:3]*m
    return (np.clip(a,0,1)*255+.5).clip(0,255).astype(np.uint8)
lerp=lambda a,b,k:a+(b-a)*k
if __name__=="__main__":
    if sys.argv[1]=="still":
        for f in map(int,sys.argv[3].split(",")): Image.fromarray(frame(f)).save(f"{sys.argv[2]}_{f:04d}.jpg",quality=92)
    else:
        out,au=sys.argv[1],sys.argv[2]; dr=len(sys.argv)>3; N=int(os.environ.get("NF",N))
        p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i",au,"-vf",("scale=540:960," if dr else "scale=1440:2560:flags=lanczos:out_color_matrix=bt709:out_range=tv,")+"format=yuv420p","-c:v","libx264","-crf","24" if dr else "17","-maxrate","34M","-bufsize","60M","-preset","fast","-x264-params","aq-mode=3:aq-strength=1.0","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","256k","-t",f"{N/FPS:.3f}","-movflags","+faststart",out],stdin=subprocess.PIPE)
        from multiprocessing import Pool
        with Pool(4) as ex:
            for i,b in enumerate(ex.imap(frame,range(N),chunksize=4)): p.stdin.write(b.tobytes()); i%200==0 and print(i,flush=True)
        p.stdin.close(); print("encoded",p.wait())
