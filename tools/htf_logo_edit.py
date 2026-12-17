from PIL import Image, ImageDraw; import numpy as np, sys
src=r'C:\Users\user\AppData\Local\Temp\claude\af82084b1b75ac8f\36a4090b-41e0-432c-9619-0966eb279c3a\images\3.webp'
a0=np.asarray(Image.open(src).convert('RGB')).astype(float)
CX,CY,R,RING=959.0,963.0,282.5,8.5
YEL=np.array([251,186,24.]); BAND=np.array([7,7,7.]); BG=np.array([21,19,22.])
H,W,_=a0.shape
yy,xx=np.mgrid[0:H,0:W].astype(float)
d=np.hypot(xx-CX,yy-CY)
reg=(xx>640)&(yy>660)
c=np.polyfit([700,720,740,960,1060,1200,1220.],[975,972,970,963,963,968,971.],2); E=np.polyval(c,xx)
outer=np.clip(R-d+0.5,0,1)[...,None]; inner=np.clip((R-RING)-d+0.5,0,1)[...,None]
top=YEL*outer+BG*(1-outer)
def no_play(a):
    logo=(xx>=850)&(xx<=1075)&(yy>=1166)&(yy<=1224)&~((a[...,0]>180)&(a[...,2]<90)); a[logo]=BAND
def no_lines(a):
    # only the white strokes and their soft white-to-yellow edges (blue channel well above the yellow's), never the hair
    box=(xx>=698)&(xx<=790)&(yy>=846)&(yy<=942)&(d<R-1)&(a[...,0]>200)&(a[...,1]>170)&(a[...,2]>45)
    a[box]=YEL
def rim(a):
    # rebuild the circle's top rim cleanly (the source had a dark sliver from the neighbouring logo there)
    m=reg&(((yy<CY-150)&(d>R-20))|((yy<E-0.5)&(d>R-4))); a[m]=top[m]
def solid(a):
    # every yellow-ish pixel -> the one flat yellow, anti-aliased edge pixels keep their blend
    dist=np.linalg.norm(a-YEL,axis=2); m=reg&(dist<60); a[m]=YEL
def kidless(a):
    m=reg&(yy<E-0.5); a[m]=top[m]
    band=BAND*inner+YEL*(outer-inner)+BG*(1-outer)
    z=reg&(yy>=E-0.5)&(yy<E+30)&~((yy>=E+18)&(a.min(2)>150))
    f=np.clip(yy-(E-0.5),0,1)[...,None]; mix=top*(1-f)+band*f; a[z]=mix[z]
def export(a,name,kid):
    out=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    S=292
    cx,cy,rr=CX,CY,R
    if kid:  # the kid's hair rises above the circle a little: centre the crop on circle + hair
        pass
    canvas=Image.new('RGB',(2*S,2*S),tuple(int(v) for v in BG))
    b=(int(cx-S),int(cy-S)); canvas.paste(out.crop((b[0],b[1],min(b[0]+2*S,W),min(b[1]+2*S,H))),(0,0))
    # alpha: the circle, plus (kid) any non-background pixels above it (hair)
    k=4; m=Image.new('L',(2*S*k,)*2,0); ImageDraw.Draw(m).ellipse((k*(S-rr),)*2+(k*(S+rr),)*2,fill=255); m=np.asarray(m.resize((2*S,2*S),Image.LANCZOS)).astype(float)
    al=Image.fromarray(m.astype(np.uint8))
    canvas=Image.composite(canvas,Image.new('RGB',canvas.size,tuple(int(v) for v in BG)),al)
    sq=canvas.resize((800,800),Image.LANCZOS); alr=al.resize((800,800),Image.LANCZOS)
    sq.save(f'projects/_brand/{name}_800.png')
    t=sq.copy(); t.putalpha(alr); t.save(f'projects/_brand/{name}_800_transparent.png')
    return sq,t
# 1) profile picture without the kid: solid yellow, no lines, no play button
a=a0.copy(); kidless(a); no_play(a); no_lines(a); solid(a)
p1=export(a,'hard_to_fathom_pfp_wordmark',False)
# 2) the logo WITH the kid, only the 3 white lines removed (+ a version without the play button)
a=a0.copy(); no_lines(a); rim(a); solid(a); p2=export(a,'hard_to_fathom_logo_kid',True)
a=a0.copy(); no_lines(a); no_play(a); rim(a); solid(a); p3=export(a,'hard_to_fathom_logo_kid_noplay',True)
sheet=Image.new('RGB',(2460,1000),(40,40,44))
for i,(sq,t) in enumerate([p1,p2,p3]):
    sheet.paste(sq,(10+i*820,10))
    for j,s in enumerate([98,48]):
        sm=t.resize((s,s),Image.LANCZOS); sheet.paste(sm,(10+i*820+j*140,840),sm)
sheet.save('out/rev/htf_logos.png')
