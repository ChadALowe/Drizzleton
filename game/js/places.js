// Out and about: doors and stands in town, taxi and plane trips, the village and the seaside.
const here=()=>places[S.where];
const away=()=>S.where!=='town';
const roomWidth=()=>S.where==='home'?C.roomW:here().width;
const personOf=id=>Object.values(places).flatMap(p=>p.people).find(p=>p.id===id);
// Anyone who can speak in a conversation box.
const speaker=id=>actors[id]||personOf(id)||{name:TXT.homeName};

/* ---------- things you can walk up to ---------- */
const thing=(id,x,label,act,more)=>({id,x,label,act,...more});
function things(){
  if(S.where==='town'){
    if(!S.intro)return [];
    return [thing('door',places.home.door,TXT.goIn,()=>enter('home')),
      thing('village',places.village.stand,TXT.cabButton,()=>ride('village')),
      thing('seaside',places.seaside.stand,TXT.planeButton,()=>ride('seaside')),
      thing('city',places.city.stand,TXT.trainButton,()=>ride('city'))];
  }
  if(S.where==='home')return homeThings();
  const p=here();
  const out=[thing('back',p.back,TXT[p.by+'Button'],()=>travel('town',p.by)),
    ...p.people.map(q=>thing(q.id,q.x,TXT.talk,()=>visit(q),{person:true}))];
  if(S.where==='village'){
    String(p.beds).split(',').forEach((x,i)=>{
      const bed=S.beds[i],ripe=bed&&daysLeft(bed)<=0;
      out.push(thing('bed'+i,+x,!bed?TXT.plant:ripe?TXT.harvest:TXT.check,()=>tend(i)));
    });
    out.push(thing('ducks',p.ducksAt,TXT.feed,feed));
  }else if(S.where==='seaside')out.push(thing('pier',p.fishAt,S.fish?.state==='bite'?TXT.reel:TXT.cast,fish));
  return out;
}
const nearThing=()=>things().filter(t=>Math.abs(gap(t.x,P.x+9))<=C.reach).sort((a,b)=>Math.abs(gap(a.x,P.x+9))-Math.abs(gap(b.x,P.x+9)))[0];

/* ---------- going places ---------- */
// Stands the player at a spot in the place they've just arrived in.
function stand(x){P.x=x-9;P.y=C.ground;P.vy=0;P.ground=true;S.goto=null;S.fish=null;trail.length=0;hearts.length=0;cam=camFor()}
function camFor(){
  if(!away())return P.x-VW*C.camLead;
  const w=roomWidth();
  return w<=VW?(w-VW)/2:Math.max(0,Math.min(w-VW,P.x+9-VW/2));
}
const entry=()=>S.where==='home'?places.home.exit+24:here().back+30;
function enter(where){
  if(S.job)return toast(TXT.busy);
  if(!away())S.townX=P.x;
  S.where=where;S.deco=null;stand(entry());beep('open');save();hud();
}
function goTown(x){
  S.where='town';S.deco=null;stand(x===undefined?S.townX+9:x);save();hud();
}
function ride(to){
  if(S.job)return toast(TXT.busy);
  const p=places[to];
  if(S.money<p.fare)return toast(fill(TXT.needMoney,{n:p.fare}));
  say('home',[fill(TXT.goAsk,{place:p.name,n:p.fare})],null,[
    {label:TXT.goYes,pick:()=>{S.money-=p.fare;travel(to,p.by)}},{label:TXT.goNo,pick:()=>{}}]);
}
function travel(to,by){
  const from=S.where;
  if(to==='town'){goTown(places[from].stand)}else{if(!away())S.townX=P.x;S.where=to;stand(entry());award(to);save()}
  S.trip={t:0,by,text:to==='town'?TXT.tripHome:fill(TXT.tripTo,{place:places[to].name})};beep('jumpUp');hud();
}

/* ---------- things to do away from home ---------- */
function visit(q){
  const chat=rand(q.l),no={label:TXT.notYet_,pick:()=>{}};
  const offer=q.shop?{label:TXT.shopWord,pick:()=>{S.stall=q;overlay(showStall)}}
    :q.treat?{label:fill(TXT.buyTreat,{name:q.offer,n:q.treat}),pick:()=>treat(q)}
    :q.arcade?{label:fill(TXT.play,{n:M.clawCost}),pick:playClaw}:null;
  say(q.id,[chat],null,offer&&[offer,no]);
}
function treat(q){
  if(S.money<q.treat)return toast(fill(TXT.needMoney,{n:q.treat}));
  S.money-=q.treat;love(P.x+9,P.y);toast(q.after);
  if(String(q.boost)==='true')S.cuppa=S.day;
  save();
}

