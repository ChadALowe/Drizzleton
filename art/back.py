from lib import *
BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def sky():
    st=['#38507f','#48659a','#6a86b0','#97a3bd','#c9afb4','#efbf9f','#fbd59a','#ffe5a8']
    l=L(384,216); H=176
    for y in range(216):
        v=min(y/H,1)**.9*(len(st)-1)
        for x in range(384):
            i=int(v);f=v-i; i=min(i,len(st)-1)
            if f*16>BAY[y%4][x%4]+.5: i=min(i+1,len(st)-1)
            l.p[x,y]=C(st[i])
    # low sun
    for y in range(216):
        for x in range(384):
            d=math.hypot(x-92,(y-122)*1.05)
            if d<13: l.p[x,y]=C('#fff8d8')
            elif d<44 and (44-d)/31*16>BAY[y%4][x%4]+.5: l.p[x,y]=C('#fff0bb') if d<26 else C('#ffe2a0')
    return l
def clouds():
    W=768;l=L(W,130); R=random.Random(12)
    pal=['#8f8aa8','#bd9fae','#eec0a8','#ffe3bd']
    for cx,cy,s in [(70,34,1.1),(205,66,.7),(330,26,1.3),(470,78,.6),(560,40,1.15),(690,70,.85),(420,100,.45),(120,100,.5),(620,104,.4)]:
        bl=[(cx+R.uniform(-1,1)*34*s,cy-abs(R.gauss(0,5))*s,R.uniform(7,13)*s) for _ in range(9)]
        for j in range(int(cy-32*s),int(cy+7*s)):
            for i in range(int(cx-60*s),int(cx+60*s)):
                q=[(1-math.hypot(i-a,(j-b)*1.25)/r,a,b,r) for a,b,r in bl]; m=max(q)
                flat=j<=cy+3*s
                if m[0]>0 and flat:
                    v=((m[1]-i)*.5+(m[2]-j)*1.0)/m[3]+(cy-j)/(24*s)-.25
                    v=v*3+(BAY[j%4][i%4]-7.5)/22
                    l.p[i%W,j]=C(pal[max(0,min(3,int(v+1.2)))])
        for k in range(3):
            y=int(cy+(4+k*2)*s); a=int(R.uniform(20,40)*s); o=int(R.uniform(-20,20)*s)
            for i in range(-a,a): l.p[(cx+o+i)%W,y]=C(pal[1 if k else 0])
    return l
def far():
    W=768;l=L(W,216)
    def hill(base,amps,c,c2,tex):
        R=random.Random(tex)
        for x in range(W):
            y=base+sum(a*math.sin(2*math.pi*(k*x/W)+p) for k,a,p in amps); y=int(y)
            for j in range(y,190): l.p[x,j]=C(c)
            l.p[x,y]=C(c2)
        for _ in range(120):
            x=R.randrange(W); y=int(base+sum(a*math.sin(2*math.pi*(k*x/W)+p) for k,a,p in amps))
            q=R.randrange(3,28); w=R.randrange(3,14)
            for i in range(w): 
                if l.p[(x+i)%W,min(215,y+q)][3]: l.p[(x+i)%W,y+q]=C(c2) if R.random()<.8 else C(c)
    hill(116,[(2,7,.4),(5,4,1.9),(3,4,3)],'#a99db3','#c4aeb5',1)
    # wind turbines
    for x,h in [(130,30),(158,25),(182,28),(520,28),(548,24)]:
        y=112; l.r(x,y-h,1,h+6,'#d2c4d0'); 
        for a in (.3,.3+2.094,.3+4.188):
            a+=x; l.ln((x,y-h),(int(x+math.cos(a)*10),int(y-h+math.sin(a)*10)),'#d2c4d0')
    hill(127,[(3,6,2),(4,4,.3),(7,2,1)],'#8b8aa5','#a59bab',2)
    # tower blocks & skyline
    c='#7b7b99';w='#ffd98a'
    R=random.Random(5)
    for x,t,ww in [(40,84,20),(66,92,20),(300,80,18),(420,96,34),(640,86,20),(668,78,20)]:
        l.r(x,t,ww,70,c); l.r(x,t,2,70,'#9a93ab'); l.r(x+5,t-4,7,4,c); l.r(x+8,t-9,1,5,c)
        for j in range(t+3,142,5):
            for i in range(x+4,x+ww-2,4): l.r(i,j,2,2,w if R.random()<.25 else '#62648a')
    # spire + gasholder + pylons
    l.r(232,104,12,40,c); l.poly([(231,104),(238,74),(244,104)],c); l.ln((237,76),(232,103),'#9a93ab'); l.r(238,70,1,5,c); l.r(236,72,5,1,c)
    l.r(560,112,40,30,'#7b7b99'); 
    for i in range(0,41,8): l.r(560+i,102,1,40,'#62648a')
    for j in (102,112,122): l.r(560,j,41,1,'#62648a')
    for x in (360,480,740):
        l.ln((x,96),(x-6,140),c); l.ln((x,96),(x+6,140),c)
        for j,q in ((101,8),(108,10),(115,8)): l.r(x-q,j,2*q+1,1,c)
        for j in range(118,140,7): l.ln((x-4,j),(x+4,j+7),c); l.ln((x+4,j),(x-4,j+7),c)
    hill(140,[(4,3,1),(9,2,.3)],'#62648a','#777a9c',3)
    return l
def mid():
    W=1024;l=L(W,216);R=random.Random(9)
    w1=['#5b4a68','#64506c','#534868'];rf=['#4b4766','#574a66'];x=0;tr=[]
    while x<W:
        w=R.choice([26,30,34,40]); 
        if x+w>W: w=W-x
        t=R.choice([124,128,132,120]); c=R.choice(w1); r=R.choice(rf)
        gable=R.random()<.35
        l.r(x,t,w,216-t,c)
        if gable: l.poly([(x-1,t),(x+w//2,t-13),(x+w,t)],r); l.ln((x-1,t),(x+w//2,t-13),'#8a7389')
        else: l.r(x,t-11,w,11,r); l.r(x,t-11,w,1,'#8a7389')
        q=x+R.randrange(2,max(3,w-9))
        top=lambda a:t-13+round(13*min(1,abs(a-x-w/2)/(w/2+1))) if gable else t-11
        hi=min(top(q),top(q+6))-8; l.r(q,hi,7,max(top(q),top(q+6))+2-hi,c); l.r(q-1,hi,9,1,'#8a7389'); l.r(q+1,hi-3,1,3,'#8a6470'); l.r(q+4,hi-3,1,3,'#8a6470')
        for j in range(t+5,160,13):
            for i in range(x+4,x+w-6,9):
                lit=R.random()<.4; l.r(i,j,5,7,'#ffcf7c' if lit else '#3f3f60'); l.r(i,j+3,5,1,c)
        if R.random()<.45: a=top(x+w-4)-11; l.r(x+w-4,a,1,13,'#4b4766'); l.r(x+w-7,a+1,7,1,'#4b4766')
        if R.random()<.3: tr.append((min(W-22,max(22,x+w)),t+8,x))
        x+=w
    for a,b,s in tr: leaf(l,a,b,17,15,('#3b4260','#475a68','#5d7068','#8a9270'),s,14)
    return l
