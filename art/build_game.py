import json,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
from lib import *; from street import S,G,NOCAR
from PIL import Image
dark=Image.open(ROOT/'build/dark.png').convert('RGBA'); bare=Image.open(ROOT/'build/bare.png').convert('RGBA')
SHOPS={'crumbs':(1258,43,82),'spine':(1215,43,82),'stewed':(1172,43,82),'cod':(274,54,70),'secondgo':(374,56,74),'duck':(164,98,66)}
crops={}
for k,(x,w,h) in SHOPS.items():
    y0=G-h; l=L(w,h+13); D=dark.load(); B=bare.load()
    for j in range(l.h):
        for i in range(w):
            p=D[x+i,y0+j]; g=(p[0]*3+p[1]*6+p[2])//10
            q=tuple(int((p[n]*.35+g*.65)*(.8,.8,.9)[n]) for n in range(3))+(255,)
            furn=y0+j<G and sum(abs(p[n]-B[x+i,y0+j][n]) for n in range(3))>90
            l.p[i,j]=p if furn else q
    def free(i,j): return not (y0+j<G and sum(abs(D[x+i,y0+j][n]-B[x+i,y0+j][n]) for n in range(3))>90)
    def put(a,b,c):
        if 0<=a<w and 0<=b<l.h and free(a,b): l.px(a,b,c)
    f=h-23
    for j in range(f,h):            # roller shutter
        for i in range(2,w-2): put(i,j,['#8b8a99','#6c6b7c','#56556a'][(j-f)%3])
    for i in range(w//2-4,w//2+4): put(i,h-3,'#2b2a3a')
    t=L(w,h+13); t.tc(0,w,f+6,'CLOSED','#f4efe8',F5,'#2b2a3a')
    bx=w//2-15; by=h-60 if k!='duck' else h-56
    t.r(bx,by,31,11,'#f4efe8'); t.frame(bx,by,31,11,'#8a2340'); t.tc(bx,31,by+3,'TO LET','#8a2340')
    for j in range(t.h):
        for i in range(w):
            if t.p[i,j][3]: put(i,j,t.p[i,j])
    R=random.Random(x)
    for _ in range(3):               # peeling flyposters
        a=R.randrange(4,w-10); c=R.choice(['#b9a77e','#9a8fa8','#8fa39a'])
        for j in range(h-9,h-2):
            for i in range(a,a+6): put(i,j,c if (i+j)%5 else '#56556a')
    crops[k]=l.im
W=sum(c.width+1 for c in crops.values()); H=max(c.height for c in crops.values())
sheet=Image.new('RGBA',(W,H)); cm={}; cx=0
for k,c in crops.items():
    sheet.paste(c,(cx,0)); x,w,h=SHOPS[k]; cm[k]=[cx,0,w,h+13,x,G-h]; cx+=w+1
sheet.save(ROOT/'game/closed.png',optimize=True)
def idle(sk,hair,coat,leg,st=0,ex=None): return person(sk,hair,coat,leg,0,st,ex,False)
S.update({
 'bev':idle('#e0a37e','#c9c6c8','#c8414b','#2f3349',1),'priya':idle('#b9785a','#22202f','#f4efe8','#4a5a9a',1),
 'okafor':idle('#6b4236','#b9b4b6','#24415f','#22202f',3),'jo':idle('#f0c39c','#c97a3c','#2f8b8c','#2f3349',1),
 'terry':idle('#f0c39c','#7c4b34','#e8e4e0','#24609a',2),'dot':idle('#f0c39c','#b9b4b6','#8a4a78','#6b5f66',1),
 'raj':idle('#c08058','#22202f','#3f6e55','#22202f',0),'mick':idle('#e0a37e','#8d4b3e','#e4872e','#33405a',2),
 'nan':idle('#f0c39c','#e8e4e0','#7a8ac0','#6b5f66',3,'shop'),'kev':idle('#8a5a48','#22202f','#22202f','#4a5a9a',0),
 'ash':idle('#f0c39c','#d8a24a','#5f8547','#2f3349',1,'phone'),'sunil':idle('#b9785a','#22202f','#d8a21f','#33405a',0)})
def item(w,h,draw):
    l=L(w,h); draw(l); return l
def sack(l): l.d.rounded_rectangle([0,2,10,12],3,fill=C('#e8d8b0')); l.r(3,0,5,3,'#d6c5a4'); l.r(3,2,5,1,'#8b6a48'); l.r(8,4,2,8,'#b79a78'); l.t(1,5,'F','#8b6a48'); l.r(6,7,2,3,'#b8323f')
def book(l): l.r(0,1,9,7,'#b8323f'); l.r(1,1,8,1,'#ee6a55'); l.r(1,6,8,1,'#f4efe8'); l.r(0,1,2,7,'#8a2340'); l.r(4,3,3,2,'#ffd98a')
def cup(l): l.r(1,3,6,7,'#f4efe8'); l.r(7,4,2,3,'#f4efe8'); l.r(1,3,6,1,'#8d5a3e'); l.r(1,7,6,1,'#2b8f8c'); l.px(2,1,'#ffffff'); l.px(4,0,'#ffffff'); l.px(5,1,'#ffffff')
def keys(l): l.el(0,0,6,6,'#ffd24a'); l.r(2,2,2,2,(0,0,0,0)); l.r(5,2,6,2,'#ffd24a'); l.r(8,4,1,2,'#ffd24a'); l.r(10,4,1,2,'#ffd24a')
def chips(l): l.poly([(0,4),(8,4),(6,11),(2,11)],'#f4efe8'); [l.r(i,1+(i%3),1,4,'#ffd24a') for i in range(1,8)]; l.r(3,7,3,2,'#24609a')
def bang(l): l.r(0,0,9,11,'#1d1a2e'); l.r(1,1,7,9,'#ffd24a'); l.r(4,2,1,5,'#1d1a2e'); l.r(4,8,1,1,'#1d1a2e'); l.r(3,11,3,1,'#1d1a2e')
def chat(l): l.r(0,0,13,9,'#1d1a2e'); l.r(1,1,11,7,'#f4efe8'); [l.r(i,4,2,2,'#1d1a2e') for i in (2,6,10)]; l.r(5,9,3,1,'#1d1a2e')
def flyer(l): l.r(0,0,9,11,'#1d1a2e'); l.r(1,1,7,9,'#f4efe8'); l.r(2,2,5,2,'#c8313c'); l.r(2,5,5,1,'#24415f'); l.r(2,7,4,1,'#24415f'); l.px(4,0,'#ffd24a')
S.update({'flyer':item(9,11,flyer),'sack':item(11,13,sack),'book':item(9,8,book),'cup':item(9,10,cup),'keys':item(11,6,keys),'chips':item(9,11,chips),'bang':item(9,12,bang),'chat':item(13,10,chat)})
def suit(fr,walk):
    l=person('#e0a37e','#6a6678','#2a2c3e','#3a3c52',fr,0,None,walk); b=1 if walk and fr%3==0 else 0
    l.r(7,b,7,2,'#ffd24a'); l.r(6,2+b,9,1,'#c98a22'); l.r(10,7+b,3,1,'#f4efe8'); l.r(11,8+b,1,5,'#c8313c'); return l
S['flatley']=suit(0,False)
for i in range(6): S[f'flat{i}']=suit(i,True)
def digger(f):
    l=L(64,40); Y='#f0b429'; D='#b9781c'; K='#1d1a2e'
    l.d.rounded_rectangle([2,30,38,39],4,fill=C(K)); [l.el(a,32,6,6,'#7b7787') for a in (5,13,21,30)]
    l.r(6,20,30,10,Y); l.r(6,28,30,2,D); l.r(6,20,30,1,'#ffe27a'); l.r(9,7,15,13,Y); l.r(11,9,11,9,'#2c3654'); l.ln((13,15),(18,10),'#8fb0cb'); l.r(8,6,17,2,D)
    l.t(12,23,'FP',K); [l.r(26+i*3,28,2,2,K) for i in range(3)]; l.r(29,13,2,7,'#5a5b6e')
    for o in range(3): l.ln((33,21+o),(46,5+o),D if o==2 else Y); l.ln((46,5+o),(56,21+o+f*3),D if o==2 else Y)
    l.poly([(51,23+f*3),(62,23+f*3),(60,31+f*3),(53,31+f*3)],'#7b7787'); [l.px(a,32+f*3,K) for a in (54,56,58)]
    return l
S['digger0']=digger(0); S['digger1']=digger(1)
def board():
    l=L(51,37); l.r(6,26,2,11,'#5a5b6e'); l.r(43,26,2,11,'#5a5b6e'); l.r(0,0,51,27,'#f4efe8'); l.frame(0,0,51,27,'#1d1a2e'); l.r(1,1,49,8,'#24415f')
    l.tc(0,51,2,'FLATLEY','#ffd24a'); l.tc(0,51,11,'CAR PARK','#1d1a2e'); l.tc(0,51,19,'COMING SOON','#c8313c'); return l
S['board']=board()
def drone(f):
    l=L(17,10); K='#1d1a2e'; l.r(5,4,7,4,'#c9c6c8'); l.r(5,7,7,1,'#7b7787'); l.r(8,5,1,2,'#c8313c'); l.r(2,3,13,1,K)
    for a in (2,14): l.r(a,2,1,2,K); l.r(a-2 if f else a-1,1,5 if f else 3,1,'#8fb0cb')
    l.r(6,8,1,2,K); l.r(10,8,1,2,K); return l
S['drone0']=drone(0); S['drone1']=drone(1)
def notice(l): l.r(0,0,9,11,'#1d1a2e'); l.r(1,1,7,9,'#ffd24a'); l.r(2,2,5,2,'#1d1a2e'); l.r(2,5,5,1,'#8a2340'); l.r(2,7,5,1,'#8a2340')
def plans(l): l.r(0,0,13,8,'#1d1a2e'); l.r(1,1,11,6,'#3a63b8'); l.frame(3,2,7,4,'#cfe0ff'); l.r(6,2,1,4,'#cfe0ff')
S.update({'notice':item(9,11,notice),'plans':item(13,8,plans)})
# ---- the managed days: new neighbours, shop-game pieces and street furniture
S.update({'lin':idle('#e0a37e','#2a2236','#d8713c','#33405a',1,'shop'),'omar':idle('#8a5a48','#22202f','#2b8f8c','#22202f',0),
 'grace':idle('#f0c39c','#d8a24a','#8a4a78','#2f3349',3)})
K=INK; W='#f4efe8'; RD='#c8313c'; BL='#3a63b8'
def jumper(c):
    def d(l): l.r(3,1,8,11,c); l.r(0,2,3,7,c); l.r(11,2,3,7,c); l.r(5,0,4,2,mix(c,K,.35)); l.r(3,10,8,2,mix(c,'#ffffff',.3)); l.r(5,4,4,1,mix(c,'#ffffff',.4))
    return item(14,12,d)
def scarf(l): l.r(1,1,12,3,RD); l.r(9,3,3,9,RD); [l.r(a,1,1,3,W) for a in (3,6)]; l.r(9,8,3,1,W); [l.r(a,12,1,2,RD) for a in (9,11)]
def boot(l): l.r(2,0,6,10,'#3f6e55'); l.r(2,9,10,4,'#3f6e55'); l.r(2,0,6,2,'#2f5240'); l.r(2,12,10,1,K); l.r(4,2,1,7,'#7fc39a')
def teapot(l): l.el(3,3,10,9,'#3a63b8'); l.r(6,1,4,2,'#3a63b8'); l.r(7,0,2,1,W); l.ln((12,7),(15,3),'#3a63b8'); l.frame(0,5,4,5,'#3a63b8'); l.r(5,6,6,1,W)
def lamp(l): l.poly([(3,0),(10,0),(13,6),(0,6)],'#ffd24a'); l.r(6,6,2,7,'#8b6a48'); l.r(3,13,8,2,'#6e4a34'); l.r(3,5,8,1,'#f07a3c')
def vase(l): l.r(4,0,4,2,'#2b8f8c'); l.r(5,2,2,3,'#2b8f8c'); l.el(1,4,10,10,'#2b8f8c'); l.r(3,8,6,1,W); l.r(3,6,1,4,'#9fe0d8')
def toaster(l): l.r(1,3,13,8,RD); l.r(2,2,11,1,'#ee6a55'); l.r(4,1,3,2,'#d8a24a'); l.r(9,1,3,2,'#d8a24a'); l.r(14,5,1,3,K); l.r(2,11,2,1,K); l.r(11,11,2,1,K); l.r(3,5,6,1,'#ee6a55')
def atlas_book(l): l.r(0,0,12,14,'#2f7f74'); l.r(1,1,10,1,'#5fb0a4'); l.r(1,12,10,1,W); l.el(3,3,7,7,'#cfe0ff'); l.r(5,4,3,2,'#5f8547'); l.r(7,7,2,2,'#5f8547')
def clock(l): l.r(2,0,10,3,'#8b6a48'); l.r(1,2,12,13,'#8b6a48'); l.el(3,3,9,9,W); l.r(7,5,1,3,K); l.r(7,7,3,1,K); l.r(2,15,3,1,K); l.r(9,15,3,1,K); l.r(6,13,3,1,'#ffd24a')
def record(l): l.el(0,0,14,14,K); l.el(3,3,8,8,'#2b2a3a'); l.el(5,5,4,4,'#ffd24a'); l.px(7,7,K); l.ln((3,4),(5,2),'#7b7787')
def basket_(food):
    def d(l):
        l.r(11,0,7,2,'#8b8aa5'); l.r(11,1,2,6,'#8b8aa5')
        if food=='fish': l.el(1,3,11,7,'#f4efe8' if 0 else col); l.poly([(10,6),(14,3),(14,10)],col); l.px(3,5,K)
        if food=='chips': [l.r(1+i*2,3+(i%3),1,6,col) for i in range(6)]
        for i in range(0,15,2): l.r(i,8,1,5,'#8b8aa5')
        l.r(0,7,15,1,'#5a5b6e'); l.r(0,12,15,1,'#5a5b6e')
    return d
S.update({'jumper_red':jumper(RD),'jumper_blue':jumper(BL),'scarf':item(14,15,scarf),'boot':item(13,14,boot),'teapot':item(16,13,teapot),'lamp':item(14,15,lamp),
 'vase':item(12,14,vase),'toaster':item(15,12,toaster),'atlas_book':item(12,14,atlas_book),'clock':item(14,16,clock),'record':item(14,14,record)})
S['basket']=item(18,13,basket_(None))
for state,col in (('raw','#f4e2b0'),('gold','#f0a429'),('burnt','#4a2e24')):
    for food in ('fish','chips'): S[f'{food}_{state}']=item(18,13,basket_(food))
def planter(l):
    l.r(1,7,16,7,'#8b6a48'); l.r(1,7,16,1,'#b79a78'); l.r(3,14,2,2,K); l.r(13,14,2,2,K)
    for i,c in enumerate([RD,'#ffd24a','#ff9ab0',W,RD]): l.r(2+i*3,3+i%2,3,3,c); l.r(3+i*3,5+i%2,1,3,'#3a5f45')
    l.r(2,6,14,2,'#5f8547')
def bench(l):
    for y in (0,4,8): l.r(0,y,26,3,'#8b6a48'); l.r(0,y,26,1,'#b79a78')
    for x in (2,22): l.r(x,0,2,16,K)
def tree_(l):
    l.r(12,22,4,16,'#5a4038'); l.r(12,22,1,16,'#6e5044')
    for x,y,w,h,c in ((2,6,22,18,'#26403f'),(5,2,18,15,'#3a5f45'),(8,4,12,9,'#5f8547'),(10,5,6,4,'#9aae55')): l.el(x,y,w,h,c)
def flowers(l):
    l.r(4,0,1,3,K); l.ln((4,2),(1,6),K); l.ln((4,2),(7,6),K); l.r(1,6,7,3,'#6e4a34')
    for i,c in enumerate([RD,'#ffd24a','#ff9ab0']): l.r(1+i*2,4+i%2,3,2,c)
    l.r(1,8,1,3,'#5f8547'); l.r(7,8,1,2,'#5f8547')
def zz(l): l.r(0,0,13,9,'#1d1a2e'); l.r(1,1,11,7,'#cfe0ff'); l.t(2,2,'Z',K); l.t(7,1,'Z',K); l.r(5,9,3,1,K)
S.update({'planter':item(18,16,planter),'bench':item(26,16,bench),'tree':item(28,38,tree_),'basket_flowers':item(9,11,flowers),'zz':item(13,10,zz)})
# ---- town life: Biscuit, market stalls and hats
def cat(pose):
    l=L(12,9); F='#d8863a'; D='#a85f2c'
    if pose=='sit':
        l.r(3,4,5,5,F); l.r(6,1,5,4,F); l.px(6,0,D); l.px(10,0,D); l.px(8,2,K); l.px(10,2,K); l.r(8,4,3,1,W); l.r(0,7,3,1,D); l.px(0,6,D); l.r(4,8,4,1,W); l.r(4,5,1,2,D)
    else:
        l.r(2,3,7,3,F); l.r(7,1,5,4,F); l.px(7,0,D); l.px(11,0,D); l.px(9,2,K); l.px(11,2,K); l.r(9,4,3,1,W); l.r(0,1,1,3,D); l.r(1,3,1,1,D); l.r(4,3,1,2,D)
        for x in ((2,7) if pose==0 else (4,9)): l.r(x,6,1,3,D)
    return l
S.update({'catsit':cat('sit'),'cat0':cat(0),'cat1':cat(1)})
def heart(l):
    for y,row in enumerate(['.##.##.','#######','#######','.#####.','..###..','...#...']):
        for x,c in enumerate(row):
            if c=='#': l.px(x,y,'#ff5f7e')
S['heart']=item(7,6,heart)
def stall(a,b,goods):
    def d(l):
        for i in range(30):
            c=a if (i//5)%2==0 else b
            l.r(i,2,1,6,c); l.px(i,8,c) if i%5 in (1,2,3) else None
        l.r(1,1,28,1,a); l.r(2,9,1,14,'#5a4038'); l.r(27,9,1,14,'#5a4038'); l.r(1,17,28,3,'#8b6a48'); l.r(1,17,28,1,'#b79a78'); l.r(3,20,24,4,mix(a,K,.4))
        for n,c in enumerate(goods*3): l.el(3+n*3,13+n%2,4,4,c)
    return item(30,24,d)
S.update({'stall0':stall('#c8313c',W,['#5f8547','#e4872e','#c8313c']),'stall1':stall('#2f7f74','#ffd98a',['#eab054','#ff9ab0','#8d4b3e'])})
def bobble(l): l.el(3,0,3,3,W); l.r(2,2,5,1,RD); l.r(1,3,7,2,RD); l.r(1,5,7,2,'#8a2340'); [l.px(x,5,W) for x in (2,4,6)]
def cap(l): l.r(2,0,6,1,'#6b5f66'); l.r(1,1,8,2,'#8b7d78'); l.r(7,3,4,1,'#4e4650'); l.px(3,1,'#b6a58f'); l.px(6,2,'#b6a58f')
def straw(l): l.r(3,0,7,2,'#eab054'); l.r(3,2,7,1,RD); l.r(0,3,13,2,'#eab054'); l.r(0,4,13,1,'#c98a22')
def party(l):
    l.px(3,0,'#ffd24a')
    for y in range(1,8):
        w=1+(y*6)//7; l.r(3-w//2,y,w,1,'#3a63b8' if (y//2)%2 else '#ff6ac0')
def crown(l): l.r(0,2,9,3,'#ffd24a'); [l.r(x,0,1,2,'#ffd24a') for x in (0,4,8)]; l.px(2,3,RD); l.px(6,3,BL); l.r(0,4,9,1,'#c98a22')
S.update({'hat_bobble':item(9,7,bobble),'hat_cap':item(11,4,cap),'hat_straw':item(13,5,straw),'hat_party':item(7,8,party),'hat_crown':item(9,5,crown)})
# the van driving left needs its lettering the right way round
vl=flip(S['van']); body='#f0ece4'; vl.r(27,6,42,16,body); vl.tc(27,42,7,'DRIP & CO','#24609a',F5); vl.tc(27,42,17,'PLUMBERS',mix('#24609a',body,.2)); S['van_l']=vl
x=y=rh=0; M={}; sh=Image.new('RGBA',(512,600))
for k,o in sorted(S.items(),key=lambda q:-q[1].h):
    if x+o.w>512: x=0;y+=rh+1;rh=0
    sh.paste(o.im,(x,y)); M[k]=[x,y,o.w,o.h]; x+=o.w+1; rh=max(rh,o.h)
sh.crop((0,0,512,y+rh)).save(ROOT/'game/sprites.png',optimize=True)
json.dump({'sprites':M,'closed':cm,'line':G},open(ROOT/'game/atlas.json','w'),separators=(',',':'))
for n in ('sky','clouds','far','mid'): shutil.copy(ROOT/f'scene/{n}.png',ROOT/f'game/{n}.png')
NOCAR.save(ROOT/'game/main.png',optimize=True)
