from lib import *
G=168
W=1536
l=L(W,216)
def drain(x,y,h): l.r(x,y,2,h,'#33344c'); l.r(x,y,1,h,'#5a5c74'); l.r(x-1,y,4,2,'#33344c')
def bin_(x,c,y=G+1): 
    l.r(x,y-13,8,12,c); l.r(x-1,y-14,10,2,mix(c,'#ffffff',.25)); l.r(x+6,y-12,2,11,mix(c,INK,.35)); l.r(x,y-12,1,10,mix(c,'#ffffff',.2)); l.el(x+5,y-3,4,4,INK); l.r(x+2,y-8,3,3,mix(c,'#ffffff',.5))
def lowwall(x,w,m=RED): brick(l,x,G-7,w,8,m); l.r(x-1,G-9,w+2,2,'#d6c5a4'); l.r(x-1,G-7,w+2,1,m[0])
# ---------- 1. Victorian terrace 0-150
def terrace(x,w,m,dc,lits,seed,painted=None,solar=0):
    e=G-64
    if painted: render(l,x,e,w,64,*painted)
    else: brick(l,x,e,w,64,m)
    li='#d6c5a4'
    l.r(x,e,w,2,'#efe6d8'); l.r(x,e+2,w,1,INK if painted else m[0])
    for k in range(x+2,x+w-1,5): l.r(k,e+2,2,2,'#d6c5a4')
    l.r(x,G-33,w,2,li if not painted else painted[1])
    sash(l,x+7,e+11,11,16,lits[0],seed=seed,lin=li); sash(l,x+30,e+11,11,16,lits[1],seed=seed+1,lin=li)
    # bay
    b=x+3; l.poly([(b+2,G-32),(b+20,G-32),(b+23,G-27),(b-1,G-27)],SLATE[2]); l.r(b-1,G-27,25,1,SLATE[0]); l.r(b+2,G-32,18,1,SLATE[3])
    l.r(b,G-26,23,26,'#efe6d8')
    glass(l,b+1,G-24,4,14,lits[2],1); glass(l,b+7,G-24,9,14,lits[2],seed); glass(l,b+18,G-24,4,14,lits[2],1)
    for a,c in ((b+1,4),(b+7,9),(b+18,4)): l.r(a,G-18,c,1,'#efe6d8')
    if painted: l.r(b,G-9,23,9,painted[1])
    else: brick(l,b,G-9,23,9,m)
    l.r(b,G-10,23,1,'#d6c5a4'); l.shade(b+18,G-26,5,26,INK,.22)
    door(l,x+32,G-26,11,26,dc); l.r(x+30,G-29,15,2,li)
    l.r(x+31,G-1,13,2,'#b7aa9e')
    roof(l,x,e-21,w,21,SLATE,seed=seed); l.r(x,e-22,w,1,TILE[2]); l.r(x,e-1,w,2,'#33344c'); l.r(x,e-1,w,1,'#6e7689')
    if solar:
        for i in range(3):
            l.r(x+10+i*10,e-17,9,12,'#1e2c55'); l.frame(x+10+i*10,e-17,9,12,'#8fb0cb'); l.r(x+14+i*10,e-16,1,10,'#4a639a'); l.r(x+11+i*10,e-11,7,1,'#4a639a'); l.px(x+12+i*10,e-15,'#dfe9ef'); l.px(x+13+i*10,e-15,'#dfe9ef')
    else: l.r(x+17,e-16,9,9,'#efe6d8'); glass(l,x+18,e-15,7,7,seed%2,1)
    chimney(l,x+w-6 if x<100 else x+w-14,e-33,12,17)
terrace(0,50,RED,'#2f5d8a',(1,0,1),1)
terrace(50,50,RED,'#b8323f',(0,1,0),2,('#efdcc0','#b79a8f'),1)
terrace(100,50,RED,'#3f6e55',(1,1,1),4)
aerial(l,26,G-95); dish(l,92,G-42); drain(49,G-64,64); drain(99,G-64,64)
for x in (0,50,100):
    lowwall(x+1,28); l.r(x+46,G-9,3,10,'#a04f43'); l.r(x+45,G-10,5,2,'#d6c5a4')
hedge(l,51,G-14,28,6,1); hedge(l,103,G-13,20,5,3)
bin_(20,'#3a5f45'); bin_(130,'#2f3349'); bin_(139,'#3a5f45'); l.px(10,G-10,'#e8a0a8')
# ---------- alley 150-164
l.r(150,G-26,14,26,'#6b4a44'); 
for i in range(150,164,3): l.r(i,G-26,1,26,'#4b3440'); l.px(i+1,G-27,'#8d6a55'); l.px(i+2,G-27,'#8d6a55')
l.r(150,G-20,14,1,'#8d6a55')
# ---------- 2. Pub 164-262
x=164;w=98;e=G-66
brick(l,x,G-34,w,34,BROWN); l.r(x,G-9,w,9,'#2b4a44'); 
for i in range(x,x+w,5): l.r(i,G-9,1,9,'#1f3634')
l.r(x,G-9,w,1,'#5f8a78')
render(l,x,e,w,30,'#efdcc0','#b79a8f'); bk='#35283a'
l.r(x,e,w,2,bk); l.r(x,G-38,w,3,bk)
for i in (0,16,33,49,65,82,96): l.r(x+i,e,2,30,bk)
for a in (0,82): l.ln((x+a+2,e+28),(x+a+14,e+14),bk); l.ln((x+a+3,e+28),(x+a+15,e+14),bk); l.r(x+a,e+13,16,2,bk)
for a in (19,36,52,68): sash(l,x+a,e+8,12,15,1 if a in(36,68) else 0,fr=bk,lin=None,seed=a); l.ln((x+a+1,e+21),(x+a+10,e+9),bk) if False else None
roof(l,x-2,e-24,w+4,24,TILE,6,6,3); l.r(x-3,e-1,w+6,2,bk)
for gx in (x+16,x+61):
    l.poly([(gx-4,e-1),(gx+10,e-20),(gx+24,e-1)],'#efdcc0'); 
    for o in range(3): l.ln((gx-5,e-1+o-1),(gx+10,e-21+o),bk); l.ln((gx+25,e-1+o-1),(gx+10,e-21+o),TILE[1] if o==0 else bk)
    l.r(gx+10,e-16,1,15,bk); l.r(gx+1,e-7,19,1,bk); l.r(gx+6,e-10,9,8,bk); glass(l,gx+7,e-9,7,6,1,1); l.r(gx+10,e-9,1,6,bk)
chimney(l,x+44,e-37,12,18,BROWN); 
# sign band
l.r(x+3,G-35,w-6,11,'#1f3634'); l.frame(x+3,G-35,w-6,11,'#c99a45'); l.tc(x,w,G-33,'THE SOGGY DUCK','#ffd98a',F5,'#6e4a34')
for a in (8,30,60,82): l.r(x+a,G-37,1,3,INK); l.r(x+a-1,G-37,3,1,'#fff0b0')
for a in (6,70):
    l.r(x+a,G-23,22,15,'#1f3634'); 
    for k in range(3): glass(l,x+a+1+k*7,G-22,6,13,1,(a+k)%4)
    l.r(x+a+1,G-13,20,1,'#c99a45'); l.r(x+a-1,G-8,24,2,'#1f3634')
