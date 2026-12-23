from back import *; from street import l,S,flip,G
import json,sys
LY={'sky':sky(),'clouds':clouds(),'far':far(),'mid':mid(),'main':l}
def refl(im,s,x,base):
    o=s.im.transpose(Image.FLIP_TOP_BOTTOM); q=o.load()
    for y in range(o.height):
        for a in range(o.width):
            r,g,b,k=q[a,y]; q[a,y]=(r,g,b,int(k*max(0,.38-.014*y)*(1 if y%3 else .5)))
    im.alpha_composite(o.crop((0,0,o.width,min(o.height,216-base))),(x,base))
def comp(cam,w,full=False):
    im=Image.new('RGBA',(w,216))
    def tile(o,f,y=0):
        c=int(cam*f)%o.w; x=-c
        while x<w:
            a=max(0,-x); 
            im.alpha_composite(o.im.crop((a,0,min(o.w,w-x),o.h)),(max(0,x),y)); x+=o.w
    tile(LY['sky'],0); tile(LY['clouds'],.05); tile(LY['far'],.15); tile(LY['mid'],.4)
    return im,tile
def put(im,n,x,base,fl=0,r=1,cam=0):
    s=S[n]; s=flip(s) if fl else s; x-=cam
    if x<0 or x+s.w>im.width: 
        t=Image.new('RGBA',(im.width+2*s.w,216)); 
        if x<-s.w or x>im.width: return
        if r: refl(t,s,x+s.w,base)
        t.alpha_composite(s.im,(x+s.w,base-s.h)); im.alpha_composite(t.crop((s.w,0,s.w+im.width,216))); return
    if r: refl(im,s,x,base)
    im.alpha_composite(s.im,(x,base-s.h))
def scene(cam,w):
    im,tile=comp(cam,w)
    tr=Image.new('RGBA',(1536,216)); tr.alpha_composite(S['train'].im.crop((60,0,230,26)),(1270,G-54-9-17)); t=L(1536,216); t.im=tr; tile(t,1)
    tile(LY['main'],1)
    p=lambda n,x,b,f=0,r=0: put(im,n,x,b,f,r,cam)
    p('gull0',30,60);p('gull1',120,40);p('gull0',560,22);p('gull0',1010,50);p('gull1',1330,60);p('gull0',900,34)
    p('p13',138,G+9);p('p02',212,G+8,1);p('playeri',352,G+11);p('p31',398,G+8,1);p('p24',455,G+10)
    p('wait0',708,G+9);p('wait1',726,G+9);p('p04',842,G+9);p('p11',1140,G+9,1);p('p22',1225,G+9);p('p33',1440,G+9,1)
    for x,f in ((674,0),(684,1),(694,0),(1075,1),(1086,0),(306,1)): p(f'pig{f}',x,G+11,x%3==0)
    p('car3',50,G+27,0,1);p('cyc1',300,G+25,0,1);p('bus',792,G+28,0,1);p('car1',560,G+27,0,1);p('van',1190,G+28,0,1)
    p('car2',180,G+42,1,1);p('car0',455,G+42,1,1);p('cyc3',690,G+42,1,1);p('car2',985,G+42,1,1);p('car0',1420,G+42,1,1)
    return im
if __name__=='__main__':
    import os; from pathlib import Path; ROOT=Path(__file__).resolve().parent.parent
    for d in ('scene','build','docs'): os.makedirs(ROOT/d,exist_ok=True)
    for k,o in LY.items(): o.im.save(ROOT/f'scene/{k}.png',optimize=True)
    x=y=rh=0; M={}; sh=Image.new('RGBA',(512,400))
    for k,o in sorted(S.items(),key=lambda q:-q[1].h):
        if x+o.w>512: x=0;y+=rh+1;rh=0
        sh.paste(o.im,(x,y)); M[k]=[x,y,o.w,o.h]; x+=o.w+1; rh=max(rh,o.h)
    sh.crop((0,0,512,y+rh)).save(ROOT/'scene/sprites.png',optimize=True); json.dump(M,open(ROOT/'build/scene_atlas.json','w'),separators=(',',':'))
    scene(0,1536).resize((6144,864),0).save(ROOT/'docs/town.png',optimize=True)
