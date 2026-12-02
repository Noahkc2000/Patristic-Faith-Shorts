from common import *
import random
T=8; N=T*FPS; hy=0.50*H
rnd=random.Random(2)
scene=sky_img(hexc('#f2a65a'),hexc('#f7d488'),hexc('#fbe7b8'),hy); d0=ImageDraw.Draw(scene)
glow(scene,W*0.6,hy-120*S,40*S,hexc('#ffcf7a'),180); d0=ImageDraw.Draw(scene); d0.ellipse([W*0.6-40*S,hy-160*S,W*0.6+40*S,hy-80*S],fill=hexc('#fff1c9'))
for k,(b,amp,c) in enumerate([(0.42,40,'#c9a27a'),(0.47,30,'#8f8a55'),(0.5,18,'#5e6b3a')]):
    xs=np.linspace(0,W,120); ys=b*H-amp*S*(np.sin(xs/W*math.pi*(1.5+k*0.7)+k*2)*0.6+0.5)
    d0.polygon([(0,hy)]+list(zip(xs,ys))+[(W,hy)],fill=hexc(c))
for i in range(9):  # reeds + palms on the far bank
    x=rnd.uniform(0,W); h=rnd.uniform(40,90)*S
    d0.line([x,hy,x+rnd.uniform(-6,6)*S,hy-h],fill=hexc('#3e4a24'),width=3*S)
for x,h in((0.15,190),(0.85,150)):
    X=W*x; d0.line([X,hy,X-10*S,hy-h*S],fill=hexc('#5a3a22'),width=8*S)
    for a in range(-160,-10,22): d0.line([X-10*S,hy-h*S,X-10*S+math.cos(math.radians(a))*70*S,hy-h*S+math.sin(math.radians(a))*40*S+20*S],fill=hexc('#4f6a2d'),width=6*S)
top=np.array(scene)[:int(hy)]
refl_src=top[::-1].astype(np.float32)
waterH=H-int(hy)
p=writer('04_river_reflection_ripples.mp4')
leaf=[W*0.1,hy+0.35*waterH]
for fr in range(N):
    t=fr/FPS; img=scene.copy(); arr=np.array(img)
    out=np.zeros((waterH,W,3),np.float32)
    for r in range(waterH):
        depth=r/waterH; src=min(refl_src.shape[0]-1,int(r*0.9))
        shift=int((math.sin(r*0.09/S*(1+depth*0.2)-t*3.2)*6+math.sin(r*0.031/S-t*1.7)*4)*S*(0.4+depth*1.6))
        row=np.roll(refl_src[src],shift,axis=0)
        tint=np.array([40,70,90],np.float32); a=0.35+0.4*depth
        out[r]=row*(1-a)+tint*a
    arr[int(hy):]=np.clip(out,0,255).astype(np.uint8); img=Image.fromarray(arr); d=ImageDraw.Draw(img)
    # flow lines drift downstream (left->right), faster near camera
    for i in range(70):
        r2=random.Random(i); y=hy+r2.uniform(0.03,1)*waterH; depth=(y-hy)/waterH; sp=(40+260*depth)*S
        x=(r2.uniform(0,W)+t*sp)%(W+200*S)-100*S; L=(10+60*depth)*S
        d.line([x,y,x+L,y],fill=lerp(hexc('#f3d9a8'),hexc('#bcd3df'),depth),width=max(1,int((1+2*depth)*S)))
    # ripple rings from a stepping point, squashed for perspective, fading
    ov=Image.new('RGBA',img.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
    for start in(0.5,3.2,5.9):
        rt=t-start
        if 0<rt<2.5:
            cx,cy=W*0.45+rt*60*S,hy+waterH*0.55
            for k in range(4):
                rr=(rt-k*0.22)*110*S
                if rr>0: od.ellipse([cx-rr,cy-rr*0.25,cx+rr,cy+rr*0.25],outline=(255,240,215,int(200*(1-rt/2.5)*(1-k*0.2))),width=3*S)
    img=Image.alpha_composite(img.convert('RGBA'),ov).convert('RGB'); d=ImageDraw.Draw(img)
    # floating leaf: drifts with current and bobs on small waves
    depth=(leaf[1]-hy)/waterH; leaf[0]+=(40+260*depth)*S/FPS*0.8; lx=leaf[0]%(W+60*S)-30*S; ly=leaf[1]+math.sin(t*3)*3*S
    ang=math.sin(t*1.3)*20; c,s_=math.cos(math.radians(ang)),math.sin(math.radians(ang)); r=16*S
    d.polygon([(lx+c*r,ly+s_*r*0.4),(lx-s_*r*0.3,ly+c*r*0.2),(lx-c*r,ly-s_*r*0.4),(lx+s_*r*0.3,ly-c*r*0.2)],fill=hexc('#6b8f2e'))
    d.line([0,hy,W,hy],fill=hexc('#e6c48c'),width=2*S)
    caption(img,['RIVER: REFLECTION · FLOW · RIPPLES','reflection = mirrored scene, rows shifted by moving sines','wobble + current speed grow near camera · ripples = ellipses','reflections are darker + bluer than the real scene'])
    emit(p,img)
p.stdin.close(); p.wait(); print('done river')
