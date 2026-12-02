from common import *
import random
T=8; N=T*FPS; hy=0.42*H
def gerstner(xs,t,comps):
    # returns screen x,y arrays of a trochoidal (peaked-crest) profile; comps: (A px, wavelength px, speed, Q, phase)
    s=np.asarray(xs,float); X=s.copy(); Y=np.zeros_like(s)
    for A,L,c,Q,ph in comps:
        k=2*np.pi/L; th=k*s-k*c*t+ph; X-=Q*A*np.sin(th); Y-=A*np.cos(th)
    return X,Y
layers=[ # base y, comps, colour, foam
 (0.47,[(14*S,260*S,60*S,0.6,0),(6*S,110*S,90*S,0.5,1.2)],hexc('#4f6a7a'),False),
 (0.58,[(30*S,420*S,90*S,0.75,0.7),(10*S,160*S,120*S,0.6,2.0)],hexc('#2f4d5e'),True),
 (0.74,[(55*S,620*S,120*S,0.8,2.2),(16*S,230*S,160*S,0.6,0.4)],hexc('#1c3442'),True),
 (0.92,[(80*S,800*S,150*S,0.85,1.1),(20*S,300*S,190*S,0.6,2.7)],hexc('#10222e'),True)]
rnd=random.Random(5)
rain=[(rnd.uniform(0,W),rnd.uniform(0,H),rnd.uniform(0.7,1.3)) for _ in range(260)]
spray=[]; boat=dict(y=0.0,vy=0.0,a=0.0,va=0.0)
clouds=[(rnd.uniform(-0.2,1.2),rnd.uniform(0.02,0.35),rnd.uniform(60,140),rnd.uniform(0.6,1.4)) for _ in range(22)]
p=writer('02_storm_sea_boat.mp4')
LT=3.0
for fr in range(N):
    t=fr/FPS; img=sky_img(hexc('#1d252d'),hexc('#46535c'),hexc('#6c7a80'),hy); d=ImageDraw.Draw(img)
    for cx,cy,r,sp in clouds:
        x=((cx+t*0.03*sp)%1.4-0.2)*W; d.ellipse([x-r*S*1.6,cy*H-r*S*0.6,x+r*S*1.6,cy*H+r*S*0.6],fill=lerp(hexc('#2a333b'),hexc('#3b4750'),sp-0.6))
    # lightning: bolt + flash decay (2 bright frames then exponential fade)
    lt=t-LT; flash=0
    if 0<=lt<0.6:
        flash=1.0 if lt<2/FPS else math.exp(-(lt-2/FPS)*7)*0.8
        if lt<0.25:
            r2=random.Random(42); x=W*0.3; y=0; pts=[(x,y)]
            while y<hy*0.95: x+=r2.uniform(-30,30)*S; y+=r2.uniform(25,50)*S; pts.append((x,y))
            d.line(pts,fill=(235,240,255),width=5*S); d.line(pts,fill=(255,255,255),width=2*S)
    shake=(math.sin(t*37)*2+math.sin(t*23)*1.5)*S*(1+ (4*flash))
    boat_draw=None
    for li,(by,comps,col,foam) in enumerate(layers):
        xs=np.arange(-200*S,W+200*S,4*S); X,Y=gerstner(xs,t,comps); Yp=by*H+Y+shake*(li/3)
        pts=list(zip(X,Yp)); d.polygon(pts+[(W+200*S,H),(-200*S,H)],fill=lerp(col,hexc('#c8d6e0'),flash*0.5))
        if foam:
            A=comps[0][0]
            for i in range(1,len(X)-1,2):
                if Y[i]<-A*0.7 and Y[i]<=Y[i-1] and Y[i]<=Y[i+1]:
                    for k in range(6):
                        fx=X[i]+random.Random(i*7+k).uniform(-30,30)*S*(li/2+0.5); fy=Yp[i]+abs(fx-X[i])*0.25+random.Random(i+k).uniform(0,10)*S
                        rr=(4+li*3)*S; d.ellipse([fx-rr,fy-rr*0.6,fx+rr,fy+rr*0.6],fill=(225,235,240))
                    if random.random()<0.35: spray.append([X[i],Yp[i],random.uniform(80,220)*S,-random.uniform(80,260)*S,0.0,li])
            # foam streaks on the faces
            for i in range(0,len(X)-6,9):
                if Y[i]<-A*0.2: d.line([X[i],Yp[i]+10*S,X[i+5],Yp[i+5]+14*S],fill=lerp(col,(220,230,235),0.45),width=2*S)
        if li==1: boat_draw=(X,Yp)
        if li==2 and boat_draw is not None:
            X1,Y1=boat_draw; bx=W*0.55; i=int(np.searchsorted(X1,bx)); i=max(1,min(len(X1)-2,i))
            ty=Y1[i]-layers[1][0]*H; slope=(Y1[i+1]-Y1[i-1])/(X1[i+1]-X1[i-1]+1e-6); ta=math.degrees(math.atan(slope))*0.9
            for _ in range(4):
                dt=1/FPS/4; boat['vy']+=(-(boat['y']-ty)*25-boat['vy']*5)*dt; boat['y']+=boat['vy']*dt
                boat['va']+=(-(boat['a']-ta)*18-boat['va']*4)*dt; boat['a']+=boat['va']*dt
            q=S*0.7; bl=Image.new('RGBA',(int(170*q),int(150*q)),(0,0,0,0)); bd=ImageDraw.Draw(bl)
            bd.polygon([(10*q,95*q),(160*q,95*q),(135*q,125*q),(30*q,125*q)],fill=hexc('#2a1a10')); bd.line([(85*q,95*q),(85*q,10*q)],fill=hexc('#1a100a'),width=int(5*q))
            bd.polygon([(88*q,18*q),(88*q,80*q),(125*q,80*q)],fill=hexc('#bfb39a'))
            bl=bl.rotate(-boat['a'],resample=Image.BICUBIC,center=(85*q,112*q)); img.paste(bl,(int(bx-85*q),int(layers[1][0]*H+boat['y']-112*q+shake/3)),bl)
            d=ImageDraw.Draw(img)
    # spray particles: wind + gravity, fade
    ov=Image.new('RGBA',img.size,(0,0,0,0)); od=ImageDraw.Draw(ov); dt=1/FPS; keep=[]
    for sp in spray:
        sp[2]*=0.99; sp[3]+=600*S*dt; sp[0]+=sp[2]*dt; sp[1]+=sp[3]*dt; sp[4]+=dt
        a=int(220*max(0,1-sp[4]/0.9))
        if a>0: r=(2+sp[5])*S; od.ellipse([sp[0]-r,sp[1]-r,sp[0]+r,sp[1]+r],fill=(235,242,245,a)); keep.append(sp)
    spray=keep[-600:]
    for x,y,s in rain:
        yy=(y+t*1400*S*s)%H; xx=(x+t*420*S*s)%W; od.line([xx,yy,xx-10*S*s,yy-34*S*s],fill=(200,215,225,110),width=max(1,int(1.5*S)))
    if flash>0: od.rectangle([0,0,W,H],fill=(230,236,255,int(140*flash)))
    img=Image.alpha_composite(img.convert('RGBA'),ov).convert('RGB')
    caption(img,['STORM SEA + BOAT','Gerstner waves: sharp crests, wide troughs; bigger + faster near camera','foam on crests, spray thrown by wind + gravity, angled rain','lightning = 2 white frames then fast fade · boat pitches with slope'])
    emit(p,img)
p.stdin.close(); p.wait(); print('done storm')
