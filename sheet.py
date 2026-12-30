import sys; from PIL import Image
o,c,*fs=sys.argv[1:]; c=int(c); w=360;h=640
S=Image.new("RGB",(w*c,h*((len(fs)+c-1)//c)))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h))
S.save(o,quality=88)
