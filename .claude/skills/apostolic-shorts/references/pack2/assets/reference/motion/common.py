import subprocess, numpy as np, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S=2; W,H=540*S,960*S; FPS=30
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def lerp(a,b,t): t=max(0,min(1,t)); return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def F(sz,w='Black'):
    f=ImageFont.truetype('font.ttf',int(sz*S)); f.set_variation_by_name(w); return f
def writer(name):
    return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','540x960','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',name],stdin=subprocess.PIPE)
def emit(p,img): p.stdin.write(img.resize((540,960),Image.LANCZOS).tobytes())
def sky_img(top,mid,bot,hy):
    a=np.zeros((H,W,3),np.float32); ys=np.arange(H)[:,None]
    t=np.clip(ys/hy,0,1)
    c1=np.array(top)[None,None,:]*(1-np.clip(t*1.4,0,1))[...,None]+np.array(mid)[None,None,:]*np.clip(t*1.4,0,1)[...,None]
    t2=np.clip((t-0.7)/0.3,0,1)[...,None]; c=np.where(t[...,None]<0.7,c1,np.array(mid)*(1-t2)+np.array(bot)*t2)
    a[:]=c; return Image.fromarray(a.astype(np.uint8))
def glow(img,cx,cy,r,col,a=150):
    m=Image.new('L',img.size,0); d=ImageDraw.Draw(m)
    for k in range(24,0,-1): rr=r*k/24; d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=int(a*(1-k/24)**1.6))
    img.paste(Image.new('RGB',img.size,col),(0,0),m)
def caption(img,lines):
    d=ImageDraw.Draw(img); y=40*S
    for i,l in enumerate(lines):
        f=F(19 if i==0 else 13,'Black' if i==0 else 'SemiBold')
        d.text((W/2,y),l,font=f,fill=(255,255,255),anchor='mm',stroke_width=4*S if i==0 else 3*S,stroke_fill=(0,0,0)); y+=(30 if i==0 else 22)*S