/* ---------- the claw machine ---------- */
function playClaw(){
  if(S.money<M.clawCost)return toast(fill(TXT.needMoney,{n:M.clawCost}));
  S.money-=M.clawCost;save();
  S.claw={x:12,dir:1,t:0,state:'swing',won:null,ui:null};overlay(showClaw);
}
function showClaw(){
  const c=S.claw,screen=el('canvas','claw'),msg=el('p','news');screen.width=200;screen.height=110;
  const done=c.state==='done';
  msg.textContent=done?(c.won?fill(TXT.clawWin,{name:item(c.won).name}):TXT.clawMiss):TXT.clawHelp;
  const act=done?button(fill(TXT.again,{n:M.clawCost}),playClaw,'go'):button(TXT.drop,dropClaw,'go');
  act.id=done?'again':'drop';act.disabled=done&&S.money<M.clawCost;
  c.ui=screen.getContext('2d');
  openPanel('claw',TXT.clawTitle,screen,msg,el('p','fund',fill(TXT.fund,{money:S.money})),act,closeFoot());
  clawDraw();
}
function dropClaw(){const c=S.claw;if(c?.state==='swing'){c.state='drop';c.t=0;beep('jumpUp')}}
function stepClaw(dt){
  const c=S.claw;if(!c||S.panel!=='claw')return;
  if(c.state==='swing'){
    c.x+=c.dir*claw.speed*dt;
    if(c.x>188){c.x=188;c.dir=-1}if(c.x<12){c.x=12;c.dir=1}
  }else if(c.state==='drop'&&(c.t+=dt)>claw.secs){
    const prize=claw.prizes.find(p=>Math.abs(p.x-c.x)<=claw.reach);
    c.state='done';c.won=prize?.id||null;
    if(c.won){S.home.stash[c.won]=(S.home.stash[c.won]||0)+1;award('claw');beep('open')}else beep('fail');
    save();return showClaw();
  }
  clawDraw();
}
function clawDraw(){
  const c=S.claw,q=c.ui;
  const box=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(Math.round(x),Math.round(y),w,h)};
  box(0,0,200,110,'#9fd4e8');box(0,92,200,18,'#2f3349');box(0,8,200,3,'#8b8aa5');
  // the arm goes down and comes back up
  const k=c.state==='drop'?Math.sin(Math.min(1,c.t/claw.secs)*Math.PI):0,y=20+k*52;
  box(c.x-1,11,2,y-11,'#6b6c7b');box(c.x-7,y,14,3,'#4b4c61');box(c.x-8,y+3,3,8,'#4b4c61');box(c.x+5,y+3,3,8,'#4b4c61');
  for(const p of claw.prizes){
    const s=spr['f_'+p.id][0],caught=c.state==='drop'&&c.t>claw.secs/2&&Math.abs(p.x-c.x)<=claw.reach;
    q.drawImage(s,Math.round(p.x-s.width),caught?Math.round(y+4):92-s.height*2,s.width*2,s.height*2);
  }
}

const daysLeft=bed=>crops.find(c=>c.id===bed.crop).days-(S.day-bed.day);
function tend(i){
  const bed=S.beds[i];
  if(!bed)return say('rupert',[TXT.seedAsk],null,[...crops.map(c=>({label:fill(TXT.seedRow,{name:c.name,n:c.seed}),pick:()=>{
    if(S.money<c.seed)return toast(fill(TXT.needMoney,{n:c.seed}));
    S.money-=c.seed;S.beds[i]={crop:c.id,day:S.day};beep('pick');toast(fill(TXT.planted,{n:c.days}));save()}})),{label:TXT.never,pick:()=>{}}]);
  if(daysLeft(bed)>0)return toast(fill(TXT.growing,{n:daysLeft(bed)}));
  const c=crops.find(c=>c.id===bed.crop);S.money+=c.sell;S.beds[i]=null;beep('open');burst(C.burst,P.x+9,150);
  toast(fill(TXT.harvested,{name:c.name,n:c.sell}));award('harvest');save();
}
function feed(){
  if(S.money<M.duckBread)return toast(fill(TXT.needMoney,{n:M.duckBread}));
  S.money-=M.duckBread;S.fed=C.heartSecs*3;love(places.village.ducksAt,C.ground);toast(TXT.fed);save();
}
const castsLeft=()=>M.castsPerDay-(S.casts.day===S.day?S.casts.n:0);
function fish(){
  const f=S.fish;
  if(!f){
    if(castsLeft()<=0)return toast(TXT.noCasts);
    S.casts={day:S.day,n:M.castsPerDay-castsLeft()+1};P.left=false;
    S.fish={state:'wait',t:C.biteMin+Math.random()*(C.biteMax-C.biteMin)};beep('talk');toast(TXT.casting);return save();
  }
  if(f.state!=='bite')return;
  let n=Math.random()*catches.reduce((a,c)=>a+c.weight,0);
  const c=catches.find(c=>(n-=c.weight)<=0);
  S.fish=null;S.money+=c.value;beep(c.value?'open':'fail');
  toast(c.value?fill(TXT.caught,{name:c.name,n:c.value}):TXT.caughtBoot);
  if(c.value){burst(C.burst,P.x+30,180);award('fish')}
  save();
}
// Today's shells, scattered the same way however often you come back.
function shellSpots(){
  if(S.beach.day!==S.day)S.beach={day:S.day,got:[]};
  const span_=C.shellTo-C.shellFrom;
  return Array.from({length:C.shellCount},(_,i)=>({i,x:C.shellFrom+mod(S.day*53+i*71+i*i*13,span_)})).filter(s=>!S.beach.got.includes(s.i));
}
function sellShells(){
  if(!S.shells)return;
  S.money+=S.shells*M.shellPrice;S.shells=0;beep('open');save();
}

