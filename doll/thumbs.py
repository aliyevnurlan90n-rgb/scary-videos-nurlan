# 3D thumbnails, 1080x1920. Text stays out of the top 9% and bottom 22%, where YouTube puts its own text
import numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
import finish as F; W,H=1080,1920; A=lambda z:ImageFont.truetype("/home/user/scary-videos-nurlan/src/anton.ttf",z)
def grade(im,ex=1.5,sat=1.12,half=None):
    a=np.asarray(im.convert("RGB")).astype(np.float32)/255; a=1-(1-a)**ex; a=a**.86; hi=np.clip(a-.86,0,1)*7
    a=a+.5*F.lo(hi,5,4)*np.array((.80,.93,1.0))+.34*F.lo(hi,14,6)*np.array((.70,.88,1.0))+.12*F.lo(np.clip(a-.5,0,1),9,4); g=a.mean(-1,keepdims=True); a=g+(a-g)*sat; a=a*F.vg; return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def push(im,z,cx,cy): # zoom z, with (cx,cy) of the picture moved to the middle
    w,h=W/z,H/z; x=min(max(cx*W-w/2,0),W-w); y=min(max(cy*H-h/2,0),H-h); return im.resize((W,H),Image.LANCZOS).crop((int(x),int(y),int(x+w),int(y+h))).resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
def text(im,rows): # rows: (text,size,y,colour)
    im=im.convert("RGBA"); sh=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(sh)
    for t,z,y,c in rows: d.text((540,y+8),t,font=A(z),fill=(0,0,0,235),anchor="mm",stroke_width=int(z*.13),stroke_fill=(0,0,0,235))
    im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(16))); d=ImageDraw.Draw(im)
    for t,z,y,c in rows:
        while A(z).getlength(t)>970: z-=4
        d.text((540,y),t,font=A(z),fill=c,anchor="mm",stroke_width=int(z*.075),stroke_fill=(6,4,12))
    return im
def badge(im,x,y,l,c,r=112):
    q=4; b=Image.new("RGBA",(r*2*q+80,r*2*q+80)); d=ImageDraw.Draw(b); n=b.size[0]; d.ellipse((20,20,n-20,n-20),fill=(255,255,255)); d.ellipse((20+13*q,20+13*q,n-20-13*q,n-20-13*q),fill=c); b=b.resize((n//q,n//q),Image.LANCZOS); s=Image.new("RGBA",(W,H)); s.paste((0,0,0,220),(x-n//q//2,y-n//q//2+8),b.split()[3]); im=Image.alpha_composite(im,s.filter(ImageFilter.GaussianBlur(14))); im.alpha_composite(b,(x-n//q//2,y-n//q//2)); ImageDraw.Draw(im).text((x,y-4),l,font=A(int(r*1.25)),fill="white",anchor="mm"); return im
def hud(im):
    im=im.convert("RGBA"); d=ImageDraw.Draw(im); f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",46)
    for x,y,a,b in ((60,190,1,1),(1020,190,-1,1)): d.line((x+a*90,y,x,y,x,y+b*90),fill=(255,255,255,230),width=7)
    d.text((92,250),"2:36 AM",font=f,fill="white",anchor="lm",stroke_width=6,stroke_fill=(8,10,18)); d.ellipse((822,232,858,268),fill=(255,50,40)); d.text((876,250),"REC",font=f,fill="white",anchor="lm"); return im
WH,RED,YE=(255,255,255),(255,44,34),(255,214,40); O="/home/user/scary-videos-nurlan/"; op=lambda p:Image.open(p).convert("RGB")
a=text(hud(push(grade(op("o/th/src/0230.jpg").resize((W,H)),1.02),1.20,.47,.585)),[("THIS ISN'T",180,390,WH),("YOU",250,612,RED)]); a.convert("RGB").save(O+"part1_3D_thumbnail_1.jpg",quality=94)
b=text(push(grade(op("o/p1/0489.jpg").resize((W,H),Image.LANCZOS),1.6),1.0,.5,.5),[("IT'S IN",190,320,WH),("YOUR HOUSE",236,535,RED)]); b.convert("RGB").save(O+"part1_3D_thumbnail_2.jpg",quality=94)
s=Image.new("RGB",(W,H)); L,R=[op(f"o/th/src/0824{k}.jpg").resize((540,H),Image.LANCZOS) for k in "LR"]; L=L.point([min(255,int(255*(1-(1-v/255)**1.35))) for v in range(256)]*3); s.paste(L,(0,0)); s.paste(R,(540,0)); c=grade(s,1.18,1.18); ImageDraw.Draw(c).rectangle((533,0,546,H),fill=(255,255,255)); c=text(c,[("ONE IS",190,300,WH),("NOT HUMAN",236,505,RED)]); c=badge(c,270,1330,"A",(205,36,42)); c=badge(c,810,1330,"B",(36,92,190)); c.convert("RGB").save(O+"part2_3D_thumbnail_1.jpg",quality=94)
e=text(push(grade(op("o/final/0261.jpg").resize((W,H),Image.LANCZOS),1.7),1.14,.44,.44),[("DON'T HIDE",190,1290,WH),("HERE",290,1545,RED)]); e.convert("RGB").save(O+"part2_3D_thumbnail_2.jpg",quality=94)
S=Image.new("RGB",(4*490,871)); [S.paste(q.convert("RGB").resize((485,862),Image.LANCZOS),(i*490,0)) for i,q in enumerate((a,b,c,e))]; S.save("o/th/new.png")
m=Image.new("RGB",(4*130,231)); [m.paste(q.convert("RGB").resize((126,224),Image.LANCZOS),(i*130,3)) for i,q in enumerate((a,b,c,e))]; m.save("o/th/small.png")
