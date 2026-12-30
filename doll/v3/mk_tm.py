# working times until the real voice arrives: every word gets a natural length
import json
T=["Count your brother's fingers.","One. Two. Three. Four. Five.","Six.","That is not your brother.","If you hid in the closet with him, the door closes behind you.","And something whispers in your ear.","Let's go back.","If you opened the front door, your real brother falls inside.","Then the closet opens. And your brother walks out of there too.","It grabs your hand. You pull free. You both run.","You lock the bathroom door. Your brother is shaking.","He says it always gets the fingers wrong.","He holds up his hand. Five.","Now you look at yours.","One. Two. Three. Four. Five.","Six.","He is still waiting.","Do you show him? Or do you hide your hand?","A, or B? Only one of them keeps you alive.","Now nobody will find you.","Show me your hands!"]
GAP={0:.12,1:.45,2:.55,3:.25,4:.2,5:.15,6:.25,7:.3,8:.25,9:.25,10:.15,11:.25,12:.4,13:.35,14:.7,15:.9,16:.25,17:.2,18:1.0,19:1.35,20:.3}
order=[0,1,2,3,4,5,19,6,7,8,9,10,20,11,12,13,14,15,16,17,18]; t=.06; W=[]; Ls=[None]*21
for i in order:
    a=t
    for w in T[i].split(): W.append(dict(l=i,w=w,t=round(t,3))); t+=(.34 if i in (1,14) else .055+.047*len(w.strip('.,?!')))+(.0 if i in (1,14) else .16 if w[-1] in '.,?!' and w!=T[i].split()[-1] else 0)
    Ls[i]=dict(a=round(a,3),b=round(t,3),text=T[i],whisper=i>=19); t+=GAP[i]
t=Ls[18]['b']+.55; json.dump(dict(dur=t,frames=int(round(t*24))/24*30,lines=Ls,words=W),open('/home/user/scary-videos-nurlan/src/timing20.json','w')); print(round(t,2),[(i,Ls[i]['a'],Ls[i]['b']) for i in order])
