# part 3 thumbnails, same style as parts 1 and 2
import math; _s=open("/home/user/scary-videos-nurlan/doll/thumbs.py").read(); exec(_s[:_s.index("a=text(hud(")])
SRC="/home/user/scary-videos-nurlan/doll/o/p3m/"
def ring(im,cx,cy,rx,ry,rot,w=17):
    q=2; b=Image.new("RGBA",(W*q,H*q)); d=ImageDraw.Draw(b); P=[(cx+rx*math.cos(t)*math.cos(rot)-ry*math.sin(t)*math.sin(rot),cy+rx*math.cos(t)*math.sin(rot)+ry*math.sin(t)*math.cos(rot)) for t in [i/90*math.pi for i in range(182)]]
    d.line([(x*q,y*q) for x,y in P],fill=(255,34,26,255),width=w*q,joint="curve"); b=b.resize((W,H),Image.LANCZOS); s=Image.new("RGBA",(W,H)); s.paste((0,0,0,210),(0,8),b.split()[3]); im=Image.alpha_composite(im.convert("RGBA"),s.filter(ImageFilter.GaussianBlur(10))); im.alpha_composite(b); return im
a=push(grade(op(SRC+"0118.jpg"),1.38,1.22),1.0,.5,.5); a=ring(a,925,1050,72,205,math.radians(36)); a=text(a,[("COUNT HIS",190,300,WH),("FINGERS",250,520,RED)]); a.convert("RGB").save(O+"part3_3D_thumbnail_1.jpg",quality=94)
b=push(grade(op(SRC+"0321M.jpg"),2.0,1.18),1.0,.5,.5); b=text(b,[("THAT'S NOT",180,255,WH),("YOUR BROTHER",190,440,RED)]); b.convert("RGB").save(O+"part3_3D_thumbnail_2.jpg",quality=94)
S=Image.new("RGB",(1300,862)); [S.paste(q.convert("RGB").resize((485,862),Image.LANCZOS),(i*490,0)) for i,q in enumerate((a,b))]; [S.paste(q.convert("RGB").resize((126,224),Image.LANCZOS),(1000+i*140,300)) for i,q in enumerate((a,b))]; S.save("o/th/new3.png")
