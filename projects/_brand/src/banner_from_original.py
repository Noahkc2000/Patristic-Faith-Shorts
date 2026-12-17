from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
W,H=2560,1440; s=0.48
o=Image.open('orig.png').convert('RGB'); ow,oh=o.size
sw,sh=round(ow*s),round(oh*s); x0=(W-sw)//2; y0=514
small=np.asarray(o.resize((sw,sh),Image.LANCZOS)).astype(float)
CX,CY=836,620                       # ray centre in original pixels (boy's head)
cx,cy=x0+CX*s,y0+CY*s
ins=10                               # sample this far inside the border
# border ring as angle -> colour, from the original's own background; non-blue pixels filled from neighbours
N=3600; ring=np.zeros((N,3)); ok=np.zeros(N,bool)
for i in range(N):
    a=i/N*2*math.pi; dx,dy=math.cos(a),math.sin(a)
    ts=[]
    if dx>0: ts.append((sw-1-ins-(cx-x0))/dx)
    if dx<0: ts.append((ins-(cx-x0))/dx)
    if dy>0: ts.append((sh-1-ins-(cy-y0))/dy)
    if dy<0: ts.append((ins-(cy-y0))/dy)
    t=min(ts); x=int(cx-x0+dx*t); y=int(cy-y0+dy*t)
    c=small[y,x]; ring[i]=c; ok[i]=(c[2]>c[0]+45 and c[2]>80 and c.sum()<330)
idx=np.arange(N)
for k in range(3): ring[~ok,k]=np.interp(idx[~ok],idx[ok],ring[ok,k],period=N)
g=np.exp(-0.5*(np.arange(-40,41)/14.0)**2); g/=g.sum()
ring=np.stack([np.convolve(np.concatenate([ring[-40:,k],ring[:,k],ring[:40,k]]),g,'same')[40:-40] for k in range(3)],1)
# canvas: every pixel takes the ring colour along its ray, darkening a little with distance (so rays continue exactly)
yy,xx=np.mgrid[0:H,0:W]
ang=(np.arctan2(yy-cy,xx-cx)%(2*np.pi))/(2*np.pi)*N
col=ring[ang.astype(int)%N]
dist=np.hypot(xx-cx,yy-cy); edge=np.hypot(sw/2,sh/2)
col=col*np.clip(1-(dist-edge*0.7)/3400,0.72,1)[...,None]
canvas=col.copy()
# paste the original, feathered 14 px at its edges
m=np.ones((sh,sw)); F=34
for i in range(F):
    f=(i+1)/(F+1); m[i,:]=np.minimum(m[i,:],f); m[-1-i,:]=np.minimum(m[-1-i,:],f); m[:,i]=np.minimum(m[:,i],f); m[:,-1-i]=np.minimum(m[:,-1-i],f)
blue=(small[...,2]>small[...,0]+45)&(small.sum(2)<330); m=np.where(blue,m,1.0); m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)))/255.0
reg=canvas[y0:y0+sh,x0:x0+sw]; canvas[y0:y0+sh,x0:x0+sw]=reg*(1-m[...,None])+small*m[...,None]
img=Image.fromarray(canvas.clip(0,255).astype('uint8'))
d=ImageDraw.Draw(img)
T=lambda x,y:(x0+x*s,y0+y*s)
OUT=(22,22,26); SH=(31,31,33); LW=max(3,round(7*s))
def quad(p0,p1,p2,n=60): return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
# shirt continues: fill from inside the original's bottom rows so there's no seam line
L=quad((606,925),(500,985),(420,1120))+quad((420,1120),(385,1200),(375,1400))[1:]+[(368,1950)]; R=quad((1066,925),(1172,985),(1252,1120))+quad((1252,1120),(1287,1200),(1297,1400))[1:]+[(1304,1950)]
d.polygon([T(*p) for p in L]+[T(*p) for p in reversed(R)],fill=SH)
d.line([T(*p) for p in L],fill=OUT,width=LW,joint='curve'); d.line([T(*p) for p in R],fill=OUT,width=LW,joint='curve')
# cloud bump that touched the top edge: finish its round top (circle fitted to the bump, drawn only above the old edge)
cxo,cyo,ro=838,86,88
lay=Image.new('RGBA',img.size,(0,0,0,0)); ld=ImageDraw.Draw(lay)
bb=(*T(cxo-ro,cyo-ro),*T(cxo+ro,cyo+ro))
ld.ellipse(bb,fill=(251,249,249,255),outline=OUT+(255,),width=LW)
clip=Image.new('L',img.size,0); ImageDraw.Draw(clip).rectangle((0,0,W,int(T(0,10)[1])),fill=255); clip=clip.filter(ImageFilter.GaussianBlur(1.5))
img.paste(lay,(0,0),Image.fromarray((np.asarray(lay)[...,3]*(np.asarray(clip)/255)).astype('uint8')))
img.save('banner_2560.png', optimize=True); prev=img.resize((1280,720),Image.LANCZOS); ImageDraw.Draw(prev).rectangle((640-386,360-106,640+386,360+106),outline=(255,0,0),width=2); prev.save('banner_prev.png'); img.crop((507,508,2053,931)).save('banner_safe.png')
