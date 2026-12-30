# finishing: sharpen, glow, soft colour split, grain, dark edges, captions, sound
import sys,os,subprocess,numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
D,O=sys.argv[1],sys.argv[2]; FPS=24; W,H=1080,1920; fs=sorted(int(x[:4]) for x in os.listdir(D) if x.endswith(".jpg")); FN="/home/user/scary-videos-nurlan/real/font/anton.ttf"
WH,RD=(255,255,255),(236,34,28)
CAP=[(0,.95,[("TWO ",WH),("BROTHERS",WH)]),(.95,1.45,[("BUT ONLY ONE",WH)]),(1.45,1.79,[("OF THEM IS",WH)]),(1.79,2.33,[("HUMAN",RD)]),(2.33,2.84,[("A",WH)]),(2.84,3.42,[("OR B?",WH)]),(3.52,4.10,[("SOMETHING ",WH),("BROKE",RD)]),(4.10,4.76,[("INTO YOUR HOUSE",WH)]),(4.76,5.47,[("LAST NIGHT",WH)])]
def cap(ws):
    big=len("".join(w for w,_ in ws))<7; f=ImageFont.truetype(FN,190 if big else 128); tot=f.getlength("".join(w for w,_ in ws)); x=(W-tot)/2; y=1330-(30 if big else 0); sh=Image.new("RGBA",(W,H),(0,0,0,0)); im=Image.new("RGBA",(W,H),(0,0,0,0)); a=ImageDraw.Draw(sh); b=ImageDraw.Draw(im)
    for w,c in ws: a.text((x,y),w,font=f,fill=(0,0,0,255),stroke_width=16,stroke_fill=(0,0,0,255)); b.text((x,y),w,font=f,fill=(*c,255),stroke_width=5,stroke_fill=(8,5,10,255)); x+=f.getlength(w)
    return np.asarray(Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(15)),im)).astype(np.float32)/255
C=[(a,b,cap(w)) for a,b,w in CAP]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vg=1-.40*np.clip(((xx/W-.5)**2*2.1+(yy/H-.46)**2*1.7)*1.35-.12,0,1)[...,None]
def frame(f):
    t=(f+.5)/FPS; im=Image.open(f"{D}/{f:04d}.jpg").convert("RGB").resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.4,85,2)); a=np.asarray(im).astype(np.float32)/255; a=1-(1-a)**1.32; a=a**.90
    lo=lambda x,r,k:np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8)).resize((W//k,H//k),Image.BILINEAR).filter(ImageFilter.GaussianBlur(r)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
    hi=np.clip(a-.86,0,1)*7; a=a+.62*lo(hi,5,4)*np.array((.80,.93,1.0))+.42*lo(hi,14,6)*np.array((.70,.88,1.0))+.16*lo(np.clip(a-.5,0,1),9,4)
    s=2; a=np.stack([np.roll(a[...,0],s,1),a[...,1],np.roll(a[...,2],-s,1)],-1)*vg; R=np.random.default_rng(f); g=np.asarray(Image.fromarray(R.standard_normal((H//2,W//2)).astype(np.float32)).resize((W,H),Image.BICUBIC))[...,None]; a=a+g*(.018+.026*np.clip(.5-a.mean(-1,keepdims=True),0,1))
    for x0,x1,c in C:
        if x0<=t<x1: k=min(1,(t-x0)/.07+.35) if x0 else 1; m=c[...,3:]*k; a=a*(1-m)+c[...,:3]*m
    return (np.clip(a,0,1)*255).astype(np.uint8)
if __name__=="__main__":
    if O.endswith(".mp4"):
        p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-t",f"{len(fs)/FPS:.3f}","-i","/home/user/scary-videos-nurlan/audio/mix16.wav","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-crf","18","-preset","medium","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-af",f"afade=t=out:st={len(fs)/FPS-.12:.3f}:d=0.12","-c:a","aac","-b:a","256k","-movflags","+faststart",O],stdin=subprocess.PIPE)
        from multiprocessing import Pool
        with Pool(4) as ex:
            for b in ex.imap(frame,fs,chunksize=2): p.stdin.write(b.tobytes())
        p.stdin.close(); p.wait()
    else:
        for f in map(int,sys.argv[3].split(",")): Image.fromarray(frame(f)).save(f"{O}_{f:04d}.jpg",quality=92)
