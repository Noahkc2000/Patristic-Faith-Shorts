from common import *
import random
T=8; N=T*FPS; hy=0.55*H
rnd=random.Random(11)
gusts=[(0.8,0.9),(3.4,1.2),(6.0,1.0)]   # start time, strength
def wind(x,t):
    w=0.35+0.12*math.sin(t*0.9)+0.05*math.sin(t*2.3+1)
    for t0,s in gusts:
        xc=(t-t0)*700*S-200*S          # gust front travels left -> right
        w+=s*math.exp(-((x-xc)/(260*S))**2)
    return w
base=sky_img(hexc('#5aa9e6'),hexc('#bfe3f7'),hexc('#eaf6fb'),hy)
d0=ImageDraw.Draw(base)
for k,(b,amp,c) in enumerate([(0.53,30,'#9cc7b0'),(0.6,40,'#6fae6a'),(0.7,50,'#4e9a48')]):
    xs=np.linspace(0,W,120); ys=b*H-amp*S*np.sin(xs/W*math.pi*(1.3+k*0.5)+k)
    d0.polygon([(0,H)]+list(zip(xs,ys))+[(W,H)],fill=hexc(c))
blades=[]
for i in range(420):
    x=rnd.uniform(-20*S,W+20*S); y=rnd.uniform(0.80*H,1.02*H); hgt=rnd.uniform(40,95)*S*(0.7+(y/H-0.8)*2)
    blades.append(dict(x=x,y=y,h=hgt,k=rnd.uniform(14,26),c=rnd.uniform(4,7),th=0.0,v=0.0,ph=rnd.uniform(0,6.3),col=lerp(hexc('#3f8a3a'),hexc('#7cc35a'),rnd.random())))
