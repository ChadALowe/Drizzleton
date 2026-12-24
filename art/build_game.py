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
# ---- the player, drawn in marker colours so the game can dress them however you like
import places
DYE={'skin':'#01fa01','hair':'#fafa01','coat':'#fa01fa','legs':'#01fafa'}
for name,style in (('player',0),('long',1)):
    for i in range(6): S[f'{name}{i}']=person(DYE['skin'],DYE['hair'],DYE['coat'],DYE['legs'],i,style,'bag')
    S[name+'i']=person(DYE['skin'],DYE['hair'],DYE['coat'],DYE['legs'],0,style,'bag',False)
# Every shade person() mixes from a base colour: [what it looks like here, mixed towards, how far].
SHADES={'skin':[(None,0),(INK,.25)],'hair':[(None,0),('#ffffff',.3)],'coat':[(None,0),(INK,.35),('#fff2c8',.35),(INK,.18)],'legs':[(None,0),(INK,.35)]}
def hexof(c): return '#%02x%02x%02x'%tuple(c[:3])
dye={role:[[hexof(C(DYE[role]) if to is None else mix(DYE[role],to,t)),to,t] for to,t in SHADES[role]] for role in DYE}

# ---- town signs, travel and the new faces
def homeicon(l):
    l.r(0,0,13,13,K); l.r(1,1,11,11,'#ffd24a'); l.poly([(2,6),(6,2),(10,6)],RD); l.r(3,6,7,5,W); l.r(6,8,2,3,'#6e4a34')
def taxisign(l):
    l.r(10,10,2,22,'#8b8aa5'); l.r(0,0,23,11,K); l.r(1,1,21,9,'#ffd24a'); l.t(4,3,'TAXI',K)
def airsign(l):
    l.r(10,10,2,22,'#8b8aa5'); l.r(0,0,23,11,K); l.r(1,1,21,9,BL); l.r(4,5,15,2,W); l.poly([(9,5),(12,1),(14,1),(13,5)],W); l.poly([(9,6),(12,9),(14,9),(13,6)],W); l.r(4,3,2,2,W)
def cab(l):
    l.poly([(2,8),(9,8),(15,1),(34,1),(41,8),(47,10),(47,17),(2,17)],K); l.poly([(16,3),(23,3),(23,8),(12,8)],'#8fb0cb'); l.poly([(26,3),(33,3),(38,8),(26,8)],'#8fb0cb')
    l.r(20,0,9,2,'#ffd24a'); l.r(2,12,45,1,'#ffd24a'); l.r(45,11,2,2,'#fff6cf'); wheel(l,11,17,4); wheel(l,38,17,4)
def plane(fr):
    def d(l):
        l.el(6,8,40,12,'#f4efe8'); l.poly([(8,13),(2,2),(8,2),(16,11)],RD); l.poly([(20,14),(30,14),(24,24),(18,24)],RD)
        l.r(10,14,32,2,RD); [l.r(a,10,3,3,'#24609a') for a in (22,28,34)]; l.r(39,10,5,4,'#8fb0cb'); l.r(46,12,2,4,K)
        if fr: l.r(48,6,1,16,'#c9c6c8')
        else: l.r(48,11,1,6,'#c9c6c8')
        wheel(l,30,24,3)
    return item(50,28,d)
S.update({'homeicon':item(13,13,homeicon),'taxisign':item(23,32,taxisign),'airsign':item(23,32,airsign),'cab':item(50,22,cab),'plane0':plane(0),'plane1':plane(1)})
S.update({'hettie':idle('#f0c39c','#b9b4b6','#5f8547','#6b4a34',3),'rupert':idle('#e0a37e','#8d4b3e','#6a4a78','#33405a',0),
 'marge':idle('#b9785a','#e8e4e0','#24415f','#22202f',2),'dev':idle('#8a5a48','#22202f','#f4efe8','#c8414b',0)})
def duck(f):
    def d(l): l.el(1,3,9,5,W); l.r(7,0,4,4,'#3f7e55'); l.r(11,2,2,1,'#e4872e'); l.px(9,1,K); l.r(2,4+f,4,1,'#c9c6c8')
    return item(13,8,d)
def shell(l): l.poly([(0,5),(4,0),(8,5),(5,7),(3,7)],'#ffd0c0'); [l.ln((4,1),(x,6),'#ee7a6a') for x in (2,4,6)]
S.update({'duck0':duck(0),'duck1':duck(1),'shell':item(9,8,shell)})

