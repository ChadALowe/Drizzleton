// Everything drawn on the game canvas.
// Only the town wraps round; everywhere else has two ends.
const near01=(x,w)=>away()?x-cam:mod(x-cam+w,C.town)-w;
const traffic={far:[['cyc',620,38],['car3',60,84],['bus',560,84],['car1',900,84],['van',1300,84],['car0',1720,84]],
  near:[['car2',180,-92],['car0',700,-92],['cyc',1050,-40],['car1',1250,-92],['van',1650,-92],['car3',1950,-92]]};
function vehicles(farLane){
  const L=C.trafficLoop;
  return traffic[farLane?'far':'near'].map(([k,x,s],i)=>{
    const sx=mod(x+T*s-cam+140,L)-140,name=k==='cyc'?'cyc'+Math.floor(T*6)%4:k;
    return {i,k,name,sx,centre:sx+ATLAS.sprites[name][2]/2};
  });
}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function cut(){
  for(const [k,[x,y,w,h]] of Object.entries(ATLAS.sprites)){
    spr[k]=[false,true].map(flip=>{const c=mk(w,h),q=c.getContext('2d');if(flip){q.translate(w,0);q.scale(-1,1)}q.drawImage(img.sprites,x,y,w,h,0,0,w,h);return c});
  }
}
function put(k,x,base,left){const s=spr[k][left?1:0];x=Math.round(x);if(x>VW||x+s.width<0)return;g.drawImage(s,x,Math.round(base-s.height))}
function tile(im,off,y=0){for(let x=-Math.floor(mod(off,im.width));x<VW;x+=im.width)g.drawImage(im,x,y)}
function shutters(){
  for(const [k,[sx,sy,w,h,x,y]] of Object.entries(ATLAS.closed)){
    const t=S.opening[k]??(S.done.includes(k)?1:0);if(t>=1)continue;
    const cutY=Math.round(h*t*t);
    for(let dx=near01(x,w);dx<VW;dx+=C.town)g.drawImage(img.closed,sx,sy+cutY,w,h-cutY,Math.round(dx),y,w,h-cutY);
  }
}
// Every climbable edge gets the same gold trim, drawn from the platform list.
function ledges(){
  for(const p of platforms){
    const w=p.x1-p.x0;
    for(let x=near01(p.x0,w);x<VW;x+=C.town){
      const X0=Math.round(x);g.fillStyle=C.ledgeTop;g.fillRect(X0,p.y,w,1);g.fillStyle=C.ledgeEdge;g.fillRect(X0,p.y+1,w,1);
      g.globalAlpha=.5;g.fillStyle=C.ledgeShade;g.fillRect(X0+1,p.y+2,w-2,1);
      for(let b=3;b<w-1;b+=24){g.fillRect(X0+b,p.y+2,2,3)}g.globalAlpha=1;
    }
  }
}
// The town map from the bookshop: you, and where you're wanted.
function townMap(list){
  const w=Math.min(C.mapW,VW-24),x=Math.round((VW-w)/2),y=Math.round(hidden)+C.mapY,at=v=>x+Math.round(mod(v,C.town)/C.town*w);
  g.globalAlpha=.7;g.fillStyle='#1d1a2e';g.fillRect(x-3,y-4,w+6,9);g.globalAlpha=1;g.fillStyle='#8b8aa5';g.fillRect(x,y,w,1);
  g.fillStyle='#ffd24a';for(const t of list)g.fillRect(at(t.x)-1,y-2,3,5);
  g.fillStyle='#9af07a';g.fillRect(at(P.x+9)-1,y-3,2,7);
}
function actorsDraw(){
  for(const a of Object.values(actors).filter(shown)){
    const x=near01(a.x-9,40);put(a.sprite,x,C.ground,gap(P.x+9,a.x)<0);
  }
}
const peds=[['p1',120,20],['p0',620,-16],['p3',860,-24],['p2',455,18],['p1',1130,-19],['p2',1420,17],['p0',300,22],['p3',60,-15]];
function draw(){
  if(S.trip)return drawTrip();
  if(S.where==='home')return drawHome();
  if(away())return drawPlace();
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,cam*C.clouds+T*C.cloudDrift);tile(img.far,cam*C.far);tile(img.mid,cam*C.mid);
  const tr=ATLAS.sprites.train,run=mod(T*95+330,900);
  for(let o=near01(1301,300);o<VW;o+=C.town){g.save();g.beginPath();g.rect(Math.round(o),0,111,109);g.clip();put('train',o-tr[2]+run,105);g.restore()}
  tile(img.main,cam);shutters();ledges();snowCaps();upgradesDraw();marketDraw();festiveTown();awardsDraw();bikeStand();buskHat();kitchenDraw();townSigns();shopSigns();
  if(!S.won||!S.seen.includes('won')){put('digger'+Math.floor(T*1.2)%2,near01(C.diggerX-32,80),C.ground);put('board',near01(C.signX-25,60),C.ground)}
  else if(S.drive!==null&&S.drive<C.driveSecs)put('digger0',near01(C.diggerX-32-S.drive*C.driveSpeed,80),C.ground);
  const count=S.won||marketDay()?peds.length:Math.min(peds.length,C.basePeds+S.done.length+neighbours.filter(favourite).length);
  peds.slice(0,count).forEach(([k,x,s],i)=>{
    const at=near01(x+T*s,40),base=C.ground-3+i%2;put(k+Math.floor(T*Math.abs(s)/3.2+i)%6,at,base,s<0);
    if(S.weather==='rain')umbrella(at,base,UMBRELLAS[i%UMBRELLAS.length]);
  });
  actorsDraw();
  for(const b of birds){
    if(!b.t)put('pig'+(Math.floor(T*2+b.x*.37)%3?0:1),near01(b.x,40),C.ground-1,b.x%2);
    else if(b.t<3)put('gull'+Math.floor(b.t*12)%2,near01(b.x+b.t*45*(b.x%2?1:-1),40),C.ground-4-b.t*60);
  }
  nightfall();
  const q=S.job;
  if(S.dev){const l=S.dev.leave>0;put(l?'flat'+Math.floor(T*8)%6:'flatley',near01(S.dev.x-9,40),C.ground,l?S.dev.dir<0:gap(P.x+9,S.dev.x)<0)}
  if(q?.foe)put('flat'+Math.floor(T*6)%6,near01(q.foe.x-9,40),C.ground,q.foe.dir<0);
  if(q){
    if(q.j.type==='collect')q.j.items.forEach((it,i)=>{if(!q.got.has(i))put(it.sprite,near01(it.x-5,40),it.y-1+Math.round(Math.sin(T*4+i)))});
    if(q.j.type==='chase'&&!q.caught){
      const p=q.flee||q.j.perches[q.at],x=near01(p.x-7,40),flap=q.flee?Math.floor(T*12)%2:Math.floor(T*2)%2;
      put((q.j.flyer||'gull')+flap,x,p.y);put(q.j.loot,x+2,p.y+3);
    }
  }
  catDraw();
  const px=drawPlayer();
  if(q){
    const c=q.j.carry||(q.j.speed&&!remaining()?'sack':q.caught?q.j.loot:null);
    if(c){const s=ATLAS.sprites[c];put(c,px+(P.left?4-s[2]:13),P.y-6,P.left)}
  }
  for(const v of vehicles(true)){
    const hides=px+14>v.sx&&px+4<v.sx+ATLAS.sprites[v.name][2]&&P.y>C.laneFar-ATLAS.sprites[v.name][3];
    g.globalAlpha=hides?C.seeThrough:1;put(v.name,v.sx,C.laneFar+(v.k==='cyc'?-3:v.k==='bus'||v.k==='van'?1:0),false);g.globalAlpha=1;
  }
  for(const v of vehicles(false)){const own=spr[v.name+'_l'];put(own?v.name+'_l':v.name,v.sx,C.laneNear,!own)}
  // puddle warning while a vehicle is closing in
  if(vehicles(true).some(v=>zones.some(z=>{const d=near01(z,200)-v.centre;return d>0&&d<C.splashWarn&&Math.abs(gap(z,P.x+9))<80}))){
    for(const z of zones){const x=near01(z,200);if(Math.floor(T*8)%2)put('bang',x-4,194)}
  }
  festiveLights();fireworksDraw();weatherDraw();heartsDraw();gotoDraw();
  for(const p of parts){g.fillStyle=p.c;g.fillRect(Math.round(p.x-cam),Math.round(p.y),2,2)}
  const bob=Math.round(Math.sin(T*5)),list=targets();
  if(perk('map'))townMap(list);
  for(const t of list){const x=near01(t.x-4,40);put('bang',x,t.y-2+bob)}
  parcelMarks(list,bob);
  const a=near();if(a&&!S.talk&&!list.some(t=>t.a===a.id))put('chat',near01(a.x-6,40),C.ground-26+bob);
  if(list.length){
    const t=list.map(t=>({d:gap(t.x,P.x+9),t})).sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0],sx=t.d+P.x+9-cam;
    if(sx<0||sx>VW){const x=sx<0?5:VW-6,s=sx<0?-1:1;
      g.fillStyle='#1d1a2e';for(let i=0;i<9;i++)g.fillRect(x+s*(3-i)-1,130-i-1,3,i*2+3);
      g.fillStyle='#ffd24a';for(let i=0;i<8;i++)g.fillRect(x+s*(2-i),130-i,1,i*2+1)}
  }
}
