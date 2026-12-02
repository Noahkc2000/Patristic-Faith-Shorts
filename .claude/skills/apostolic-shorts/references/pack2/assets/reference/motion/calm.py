from common import *
import random
T=8; N=T*FPS; hy=0.47*H; f=300*S; eye=1.6
# waves: amplitude(m), wavelength(m), direction(deg, 90 = toward camera), phase.  omega = sqrt(g*k) (deep water)
WV=[(0.10,9.0,80,0.0),(0.06,5.0,105,1.3),(0.035,2.6,60,2.1),(0.02,1.4,125,0.7),(0.012,0.8,95,2.9)]
WV=[(A,2*math.pi/L,math.radians(dg),ph,math.sqrt(9.81*2*math.pi/L)) for A,L,dg,ph in WV]
def h(X,Z,t):
    y=0;dx=0
    for A,k,dr,ph,w in WV:
        kx,kz=k*math.cos(dr),k*math.sin(dr); a=kx*X+kz*Z-w*t+ph
        y+=A*math.sin(a); dx+=A*kx*math.cos(a)
    return y,dx
base=sky_img(hexc('#3d3b6e'),hexc('#ef8f6b'),hexc('#ffc98f'),hy)
rnd=random.Random(3); glints=[(rnd.uniform(-1,1),rnd.uniform(0,1),rnd.uniform(0,6.28)) for _ in range(160)]
boat=dict(y=0.0,vy=0.0,a=0.0,va=0.0)
p=writer('01_calm_sea_boat.mp4')
zs=[]; z=60.0
while z>0.92: zs.append(z); z*=(0.94 if z>6 else 0.975)
for fr in range(N):
    t=fr/FPS; img=base.copy(); d=ImageDraw.Draw(img)
    glow(img,W*0.5,hy-40*S,46*S,hexc('#ffb779'),190); d=ImageDraw.Draw(img); d.ellipse([W*0.5-46*S,hy-86*S,W*0.5+46*S,hy+6*S],fill=hexc('#fff0c9'))
    d.rectangle([0,hy,W,H],fill=hexc('#d9907c'))
    for z in zs:
        near=min(1,1.6/z); col=lerp(hexc('#e2977f'),hexc('#1f3a60'),near**0.6); hi=lerp(hexc('#ffd3b0'),hexc('#9cc3e6'),near**0.6); lo=lerp(col,hexc('#0f2038'),0.35)
        y0=hy+f*eye/z; step=max(2*S,int(3*S*min(4,4/z*2)))
        xs=list(range(-10*S,W+10*S,step)); pts=[]; hs=[]
        for x in xs:
            X=(x-W/2)/f*z; yy,_=h(X,z,t); hs.append(yy); pts.append((x,y0-yy*f/z))
        d.polygon(pts+[(W+10*S,H),(-10*S,H)],fill=col)
        for i in range(1,len(pts)-1):
            if hs[i]>hs[i-1] and hs[i]>=hs[i+1] and hs[i]>-0.01:
                L=min(60*S,(10+90/z)*S*(0.6+hs[i]*4)); wdt=max(1,int(min(5,1+3/z)*S))
                d.line([pts[i][0]-L/2,pts[i][1]+wdt,pts[i][0]+L/2,pts[i][1]+wdt],fill=hi,width=wdt)
            elif hs[i]<hs[i-1] and hs[i]<=hs[i+1] and z<8:
                d.line([pts[i][0]-6*S/z,pts[i][1]+2*S,pts[i][0]+6*S/z,pts[i][1]+2*S],fill=lo,width=max(1,int(2*S/z)))
    for gx,gz,ph in glints:
        z=1.2+gz**1.8*40; y0=hy+f*eye/z; spread=(20+140/z)*S; b=0.5+0.5*math.sin(t*6+ph*3)
        if b>0.6:
            w=(3+30/z)*S*b; x=W*0.5+gx*spread; d.line([x-w,y0,x+w,y0],fill=hexc('#fff0c8'),width=max(2,int((1+5/z)*S)))
    # boat: target from surface height + slope; spring-damper gives weight and lag
    Zb=7.0; bx=W*0.63; Xb=(bx-W/2)/f*Zb; y0=hy+f*eye/Zb
    yy,dx=h(Xb,Zb,t); ty=-yy*f/Zb; ta=math.degrees(math.atan(dx))*1.4
    for _ in range(4):
        dt=1/FPS/4; boat['vy']+=(-(boat['y']-ty)*30-boat['vy']*7)*dt; boat['y']+=boat['vy']*dt
        boat['va']+=(-(boat['a']-ta)*22-boat['va']*6)*dt; boat['a']+=boat['va']*dt
    sc=0.8; bl=Image.new('RGBA',(int(170*S*sc),int(150*S*sc)),(0,0,0,0)); bd=ImageDraw.Draw(bl); q=S*sc
    bd.polygon([(10*q,95*q),(160*q,95*q),(135*q,125*q),(30*q,125*q)],fill=hexc('#3b2416')); bd.line([(85*q,95*q),(85*q,10*q)],fill=hexc('#2a1a10'),width=int(5*q))
    bd.polygon([(88*q,14*q),(88*q,88*q),(140*q,88*q)],fill=hexc('#f0e2c4')); bd.polygon([(82*q,20*q),(82*q,88*q),(40*q,88*q)],fill=hexc('#e2cfa8'))
    bl=bl.rotate(-boat['a'],resample=Image.BICUBIC,center=(85*q,112*q)); img.paste(bl,(int(bx-85*q),int(y0+boat['y']-114*q)),bl)
    d=ImageDraw.Draw(img); pts=[]
    for x in range(int(bx-75*q),int(bx+75*q),2*S):
        X=(x-W/2)/f*Zb; yy,_=h(X,Zb,t); pts.append((x,y0-yy*f/Zb+3*S))
    d.line(pts,fill=hexc('#f6c9a8'),width=3*S)
    rt=(t%3.0); rx,ry=W*0.28,hy+f*eye/2.6
    if rt<2.4:
        ov=Image.new('RGBA',img.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
        for k in range(3):
            r=(rt-k*0.28)*85*S
            if r>0: od.ellipse([rx-r,ry-r*0.24,rx+r,ry+r*0.24],outline=(255,225,200,int(210*max(0,1-rt/2.4))),width=3*S)
        img=Image.alpha_composite(img.convert('RGBA'),ov).convert('RGB')
    caption(img,['CALM SEA + BOAT','5 waves from different directions (big+slow → small+fast)','boat follows surface height & slope through a spring = weight','crests catch light · glints twinkle · ripples expand & fade'])
    emit(p,img)
p.stdin.close(); p.wait(); print('done calm')