# ---- furniture
WD='#8b6a48'; WL='#b79a78'; DK='#5a4038'
def bed(l): l.r(0,4,4,20,DK); l.r(40,10,4,14,DK); l.r(3,14,38,7,W); l.r(14,12,27,9,'#c8414b'); l.r(14,12,27,2,'#ee6a55'); l.r(5,10,9,5,'#ffffff'); l.r(4,20,37,2,WD)
def wardrobe(l): l.r(0,0,26,42,DK); l.r(2,2,22,36,WD); l.r(13,2,1,36,DK); l.r(10,18,2,5,'#ffd24a'); l.r(15,18,2,5,'#ffd24a'); l.r(1,40,3,2,DK); l.r(22,40,3,2,DK); l.r(2,2,22,1,WL)
def door_(l): l.r(0,0,22,44,W); l.r(2,2,18,42,'#2f5d8a'); l.r(5,6,12,10,'#ffd98a'); l.r(11,6,1,10,'#2f5d8a'); l.r(15,24,3,3,'#ffd24a'); l.r(5,30,12,10,'#27506f')
def sofa(l): l.r(2,2,32,9,'#3f7a68'); l.r(0,7,5,10,'#346455'); l.r(31,7,5,10,'#346455'); l.r(5,10,26,5,'#4f937e'); l.r(18,10,1,5,'#346455'); l.r(3,17,3,2,DK); l.r(30,17,3,2,DK); l.r(7,6,7,5,'#ffd24a')
def armchair(l): l.r(3,1,14,10,'#a8485a'); l.r(0,8,5,9,'#8a3a4a'); l.r(15,8,5,9,'#8a3a4a'); l.r(4,11,12,4,'#c05a6c'); l.r(2,17,2,2,DK); l.r(16,17,2,2,DK)
def table(l): l.r(0,0,26,3,WL); l.r(0,3,26,1,WD); l.r(3,3,2,11,WD); l.r(21,3,2,11,WD)
def chair(l): l.r(1,0,2,20,WD); l.r(1,1,9,2,WL); l.r(1,9,11,3,WL); l.r(9,11,2,9,WD); l.r(1,4,8,1,WD)
def lamp_(l): l.poly([(3,0),(11,0),(14,8),(0,8)],'#ffd24a'); l.r(1,7,12,1,'#f07a3c'); l.r(6,8,2,22,DK); l.r(3,30,8,2,DK)
def rug(l): l.r(0,0,46,5,RD); l.r(3,1,40,3,'#ffd98a'); l.r(8,2,30,1,'#3a63b8'); [l.px(x,y,W) for x in (0,45) for y in (1,3)]
def shelves(l):
    l.r(0,0,24,34,DK); R=random.Random(4)
    for y in (2,12,22):
        x=2
        while x<21:
            w=R.choice((2,3)); h=R.randrange(6,9); l.r(x,y+9-h,w,h,R.choice([RD,BL,'#3f7e55','#d8a21f',W,'#8a4a78'])); x+=w
        l.r(1,y+9,22,1,WL)
def plant(l): l.r(3,15,9,8,'#c0572a'); l.r(2,14,11,2,'#d8713c'); l.el(1,3,7,9,'#3a5f45'); l.el(6,0,8,11,'#5f8547'); l.el(3,7,8,8,'#4c8f6a'); l.r(7,8,1,7,'#3a5f45')
def tv(l): l.r(1,0,20,14,K); l.r(3,2,16,10,'#2c3654'); l.ln((5,9),(10,3),'#8fb0cb'); l.r(0,15,22,2,WD); l.r(2,17,2,3,WD); l.r(18,17,2,3,WD)
def radio(l): l.r(0,3,16,9,'#c8414b'); l.el(2,5,6,6,'#2a2236'); l.r(10,5,4,2,W); l.px(11,9,'#ffd24a'); l.ln((13,3),(15,0),'#c9c6c8'); l.r(1,12,14,1,DK)
def fire(l):
    l.r(0,0,34,4,WL); l.r(2,4,30,26,'#a04f43'); [l.r(x,y,6,1,'#7a3a3c') for y in range(8,28,5) for x in range(3,30,9)]
    l.r(8,10,18,20,K); l.poly([(11,29),(15,16),(17,23),(20,13),(23,29)],'#f07a3c'); l.poly([(14,29),(17,21),(21,29)],'#ffd24a'); l.r(10,28,14,2,DK)