blades.sort(key=lambda b:b['y'])
clumps=[(dx,dy,r,rnd.uniform(0,6.3)) for dx,dy,r in [(0,-1.0,0.34),(-0.33,-0.82,0.27),(0.33,-0.85,0.28),(-0.15,-1.22,0.25),(0.2,-1.2,0.24),(-0.45,-1.05,0.2),(0.45,-1.08,0.21),(0.02,-0.68,0.25)]]
tree=dict(a=0.0,v=0.0); leaves=[]
flag=dict(w=0.0,v=0.0)
p=writer('03_wind_sway_trees_grass_cloth.mp4')
for fr in range(N):
    t=fr/FPS; img=base.copy(); d=ImageDraw.Draw(img); dt=1/FPS
    # clouds drift with wind (slow, far layer)
    for cx,cy,s in [(0.2,0.12,28),(0.7,0.2,36),(1.1,0.08,24)]:
        x=((cx+t*0.02)%1.4-0.2)*W
        for ddx,ddy,r in((0,0,1),(0.9,0.2,0.8),(-0.9,0.25,0.75),(0.4,-0.4,0.7)): d.ellipse([x+ddx*s*S-r*s*S,cy*H+ddy*s*S-r*s*S,x+ddx*s*S+r*s*S,cy*H+ddy*s*S+r*s*S],fill=(255,255,255))
    # TREE: trunk = slow spring (heavy), foliage = trunk motion + lag + flutter (light)
    tx,ty,TH=W*0.32,0.79*H,330*S; wv=wind(tx,t)
    tree['v']+=(-(tree['a']-wv*0.045)*6-tree['v']*2.2)*dt; tree['a']+=tree['v']*dt
    a=tree['a']; top=(tx+math.sin(a)*TH*0.75,ty-math.cos(a)*TH*0.75)
    d.ellipse([tx-110*S,ty-14*S,tx+110*S,ty+14*S],fill=hexc('#3d7a36'))  # contact shadow
    d.polygon([(tx-20*S,ty),(tx+20*S,ty),(top[0]+8*S,top[1]),(top[0]-8*S,top[1])],fill=hexc('#5a3c26'))
    for side in(-1,1):
        b0=(tx+math.sin(a)*TH*0.45,ty-math.cos(a)*TH*0.45); b1=(b0[0]+side*80*S+math.sin(a*1.6)*40*S,b0[1]-70*S)
        d.line([b0,b1],fill=hexc('#5a3c26'),width=10*S)
    for dx,dy,r,ph in clumps:
        hfac=-dy  # higher clumps move more
        off=math.sin(a*1.4)*TH*0.25*hfac + math.sin(t*5.5+ph)*3*S*wv + math.sin(t*2.1+ph)*2*S
        cx=tx+dx*TH+off; cy=ty+dy*TH*0.95+abs(off)*0.08; R=r*TH
        d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=hexc('#2f6b34'))
        d.ellipse([cx-R*0.85-R*0.12,cy-R*0.85-R*0.15,cx+R*0.85-R*0.12,cy+R*0.85-R*0.15],fill=hexc('#3f8a3f'))
        d.ellipse([cx-R*0.45-R*0.35,cy-R*0.45-R*0.35,cx+R*0.45-R*0.35,cy+R*0.45-R*0.35],fill=hexc('#5aa652'))
    # emit leaves from canopy during gusts
    if rnd.random()<0.12*wv: leaves.append([tx+rnd.uniform(-90,90)*S,ty-TH*rnd.uniform(0.7,1.1),0.0,0.0,rnd.uniform(0,360),rnd.uniform(-200,200)])
    # FLAG / cloth on a pole: wave travels from pole to free end, amplitude grows toward the tip
    px,py=W*0.78,0.66*H; d.line([px,py+200*S,px,py-40*S],fill=hexc('#6b4a2e'),width=8*S)
    fw=wind(px,t); flag['v']+=(-(flag['w']-fw)*8-flag['v']*3)*dt; flag['w']+=flag['v']*dt
    n=24; L=150*S*(0.55+0.45*min(1.2,flag['w'])); topE=[]; botE=[]
    droop=(1-min(1,flag['w']))*60*S
    for i in range(n+1):
        u=i/n; amp=(u**1.4)*18*S*(0.5+flag['w']); wave=math.sin(u*8-t*9*(0.6+flag['w']))*amp
        x=px+u*L; ytop=py-30*S+wave+droop*u**2; topE.append((x,ytop)); botE.append((x-u*6*S,ytop+70*S-u*8*S+wave*0.3))
    for i in range(n):
        q=[topE[i],topE[i+1],botE[i+1],botE[i]]; sl=(topE[i+1][1]-topE[i][1])/(topE[i+1][0]-topE[i][0]+1e-6)
        d.polygon(q,fill=lerp(hexc('#b8323a'),hexc('#ef6a6a'),0.5-sl*1.5))
    # GRASS: each blade is a spring with its own stiffness; wind arrives at its x
    for b in blades:
        w=wind(b['x'],t); target=w*0.55*(1.0+0.15*math.sin(t*3+b['ph']))
        b['v']+=(-(b['th']-target)*b['k']-b['v']*b['c'])*dt; b['th']+=b['v']*dt
        th=b['th']; hgt=b['h']; root=(b['x'],b['y'])
        tip=(root[0]+math.sin(th)*hgt, root[1]-math.cos(th)*hgt*0.95)
        ctrl=(root[0]+math.sin(th*0.35)*hgt*0.5, root[1]-hgt*0.55)
        pts=[((1-u)**2*root[0]+2*(1-u)*u*ctrl[0]+u*u*tip[0],(1-u)**2*root[1]+2*(1-u)*u*ctrl[1]+u*u*tip[1]) for u in np.linspace(0,1,8)]
        for j in range(7): d.line([pts[j],pts[j+1]],fill=b['col'],width=max(1,int((4-j*0.45)*S)))
    # LEAVES: blown by wind + turbulence + gravity, spin
    keep=[]
    for lf in leaves:
        w=wind(lf[0],t); lf[2]+= (w*260*S-lf[2])*dt*1.5; lf[3]+= (60*S - lf[3])*dt*0.8 + math.sin(t*6+lf[4])*40*S*dt
        lf[0]+=lf[2]*dt; lf[1]+=lf[3]*dt; lf[4]+=lf[5]*dt
        if lf[0]<W+30*S and lf[1]<H:
            r=7*S; ang=math.radians(lf[4]); c,s_=math.cos(ang),math.sin(ang)
            q=[(lf[0]+c*r,lf[1]+s_*r),(lf[0]-s_*r*0.4,lf[1]+c*r*0.4),(lf[0]-c*r,lf[1]-s_*r),(lf[0]+s_*r*0.4,lf[1]-c*r*0.4)]
            d.polygon(q,fill=hexc('#4e9a3f')); keep.append(lf)
    leaves=keep
    caption(img,['WIND: TREES · GRASS · CLOTH','gusts travel left → right: things react WHEN the gust reaches them','heavy = slow + small (trunk) · light = fast + big (leaves, grass tips, cloth)','springs give overshoot & settle · cloth waves grow toward the free end'])
    emit(p,img)
p.stdin.close(); p.wait(); print('done wind')