door(l,x+34,G-23,11,23,'#2b4a44',0); door(l,x+49,G-23,11,23,'#2b4a44',0)
for a in (36,51): glass(l,x+a,G-20,7,9,1,1); l.r(x+a+3,G-20,1,9,'#1f3634')
def basket(x,y,s):
    R=random.Random(s); l.r(x+4,y-4,1,4,INK)
    leaf(l,x+4,y+3,6,4,GRN,s,7)
    for _ in range(11): l.px(x+R.randrange(-1,10),y+R.randrange(0,7),R.choice(['#ff7a8a','#ffd24a','#f4efe8','#d83a6a']))
basket(x+28,G-21,2); basket(x+61,G-21,5)
l.r(x-9,G-60,10,1,INK); l.r(x-9,G-60,1,3,INK); l.r(x-2,G-60,1,3,INK); l.r(x-13,G-57,14,17,'#2b4a44'); l.frame(x-13,G-57,14,17,'#c99a45')
l.r(x-10,G-49,7,4,'#ffd24a'); l.r(x-6,G-53,4,4,'#ffd24a'); l.r(x-2,G-51,2,1,'#f07a3c'); l.px(x-4,G-52,INK); l.r(x-11,G-45,10,1,'#7fc4e0'); l.r(x-12,G-43,12,1,'#7fc4e0')
# ---------- 3. High street 274-478
def shop(x,w,h,m,name,fc,tc,inside,up,f=F3,awn=None,rf=SLATE,dormer=False,paint=None):
    e=G-h
    if paint: render(l,x,e,w,h-30,*paint)
    else: brick(l,x,e,w,h-30,m)
    l.r(x,e,w,3,'#d6c5a4'); l.r(x,e+3,w,1,m[0]); 
    roof(l,x,e-15,w,15,rf,seed=x); l.r(x,e-1,w,1,INK)
    up(x,e)
    l.r(x,G-30,w,30,INK); d=mix(fc,INK,.35); hi=mix(fc,'#ffffff',.3)
    l.r(x,G-35,w,12,fc); l.r(x,G-35,w,1,hi); l.r(x,G-24,w,1,d); l.r(x,G-23,w,1,mix(INK,fc,.2))
    th=7 if f is F5 else 5; l.tc(x,w,G-33+(0 if th==7 else 1),name,tc,f,d)
    l.r(x,G-23,2,23,d); l.r(x+w-2,G-23,2,23,d); l.r(x+2,G-4,w-4,4,d); l.r(x+2,G-4,w-4,1,hi)
    dx=x+w-15
    glass(l,x+3,G-22,w-20,18,1,1); 
    inside(x+3,G-22,w-20,18)
    l.r(dx,G-22,11,22,d); glass(l,dx+2,G-20,7,17,1,1); l.r(dx+2,G-10,7,1,d); l.r(dx+8,G-13,1,5,'#efe6d8'); l.r(dx+3,G-18,4,3,'#c8313c')
    l.ln((x+4,G-7),(x+14,G-21),'#fff0c8'); l.ln((x+5,G-7),(x+15,G-21),'#fff0c8')
    l.r(x-1,G-36,3,14,'#d6c5a4'); l.r(x+w-2,G-36,3,14,'#b79a8f')
    if awn:
        y0=G-23
        for i in range(x+1,x+w-1):
            c=awn[(i-x)//4%2]
            for j in range(7): l.px(i,y0+j,mix(c,'#ffffff',.2) if j==0 else c if j<5 else mix(c,INK,.3))
            if (i-x)%4 in(1,2): l.px(i,y0+7,mix(c,INK,.3))
def up_sash(n,lits,sd):
    def f(x,e):
        wd=UW; g=(wd-n*11)//(n+1)
        for i in range(n): sash(l,x+g+i*(11+g),e+10,11,15,lits[i],seed=sd+i)
    return f
def people(x,y,spec):
    for a,s,c,h in spec: l.r(x+a+1,y+7,4,4,s); l.r(x+a+1,y+6,4,2,h); l.r(x+a,y+11,6,7,c)
def chip(x,y,w,h):
    l.r(x,y+12,w,6,'#c9d2d8'); l.r(x,y+12,w,1,'#ffffff'); l.r(x+w-13,y+8,12,5,'#7fa0b0'); l.r(x+w-12,y+9,10,2,'#ffc04a')
    l.r(x+1,y+1,w-2,4,'#24415f'); 
    for i in range(3): l.r(x+3+i*10,y+2,6,1,'#f4efe8'); l.r(x+3+i*10,y+4,4,1,'#ffd24a')
    people(x,y,[(8,'#f0c39c','#f4efe8','#f4efe8')]); l.r(x,y+14,w,1,'#4fa0c8')
def barb(x,y,w,h):
    l.r(x+3,y+4,8,8,'#a9cfe0'); l.r(x+15,y+4,8,8,'#a9cfe0'); l.r(x+4,y+13,6,5,'#a8323c'); l.r(x+16,y+13,6,5,'#a8323c'); people(x,y-1,[(4,'#d99a74','#f4efe8','#2a2236'),(11,'#c08058','#22202f','#2a2236')]); l.r(x+1,y+1,w-2,1,'#7ff0e0')
def char_(x,y,w,h):
    for i,c in enumerate(['#8a4a78','#4c8f6a','#d8713c']): 
        a=x+3+i*8; l.r(a+2,y+5,1,1,INK); l.r(a,y+6,6,7,c); l.r(a+1,y+13,4,2,mix(c,INK,.3)); l.r(a+2,y+15,1,3,'#5a4038')
    l.r(x+w-9,y+11,8,7,'#7c5748'); 
    for i,c in enumerate(['#c8313c','#4fa0c8','#efe6d8','#4c8f6a','#ffd24a']): l.r(x+w-8+i,y+12,1,4,c)
    l.r(x+w-7,y+8,3,3,'#e8b0b8')
def vape(x,y,w,h):
    for j in range(h): l.r(x,y+j,w,1,mix('#7a3fa0','#2a2a6a',j/h))
    for j in (4,9,14):
        l.r(x+1,y+j+2,w-2,1,'#d0a0ff')
        for i in range(x+2,x+w-2,3): l.r(i,y+j-1,2,3,random.Random(i+j).choice(['#5ff0d8','#ff6ac0','#ffe14a','#8fd3ff']))
    l.r(x+3,y,w-6,1,'#ff9af0')
X=274
UW=54; shop(X,54,70,YEL,'OH MY COD','#23609a','#ffffff',chip,up_sash(2,(1,0),4),F5)
UW=46; shop(X+54,46,64,RED,'FADE IN','#20222f','#ffffff',barb,up_sash(2,(0,0),3),F5)
UW=56; shop(X+100,56,74,RED,'SECOND GO','#2f7f74','#fff4d8',char_,up_sash(3,(0,1,0),6),F5,paint=('#d9c3c0','#94828f'))
UW=48; shop(X+156,48,66,BROWN,'VAPE BAY','#3a1f5c','#7ff0d8',vape,up_sash(2,(1,1),1),F5)
chimney(l,X+34,G-98,13,17,YEL,3); chimney(l,X+138,G-102,12,17,RED,3); aerial(l,X+194,G-90); chimney(l,X+62,G-92,11,17)
# fish sign + barber pole
l.r(X-3,G-48,3,1,INK); l.el(X-13,G-51,12,7,'#f0a03c'); l.poly([(X-4,G-48),(X,G-51),(X,G-45)],'#f0a03c'); l.px(X-11,G-49,INK); l.r(X-10,G-50,6,1,'#ffd98a')
bx=X+55; l.r(bx,G-22,4,14,'#f4efe8'); 
for j in range(14):
    for i in range(4):
        q=(i+j)%6; l.px(bx+i,G-22+j,'#c8313c' if q<2 else '#f4efe8' if q<3 else '#2f5fa8' if q<5 else '#f4efe8')
l.r(bx-1,G-23,6,1,'#a9acb8'); l.r(bx-1,G-8,6,1,'#a9acb8')
# gap fence 478-490
brick(l,478,G-20,12,20,BROWN); l.r(477,G-22,14,2,'#d6c5a4')
# ---------- 4. Church 490-626
def ashlar(x,y,w,h,m=STONE):
    l.r(x,y,w,h,m[2]); R=random.Random(x+y)
    for j in range(h):
        for i in range(w):
            if j%5==4 or (i+(j//5%2)*4)%8==7: l.px(x+i,y+j,mix(m[1],m[2],.45))
    for _ in range(w*h//70):
        j=R.randrange(max(1,h//5))*5; k=R.randrange(max(1,w//8))*8-(j//5%2)*4
        c=R.choice([m[3],m[3],mix(m[1],m[2],.5)])
        for a in range(7):
            for b in range(4):
                if 0<=k+a<w and j+b<h: l.px(x+k+a,y+j+b,c)
    l.r(x,y,2,h,m[3]); l.shade(x+w-4,y,4,h,m[0],.5)
def lancet(x,y,w,h,lit=1,seed=0):
    l.r(x-1,y+w//2,w+2,h-w//2,STONE[3]); l.el(x-1,y-1,w+2,w+2,STONE[3])
    c0='#3a3f63'; l.r(x,y+w//2,w,h-w//2,c0); l.el(x,y,w,w,c0)
    R=random.Random(seed)
    for j in range(y,y+h):
        for i in range(x,x+w):
            if l.p[i,j]==C(c0) and (j-y)%4!=3 and (i-x)!=w//2: l.px(i,j,R.choice(['#ff9a5a','#ffd24a','#6fb0e0','#d8506a','#7fd0a0','#ffe08a']) if lit else '#4b5684')
cx=500
ashlar(cx+34,G-42,74,42); roof(l,cx+32,G-70,78,28,SLATE,0,6,2)
for i in range(4): lancet(cx+42+i*17,G-33,7,22,1,i)
for i in range(4): l.r(cx+52+i*17,G-36,4,36,STONE[1]); l.r(cx+52+i*17,G-36,1,36,STONE[3]); l.poly([(cx+52+i*17,G-36),(cx+54+i*17,G-39),(cx+55+i*17,G-36)],STONE[3])
l.r(cx+108,G-72,1,5,STONE[2]); l.r(cx+106,G-70,5,1,STONE[2])
ashlar(cx,G-104,34,104); l.r(cx-2,G-104,38,3,STONE[3]); l.r(cx-2,G-101,38,1,STONE[0])
for i in range(5): l.r(cx-2+i*8+(1 if i==4 else 0),G-110,5,6,STONE[2]); l.r(cx-2+i*8+(1 if i==4 else 0),G-110,5,1,'#efe0bc')
for i in (cx-2,cx+33): l.r(i,G-118,3,14,STONE[2]); l.r(i+1,G-121,1,3,STONE[3]); l.r(i,G-118,1,14,STONE[3])
l.poly([(cx+5,G-105),(cx+17,G-146),(cx+28,G-105)],SLATE[2]); l.poly([(cx+18,G-146),(cx+28,G-105),(cx+19,G-105)],SLATE[1])
for j in range(G-140,G-106,5): 
    for i in range(cx,cx+34): 
        if l.p[i,j] in (C(SLATE[2]),C(SLATE[1])): l.px(i,j,SLATE[0] if i>cx+18 else SLATE[1])
l.ln((cx+17,G-146),(cx+6,G-107),SLATE[3]); l.r(cx+17,G-155,1,9,'#ffd24a'); l.r(cx+15,G-152,5,1,'#ffd24a')
for i in (7,20): lancet(cx+i,G-95,7,18,0); [l.r(cx+i,G-88+k*3,7,1,STONE[0]) for k in range(4)]
def clock(x,y,r=7,rim='#c99a45'):
    l.el(x-r,y-r,2*r+1,2*r+1,rim); l.el(x-r+1,y-r+1,2*r-1,2*r-1,'#fff6d8'); l.ln((x,y),(x,y-r+3),INK); l.ln((x,y),(x+r-4,y+2),INK)
    for a,b in ((0,-r+1),(0,r-1),(-r+1,0),(r-1,0)): l.px(x+a,y+b,INK)
clock(cx+17,G-66)
l.r(cx,G-54,34,2,STONE[3]); l.r(cx,G-52,34,1,STONE[0]); l.r(cx-3,G-6,40,6,STONE[1]); l.r(cx-3,G-6,40,1,STONE[3])
l.el(cx+8,G-33,19,19,STONE[3]); l.r(cx+8,G-24,19,24,STONE[3]); l.el(cx+10,G-31,15,15,'#4b3440'); l.r(cx+10,G-24,15,24,'#6b4a44'); l.el(cx+10,G-31,15,15,'#6b4a44')
for i in range(cx+10,cx+25,3): l.r(i,G-27,1,27,'#4b3440')
l.r(cx+17,G-31,1,31,INK); l.r(cx+11,G-20,5,1,INK); l.r(cx+19,G-20,5,1,INK); l.r(cx+11,G-8,5,1,INK); l.r(cx+19,G-8,5,1,INK)
l.r(cx+38,G-17,18,11,'#24415f'); l.frame(cx+38,G-17,18,11,'#efe6d8'); l.r(cx+41,G-14,12,1,'#ffd98a'); l.r(cx+42,G-12,10,1,'#f4efe8'); l.r(cx+44,G-10,6,1,'#f4efe8'); l.r(cx+40,G-6,1,6,'#efe6d8'); l.r(cx+53,G-6,1,6,'#efe6d8')
for i,(a,s) in enumerate([(60,0),(72,1),(84,0),(97,2)]):
    gx=cx+a; c='#8b8790'
    if s==1: l.r(gx+2,G-16,2,16,c); l.r(gx-1,G-12,8,2,c); l.r(gx+2,G-16,1,16,'#b9b4b6')
    else: l.r(gx,G-10,7,10,c); l.r(gx+1,G-11,5,1,c); l.r(gx,G-10,1,10,'#b9b4b6'); l.r(gx+2,G-7,3,1,'#5b5768'); l.r(gx+2,G-5,3,1,'#5b5768')
hedge(l,cx+36,G-3,86,4,4)
tree(l,618,G,64,20,24,('#26403f','#335548','#4c7048','#7f9850'),3)
# ---------- 5. The green 626-752
hedge(l,636,G-20,116,14,8,('#26403f','#335548','#4c7048','#7f9850')); l.r(636,G-7,116,8,'#5f8547'); l.r(636,G-7,116,1,'#9aae55')
R=random.Random(3)
for _ in range(90): l.px(636+R.randrange(116),G-6+R.randrange(6),R.choice(['#9aae55','#3a5f45','#3a5f45','#eab054']))
tree(l,734,G-3,82,25,28,AUT,1); tree(l,651,G-4,56,18,18,GRN,7)
for _ in range(22): l.r(712+R.randrange(44),G-5+R.randrange(5),2,1,R.choice(['#c97a3c','#eab054','#93473a']))
# war memorial
mx=680; l.r(mx-9,G-6,20,6,STONE[2]); l.r(mx-9,G-6,20,1,STONE[3]); l.r(mx-6,G-12,14,6,STONE[2]); l.r(mx-6,G-12,14,1,STONE[3]); l.r(mx-1,G-44,4,32,STONE[2]); l.r(mx-1,G-44,1,32,'#efe0bc'); l.r(mx+2,G-44,1,32,STONE[1]); l.r(mx-6,G-38,14,3,STONE[2]); l.r(mx-6,G-38,14,1,'#efe0bc')
for a in (-3,2): l.el(mx+a-1,G-9,5,5,'#c8313c'); l.px(mx+a+1,G-7,INK)
# railings
for i in range(638,752,4): l.r(i,G-11,1,12,'#22243a'); l.px(i,G-12,'#c99a45')
l.r(638,G-9,114,1,'#22243a'); l.r(638,G-1,114,1,'#22243a')
l.r(682,G-12,17,13,'#5f8547') if False else None
def phonebox(x):
    c='#c8232f'; l.r(x,G-30,15,32,c); l.r(x-1,G-31,17,2,c); l.r(x+1,G-34,13,3,c); l.r(x+3,G-35,9,1,'#ee6a55'); l.r(x+2,G-29,11,3,'#fff0b0'); l.r(x+3,G-28,9,1,INK)
    for j in range(5):
        for i in range(3): glass(l,x+2+i*4,G-25+j*4,3,3,1,1)
    l.r(x,G-30,1,32,'#ee6a55'); l.r(x+13,G-30,2,32,'#8a1f36'); l.r(x-1,G+1,17,2,'#5a1c30'); l.r(x+3,G-4,9,3,'#8a1f36')
def postbox(x):
    c='#c8232f'; l.r(x,G-17,9,19,c); l.r(x-1,G-19,11,3,c); l.r(x+1,G-20,7,1,'#ee6a55'); l.r(x+1,G-15,7,1,INK); l.r(x+2,G-12,4,4,'#f4efe8'); l.r(x,G-16,1,17,'#ee6a55'); l.r(x+7,G-16,2,17,'#8a1f36'); l.r(x-1,G,11,2,'#22182c')
phonebox(764); 
# ---------- 6. new-build flats + local shop 780-908
x=780;w=128;h=104;e=G-h
brick(l,x,e,w,h,GREYB); l.r(x,e-3,w,4,'#33405a'); l.r(x,e-3,w,1,'#8b8aa5')
for cxx in (x+30,x+84):
    l.r(cxx,e,14,h-30,'#a86c48')
    for i in range(0,14,3): l.r(cxx+i,e,1,h-30,'#7c4b40')
    l.r(cxx,e,1,h-30,'#d6935c')
for f in range(3):
    y=e+4+f*24
    for i,a in enumerate((3,46,65,100)):
        lit=(f*3+i*5)%4 in(0,1); ww=25
        if a in (46,65):
            ww=17
            l.r(x+a,y,ww,16,'#2a2d42'); glass(l,x+a+1,y+1,7,14,lit,f+i); glass(l,x+a+9,y+1,7,14,lit,f+i+1)
        else:
            l.r(x+a,y,ww,18,'#2a2d42'); glass(l,x+a+1,y+1,11,17,lit,f+i); glass(l,x+a+13,y+1,11,17,lit,1)
            if (f+i)%3==0: leaf(l,x+a+6,y+11,4,4,GRN,f,5)
            if (f+i)%3==1: l.d.ellipse([x+a+5,y+9,x+a+11,y+15],outline=C('#1d1a2e')); l.d.ellipse([x+a+14,y+9,x+a+20,y+15],outline=C('#1d1a2e')); l.ln((x+a+8,y+12),(x+a+17,y+12),'#e06a5c')
            if (f+i)%3==2: 
                for k,c in enumerate(['#d8506a','#efe6d8','#4fa0c8']): l.r(x+a+4+k*6,y+8,4,5,c)
            l.r(x+a-1,y+18,ww+2,3,'#4a4e66'); l.r(x+a-1,y+18,ww+2,1,'#a9acb8')
            for k in range(x+a,x+a+ww):
                for j in range(y+10,y+18): l.bl(k,j,'#a9d4e0',.38)
            l.r(x+a-1,y+9,ww+2,1,'#e4edf0')
l.r(x,G-30,w,30,'#22243a'); l.r(x,G-34,w,11,'#e4572e'); l.r(x,G-34,w,1,'#ff9a6a'); l.r(x,G-24,w,1,'#93303a')
l.r(x+38,G-33,1,9,'#93303a'); l.t(x+8,G-32,'NIP IN','#ffffff',F5,'#93303a'); l.t(x+44,G-31,'OPEN 6 TIL LATE','#ffe9b0')
for a,ww in ((2,40),(76,50)):
    glass(l,x+a,G-21,ww,18,1,1); l.r(x+a,G-21,ww,1,'#ffffff')
    for j in (0,6,12):
        for i in range(x+a+2,x+a+ww-2,3): 
            l.r(i,G-18+j,2,3,random.Random(i*3+j).choice(['#c8313c','#4c8f6a','#4fa0c8','#ffffff','#d8713c','#8a4a78']))
        l.r(x+a+1,G-15+j,ww-2,1,'#8b8aa5')
    l.r(x+a+ww//2,G-21,1,18,'#22243a'); l.r(x+a,G-3,ww,3,'#33405a')
l.r(x+84,G-19,15,9,'#c8313c'); l.t(x+86,G-17,'241','#ffffff')
l.r(x+45,G-21,28,21,'#33405a'); glass(l,x+46,G-20,12,20,1,1); glass(l,x+60,G-20,12,20,1,1); l.r(x+46,G-11,12,1,'#4c8f6a'); l.r(x+60,G-11,12,1,'#4c8f6a')
people(x+62,G-22,[(0,'#8a5a48','#2f7f74','#1d1a2e')])
l.r(x+6,e-12,12,9,'#767c8c'); l.r(x+6,e-12,12,1,'#a9acb8'); l.r(x+90,e-9,20,6,'#767c8c'); [l.r(x+92+k*3,e-8,1,4,'#3f4256') for k in range(6)]
l.r(x+62,e-24,2,21,'#5a5c74'); [l.r(x+58+k*5,e-24,2,9,'#c9c6c8') for k in range(3)]
# ---------- 7. semis 918-1046
def semi(x,flipd,wallc,lits):
    w=58; e=G-58
    render(l,x,e,w,32,*wallc); brick(l,x,G-27,w,27,RED)
    def mx(a,ww): return x+w-a-ww if flipd else x+a
    b=mx(5,24); l.r(b-1,e+2,26,56,wallc[1]); 
    for yy,li in ((e+7,lits[0]),(G-24,lits[1])):
        l.r(b,yy,24,15,'#f4efe8'); glass(l,b+1,yy+1,4,13,li,1); glass(l,b+6,yy+1,6,13,li,1); glass(l,b+13,yy+1,5,13,li,1); glass(l,b+19,yy+1,4,13,li,1); l.r(b,yy+4,24,1,'#f4efe8')
    roof(l,b-1,G-36,26,10,TILE,2,2,1); render(l,b,G-9,24,9,*wallc); l.r(b-2,e,28,3,'#f4efe8')
    l.poly([(b-3,e-1),(b+12,e-17),(b+27,e-1)],wallc[0]); 
    l.ln((b-4,e-1),(b+12,e-18),'#f4efe8'); l.ln((b+28,e-1),(b+12,e-18),'#f4efe8'); l.ln((b+12,e-13),(b+12,e-1),'#7a4a44'); l.ln((b+4,e-7),(b+20,e-7),'#7a4a44')
    sash(l,mx(39,12),e+7,12,12,lits[2],lin='#f4efe8',seed=2)
    d=mx(38,13); l.el(d-2,G-30,17,17,'#d6c5a4'); l.el(d,G-28,13,13,'#4b3440'); l.r(d,G-22,13,22,'#4b3440'); door(l,d+1,G-22,11,22,'#2f5d8a' if flipd else '#d8a24a',0); glass(l,d+3,G-20,7,5,1,1)
roof(l,922,G-86,124,28,TILE,20,20,4); 
semi(926,0,('#f0e2cc','#b59d98'),(1,0,1)); semi(984,1,('#dfe0d8','#98979f'),(0,1,0)); l.r(921,G-59,126,2,'#33344c')
for bx0 in (930,1013):  # gables redraw over roof handled in semi
    pass
chimney(l,977,G-100,14,20,RED,4); aerial(l,1024,G-94)
hedge(l,921,G-12,34,13,5); hedge(l,1012,G-12,36,13,6); lowwall(958,12)
# EV charger
l.r(1001,G-17,5,18,'#e8e4e0'); l.r(1005,G-17,1,18,'#a9acb8'); l.r(1002,G-15,3,3,'#4fe0a0'); l.r(1002,G-9,3,1,'#33344c')
l.r(981,G-32,2,33,'#efe6d8'); l.r(973,G-42,19,9,'#c8313c'); l.r(973,G-42,19,1,'#ee6a55'); l.t(975,G-40,'SOLD','#ffffff')
# fence gap
l.r(1048,G-24,10,24,'#6b4a44'); [l.r(i,G-24,1,24,'#4b3440') for i in range(1048,1058,3)]; l.r(908,G-22,12,22,'#6b4a44'); [l.r(i,G-22,1,22,'#4b3440') for i in range(908,920,3)]
# ---------- 8. Market hall 1058-1166
x=1058;w=108; ashlar(x,G-66,w,66)
l.r(x-2,G-68,w+4,4,STONE[3]); l.r(x-2,G-64,w+4,1,STONE[0])
for i in range(x,x+w,6): l.r(i,G-63,3,2,STONE[3])
l.poly([(x+26,G-69),(x+54,G-83),(x+82,G-69)],STONE[2]); l.ln((x+24,G-69),(x+54,G-84),'#efe0bc'); l.ln((x+84,G-69),(x+54,G-84),STONE[1]); l.r(x+26,G-69,57,1,STONE[0])
for i in range(x,x+22,5): l.r(i,G-74,3,6,STONE[2])
for i in range(x+87,x+w,5): l.r(i,G-74,3,6,STONE[2])
l.r(x-1,G-76,25,2,STONE[3]); l.r(x+85,G-76,24,2,STONE[3])
ashlar(x+42,G-112,25,33); l.r(x+40,G-113,29,3,STONE[3]); l.r(x+40,G-110,29,1,STONE[0]); clock(x+54,G-96,8)
l.r(x+45,G-124,19,11,STONE[2]); 
for i in range(4): l.r(x+47+i*4,G-122,2,9,STONE[0] if i<9 else INK)
l.r(x+43,G-125,23,2,STONE[3]); l.d.pieslice([x+45,G-135,x+63,G-117],180,360,fill=C('#4f8f86')); l.d.pieslice([x+55,G-135,x+63,G-117],270,360,fill=C('#33646a')); l.r(x+49,G-133,2,6,'#8fd0b8'); l.r(x+54,G-144,1,9,'#c99a45'); l.r(x+53,G-145,3,2,'#ffd24a')
for i in range(5):
    a=x+7+i*20; 
    sash(l,a,G-58,12,17,(1,0,1,1,0)[i],lin=STONE[3],seed=i)
    l.el(a-3,G-31,18,18,STONE[3]); l.r(a-3,G-22,18,22,STONE[3]); q='#5a3a44'
    l.el(a-1,G-29,14,14,q); l.r(a-1,G-22,14,22,q)
    if i!=2:
        for j in range(G-28,G): 
            for k in range(a-1,a+13):
                if l.p[k,j]==C(q): l.px(k,j,mix('#ffe08a','#d8713c',(j-G+28)/28))
        l.r(a-1,G-9,14,9,'#6b4a44'); l.r(a-1,G-9,14,1,'#a86c48')
        for k in range(6): l.r(a+k*2,G-12+(k%2),2,3,[['#c8313c','#eab054'],['#4c8f6a','#9aae55'],None,['#8a4a78','#d8713c'],['#f4efe8','#ff7a8a']][i][k%2])
        for k in range(a-2,a+14): 
            for j in range(4): l.px(k,G-20+j,[['#c8313c','#f4efe8'],['#4c8f6a','#f4efe8'],None,['#2f5fa8','#f4efe8'],['#d8713c','#f4efe8']][i][(k-a+2)//3%2])
    else: door(l,a+1,G-23,10,23,'#24415f',0)
l.r(x+4,G-38,w-8,1,STONE[0]); l.r(x+30,G-39,48,8,'#24415f'); l.tc(x,w,G-37,'MARKET HALL','#ffd98a')
# Union flag
fx=x+12;fy=G-104; l.r(fx,fy,1,30,'#e8e4e0'); l.px(fx,fy-1,'#ffd24a')
for i in range(21):
    o=round(math.sin(i/3.2)*1.2)
    for j in range(13):
        u=(i-10)/10;v=(j-6)/6; c='#253a80'
        if abs(abs(u)-abs(v))<.22: c='#f4efe8'
        if abs(abs(u)-abs(v))<.09: c='#c8313c'
        if abs(i-10)<3 or abs(j-6)<3: c='#f4efe8'
        if abs(i-10)<2 or abs(j-6)<1.5: c='#c8313c'
        l.px(fx+1+i,fy+1+j+o,mix(c,INK,.18) if math.cos(i/3.2)<-.4 else c)
# ---------- 9. pastel Georgian row 1172-1300
def cafe(x,y,w,h):
    l.r(x,y+12,w,1,'#7c5748'); people(x,y,[(4,'#f0c39c','#8a4a78','#c97a3c'),(16,'#8a5a48','#2f7f74','#22202f')]); [l.r(x+5+k*9,y,1,4,INK) or l.r(x+4+k*9,y+4,3,2,'#fff6cf') for k in range(3)]; l.r(x+12,y+10,3,2,'#ffffff')
def books(x,y,w,h):
    for j in (1,7,13):
        i=x+1
        R=random.Random(j)
        while i<x+w-2: q=R.randrange(1,3); t=R.randrange(3,5); l.r(i,y+j+4-t,q,t,R.choice(['#c8313c','#24415f','#4c8f6a','#eab054','#8a4a78','#efe6d8'])); i+=q
        l.r(x,y+j+4,w,1,'#7c5748')
def cakes(x,y,w,h):
    for j,c in ((6,['#c97a3c','#eab054']),(13,['#ff9ab0','#fff4d8','#8d4b3e'])):
        for i in range(x+2,x+w-4,6): l.r(i,y+j,4,3,c[(i//6)%len(c)]); l.r(i+1,y+j-1,2,1,c[(i//6+1)%len(c)])
        l.r(x,y+j+3,w,1,'#ffffff')
X=1172
UW=43; shop(X,43,82,STONE,'STEWED','#2b6f74','#fff4d8',cafe,up_sash(2,(1,0),2),F5,awn=('#2b8f8c','#f4efe8'),paint=('#e8a8a0','#a86f80'))
UW=43; shop(X+43,43,82,STONE,'SPINE','#24305a','#ffd98a',books,up_sash(2,(0,1),5),F5,paint=('#a9cdb8','#6a8f94'))
UW=43; shop(X+86,43,82,STONE,'CRUMBS','#b8485a','#fff4d8',cakes,up_sash(2,(1,1),8),F5,awn=('#d8506a','#f4efe8'),paint=('#f2cf86','#b88a6a'))
for i in range(3):
    a=X+i*43+14; l.poly([(a-2,G-83),(a+7,G-93),(a+16,G-83)],SLATE[1]); l.r(a+1,G-89,13,8,'#efe6d8'); l.poly([(a-2,G-89),(a+7,G-96),(a+16,G-89)],SLATE[2]); glass(l,a+3,G-88,9,6,i%2,1); l.r(a+7,G-88,1,6,'#efe6d8')
chimney(l,X+38,G-111,11,18,RED,2); chimney(l,X+81,G-111,11,18,RED,2)
# ---------- 10. railway bridge 1301-1410
bx=1301;bw=109;dy=G-54
m=('#3b3044','#543f4c','#74535a','#98706a')
brick(l,bx,dy,bw,54,m)
def arch(x,w,top):
    r=w//2
    for i in range(-3,w+3):
        u=(i-r+.5)/(r+3); 
        t=round(top-3+(1-math.sqrt(max(0,1-u*u)))*(r+3)*.7)
        for j in range(t,min(t+5,G)): l.px(x+i,j,'#b58a78' if (i//3)%2 else '#98706a')
    for i in range(w):
        u=(i-r+.5)/r; t=round(top+(1-math.sqrt(max(0,1-u*u)))*r*.7)
        for j in range(t,G):
            q=(j-t)/(G-t)
            l.px(x+i,j,mix('#231f35','#4a4058',max(0,min(1,(abs(u)-.55)*2))) if j<t+6 or abs(u)>.8 else '#2b2740')
arch(bx+7,42,G-42); arch(bx+59,42,G-42)
# taproom in arch 1
l.r(bx+11,G-24,34,24,'#22243a'); glass(l,bx+12,G-22,20,18,1,1); l.r(bx+34,G-22,10,22,'#c99a45'); glass(l,bx+36,G-20,6,9,1,1)
for k in range(5): l.r(bx+13+k*4,G-14,3,10,'#8d4b3e' if k%2 else '#c9c6c8'); l.r(bx+13+k*4,G-11,3,1,INK)
l.r(bx+11,G-31,34,8,'#22243a'); l.tc(bx+11,34,G-29,'HOP ARCH','#ffd24a')
for k in range(9): l.px(bx+11+k*4,G-32+(k%2),'#fff0b0')
# arch 2 : graffiti shutter + skip
for i in range(bx+63,bx+97):
    for j in range(G-22,G): l.px(i,j,'#5a5c74' if j%3 else '#3f4256')
l.t(bx+71,G-13,'SLUG',INK,F5); l.t(bx+70,G-14,'SLUG','#ff6ac0',F5)
for j,c in enumerate(['#ff6ac0','#ff8a90','#ffb060','#ffe14a','#9af07a','#5ff0d8','#5fb0ff']):
    for i in range(bx+69,bx+97):
        if l.p[i,G-14+j]==C('#ff6ac0'): l.px(i,G-14+j,c)
l.r(bx-2,dy-2,bw+4,3,'#b6a58f'); l.r(bx-2,dy+1,bw+4,1,m[0]); brick(l,bx,dy-9,bw,7,m); l.r(bx-2,dy-11,bw+4,2,'#b6a58f')
l.r(bx+52,dy-9,5,63,m[3]); l.shade(bx+55,dy-9,3,63,m[0],.6)
l.r(bx+20,dy+3,22,7,'#ffd24a'); l.frame(bx+20,dy+3,22,7,INK); l.t(bx+24,dy+4,"14'3",INK) if False else [l.poly([(bx+22+k*6,dy+8),(bx+25+k*6,dy+4),(bx+27+k*6,dy+4),(bx+24+k*6,dy+8)],INK) for k in range(3)]
# ---------- 11. 60s parade 1412-1536
x=1412;w=124;e=G-92
brick(l,x,e,w,92,BROWN); l.r(x-1,e-3,w+1,4,'#d8d2cc'); l.r(x-1,e+1,w+1,1,INK)
for f in range(2):
    y=e+4+f*28
    for i in range(3):
        a=x+2+i*41
        l.r(a,y,38,25,'#e8dfd2' if (i+f)%2 else '#8fb8b8'); l.shade(a+36,y,2,25,INK,.3)
        sash(l,a+2,y+4,19,12,(i+f)%2,lin=None,seed=i+f*2); door(l,a+25,y+4,9,18,['#c8313c','#24415f','#d8a24a','#3f6e55','#7a4a78','#e4572e'][i+f*3],0)
    l.r(x,y+23,w,4,'#b7b2ae'); l.r(x,y+23,w,1,'#efe6d8'); l.r(x,y+27,w,1,INK)
    for k in range(x+1,x+w,3): l.r(k,y+14,1,9,'#4a4e66')
    l.r(x,y+13,w,1,'#a9acb8')
for k,(c,hh) in enumerate([('#d8506a',7),('#efe6d8',9),('#4fa0c8',6),('#ffd24a',7)]): l.r(x+48+k*7,e+18,5,hh,c)
l.r(x+100,e+9,5,5,'#c9c6c8'); dish(l,x+63,e+36); 
def news(x,y,w,h):
    for i in range(x+2,x+w-4,6): l.r(i,y+2,4,5,random.Random(i).choice(['#ffd24a','#f4efe8','#ff7a8a'])); l.r(i,y+9,4,3,random.Random(i+9).choice(['#4c8f6a','#c8313c','#4fa0c8'])); l.r(i,y+14,4,3,'#eab054')
def laund(x,y,w,h):
    l.r(x,y,w,h,'#d8ecec'); 
    for i in range(x+2,x+w-8,10): l.r(i,y+6,9,12,'#ffffff'); l.el(i+1,y+9,7,7,'#5a7fa8'); l.px(i+3,y+11,'#b9e0f0'); l.r(i+1,y+7,3,1,'#c8313c')
def lower(x,w,name,fc,tc,ins,f=F5):
    global _; d=mix(fc,INK,.35)
    l.r(x,G-33,w,33,'#22243a'); l.r(x,G-34,w,11,fc); l.r(x,G-34,w,1,mix(fc,'#ffffff',.35)); l.r(x,G-24,w,1,d); l.tc(x,w,G-32,name,tc,f,d)
    glass(l,x+3,G-22,w-20,18,1,1); ins(x+3,G-22,w-20,18); l.r(x+w-15,G-22,11,22,'#a9acb8'); glass(l,x+w-13,G-20,7,18,1,1); l.r(x+w-13,G-11,7,1,'#a9acb8'); l.r(x+2,G-4,w-19,4,'#4a4e66')
lower(x+1,64,'NEWS & BOOZE','#d8a21f','#2a1c30',news); lower(x+67,56,'SPIN CYCLE','#2f8fb0','#ffffff',laund)
# fruit crates outside
for i,c in enumerate(['#e4572e','#9aae55','#c8313c']): l.r(x+5+i*10,G-7,9,6,'#a86c48'); [l.px(x+6+i*10+k,G-8+(k%2),c) or l.px(x+6+i*10+k,G-7,c) for k in range(7)]; l.r(x+5+i*10,G-5,9,1,'#6b4a44')
BARE=l.im.copy()
# ================= pavement & road
l.r(0,G,W,13,'#8f8a96')
for y in range(G,G+13):
    for i in range(W):
        o=((y-G)//4%2)*7
        if (y-G)%4==3 or (i+o+(y-G)//2)%14==0: l.px(i,y,'#77738a')
R=random.Random(1)
for _ in range(900): 
    a=R.randrange(W);b=G+R.randrange(13); l.px(a,b,R.choice(['#a39da4','#a39da4','#807c90']))
# base shadows + window light on pavement
for i in range(W): 
    if l.p[i,G-1][3]: l.bl(i,G,INK,.5); l.bl(i,G+1,INK,.25)
occupied=[(164,262),(274,478),(782,906),(1172,1300),(1312,1346),(1413,1536)]
for a,b in occupied:
    for i in range(a,b):
        q=l.p[i,G-12]; 
        if q[0]+q[1]>300:
            for j in range(2,10): l.bl(i+j//3-1,G+j,'#ffc56e',.34*(1-j/11))
l.r(0,G+13,W,2,'#c2bcc0'); l.r(0,G+14,W,2,'#5e5a72'); 
for i in range(0,W,16): l.r(i,G+13,1,3,'#77738a')
for a,b in ((984,1012),): l.r(a,G+13,b-a,1,'#8f8a96')
Y0=G+16; H=216
for y in range(Y0,H):
    for i in range(W): l.px(i,y,'#45455c')
for _ in range(5200):
    a=R.randrange(W);b=Y0+R.randrange(H-Y0); l.px(a,b,R.choice(['#4d4d66','#3e3e55','#3e3e55','#53536c']))
# double yellows
l.r(0,Y0+1,W,1,'#d8a83a'); l.r(0,Y0+3,W,1,'#d8a83a')
# reflections (wet road): mirror of what's above pavement
import numpy as np
A=np.array(l.im).astype(float)
for y in range(Y0,H-5):
    d=y-Y0; src=G-2-int(d*2.6)
    sh=int(round(math.sin(y*1.7)*1.6))
    row=np.roll(A[src],sh,axis=0); al=(row[:,3:4]/255); lum=row[:,:3].mean(1,keepdims=True)/255
    k=(.10+.42*np.clip(lum-.45,0,1))*al*(1-.25*d/30)*(1 if y%3 else .55)
    base=A[y,:,:3]; A[y,:,:3]=base*(1-k)+row[:,:3]*k
    # sky glow in gaps
    g=(1-al)*.12; A[y,:,:3]=A[y,:,:3]*(1-g)+np.array([239,191,159])*g
# puddles
for px0,py0,pw,ph in [(96,207,40,5),(318,190,34,4),(420,206,58,5),(640,196,44,5),(905,207,52,5),(1010,189,28,3),(1215,206,46,5),(1370,193,40,5)]:
    for y in range(py0-ph,py0+ph+1):
        for i in range(px0-pw,px0+pw+1):
            q=((i-px0)/pw)**2+((y-py0)/ph)**2+math.sin(i*.35)*.10
            if q<1 and Y0+4<=y<H-4:
                src=max(0,G-int((y-py0+ph+1)*8)); r=A[src,(i+int(math.sin(y*2)*1))%W]
                a_=r[3]/255; sky=np.array([150,132,150])*(1-(y-py0+ph)/22)+np.array([72,101,154])*((y-py0+ph)/22)
                c=(r[:3]*.72+np.array([40,50,90])*.28)*a_+sky*(1-a_)
                A[y,i%W,:3]=c if q<.86 else A[y,i%W,:3]*.55+np.array([190,170,185])*.45
l.im=Image.fromarray(A.clip(0,255).astype('uint8'),'RGBA'); l.d=ImageDraw.Draw(l.im); l.p=l.im.load()
def blr(x,y,w,h,c,t): l.shade(x,y,w,h,c,t)
for i in range(4,W,32): blr(i,Y0+13,16,1,'#f0ece4',.85); blr(i,Y0+14,16,1,'#c9c4cc',.6)
# zebra
ZX=567
for y in range(Y0,H-4):
    s=0
    for k in range(5): blr(ZX+k*11-(y-Y0)//5,y,6,1,'#f0ece4',.86)
l.r(ZX-30,Y0+13,24,2,'#45455c'); 
for a in (ZX-22,ZX+58): 
    for y in range(Y0+4,H-6): 
        if y%5<3: blr(a-(y-Y0)//5+((y//5)%2)*3,y,2,1,'#f0ece4',.8)
for a in (240,830,1130): l.r(a,Y0+18,11,4,'#33334a'); l.r(a,Y0+18,11,1,'#6a6a84'); [l.r(a+2+k*3,Y0+19,1,2,'#6a6a84') for k in range(3)]
# near kerb
l.r(0,H-4,W,1,'#c2bcc0'); l.r(0,H-3,W,3,'#8f8a96'); [l.r(i,H-3,1,3,'#77738a') for i in range(0,W,12)]
# ================= street furniture
def lamp(x):
    y=G+10; c='#2a2d42'; l.r(x,y-72,2,72,c); l.r(x,y-72,1,72,'#5a5c74'); l.r(x-1,y-12,4,12,c); l.r(x-1,y-12,1,12,'#5a5c74'); l.r(x,y-74,13,2,c); l.r(x+7,y-73,9,3,c); l.r(x+8,y-70,7,2,'#fff6cf')
    for j in range(22):
        for i in range(-j//3-3,j//3+4):
            xx=x+11+i;yy=y-68+j
            if 0<=xx<W and l.p[xx,yy][3]==255 and (i+j)%2==0: l.bl(xx,yy,'#ffe6a0',.30*(1-j/22))
for a in (156,268,484,628,783,914,1050,1168,1406): lamp(a)
def belisha(x):
    y=G+11
    for j in range(38): l.r(x,y-j,2,1,'#f4efe8' if (j//5)%2 else '#22243a')
    l.el(x-3,y-45,8,8,'#ffb13d'); l.r(x-1,y-44,3,3,'#fff0b0'); l.px(x+3,y-39,'#c9743f')
belisha(ZX-8); belisha(ZX+58)
postbox(24+146-20) if False else None
def shelter(x):
    y=G+10; l.r(x,y-34,54,3,'#22243a'); l.r(x,y-34,54,1,'#8b8aa5'); 
    for k in range(x+2,x+52):
        for j in range(y-31,y-6): 
            if l.p[k,j][3]: l.bl(k,j,'#a9d4e0',.30)
    for a in (0,17,35,52): l.r(x+a,y-31,2,31,'#22243a')
    l.ln((x+5,y-12),(x+14,y-28),'#dff0f0'); l.ln((x+21,y-12),(x+30,y-28),'#dff0f0'); l.r(x+4,y-10,28,2,'#c8313c'); l.r(x+6,y-8,1,8,'#22243a'); l.r(x+28,y-8,1,8,'#22243a')
    l.r(x+37,y-28,15,22,'#fff0b0'); l.r(x+38,y-27,13,20,'#ff8a5a'); l.el(x+40,y-20,9,9,'#ffd24a'); l.t(x+39,y-26,'SUN',INK); l.r(x+40,y-10,9,1,'#fff0b0')
    p=x-7; l.r(p,y-42,2,42,'#22243a'); l.r(p-4,y-46,10,10,'#c8313c'); l.r(p-3,y-43,8,1,'#ffffff'); l.t(p-2,y-41,'42','#ffffff') 
shelter(706)
def bench(x): y=G+7; l.r(x,y-6,22,2,'#a86c48'); l.r(x,y-11,22,2,'#a86c48'); l.r(x,y-11,22,1,'#d6935c'); l.r(x+2,y-11,1,11,INK); l.r(x+19,y-11,1,11,INK); 
bench(646); bench(1384)
def litter(x): y=G+8; l.r(x,y-13,9,13,'#22243a'); l.r(x-1,y-14,11,2,'#3f4256'); l.r(x+2,y-10,5,2,'#c99a45'); l.r(x,y-12,1,12,'#5a5c74')
litter(486+12); litter(1160)
def postb(x):
    global G; g=G; G=g+8; postbox(x); G=g
postb(748-12+0) if False else postb(1284); postb(8+260)
def aboard(x,a,b,c='#22243a'): y=G+7; l.r(x,y-17,16,16,'#a86c48'); l.r(x+1,y-16,14,13,c); l.t(x+2,y-15,a,'#fff4d8'); l.t(x+2,y-9,b,'#ffd24a'); l.r(x+1,y-1,2,1,INK); l.r(x+13,y-1,2,1,INK)
aboard(238,'PIE','NOW'); aboard(1203,'TEA','CAKE') if False else aboard(1203,'TEA','2.50') if False else aboard(1203,'TEA','HOT')
# cafe table
y=G+8; l.r(1180,y-9,10,1,'#f4efe8'); l.r(1184,y-8,1,8,INK); l.r(1182,y,6,1,INK); l.r(1183,y-11,2,2,'#ffffff'); l.r(1176,y-10,1,10,INK); l.r(1176,y-5,5,1,INK); l.r(1180,y-5,1,5,INK); l.r(1194,y-10,1,10,INK); l.r(1190,y-5,5,1,INK); l.r(1190,y-5,1,5,INK)
def sign(x,t): y=G-0; w_=l.tw(t)+5; l.r(x+2,y-4,1,9,INK); l.r(x+w_-3,y-4,1,9,INK); l.r(x,y-10,w_,9,'#f4efe8'); l.frame(x,y-10,w_,9,INK); l.t(x+3,y-8,t,INK)
sign(80,'MARMALADE ROW')
# fingerpost
x=1054-0;y=G+9; fp=1262
fp=772+9
# speed camera
sx=1355;y=G+11; l.r(sx,y-40,2,40,'#8b8aa5'); l.r(sx-5,y-50,12,11,'#ffcf2a'); l.r(sx-5,y-50,12,1,'#fff0a0'); l.r(sx-7,y-48,2,5,INK); l.r(sx+5,y-49,2,10,'#c9743f')
# bike rack + bollards
for a in (786,896,): l.r(a,G+1,3,9,'#22243a'); l.r(a,G+3,3,1,'#f4efe8')
for a in range(800,824,8): l.d.arc([a,G-2,a+6,G+8],180,360,fill=C('#c9c6c8')); l.r(a,G+3,1,6,'#c9c6c8'); l.r(a+6,G+3,1,6,'#c9c6c8')
# street cabinet w/ green box
l.r(490,G-12,12,14,'#335548'); l.r(490,G-12,12,1,'#5f8547'); l.r(496,G-11,1,12,'#26403f')
# bunting across high street
def bunt(x0,y0,x1,y1,sag=9):
    n=x1-x0; cs=['#c8313c','#f4efe8','#2f5fa8','#ffd24a']
    for i in range(n+1):
        t=i/n; y=round(y0+(y1-y0)*t+sag*4*t*(1-t)); l.px(x0+i,y,'#efe6d8')
        k=i%8
        if k<5:
            for j in range([1,2,3,2,1][k]+0): l.px(x0+i,y+1+j,cs[i//8%4])
bunt(276,G-50,374,G-52); bunt(374,G-52,476,G-49)
bunt(1174,G-45,1298,G-45,8)
# ================= sprites
S={}
for i in range(6): S[f'player{i}']=person('#f0c39c','#7c4b34','#f2bf2e','#35507f',i,0,'bag')
S['playeri']=person('#f0c39c','#7c4b34','#f2bf2e','#35507f',0,0,'bag',False)
P=[('#8a5a48','#22202f','#c8414b','#2f3349',1,None),('#f0c39c','#b9b4b6','#4c6f8f','#6b5f66',3,'shop'),('#e0a37e','#d8a24a','#3f7a68','#22202f',1,'shop'),('#6b4236','#22202f','#e8e4e0','#4a5a9a',2,None)]
for n,(a,b,c,d,s,e_) in enumerate(P):
    for i in range(6): S[f'p{n}{i}']=person(a,b,c,d,i,s,e_)
S['wait0']=person('#e0a37e','#4b3440','#7a4a78','#2f3349',0,1,'phone',False); S['wait1']=person('#f0c39c','#c9c6c8','#5f8547','#6b5f66',0,3,'shop',False)
S['bus']=bus(); S['car0']=car('#3f8f9a'); S['car1']=car('#e8e4e0','suv'); S['car2']=car('#c8414b','sal'); S['car3']=car('#e8b23a'); S['van']=van('#f0ece4','DRIP & CO','PLUMBERS','#24609a')
S['train']=train()
for i in range(4): S[f'cyc{i}']=cyclist(i)
S['pig0']=pigeon(0);S['pig1']=pigeon(1);S['gull0']=gull(0);S['gull1']=gull(1)
NOCAR=l.im.copy()  # the game parks Flatley's digger here instead
# parked car on drive of semis
l.spr(958,G-19,flip(car('#5a6f9a'))) ; l.ln((1001,G-8),(998,G-4),INK); l.ln((998,G-4),(995,G-9),INK)