def catbed(l): l.el(0,1,18,8,'#8a4a78'); l.el(3,2,12,4,'#d8a0c8')
def painting(l): l.r(0,0,22,16,'#d8a21f'); l.r(2,2,18,12,'#97a3bd'); l.poly([(2,14),(8,7),(13,14)],'#3f7e55'); l.poly([(9,14),(15,9),(20,14)],'#5f8547'); l.el(14,4,4,4,'#fff8d8')
def wallclock(l): l.el(0,0,12,12,DK); l.el(2,2,8,8,W); l.r(5,3,1,4,K); l.r(6,6,3,1,K)
def poster(l): l.r(0,0,16,20,W); l.r(1,1,14,5,'#24415f'); l.r(3,8,10,6,'#ee7a6a'); l.el(6,7,5,5,'#ffd24a'); l.r(3,16,10,1,K); l.r(4,18,8,1,K)
def mirror(l): l.el(0,0,12,24,'#d8a21f'); l.el(2,2,8,20,'#a9cfe0'); l.ln((4,14),(8,5),'#ffffff')
def beanbag(l): l.el(0,3,20,11,'#e4872e'); l.el(4,0,11,9,'#f0a050'); l.r(3,12,14,1,'#b9601c')
def rocker(l): l.r(2,0,2,18,WD); l.r(2,1,9,2,WL); l.r(2,5,8,1,WD); l.r(2,11,13,3,WL); l.r(12,8,2,10,WD); l.d.arc([0,8,19,23],20,160,fill=C(DK)); l.r(4,7,3,4,'#c8414b')
def dresser(l): l.r(0,14,30,18,WD); l.r(2,0,26,14,DK); [l.el(x,3,8,8,W) for x in (3,11,19)]; [l.el(x+2,5,4,4,BL) for x in (3,11,19)]; l.r(0,13,30,2,WL); [l.r(x,18,11,11,WL) for x in (3,16)]; l.px(12,23,K); l.px(18,23,K)
def quilt(l):
    for i in range(48):
        for j in range(5): l.px(i,j,[RD,'#ffd98a','#3f7e55',BL,W,'#8a4a78'][(i//6+j//2)%6])
def jug(l): l.r(2,8,8,9,'#3a63b8'); l.r(3,9,6,1,W); l.r(9,10,3,5,'#3a63b8'); l.r(3,17,6,1,K); [l.el(x,y,4,4,c) for x,y,c in ((0,2,RD),(4,0,'#ffd24a'),(7,3,'#ff9ab0'))]; l.ln((3,5),(5,8),'#3a5f45'); l.ln((8,6),(6,8),'#3a5f45')
def tank(l):
    l.r(0,18,26,8,DK); l.r(1,2,24,16,'#2f8fb8'); l.r(1,2,24,2,'#9fe0ff'); l.r(1,15,24,3,'#e8cf98'); l.r(4,8,2,7,'#3f7e55'); l.r(20,10,2,5,'#5f8547')
    for x,y,c in ((8,7,'#e4872e'),(15,11,'#ffd24a')): l.r(x,y,4,2,c); l.px(x-1,y,c); l.px(x-1,y+1,c)
    l.r(0,0,26,2,K)
def shelllamp(l): l.poly([(2,0),(10,0),(12,7),(0,7)],'#ffd0c0'); [l.ln((6,1),(x,6),'#ee7a6a') for x in (2,6,10)]; l.r(5,7,2,8,'#c9ab74'); l.el(2,13,9,5,'#f6e4b8')
def deckchair(l): l.ln((2,22),(16,2),WD); l.ln((3,22),(17,2),WD); l.ln((4,8),(20,22),WD); [l.ln((5+i,17-i*2),(13+i,17-i*2),('#c8414b' if i%2 else W)) for i in range(6)]; [l.ln((5+i,18-i*2),(13+i,18-i*2),('#c8414b' if i%2 else W)) for i in range(6)]
def kettle(l): l.r(0,11,14,2,WL); l.r(2,13,2,7,WD); l.r(10,13,2,7,WD); l.el(3,3,8,9,'#c8313c'); l.r(3,9,9,2,'#c8313c'); l.r(10,5,3,2,'#c8313c'); l.r(5,2,4,2,K); l.r(4,5,1,3,'#ee6a55')
def anchor(l): l.el(5,0,6,6,'#8b8aa5'); l.el(7,2,2,2,(0,0,0,0)); l.r(7,5,2,12,'#8b8aa5'); l.r(3,7,10,2,'#8b8aa5'); l.d.arc([1,8,14,18],0,180,fill=C('#8b8aa5')); l.d.arc([2,9,13,17],0,180,fill=C('#8b8aa5'))
FURN={'bed':(44,24,bed),'wardrobe':(26,42,wardrobe),'door':(22,44,door_),'sofa':(36,19,sofa),'armchair':(20,19,armchair),'table':(26,14,table),'chair':(12,20,chair),'lamp':(14,32,lamp_),
 'rug':(46,5,rug),'bookshelf':(24,34,shelves),'plant':(15,23,plant),'tv':(22,20,tv),'radio':(16,13,radio),'fireplace':(34,30,fire),'catbed':(18,9,catbed),'kettle':(14,20,kettle),'painting':(22,16,painting),
 'wallclock':(12,12,wallclock),'poster':(16,20,poster),'mirror':(12,24,mirror),'beanbag':(20,14,beanbag),'rocker':(20,23,rocker),'dresser':(30,32,dresser),'quilt':(48,5,quilt),'jug':(13,18,jug),
 'fishtank':(26,26,tank),'shelllamp':(13,18,shelllamp),'deckchair':(21,23,deckchair),'anchor':(16,19,anchor)}
for k,(w,h,f) in FURN.items(): S['f_'+k]=item(w,h,f)

# ---- hats from further afield
def flowers_(l): l.r(0,3,11,2,'#3a5f45'); [l.el(x,1+(x%2),3,3,c) for x,c in ((0,RD),(2,'#ffd24a'),(4,'#ff9ab0'),(6,W),(8,'#8a4a78'))]
def sunhat(l): l.r(3,0,7,3,'#f6e4b8'); l.r(3,3,7,1,'#ee7a6a'); l.r(0,4,13,2,'#f6e4b8'); l.r(0,5,13,1,'#c9ab74')
def captain(l): l.r(1,0,9,3,W); l.r(1,3,9,2,'#24415f'); l.r(7,5,5,1,K); l.r(5,1,2,2,'#ffd24a')
S.update({'hat_flowers':item(11,5,flowers_),'hat_sunhat':item(13,6,sunhat),'hat_captain':item(12,6,captain)})
for n,f in (('village',places.village),('seaside',places.seaside),('city',places.city),('airport',places.airport),('paris',places.paris),('venice',places.venice),('kyoto',places.kyoto)): f().im.save(ROOT/f'game/{n}.png',optimize=True)
# ---- the city: a station sign, a puppy, smarter furniture, prizes and hats
def trainsign(l):
    l.r(10,11,2,21,'#8b8aa5'); l.r(0,0,23,12,K); l.r(1,1,21,10,RD); l.r(3,4,17,3,W); [l.r(a,2,2,8,W) for a in (6,15)]
S['trainsign']=item(23,32,trainsign)
def dog(pose):
    l=L(15,11); F='#e0b070'; D='#8a5a38'
    if pose=='sit':
        l.r(3,5,6,6,F); l.r(7,1,6,6,F); l.r(6,1,2,5,D); l.px(11,3,K); l.r(12,4,3,3,W); l.px(14,4,K); l.r(8,7,2,4,W); l.r(2,9,3,2,F); l.px(1,8,F)
    else:
        l.r(2,4,9,4,F); l.r(8,1,5,5,F); l.r(7,1,2,4,D); l.px(11,3,K); l.r(12,4,3,3,W); l.px(14,4,K); l.r(1,1+pose,1,4,F); l.r(3,4,3,2,D)
        for x in ((2,9) if pose==0 else (4,11)): l.r(x,8,2,3,F)
    return l
S.update({'dogsit':dog('sit'),'dog0':dog(0),'dog1':dog(1)})
S.update({'mina':idle('#e0a37e','#22202f','#5a3a5c','#22202f',1),'coco':idle('#6b4236','#22202f','#e86aa8','#3a3550',1),
 'vinnie':idle('#f0c39c','#d8a24a','#c8313c','#2f3349',0),'posy':idle('#b9785a','#8d4b3e','#3f7e55','#6b5f66',3),
 'yan':idle('#e0a37e','#22202f','#f4efe8','#c8414b',0),'ziggy':idle('#c08058','#e86aa8','#2b9f9a','#22202f',2),'busker':idle('#f0c39c','#7c4b34','#8a4a78','#4a5a9a',2)})
def piano(l): l.r(0,0,34,28,'#2a2236'); l.r(1,1,32,1,'#5a4a68'); l.r(2,14,30,5,W); [l.r(x,14,1,3,K) for x in range(4,31,3)]; l.r(0,19,34,2,'#4b3440'); l.r(2,21,3,7,'#4b3440'); l.r(29,21,3,7,'#4b3440'); l.r(11,4,12,8,'#f4efe8'); [l.r(13,y,8,1,'#8b8aa5') for y in (6,8,10)]
def bathtub(l): l.d.rounded_rectangle([0,4,35,15],6,fill=C(W)); l.r(0,4,36,2,'#ffffff'); [l.el(x,0,7,7,'#d4ecf8') for x in (6,12,19)]; l.r(30,0,2,5,'#a9acb8'); l.r(27,0,4,2,'#a9acb8'); l.r(5,15,3,3,'#d8a21f'); l.r(28,15,3,3,'#d8a21f')
def globe(l): l.el(1,0,14,14,'#3f7fc0'); l.r(4,3,5,3,'#5f8547'); l.r(8,7,4,4,'#5f8547'); l.d.arc([0,-1,15,15],300,150,fill=C('#d8a21f')); l.r(7,14,2,7,DK); l.r(3,21,10,3,DK)
def widescreen(l): l.r(0,0,34,20,K); l.r(2,2,30,16,'#1e3c6a'); l.el(21,4,7,7,'#ffd24a'); l.poly([(2,18),(13,8),(24,18)],'#3f7e55'); l.r(15,20,4,3,K); l.r(8,23,18,3,DK)
def chandelier(l): l.r(11,0,2,6,'#d8a21f'); l.r(2,8,20,2,'#d8a21f'); l.r(10,6,4,4,'#ffd24a'); [(l.r(x,4,2,4,'#fff6cf'),l.r(x,10,1,4,'#cfe8ff'),l.px(x,14,W)) for x in (2,7,16,21)]
def fourposter(l):
    for x in (0,45): l.r(x,0,3,40,'#6e4a34'); l.r(x,0,3,2,'#d8a21f')
    l.r(0,2,48,4,'#8a2340'); [l.r(x,6,4,3,'#8a2340') for x in range(3,45,6)]; l.r(3,6,5,16,'#a8485a'); l.r(40,6,5,16,'#a8485a')
    l.r(3,28,42,8,W); l.r(14,26,31,10,'#5a3a5c'); l.r(14,26,31,2,'#8a5a8c'); l.r(5,24,10,5,'#ffffff')
def recordplayer(l): l.r(1,8,18,3,'#8b6a48'); l.r(2,3,16,5,'#c8414b'); l.el(3,0,11,6,K); l.el(7,2,3,2,'#ffd24a'); l.ln((16,1),(11,3),'#d6d2dc'); l.r(2,11,2,9,DK); l.r(16,11,2,9,DK); l.r(3,14,14,6,'#5a4038'); [l.r(x,15,1,4,c) for x,c in zip(range(5,16,2),(RD,'#ffd24a',BL,'#2b9f9a',W,'#e86aa8'))]
def dogbed(l): l.el(0,1,20,9,'#3a63b8'); l.el(3,2,14,5,'#a8c0ea'); l.r(8,3,4,2,W)
def bear(l): l.el(0,0,4,4,'#a8704a'); l.el(7,0,4,4,'#a8704a'); l.el(1,0,9,8,'#c9925a'); l.el(3,4,5,4,'#f0d8b0'); l.px(3,3,K); l.px(7,3,K); l.px(5,5,K); l.el(1,6,9,7,'#c9925a'); l.r(4,7,3,3,RD)
def plushduck(l): l.el(1,4,10,7,'#ffd24a'); l.el(4,0,7,6,'#ffd24a'); l.px(8,2,K); l.r(10,3,2,2,'#e4872e'); l.r(3,6,4,2,'#f0a050')
def plushgull(l): l.el(1,3,10,7,W); l.el(6,0,6,6,W); l.px(10,2,K); l.r(11,3,2,2,'#ffd24a'); l.r(1,4,5,3,'#a9acb8'); l.r(4,10,1,1,'#e4872e'); l.r(7,10,1,1,'#e4872e')
for k,(w,h,f) in {'piano':(34,28,piano),'bathtub':(36,18,bathtub),'globe':(16,24,globe),'widescreen':(34,26,widescreen),'chandelier':(24,16,chandelier),
  'fourposter':(48,40,fourposter),'recordplayer':(20,20,recordplayer),'dogbed':(20,10,dogbed),'plushbear':(11,13,bear),'plushduck':(12,11,plushduck),'plushgull':(13,11,plushgull)}.items(): S['f_'+k]=item(w,h,f)
def beret(l): l.el(0,0,11,6,'#c8313c'); l.r(2,4,8,1,'#8a2340'); l.px(5,0,K)
def tophat(l): l.r(2,0,7,8,'#2a2236'); l.r(2,5,7,2,'#c8313c'); l.r(0,8,11,2,'#2a2236'); l.r(3,1,1,4,'#5a4a68')
S.update({'hat_beret':item(11,6,beret),'hat_tophat':item(11,10,tophat)})
# ---- abroad: the airport, the rides, the faces you meet and what you bring home
def bussign(l):
    l.r(10,11,2,21,'#8b8aa5'); l.r(0,0,23,12,K); l.r(1,1,21,10,'#e4872e'); l.t(6,4,'BUS',W)
S['bussign']=item(23,32,bussign)
def jet(l):
    l.d.rounded_rectangle([4,13,82,26],6,fill=C('#f4efe8')); l.r(10,20,68,3,'#24609a'); l.poly([(6,15),(2,1),(12,1),(24,13)],'#c8313c')
    for x in range(28,68,6): l.r(x,16,3,3,'#2c3654')
    l.poly([(72,15),(78,15),(81,19),(72,19)],'#8fb0cb'); l.poly([(34,23),(52,23),(36,33),(28,33)],'#a9acb8'); l.el(40,26,12,6,'#6b6c7b'); l.poly([(8,22),(20,22),(8,27),(3,27)],'#a9acb8')
S['jet']=item(86,34,jet)
def horse(l):
    l.r(9,0,2,30,'#d8a21f'); l.el(3,12,16,9,W); l.poly([(14,14),(17,5),(21,6),(19,16)],W); l.r(18,4,5,5,W); l.px(21,6,K); l.r(15,5,2,8,'#c8313c')
    l.r(6,19,2,7,W); l.r(14,19,2,7,W); l.r(2,13,3,7,'#c8313c'); l.r(8,12,6,3,'#24609a')
S['horse']=item(24,30,horse)
def gondola(l):
    l.poly([(0,3),(5,8),(12,11),(56,11),(64,7),(70,0),(68,9),(58,15),(10,15)],'#1d1a2e'); l.r(12,11,44,1,'#c8313c'); l.r(69,0,2,6,'#d8a21f'); l.r(24,7,14,4,'#8a2340')
    l.r(8,0,2,12,'#2a2236'); l.ln((2,15),(14,2),'#8b6a48')
S['gondola']=item(72,16,gondola)
S.update({'pat':idle('#c08058','#22202f','#24609a','#22202f',1),'amelie':idle('#f0c39c','#7c4b34','#c8313c','#22202f',1),
 'pat':idle('#e0a37e','#4b3440','#24415f','#22202f',1),'louis':idle('#e0a37e','#22202f','#f4efe8','#3a3550',0),'marcel':idle('#f0c39c','#b9b4b6','#24415f','#6b5f66',2),
 'rosa':idle('#e0a37e','#4b3440','#8a4a78','#22202f',1),'gino':idle('#e0a37e','#22202f','#f4efe8','#c8414b',2),
 'hana':idle('#f0c39c','#22202f','#d878a0','#3a3550',1),'ken':idle('#e0a37e','#22202f','#2f3349','#2f3349',0),'claire':idle('#6b4236','#22202f','#2b9f9a','#22202f',1)})
def eiffel(l):
    for y in range(3,32):
        h=1+round(8*((y-3)/28)**2.2); l.px(9-h,y,'#8b6a5e'); l.px(9+h,y,'#8b6a5e'); l.px(9-h+1,y,'#6e4f48'); l.px(9+h-1,y,'#6e4f48')
    for y,h in ((9,3),(18,5),(25,7)): l.r(9-h,y,h*2+1,2,'#5a3f3a')
    l.r(9,0,1,4,'#6e4f48')
def toyboat(l): l.poly([(0,1),(4,6),(18,6),(23,0),(21,8),(4,8)],K); l.r(5,6,12,1,'#c8313c'); l.r(2,9,19,2,DK); l.r(8,0,1,6,DK); l.r(9,1,3,3,W)
def mask(l): l.el(1,1,14,16,W); l.r(3,6,4,3,K); l.r(9,6,4,3,K); l.r(6,12,4,2,'#c8313c'); l.d.arc([0,0,16,18],180,360,fill=C('#d8a21f'),width=2); [l.el(x,y,4,4,c) for x,y,c in ((0,0,'#8a4a78'),(12,0,'#2b9f9a'),(6,-1,'#c8313c'))]
def lantern(l): l.r(7,0,1,5,K); l.r(4,5,7,2,K); l.el(1,6,13,15,'#ee6a55'); [l.r(3,y,9,1,'#c8413a') for y in (10,13,16)]; l.r(4,20,7,2,K); l.r(7,22,1,4,'#d8a21f')
def bonsai(l): l.r(2,12,12,4,'#3a5f7e'); l.r(7,7,2,6,'#5a4038'); l.ln((8,9),(12,6),'#5a4038'); l.el(1,2,9,6,'#5f8547'); l.el(8,1,8,6,'#4c8f6a'); l.el(4,0,8,5,'#9aae55')
def luckycat(l): l.el(2,8,10,9,W); l.el(2,1,10,9,W); l.poly([(3,4),(3,0),(6,2)],W); l.poly([(11,4),(11,0),(8,2)],W); l.px(5,5,K); l.px(8,5,K); l.r(6,7,2,1,'#c8313c'); l.r(3,9,8,1,'#c8313c'); l.el(5,10,4,4,'#d8a21f'); l.r(11,3,3,7,W)
def suitcase(l): l.r(0,4,22,14,'#8b6a48'); l.r(0,4,22,2,'#b79a78'); l.r(7,0,8,4,DK); l.r(9,2,4,2,(0,0,0,0)); l.r(4,4,2,14,DK); l.r(16,4,2,14,DK); l.r(8,8,6,4,'#c8313c'); l.el(9,12,6,4,'#2b9f9a')
def modelplane(l): l.el(2,4,20,6,W); l.poly([(3,5),(1,0),(5,0),(9,5)],'#c8313c'); l.poly([(10,7),(17,7),(11,12),(8,12)],'#a9acb8'); l.r(11,12,2,4,'#8b8aa5'); l.r(7,16,10,2,DK); [l.px(x,6,'#24609a') for x in (10,13,16,19)]
def worldmap(l): l.r(0,0,34,22,DK); l.r(2,2,30,18,'#8fb8d0'); l.poly([(4,5),(11,4),(10,10),(7,13),(5,9)],'#5f8547'); l.poly([(9,13),(12,13),(11,18),(9,16)],'#5f8547'); l.poly([(15,5),(21,4),(20,8),(17,9),(19,15),(15,12)],'#eab054'); l.poly([(21,4),(30,5),(29,11),(23,10)],'#c97a3c'); l.r(26,14,4,3,'#9aae55'); [l.px(x,y,'#c8313c') for x,y in ((16,6),(18,6),(28,8))]
def postcard(scene):
    def d(l):
        l.r(0,0,26,20,W); l.r(2,2,22,16,'#efbf9f'); scene(l); l.r(2,2,3,3,'#ffe27a')
    return d
def pparis(l): l.r(2,15,22,3,'#8b7d78'); [(l.px(13-round(6*((y-4)/11)**2),y,'#5a3f3a'),l.px(13+round(6*((y-4)/11)**2),y,'#5a3f3a')) for y in range(4,15)]; l.r(9,12,9,1,'#5a3f3a'); l.r(11,8,5,1,'#5a3f3a')
def pvenice(l): l.r(2,11,22,7,'#3f7a86'); l.r(3,5,7,6,'#c8707a'); l.r(17,4,6,7,'#e0a37e'); l.d.arc([6,8,20,18],180,360,fill=C('#efe6d8'),width=2); l.poly([(6,14),(9,16),(18,16),(21,13),(19,17),(9,17)],K)
def pkyoto(l): l.poly([(3,15),(11,5),(15,5),(23,15)],'#7a8ac0'); l.poly([(9,8),(11,5),(15,5),(17,8),(14,7),(12,9)],W); l.r(2,15,22,3,'#8a9a5a'); l.r(5,10,1,7,'#c8413a'); l.r(10,10,1,7,'#c8413a'); l.r(3,9,10,2,'#c8413a'); l.el(17,10,7,6,'#f4a0c0')
for k,(w,h,f) in {'eiffel':(19,32,eiffel),'toyboat':(24,11,toyboat),'mask':(16,18,mask),'lantern':(15,26,lantern),'bonsai':(16,16,bonsai),'luckycat':(14,17,luckycat),
  'suitcase':(22,18,suitcase),'modelgondola':(26,9,lambda l:(l.poly([(0,1),(3,4),(7,6),(20,6),(23,3),(25,0),(24,5),(20,8),(5,8)],K),l.r(10,3,6,3,'#8a2340'),l.r(25,0,1,3,'#d8a21f'))),'modelplane':(24,18,modelplane),'worldmap':(34,22,worldmap),'photoparis':(26,20,postcard(pparis)),'photovenice':(26,20,postcard(pvenice)),'photokyoto':(26,20,postcard(pkyoto))}.items(): S['f_'+k]=item(w,h,f)
def gondolier(l): l.r(2,0,9,3,'#f6e4b8'); l.r(2,3,9,1,'#c8313c'); l.r(0,4,13,2,'#f6e4b8'); l.r(11,3,2,4,'#c8313c')
def hachimaki(l): l.r(0,2,11,2,W); l.r(4,2,3,2,'#c8313c'); l.r(0,3,2,4,W)
S.update({'hat_gondolier':item(13,7,gondolier),'hat_hachimaki':item(11,7,hachimaki)})
# ---- parcels and Christmas
def parcel(l): l.r(0,1,11,9,K); l.r(1,2,9,7,'#c9a070'); l.r(5,2,1,7,RD); l.r(1,5,9,1,RD); l.px(4,0,RD); l.px(6,0,RD); l.px(5,1,RD)
S['parcel']=item(11,10,parcel)
def present(l): l.r(0,3,12,9,'#2b9f9a'); l.r(0,3,12,2,'#3fc0b8'); l.r(5,3,2,9,'#ffd24a'); l.el(2,0,5,4,'#ffd24a'); l.el(6,0,5,4,'#ffd24a')
S['present']=item(12,12,present)
def xmastree(l):
    l.r(19,62,6,10,'#4b3440')
    for top,bot,half in ((8,28,11),(19,42,16),(31,55,20),(42,66,22)):
        l.poly([(22,top),(22-half,bot),(22+half,bot)],'#2f5f45'); l.poly([(22,top),(22-half,bot),(22-half//3,bot-3)],'#3f7e55')
        for i in range(22-half,22+half,6): l.r(i,bot-1,3,2,'#f4f8ff')
    for dx,dy in ((0,-4),(0,4),(-4,0),(4,0),(0,0)): l.r(21+dx//2,4+dy//2,3,3,'#ffd24a')
    l.r(21,1,3,9,'#ffd24a'); l.r(17,4,11,3,'#ffd24a')
S['xmastree']=item(44,72,xmastree)
for i,(sk,hair,coat) in enumerate((('#f0c39c','#7c4b34','#c8313c'),('#6b4236','#22202f','#2f5f45'),('#e0a37e','#b9b4b6','#24609a'))):
    im=idle(sk,hair,coat,'#22202f',i%2); d=im.d
    d.rectangle([11,13,15,17],fill=C('#f4efe8')); d.line([12,15,14,15],fill=C('#24415f')); d.ellipse([8,0,11,2],fill=C('#f4efe8'))
    S[f'carol{i}']=im
def santa(l): l.poly([(2,7),(6,1),(10,3),(9,7)],RD); l.r(1,7,10,2,'#f4f8ff'); l.el(9,2,4,4,'#f4f8ff')
S['hat_santa']=item(13,10,santa)
def minitree(l): l.r(4,19,6,3,'#8d5a3e'); l.poly([(7,3),(1,11),(13,11)],'#2f5f45'); l.poly([(7,7),(0,19),(14,19)],'#2f5f45'); l.r(6,0,3,3,'#ffd24a'); [l.px(x,y,c) for x,y,c in ((6,8,RD),(9,10,'#6af0e0'),(4,14,'#ffd24a'),(10,15,RD),(7,17,'#6af0e0'))]
def stocking(l): l.r(2,0,7,3,'#f4efe8'); l.r(2,3,7,9,RD); l.r(0,10,9,6,RD); l.r(0,13,3,3,'#f4efe8'); l.r(4,5,2,2,'#ffd24a')
def snowman(l): l.el(1,12,16,14,'#f4f8ff'); l.el(4,4,10,10,'#f4f8ff'); l.r(5,0,8,5,K); l.r(3,5,12,1,K); l.px(7,8,K); l.px(11,8,K); l.r(9,9,5,1,'#e4872e'); l.r(5,13,9,2,RD); l.r(11,14,3,6,RD); l.px(9,18,K); l.px(9,21,K)
S.update({'f_minitree':item(15,22,minitree),'f_stocking':item(10,16,stocking),'f_snowman':item(18,26,snowman)})
# ---- the phone and the bicycle
def phone(l): l.r(0,0,10,16,'#2a2236'); l.r(1,1,8,14,'#c8313c'); l.r(2,2,6,3,K); l.r(1,3,2,9,'#8a2340'); l.el(3,6,6,6,'#f4efe8'); l.px(5,8,K); l.px(6,9,K); l.r(4,13,4,1,'#ffd24a')
S['phone']=item(10,16,phone)
def bike(f):
    def d(l):
        for cx in (5,18):
            l.d.ellipse([cx-4,6,cx+4,14],outline=C(K)); l.px(cx,10,'#a9acb8')
            if f: l.ln((cx-3,7),(cx+3,13),'#6b6c7b')
            else: l.r(cx,7,1,7,'#6b6c7b')
        l.ln((5,10),(9,5),RD); l.ln((9,5),(16,5),RD); l.ln((16,5),(11,10),RD); l.ln((5,10),(11,10),RD); l.ln((9,5),(11,10),RD); l.ln((16,3),(18,10),RD)
        l.r(7,3,5,2,K); l.r(14,2,5,1,K); l.px(19,3,'#ffd24a')
    return d
S['bike0']=item(24,15,bike(0)); S['bike1']=item(24,15,bike(1))
# ---- busking and the Town of the Year
def buskhat(l): l.r(3,0,8,5,'#4b3440'); l.r(1,5,12,2,'#4b3440'); l.r(3,3,8,1,RD); l.px(5,0,'#ffd24a'); l.px(8,1,'#ffd24a')
S['buskhat']=item(14,7,buskhat)
def tub(l):
    l.poly([(1,6),(15,6),(13,12),(3,12)],'#8d5a3e'); l.r(1,6,14,1,'#b79a78')
    for i,c in enumerate((RD,'#ffd24a','#ff9ad0','#f4efe8',RD)): l.r(3+i*2,3+i%2,1,3,'#3f7e55'); l.r(2+i*2,1+i%2*2,3,3,c)
S['tub']=item(16,12,tub)
def fountain(l):
    l.r(2,24,30,6,'#a9acb8'); l.r(0,22,34,3,'#c9cbd6'); l.r(3,25,28,2,'#8b8aa5'); l.r(3,23,28,1,'#6aa8b0')
    l.r(15,8,4,14,'#a9acb8'); l.r(9,12,16,3,'#c9cbd6'); l.r(10,12,14,1,'#6aa8b0'); l.r(16,4,2,4,'#c9cbd6')
S['fountain']=item(34,30,fountain)
def plinth(l): l.r(3,2,18,9,'#a9acb8'); l.r(1,0,22,3,'#c9cbd6'); l.r(0,11,24,3,'#8b8aa5'); l.r(7,5,10,3,'#d8a21f')
S['plinth']=item(24,14,plinth)
# ---- cooking
def cooker(l):
    l.r(0,6,22,18,'#c9cbd6'); l.r(0,6,22,2,'#e8e8ee'); l.r(0,4,22,2,K); l.r(3,12,16,9,K); l.r(4,13,14,7,'#f07a3c'); l.r(4,13,14,2,'#ffd24a')
    for x in (3,8,13,18): l.px(x,9,K)
    l.r(4,1,7,3,'#8b8aa5'); l.r(11,2,3,1,K)
S['f_cooker']=item(22,24,cooker)
def foodstall(l):
    l.r(1,17,28,3,'#b79a78'); l.r(2,20,26,8,'#f4efe8'); [l.r(x,20,3,8,RD) for x in range(4,28,7)]
    l.r(2,6,2,11,'#6e4a34'); l.r(26,6,2,11,'#6e4a34'); l.r(0,1,30,5,'#2b9f9a'); [l.r(x,1,4,7,'#f4efe8') for x in range(3,30,9)]
S['foodstall']=item(30,28,foodstall)
def basket(l): l.d.arc([2,0,10,10],180,360,fill=C('#8b6a48')); l.r(0,4,12,6,'#b79a78'); l.r(0,4,12,1,'#8b6a48'); [l.r(x,5,1,5,'#8b6a48') for x in (3,6,9)]; l.px(3,3,RD); l.px(8,3,'#5f8547')
S['basket']=item(12,10,basket)
def plate(food):
    def d(l):
        l.el(0,5,13,4,'#c9cbd6'); l.el(1,5,11,2,'#f4efe8'); food(l)
    return d
def bowl(c,*bits):
    def d(l):
        l.d.pieslice([1,-1,11,9],0,180,fill=C('#3a63b8')); l.r(2,3,9,2,c); [l.px(x,y,col) for x,y,col in bits]
    return d
DISH={'soup':bowl('#e4872e',(4,3,'#ffd24a'),(8,4,'#3f7e55')),'jam':lambda l:(l.r(3,2,7,7,'#c8313c'),l.r(2,0,9,3,'#f4efe8'),l.r(4,4,5,3,'#f4efe8'),l.px(6,5,'#c8313c')),
 'pie':plate(lambda l:(l.d.pieslice([2,1,10,9],180,360,fill=C('#e4872e')),l.r(2,5,9,1,'#c97a3c'))),
 'fishpie':plate(lambda l:(l.r(3,2,7,4,'#e8c088'),l.r(3,2,7,1,'#8d5a3e'),l.px(5,1,'#8b8aa5'),l.px(4,0,'#8b8aa5'))),
 'crabcake':plate(lambda l:(l.el(2,2,5,4,'#d98a44'),l.el(6,3,5,3,'#d98a44'),l.px(3,3,RD))),
 'sponge':plate(lambda l:(l.r(3,1,7,5,'#e8c088'),l.r(3,3,7,1,RD),l.r(3,1,7,1,'#f4efe8'),l.px(6,0,RD))),
 'crepes':plate(lambda l:(l.poly([(2,5),(11,5),(6,1)],'#eab054'),l.px(6,3,'#f4efe8'),l.px(8,4,'#8d5a3e'))),
 'ramen':bowl('#eab054',(3,3,'#f4efe8'),(4,3,'#ffd24a'),(7,4,'#3f7e55'),(9,3,RD)),
 'risotto':bowl('#f6e4b8',(4,3,'#e4872e'),(6,4,'#e4872e'),(8,3,'#e4872e')),
 'sushi':plate(lambda l:(l.r(2,3,4,3,'#f4efe8'),l.r(2,2,4,2,'#f07a3c'),l.r(7,3,4,3,'#f4efe8'),l.r(7,2,4,2,'#ffd24a')))}
for k,f in DISH.items(): S['dish_'+k]=item(13,9,f)
x=y=rh=0; M={}; sh=Image.new('RGBA',(512,800))
for k,o in sorted(S.items(),key=lambda q:-q[1].h):
    if x+o.w>512: x=0;y+=rh+1;rh=0
    sh.paste(o.im,(x,y)); M[k]=[x,y,o.w,o.h]; x+=o.w+1; rh=max(rh,o.h)
sh.crop((0,0,512,y+rh)).save(ROOT/'game/sprites.png',optimize=True)
json.dump({'sprites':M,'closed':cm,'line':G,'dye':dye},open(ROOT/'game/atlas.json','w'),separators=(',',':'))
for n in ('sky','clouds','far','mid'): shutil.copy(ROOT/f'scene/{n}.png',ROOT/f'game/{n}.png')
NOCAR.save(ROOT/'game/main.png',optimize=True)