/* ---------- each frame ---------- */
function stepAway(dt){
  S.fed-=dt;stepClaw(dt);
  if(S.evening>0&&!S.talk&&!S.panel&&!S.game&&(S.evening-=dt)<=0)evening();
  move(dt);
  stepTown(dt);
  if(S.where==='home'){stepHome(dt);return}
  cam=camFor();
  if(S.where==='seaside'){
    if(!S.panel)for(const s of shellSpots())if(Math.abs(s.x-(P.x+9))<8&&P.ground){
      S.beach.got.push(s.i);S.shells++;beep('pick');toast(fill(TXT.shellGot,{n:S.shells}));save();
    }
    const f=S.fish;
    if(f){
      if(P.go||!P.ground)S.fish=null;
      else if((f.t-=dt)<=0){
        if(f.state==='wait'){f.state='bite';f.t=C.biteSecs;beep('bite');toast(TXT.bite)}
        else{S.fish=null;toast(TXT.missed);beep('fail')}
      }
    }
  }
}

/* ---------- drawing ---------- */
// The signs and the parked cab that show where to go from town.
function townSigns(){
  if(!S.intro)return;
  const bob=Math.round(Math.sin(T*3)),h=places.home;
  put('homeicon',near01(h.door-6,20),C.ground-40+bob);
  put('cab',near01(places.village.stand-44,60),C.ground-2);
  put('taxisign',near01(places.village.stand-11,30),C.ground);
  put('airsign',near01(places.seaside.stand-11,30),C.ground);
  put('trainsign',near01(places.city.stand-11,30),C.ground);
}
function drawPlayer(){
  const px=Math.round(P.x-cam);
  put(!P.ground?'me0':P.go?'me'+Math.floor(P.dist/C.stride)%6:'mei',px,P.y,P.left);
  hatDraw(px,P.y,P.left);
  if(S.weather==='rain'&&!S.hat&&S.where!=='home')umbrella(px,P.y,'#e4872e');
  return px;
}
function drawTrip(){
  const {t,by,text}=S.trip,road=by==='cab';
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,t*(road?40:140),road?0:20);
  if(by==='train'){
    tile(img.far,t*60);rect(0,C.ground-8,VW,44,'#5f8547');
    for(let x=-mod(t*90,70);x<VW;x+=70){rect(Math.round(x),C.ground-24,3,16,'#4b3440');rect(Math.round(x)-7,C.ground-34,17,13,'#3a5f45')}
    rect(0,C.ground+8,VW,8,'#6b5f66');for(let x=-mod(t*260,12);x<VW;x+=12)rect(Math.round(x),C.ground+9,4,6,'#4b3440');
    rect(0,C.ground+8,VW,2,'#c9c6c8');
    put('train',Math.round(VW/2-ATLAS.sprites.train[2]/2),C.ground+10+Math.floor(t*12)%2);
  }else if(road){
    tile(img.far,t*60);tile(img.mid,t*130);
    rect(0,C.ground-4,VW,40,'#3a3550');for(let x=-mod(t*220,40);x<VW;x+=40)rect(Math.round(x),C.ground+12,18,2,'#f4efe8');
    put('cab',Math.round(VW/2-24),C.ground+8+Math.floor(t*10)%2);
  }else put('plane'+Math.floor(t*14)%2,Math.round(VW/2-25+Math.sin(t*2)*8),Math.round(140+Math.sin(t*3)*5));
  g.font='10px "Pixelify Sans",monospace';g.letterSpacing='1px';g.textAlign='center';g.fillStyle='#1d1a2e';g.fillText(text,VW/2+1,91);g.fillStyle='#fff4d8';g.fillText(text,VW/2,90);g.textAlign='left';g.letterSpacing='0px';
}
function drawPlace(){
  const p=here(),x0=Math.round(-cam);
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,cam*C.clouds+T*C.cloudDrift);
  g.drawImage(img[S.where],x0,0);
  if(S.where==='village'){
    const [a,b]=String(p.pond).split(',').map(Number);
    for(let i=0;i<3;i++){
      const k=mod(T*(6+i*2)+i*40,2*(b-a-16)),right=k<b-a-16,x=a+(right?k:2*(b-a-16)-k);
      put('duck'+Math.floor(T*3+i)%2,x-cam,C.ground-4+i*3,!right);
    }
    String(p.beds).split(',').forEach((x,i)=>bedDraw(S.beds[i],+x-cam));
    put('cab',p.back-cam-40,C.ground-2);
  }else if(S.where==='city'){
    cityBustle(p);
  }else{
    for(const s of shellSpots())put('shell',s.x-cam-4,C.ground+3);
    put('plane0',p.back-cam-34,C.ground+2,true);
  }
  for(const q of p.people)put(q.sprite,q.x-cam-9,C.ground,P.x+9<q.x);
  catDraw();
  const px=drawPlayer();
  if(S.fish){
    const bite=S.fish.state==='bite',bx=px+44,by=C.ground+24+Math.round(Math.sin(T*(bite?20:3))*(bite?2:1));
    g.strokeStyle='#6e4a34';g.beginPath();g.moveTo(px+13,P.y-9);g.lineTo(px+24,P.y-22);g.stroke();
    g.strokeStyle='#f4efe8';g.lineWidth=.6;g.beginPath();g.moveTo(px+24,P.y-22);g.lineTo(bx,by);g.stroke();g.lineWidth=1;
    rect(bx-1,by-2,3,3,'#c8313c');rect(bx-1,by+1,3,1,'#f4efe8');
    if(bite)put('bang',px+5,P.y-28);
  }
  nightfall();weatherDraw();heartsDraw();gotoDraw();
  for(const q of parts){g.fillStyle=q.c;g.fillRect(Math.round(q.x-cam),Math.round(q.y),2,2)}
  const a=near();if(a&&!S.talk&&a.person)put('chat',a.x-cam-6,C.ground-26+Math.round(Math.sin(T*5)));
}
const CITY_WALKERS=[['p1',90,22],['p0',380,-18],['p3',640,-24],['p2',900,17],['p1',1100,-20]];
const CITY_CARS=[['car1',60,70,24],['cab',520,70,24],['car3',900,70,24],['car2',200,-86,44],['car0',700,-86,44]];
function cityBustle(p){
  const loop=p.width+200;
  CITY_WALKERS.forEach(([k,x,v],i)=>put(k+Math.floor(T*Math.abs(v)/3.2+i)%6,mod(x+T*v,loop)-100-cam,C.ground-4,v<0));
  for(const [k,x,v,lane] of CITY_CARS)put(k,mod(x+T*v,loop)-100-cam,C.ground+lane,v<0);
  // music round the busker
  const sam=p.people.find(q=>String(q.busker)==='true');
  for(let i=0;i<3;i++){
    const k=(T*.6+i/3)%1,x=Math.round(sam.x-cam+4+Math.sin(T*3+i*2)*4),y=Math.round(C.ground-30-k*18);
    g.globalAlpha=1-k;rect(x+2,y,1,6,'#fff4d8');rect(x,y+5,3,2,'#fff4d8');rect(x+3,y,2,2,'#fff4d8');g.globalAlpha=1;
  }
}
function bedDraw(bed,x){
  if(!bed)return;
  const c=crops.find(c=>c.id===bed.crop),grown=Math.max(0,Math.min(1,1-daysLeft(bed)/c.days));
  for(let dx=-15;dx<=15;dx+=C.growPad){
    const X0=Math.round(x+dx),y=C.ground+1,h=2+Math.round(grown*7);
    rect(X0,y-h,1,h,'#3f7e55');rect(X0-2,y-h,5,1+Math.round(grown*2),'#5f8547');
    if(grown>=1)rect(X0-2,y-3,4,3,c.colour);
  }
}
