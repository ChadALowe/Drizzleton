from PIL import Image, ImageDraw
import random, math
def C(h,a=255):
    h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
def mix(a,b,t):
    a=C(a) if isinstance(a,str) else a; b=C(b) if isinstance(b,str) else b
    return tuple(round(a[i]*(1-t)+b[i]*t) for i in range(4))
F3={'A':'757 555','B':'','0':'757'}
def _f(s): return [r for r in s.split('/')]
F3={k:_f(v) for k,v in {
'A':'.#./#.#/###/#.#/#.#','B':'##./#.#/##./#.#/##.','C':'.##/#../#../#../.##','D':'##./#.#/#.#/#.#/##.','E':'###/#../##./#../###','F':'###/#../##./#../#..','G':'.##/#../#.#/#.#/.##','H':'#.#/#.#/###/#.#/#.#','I':'###/.#./.#./.#./###','J':'..#/..#/..#/#.#/.#.','K':'#.#/#.#/##./#.#/#.#','L':'#../#../#../#../###','M':'#...#/##.##/#.#.#/#...#/#...#','N':'#..#/##.#/#.##/#..#/#..#','O':'.#./#.#/#.#/#.#/.#.','P':'##./#.#/##./#../#..','Q':'.#./#.#/#.#/.#./..#','R':'##./#.#/##./#.#/#.#','S':'.##/#../.#./..#/##.','T':'###/.#./.#./.#./.#.','U':'#.#/#.#/#.#/#.#/###','V':'#.#/#.#/#.#/#.#/.#.','W':'#...#/#...#/#.#.#/##.##/#...#','X':'#.#/#.#/.#./#.#/#.#','Y':'#.#/#.#/.#./.#./.#.','Z':'###/..#/.#./#../###',
'0':'###/#.#/#.#/#.#/###','1':'.#./##./.#./.#./###','2':'##./..#/.#./#../###','3':'##./..#/.#./..#/##.','4':'#.#/#.#/###/..#/..#','5':'###/#../##./..#/##.','6':'.##/#../###/#.#/###','7':'###/..#/.#./.#./.#.','8':'###/#.#/###/#.#/###','9':'###/#.#/###/..#/##.',
' ':'../../../../..','+':'.../.#./###/.#./...','&':'.#../#.#./.#../#.#./.#.#','.':'./././.#'.replace('.#','#'),"'":'#/#/././.','!':'#/#/#/./#','-':'../../##/../..','%':'#.#/..#/.#./#../#.#'}.items()}
F5={k:_f(v) for k,v in {
'A':'.##./#..#/#..#/####/#..#/#..#/#..#','B':'###./#..#/#..#/###./#..#/#..#/###.','C':'.###/#.../#.../#.../#.../#.../.###','D':'###./#..#/#..#/#..#/#..#/#..#/###.','E':'####/#.../#.../###./#.../#.../####','F':'####/#.../#.../###./#.../#.../#...','G':'.###/#.../#.../#.##/#..#/#..#/.###','H':'#..#/#..#/#..#/####/#..#/#..#/#..#','I':'#/#/#/#/#/#/#','K':'#..#/#..#/#.#./##../#.#./#..#/#..#','L':'#.../#.../#.../#.../#.../#.../####','M':'#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#','N':'#..#/##.#/##.#/#.##/#.##/#..#/#..#','O':'.##./#..#/#..#/#..#/#..#/#..#/.##.','P':'###./#..#/#..#/###./#.../#.../#...','R':'###./#..#/#..#/###./#.#./#..#/#..#','S':'.###/#.../#.../.##./...#/...#/###.','T':'#####/..#../..#../..#../..#../..#../..#..','U':'#..#/#..#/#..#/#..#/#..#/#..#/.##.','V':'#...#/#...#/#...#/#...#/.#.#./.#.#./..#..','W':'#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#','Y':'#...#/#...#/.#.#./..#../..#../..#../..#..','Z':'####/...#/..#./.#../#.../#.../####',' ':'../../../../../../..','4':'#..#/#..#/#..#/####/...#/...#/...#','2':'###./...#/...#/.##./#.../#.../####','&':'.#../#.#./#.#./.#../#.##/#.#./.#.#',"'":'#/#/././././.'}.items()}
class L:
    def __init__(s,w,h,bg=(0,0,0,0)):
        s.im=Image.new('RGBA',(w,h),bg); s.d=ImageDraw.Draw(s.im); s.p=s.im.load(); s.w=w; s.h=h
    def c(s,c): return C(c) if isinstance(c,str) else c
    def r(s,x,y,w,h,c):
        if w>0 and h>0: s.d.rectangle([x,y,x+w-1,y+h-1],fill=s.c(c))
    def px(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h: s.p[x,y]=s.c(c)
    def bl(s,x,y,c,t):
        if 0<=x<s.w and 0<=y<s.h and s.p[x,y][3]: s.p[x,y]=mix(s.p[x,y][:3]+(255,),s.c(c),t)
    def shade(s,x,y,w,h,c,t):
        for j in range(y,y+h):
            for i in range(x,x+w): s.bl(i,j,c,t)
    def poly(s,pts,c): s.d.polygon(pts,fill=s.c(c))
    def ln(s,a,b,c): s.d.line([a,b],fill=s.c(c))
    def el(s,x,y,w,h,c): s.d.ellipse([x,y,x+w-1,y+h-1],fill=s.c(c))
    def frame(s,x,y,w,h,c): s.d.rectangle([x,y,x+w-1,y+h-1],outline=s.c(c))
    def tw(s,t,f=F3): return sum(len(f[ch][0])+1 for ch in t)-1
    def t(s,x,y,t,c,f=F3,sh=None):
        if sh: s.t(x,y+1,t,sh,f)
        for ch in t:
            g=f[ch]
            for j,row in enumerate(g):
                for i,q in enumerate(row):
                    if q=='#': s.px(x+i,y+j,c)
            x+=len(g[0])+1
    def tc(s,x,w,y,t,c,f=F3,sh=None): s.t(x+(w-s.tw(t,f))//2,y,t,c,f,sh)
    def spr(s,x,y,o): s.im.alpha_composite(o.im,(x,y)) if x>=0 and y>=0 else s.im.paste(o.im,(x,y),o.im); s.p=s.im.load()
def flip(o):
    n=L(o.w,o.h); n.im=o.im.transpose(Image.FLIP_LEFT_RIGHT); n.d=ImageDraw.Draw(n.im); n.p=n.im.load(); return n
INK='#1d1a2e'
# ---- materials: (shadow, mortar/dark, base, light)
RED=('#5d2a35','#7a3a3c','#a04f43','#bf6b4f'); BROWN=('#46303a','#5f4244','#7e5a50','#97705c')
GREYB=('#3f4256','#555a6e','#767c8c','#959aa3'); YEL=('#7d6048','#9a7a57','#c09a68','#d8b57e')
STONE=('#6b5f66','#8b7d78','#b6a58f','#d6c5a4'); SLATE=('#2f3349','#3d435b','#525a72','#6e7689')
TILE=('#55293a','#743740','#97493f','#b9624a')
def brick(l,x,y,w,h,m,seed=1):
    R=random.Random(x*7+y+seed); l.r(x,y,w,h,m[2])
    for j in range(h):
        if j%3==2:
            for i in range(w): l.px(x+i,y+j,mix(m[1],m[2],.35))
        else:
            o=(j//3%2)*3
            for i in range(w):
                if (i+o)%6==5: l.px(x+i,y+j,mix(m[1],m[2],.5))
    for _ in range(w*h//42):
        i=R.randrange(w); j=R.randrange(max(1,h//3))*3
        c=R.choice([m[3],m[3],m[1]]); i-= (i+(j//3%2)*3)%6
        for k in range(5):
            for q in range(2):
                if 0<=i+k<w and j+q<h: l.px(x+i+k,y+j+q,mix(c,m[2],.35))
    l.shade(x,y,1,h,m[3],.6); l.shade(x+w-2,y,2,h,m[0],.55)
def render(l,x,y,w,h,c,sh):
    R=random.Random(x+y); l.r(x,y,w,h,c)
    for _ in range(w*h//45): 
        a=x+R.randrange(w);b=y+R.randrange(h); l.r(a,b,min(R.choice([1,2]),x+w-a),1,mix(c,sh,.35))
    l.r(x+w-2,y,2,h,mix(c,sh,.6)); l.r(x,y,1,h,mix(c,'#ffffff',.4))
def roof(l,x,y,w,h,m,inl=0,inr=0,seed=0):
    R=random.Random(x+seed)
    for j in range(h):
        a=x+round(inl*(1-j/max(1,h-1))); b=x+w-round(inr*(1-j/max(1,h-1)))
        for i in range(a,b):
            o=(j//3%2)*2
            c=m[2]
            if j%3==2: c=m[1]
            elif (i+o)%5==0: c=mix(m[1],m[2],.5)
            l.px(i,y+j,c)
    for _ in range(w*h//30):
        j=R.randrange(h//3+1)*3;i=x+R.randrange(w); 
        for k in range(3):
            if j<h and l_in(x,w,h,inl,inr,i+k,j): l.px(i+k,y+j,m[3])
    l.r(x+inl,y,w-inl-inr,1,m[3]); l.r(x+inl,y+1,w-inl-inr,1,m[0])
def l_in(x,w,h,inl,inr,i,j):
    return x+round(inl*(1-j/max(1,h-1)))<=i<x+w-round(inr*(1-j/max(1,h-1)))
def glass(l,x,y,w,h,lit=0,seed=0):
    if lit:
        for j in range(h): l.r(x,y+j,w,1,mix('#ffe08a','#f2a14e',j/max(1,h-1)))
        if seed%3==0: l.r(x,y,2,h,'#d9824a'); l.r(x+w-2,y,2,h,'#d9824a')
        if seed%3==1: l.r(x,y,w,h//3,'#fff0b0')
        if seed%4==2 and w>5: l.r(x+w//2,y+h-5,3,5,'#7a4038'); l.r(x+w//2,y+h-7,3,2,'#7a4038')
    else:
        for j in range(h): l.r(x,y+j,w,1,mix('#6f93b8','#33405f',j/max(1,h-1)))
        for j in range(h):
            for k in (0,1):
                i=w-2-j//2-k*1
                if 0<=i<w and j<h*2//3: l.px(x+i,y+j,'#b9cfdd' if k==0 else '#8fb0cb')
        if seed%3==0: l.r(x,y,w,max(2,h//4),'#d8d2cc')
def sash(l,x,y,w,h,lit=0,fr='#efe6d8',lin='#d6c5a4',seed=0,bars=True):
    if lin: l.r(x-2,y-3,w+4,3,lin); l.r(x-2,y-1,w+4,1,mix(lin,INK,.35)); l.r(x-2,y+h,w+4,2,lin); l.r(x-1,y+h+2,w+3,1,mix(RED[0],INK,.2) if lin=='#d6c5a4' else mix(lin,INK,.4))
    l.r(x,y,w,h,fr); glass(l,x+1,y+1,w-2,h-2,lit,seed)
    if bars: l.r(x,y+h//2,w,1,fr); l.r(x+w//2,y+1,1,h-2,mix(fr,'#8a7f86',.25))
    l.r(x+1,y+1,w-2,1,mix('#33405f' if not lit else '#c9743f',fr,.15))
def door(l,x,y,w,h,c,fan=1,num=None):
    l.r(x-1,y-1,w+2,h+1,'#efe6d8'); l.r(x,y,w,h,c); d=mix(c,INK,.4); hi=mix(c,'#ffffff',.3)
    t=y
    if fan: l.r(x,y,w,4,'#ffd98a'); l.r(x+w//2,y,1,4,'#efe6d8'); l.r(x,y+4,w,1,'#efe6d8'); t=y+5
    l.r(x,t,1,h-(t-y),hi)
    mid=w//2
    for yy,hh in ((t+2,6),(t+11,max(3,h-(t-y)-13))):
        l.frame(x+2,yy,mid-2,hh,d); l.frame(x+mid+1,yy,mid-2,hh,d)
    l.r(x+mid-1,t+9,3,1,'#e8c56a'); l.px(x+w-2,t+8,'#e8c56a')
    l.r(x-1,y+h-1,w+2,1,'#a89a90')
def chimney(l,x,y,w,h,m=RED,pots=3):
    brick(l,x,y,w,h,m); l.r(x-1,y,w+2,2,m[3]); l.r(x-1,y+2,w+2,1,m[0])
    for i in range(pots):
        q=x+1+i*((w-1)//pots); l.r(q,y-4,2,4,'#c47a52'); l.px(q+1,y-3,'#8d4b3e'); l.px(q+1,y-2,'#8d4b3e'); l.px(q,y-4,'#e39a68')
def aerial(l,x,y):
    l.r(x,y,1,9,'#3a3850'); l.r(x-4,y+1,9,1,'#3a3850')
    for i in (-4,-2,2,4): l.r(x+i,y,1,3,'#3a3850')
def dish(l,x,y):
    l.el(x,y,6,6,'#c9c6c8'); l.el(x+1,y+1,4,4,'#9896a4'); l.ln((x+3,y+3),(x-1,y+5),'#3a3850'); l.r(x+5,y+3,2,1,'#3a3850')
def leaf(l,cx,cy,rx,ry,pal,seed=0,n=None):
    R=random.Random(seed+cx)
    blobs=[(cx+R.uniform(-.6,.6)*rx,cy+R.uniform(-.6,.6)*ry,R.uniform(.35,.55)) for _ in range(n or 11)]
    def ins(i,j,o=0):
        return any(((i-a)/(rx*s))**2+((j-b)/(ry*s))**2<1-o for a,b,s in blobs)
    for j in range(int(cy-ry*1.3),int(cy+ry*1.3)):
        for i in range(int(cx-rx*1.3),int(cx+rx*1.3)):
            if not ins(i,j): continue
            best=max(blobs,key=lambda q:1-((i-q[0])/(rx*q[2]))**2-((j-q[1])/(ry*q[2]))**2)
            nx=(i-best[0])/(rx*best[2]); ny=(j-best[1])/(ry*best[2])
            v=-(nx*.6+ny*.8)-(j-cy)/ry*.35+R.uniform(-.32,.32)
            k=0 if v<-.55 else 1 if v<.05 else 2 if v<.6 else 3
            if not ins(i,j+1) or not ins(i+1,j): k=0
            l.px(i,j,pal[k])
GRN=('#26403f','#3a5f45','#5f8547','#9aae55'); AUT=('#5c3040','#93473a','#c97a3c','#eab054')
def tree(l,x,base,h,rx,ry,pal=GRN,seed=0):
    t=base-h
    l.r(x-1,t+ry,4,h-ry,'#4b3440'); l.r(x-1,t+ry,1,h-ry,'#7c5748'); l.r(x-2,base-2,6,2,'#4b3440')
    l.ln((x,t+ry+8),(x-6,t+ry),'#4b3440'); l.ln((x+1,t+ry+6),(x+7,t+ry-2),'#4b3440')
    leaf(l,x,t+ry-2,rx,ry,pal,seed,14)
def hedge(l,x,y,w,h,seed=0,pal=GRN):
    R=random.Random(seed+x)
    for i in range(w):
        t=R.choice([0,0,1])
        for j in range(t,h):
            v=R.random()-(j/h)*.7
            l.px(x+i,y+j,pal[3] if v>.62 else pal[2] if v>.1 else pal[1] if v>-.35 else pal[0])
def person(skin,hair,coat,leg,fr=0,style=0,extra=None,walk=True):
    l=L(18,24); X=6; cd=mix(coat,INK,.35); ch=mix(coat,'#fff2c8',.35); ld=mix(leg,INK,.35)
    ph=[(3,-3,0,1),(1,-1,0,2),(-2,1,2,0),(-3,3,1,0),(-1,1,2,0),(2,-2,0,2)][fr%6] if walk else (-1,1,0,0)
    bob=1 if walk and fr%3==0 else 0
    hy=15+bob; foot=22
    def lg(dx,lift,c,s):
        n=foot-hy
        for j in range(n+1):
            xx=X+3+round(dx*j/n)
            l.r(xx-1,hy+j-(lift if j>n//2 else 0),2 if j<n-1 else 3,1,c if j<n-1 else s)
    lg(ph[1],ph[3],ld,'#2a2236'); lg(ph[0],ph[2],leg,'#3b2c3c')
    # far arm
    if walk: l.ln((X+3,8+bob),(X+3+ph[1],14+bob),cd)
    l.r(X,7+bob,7,9,coat); l.r(X,7+bob,2,9,cd); l.r(X+5,7+bob,1,8,ch); l.r(X,15+bob,7,1,cd)
    # near arm
    a=ph[0] if walk else 0
    for j in range(7):
        xx=X+3+round(-a*j/7); l.r(xx-1,8+bob+j,2,1,ch if j<2 else mix(coat,INK,.18))
    l.r(X+2+round(-a),15+bob,2,1,skin)
    l.r(X+2,1+bob,5,6,skin); l.px(X+7,4+bob,skin); l.px(X+5,3+bob,INK); l.r(X+2,6+bob,4,1,mix(skin,INK,.25))
    l.r(X+1,bob,6,2,hair); l.r(X+1,1+bob,2,5 if style!=1 else 8,hair); l.px(X+3,bob,mix(hair,'#ffffff',.3)); l.px(X+4,bob,mix(hair,'#ffffff',.3))
    if style==2: l.r(X+1,bob-1 if bob else 0,6,2,'#c8414b'); l.r(X+1,2+bob,7,1,'#8e2c42')
    if style==3: l.r(X+2,5+bob,5,2,hair); l.r(X+1,0,6,2,'#7b7787'); l.r(X+5,1+bob,4,1,'#5b576b')
    if extra=='bag': l.r(X-3,7+bob,4,7,'#c8414b'); l.r(X-3,7+bob,1,7,'#e06a5c'); l.r(X-3,10+bob,4,1,'#8e2c42'); l.r(X+1,8+bob,1,5,'#8e2c42')
    if extra=='shop': l.r(X+1-a,16,5,5,'#efe6d8'); l.r(X+2-a,18,3,1,'#4c8f6a')
    if extra=='phone': l.r(X+6,9,3,1,skin); l.r(X+8,7,1,3,'#9fe0ff')
    return l
def wheel(l,cx,cy,r=4,cap='#a9acb8'):
    l.el(cx-r,cy-r,2*r+1,2*r+1,'#1b1928'); l.el(cx-r+2,cy-r+2,2*r-3,2*r-3,cap); l.el(cx-1,cy-1,3,3,'#5a5b6e'); l.px(cx-1,cy-r+2,'#e6e6ea')
def car(col,kind='hatch'):
    W=52;l=L(W,22); d=mix(col,INK,.42); m=mix(col,INK,.18); h=mix(col,'#fff4d8',.45)
    if kind=='hatch': body=[(2,9),(5,8),(9,2),(12,1),(27,1),(30,2),(37,8),(45,10),(48,12),(49,17),(1,17),(1,11)]; g=[(8,8),(12,3),(27,3),(35,8)]
    elif kind=='suv': body=[(2,8),(4,7),(6,1),(8,0),(30,0),(33,1),(38,7),(46,8),(49,11),(49,17),(1,17),(1,9)]; g=[(7,7),(9,2),(31,2),(36,7)]
    else: body=[(3,9),(8,8),(14,2),(17,1),(28,1),(31,2),(38,8),(46,9),(49,12),(49,17),(1,17),(1,11)]; g=[(12,8),(17,3),(28,3),(36,8)]
    l.poly(body,col); 
    for x in range(W):
        for y in range(13,18):
            if l.p[x,y][3]: l.px(x,y,m if y<15 else d)
        for y in range(1,22):
            if l.p[x,y][3] and not l.p[x,y-1][3]: l.px(x,y,h)
    l.poly(g,'#2c3654'); 
    for k in range(5): l.px(15+k,7-k,'#8fb0cb'); l.px(16+k,7-k,'#b9cfdd'); l.px(27+k//2,7-k,'#8fb0cb')
    l.r(21,2,2,7,m); l.r(4,10,42,1,h); l.r(22,9,1,7,d); l.r(18,11,3,1,d); l.r(34,11,1,5,d); l.r(35,7,3,2,d)
    l.r(1,10,2,4,'#d8313c'); l.px(1,10,'#ff8a70'); l.r(46,11,3,2,'#fff6cf'); l.r(48,15,2,2,'#4b4c61'); l.r(0,15,2,2,'#4b4c61')
    for x in (10,39): l.el(x-5,12,11,11,'#1d1a2e'); wheel(l,x,17)
    return l
def van(col,txt,sub,tc):
    l=L(72,34); d=mix(col,INK,.3); h=mix(col,'#ffffff',.6)
    l.poly([(1,3),(3,1),(50,1),(53,3),(62,15),(69,18),(70,22),(70,28),(1,28)],col); l.r(1,25,70,4,d); l.r(3,1,47,1,h); l.r(1,3,1,22,h)
    l.poly([(48,5),(53,5),(60,15),(48,15)],'#2c3654'); l.ln((51,13),(56,8),'#8fb0cb'); l.ln((52,13),(56,9),'#b9cfdd')
    l.r(46,3,1,24,d); l.r(47,18,3,1,d); l.r(60,14,2,3,INK); l.r(1,17,2,5,'#d8313c'); l.r(67,19,3,3,'#fff6cf'); l.r(66,27,5,2,'#4b4c61')
    l.tc(3,42,7,txt,tc,F5); l.tc(3,42,17,sub,mix(tc,col,.2))
    for x in (13,57): l.el(x-6,22,13,13,'#1d1a2e'); wheel(l,x,28,5)
    return l
def bus():
    W=128;H=54;l=L(W,H); c='#c8313c'; d='#8a2340'; h='#ee6a55'
    l.d.rounded_rectangle([1,1,125,48],4,fill=C(c)); l.r(1,43,125,6,d); l.r(5,1,116,1,h); l.r(1,6,1,36,h); l.r(3,25,122,1,h); l.r(3,26,122,1,d)
    def win(x,y,w,hh,seed):
        glass(l,x,y,w,hh,1,1); R=random.Random(seed)
        l.r(x,y,w,1,'#fff6cf')
        for i in range(x+2,x+w-5,9):
            l.r(i,y+hh-3,6,3,'#4a5a9a'); l.r(i,y+hh-4,6,1,'#7f8fc8')
            if R.random()<.55:
                k=R.choice(['#4b3440','#8d4b3e','#2f3349','#d8b57e']); l.r(i+1,y+hh-8,4,4,R.choice(['#e0a37e','#8a5a48','#f0c39c'])); l.r(i+1,y+hh-9,4,2,k); l.r(i,y+hh-4,6,2,R.choice(['#4c8f6a','#3a5f8a','#d8a24a','#7a4a78']))
        l.poly([(x,y),(x,y),(x,y)],INK)
    l.r(4,6,120,13,INK)
    for i,(x,w) in enumerate([(5,21),(27,21),(49,21),(71,21),(93,20)]): win(x,7,w,11,i+3)
    glass(l,114,7,10,11,0,1)
    l.r(4,28,120,12,INK)
    for i,(x,w) in enumerate([(5,17),(23,21),(45,21),(67,21)]): win(x,29,w,10,i+11)
    # driver cab
    glass(l,103,28,9,12,0,1); l.r(89,29,13,10,c); l.r(89,29,13,1,h)
    glass(l,115,28,9,13,0,1); l.r(105,33,4,4,'#e0a37e'); l.r(105,32,4,1,'#4b3440'); l.r(104,37,6,3,'#2f3f6a')
    l.r(28,20,62,5,'#ffd24a'); l.t(30,20,'MIND THE PUDDLES',INK)
    l.r(92,30,8,7,INK); l.t(93,31,'42','#ffb13d')
    l.r(122,21,3,3,INK); l.r(123,42,3,3,'#fff6cf'); l.r(1,40,2,4,'#ff5a4e'); l.r(1,22,2,2,'#ff5a4e'); l.r(124,29,3,6,INK)
    l.tc(36,60,43,'DRIZZLETON','#ffe0c0')
    for x in (27,103): l.el(x-8,40,17,17,'#1d1a2e'); wheel(l,x,47,6)
    return l
def train():
    W=230;l=L(W,26)
    for k in range(2):
        x=k*115; l.d.rounded_rectangle([x,1,x+113,21],3,fill=C('#e8e4e0')); l.r(x,14,114,5,'#2b7f8c'); l.r(x,19,114,2,'#1f4e66'); l.r(x+2,1,110,1,'#ffffff'); l.r(x+3,5,108,7,INK)
        for i in range(x+4,x+108,12): glass(l,i,6,10,5,1,1)
        for q in (x+26,x+80): l.r(q,4,9,15,'#f0b83f'); glass(l,q+1,6,3,6,1,1); glass(l,q+5,6,3,6,1,1); l.r(q+4,4,1,15,'#a86c38')
        for q in (x+12,x+20,x+92,x+100): wheel(l,q,22,3)
        l.r(x+30,21,54,2,'#3a3850')
    l.r(113,5,3,14,INK); l.r(225,4,4,9,'#2c3654'); l.r(226,14,3,4,'#f0b83f'); l.r(227,16,2,2,'#fff6cf')
    return l
def cyclist(fr=0):
    l=L(34,30)
    for x in (7,26): l.d.ellipse([x-5,19,x+5,29],outline=C('#1d1a2e')); l.px(x,24,'#a9acb8')
    s=[(0,3),(3,0),(0,-3),(-3,0)][fr%4]
    l.ln((7,24),(13,17),'#4fb0a5'); l.ln((13,17),(22,16),'#4fb0a5'); l.ln((22,16),(26,24),'#4fb0a5'); l.ln((15,24),(13,17),'#4fb0a5'); l.ln((15,24),(22,17),'#4fb0a5'); l.ln((22,16),(23,13),'#1d1a2e')
    l.ln((14,15),(18,18),'#6a86b8'); l.ln((14,16),(18,19),'#6a86b8'); l.ln((18,19),(15+s[0],24+s[1]),'#6a86b8'); l.ln((19,19),(16+s[0],24+s[1]),'#6a86b8')
    l.poly([(12,15),(16,7),(20,8),(17,16)],'#d8e04a'); l.ln((12,15),(16,7),'#9aa83a'); l.ln((15,12),(19,12),'#ffffff'); l.ln((18,9),(23,13),'#b8c43f'); l.r(18,2,5,5,'#8a5a48'); l.r(17,1,6,3,'#e8e4e0'); l.px(22,4,INK)
    l.r(4,4,12,11,'#22b8a0'); l.r(4,4,12,2,'#74e0c4'); l.r(4,13,12,2,'#167a78'); l.t(6,7,'NOM','#ffffff') if False else l.r(8,8,4,3,'#ffffff'); l.r(1,18,2,2,'#ff5a4e'); l.r(25,14,2,2,'#fff6cf')
    return l
def pigeon(f=0):
    l=L(9,7); b='#565d7c'
    l.r(1,2,5,3,b); l.r(0,3,2,1,'#b9c0d0'); l.r(2,3,3,1,'#b9c0d0')
    if f==0: l.r(5,0,2,3,'#5f8a78'); l.px(7,1,'#e8b45a'); l.px(6,0,'#ff8a50')
    else: l.r(6,3,2,2,'#5f8a78'); l.px(8,5,'#e8b45a')
    l.px(3,5,'#e07a70'); l.px(4,5,'#e07a70'); return l
def gull(f=0):
    l=L(15,8)
    if f==0: l.ln((0,1),(5,4),'#f4efe8'); l.ln((14,1),(9,4),'#f4efe8'); l.px(0,1,INK); l.px(14,1,INK)
    else: l.ln((1,7),(5,4),'#f4efe8'); l.ln((13,7),(9,4),'#f4efe8'); l.px(1,7,INK); l.px(13,7,INK)
    l.r(5,4,5,2,'#ffffff'); l.r(5,5,5,1,'#b7b2bd'); l.px(10,4,'#f0b83f'); return l
