import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
UT='/home/user/gubbe/ut'
meta={}
for l in open(f'{UT}/meta.txt'):
    d=json.loads(l); meta[d['fil']]=d
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
VN={'A':'A: Sydväst','B':'B: Keps och flytväst','C':'C: Mössa och rutig jacka'}
ST=[('sitter','Sitter'),('ror','Ror'),('siktar','Siktar (står)'),('kastar','Kastar'),('vantar','Väntar på napp'),('drillar','Drillar fisken'),('fangst','Visar fångsten')]
def centrerad(v,st,ang=0,skala=1.0):
    d=meta[f'gubbe-{v}-{st}.png']; im=Image.open(f'{UT}/'+d['fil'])
    mx,my=d['mitt_px']; R=int(max(mx,my,im.width-mx,im.height-my)*1.5)
    c=Image.new('RGBA',(2*R,2*R)); c.paste(im,(R-mx,R-my))
    c=c.rotate(ang,resample=Image.BICUBIC)
    if skala!=1: c=c.resize((int(c.width*skala),int(c.height*skala)),Image.LANCZOS)
    return c.crop(c.getbbox()) if False else c
def skugga(bg,spr,pos,off=(14,18),blur=10,styrka=.35):
    a=spr.split()[3].point(lambda p:int(p*styrka))
    sh=Image.new('RGBA',spr.size,(10,30,50,0)); sh.putalpha(a)
    sh=sh.filter(ImageFilter.GaussianBlur(blur))
    bg.alpha_composite(sh,(pos[0]+off[0],pos[1]+off[1])); bg.alpha_composite(spr,pos)
def vatten(w,h):
    rng=np.random.default_rng(1)
    n=Image.fromarray((rng.random((h//24+2,w//24+2))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)
    n=np.asarray(n).astype(np.float32)/255
    base=np.array([70,128,160],np.float32); ljus=np.array([92,150,180],np.float32)
    arr=base+(ljus-base)*n[...,None]
    return Image.fromarray(arr.astype(np.uint8)).convert('RGBA')
# 1) arken per variant: alla states i samma skala (3 px/cm, som i spelet)
def ark(v):
    W=2400; bg=vatten(W,1560); dr=ImageDraw.Draw(bg)
    dr.text((30,20),VN[v]+'  (alla states, samma skala som båten)',font=FB,fill='white')
    pos={'ror':(40,110),'sitter':(560,110),'fangst':(1000,110),'siktar':(1480,110),
         'kastar':(560,640),'vantar':(1480,640),'drillar':(560,1060)}
    for st,nm in ST:
        c=centrerad(v,st,0,1.0); cc=c.crop(c.getbbox()); p=pos[st]
        skugga(bg,cc,(p[0],p[1]+46),(10,14),6)
        dr.text(p,nm,font=FS,fill='white')
    bg.convert('RGB').save(f'{UT}/states-{v}.jpg',quality=88)
for v in 'ABC': ark(v)
# 2) jämförelse: varje variant i träekan och en närbild
bat=Image.open('/mnt/project-files/bat/bat-variant-1-traeka.png')
bs=.5; b=bat.resize((int(bat.width*bs),int(bat.height*bs)),Image.LANCZOS).rotate(90,expand=True)
W,H=1900,1480; bg=vatten(W,H); dr=ImageDraw.Draw(bg)
dr.text((30,20),'Tre varianter av gubben i träekan',font=FB,fill='white')
for i,v in enumerate('ABC'):
    x0,y0=50+i*630,100
    dr.text((x0,y0),VN[v],font=FS,fill='white')
    bx,by=x0+20,y0+50
    skugga(bg,b,(bx,by),(12,16),10,.4)
    cx=bx+b.width//2; cy=by+int((510-272-9)*3*bs)
    g=centrerad(v,'vantar',0,bs)
    skugga(bg,g,(cx-g.width//2,cy-g.height//2),(6,9),4,.45)
    n=centrerad(v,'sitter',90,1.3); n=n.crop(n.getbbox())
    skugga(bg,n,(x0+300-n.width//2,y0+1110-n.height//2),(12,16),7)
bg.convert('RGB').save(f'{UT}/jamforelse.jpg',quality=88)
