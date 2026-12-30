# final picture: 3D frames + glow + camera look + rewind + split screen + captions + sound
import sys,os,subprocess,numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
H0="/home/user/scary-videos-nurlan/doll/"; D=os.environ.get("SRC",H0+"o/final").split(":"); OV=H0+"o/ov"; W,H,FPS,N=1080,1920,24,1031
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vg=1-.36*np.clip(((xx/W-.5)**2*2.1+(yy/H-.46)**2*1.7)*1.35-.12,0,1)[...,None]
CUT=[24.156,24.77,25.17,25.591,26.42,27.08]
def src(f,s=""):
    for d in D:
        p=f"{d}/{f:04d}{s}.jpg"
        if os.path.exists(p): return Image.open(p).convert("RGB")
    raise FileNotFoundError(f"{f}{s}")
def up(im,w): return im.resize((w,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.0,70,2))
def lo(x,r,k): return np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8)).resize((W//k,H//k),Image.BILINEAR).filter(ImageFilter.GaussianBlur(r)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
_M=None
def light():
    global _M
    if _M is None: _M=Image.open(H0+"o/grin_mono.png")
    return _M
def base(f):
    if 736<=f<919 or 978<=f<1019:
        im=Image.new("RGB",(W,H)); im.paste(up(src(f,"L"),540),(0,0)); im.paste(up(src(f,"R"),540),(540,0)); ImageDraw.Draw(im).rectangle((534,0,545,H),fill=(4,3,8)); a=np.asarray(im)
    elif f>=1019:
        im=Image.new("RGB",(W,H)); k=1+.55*((f-1019)/11)**2; s=int(1000*k); m=light().resize((s,s),Image.LANCZOS); im.paste((235,244,255),(540-s//2,900-s//2),m.split()[3]); a=np.asarray(im)
    else: a=np.asarray(up(src(f),W))
    a=a.astype(np.float32)/255; ph=547<=f<580; a=1-(1-a)**(1.12 if ph else 1.38); a=a**(.92 if ph else .88); hi=np.clip(a-.86,0,1)*7
    if ph: return np.clip(a+.10*lo(np.clip(a-.5,0,1),9,4),0,1).astype(np.float32)
    a=a+.55*lo(hi,5,4)*np.array((.80,.93,1.0))+.36*lo(hi,14,6)*np.array((.70,.88,1.0))+.14*lo(np.clip(a-.5,0,1),9,4); return np.clip(a,0,1.2).astype(np.float32)
def roll(a,amp,R,n=8):
    for _ in range(n): y=int(R.integers(0,H-90)); h=int(R.integers(10,80)); a[y:y+h]=np.roll(a[y:y+h],int(R.normal()*amp),1)
    return a
def frame(f):
    t=(f+.5)/FPS; R=np.random.default_rng(f); gr=1.
    if 322<=f<335: a=np.zeros((H,W,3),np.float32)
    elif 335<=f<361: # rewind
        q=(f-335)/25; q=q*q*(3-2*q); a=base(int(round(319-(319-96)*q))); g=a.mean(-1,keepdims=True); a=g+(a-g)*.35; a=roll(a,60,R,12); a[::6]*=.72; gr=2.2; y=int(R.integers(0,H-60)); a[y:y+int(R.integers(8,46))]+=.25
    else: a=base(f).copy()
    if 580<=f<681: # door camera
        g=a.mean(-1,keepdims=True); a=np.clip(g+(a-g)*1.12,0,1.2)*np.array((1.02,.99,.96),np.float32); a[(f%3)::4]*=.88; gr=1.9; c=max(0,1-min([t-x for x in CUT if t>=x]+[9])/.13)
        if c>0: a=roll(a,80*c,R,9)
    s=2; a=np.stack([np.roll(a[...,0],s,1),a[...,1],np.roll(a[...,2],-s,1)],-1)*vg; g=np.asarray(Image.fromarray(R.standard_normal((H//2,W//2)).astype(np.float32)).resize((W,H),Image.BICUBIC))[...,None]; a=a+gr*g*(.013+.020*np.clip(.5-a.mean(-1,keepdims=True),0,1))
    if 335<=f<361:
        im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im)
        if f%8<6: [d.polygon([(100+x,330),(170+x,285),(170+x,375)],fill=(255,255,255)) for x in (0,72)]
        a=np.asarray(im).astype(np.float32)/255
    p=f"{OV}/{f:05d}.png"
    if os.path.exists(p): o=np.asarray(Image.open(p).convert("RGBA")).astype(np.float32)/255; m=o[...,3:]; a=a*(1-m)+o[...,:3]*m
    return (np.clip(a,0,1)*255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="still":
        for f in map(int,sys.argv[3].split(",")): Image.fromarray(frame(f)).save(f"{sys.argv[2]}_{f:04d}.jpg",quality=92)
    else:
        miss=[f for f in range(N) if not (322<=f<361 or f>=1019) and not all(os.path.exists(f"{D[0]}/{f:04d}{s}.jpg") for s in (("L","R") if 736<=f<919 or 978<=f<1019 else ("",)))]; assert not miss,("missing",len(miss),miss[:5]); assert len(os.listdir(OV))>=N
        p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i","/home/user/scary-videos-nurlan/audio/mix16.wav","-vf","scale=1440:2560:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-crf","20","-maxrate","24M","-bufsize","48M","-preset","fast","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","256k","-t",f"{N/FPS:.3f}","-movflags","+faststart",sys.argv[1]],stdin=subprocess.PIPE)
        from multiprocessing import Pool
        with Pool(4) as ex:
            for i,b in enumerate(ex.imap(frame,range(N),chunksize=4)): p.stdin.write(b.tobytes()); i%200==0 and print(i,flush=True)
        p.stdin.close(); print("encoded",p.wait())
