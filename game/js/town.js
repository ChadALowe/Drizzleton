// Town life: weather, the stray cat, the Friday market, hats, stamps and tapping to walk.
const weather=()=>weathers.find(w=>w.id===S.weather)||weathers[0];
function pickWeather(){
  let n=Math.random()*weathers.reduce((a,w)=>a+w.weight,0);
  return weathers.find(w=>(n-=w.weight)<=0).id;
}
const marketDay=()=>S.day>0&&weekDay()===M.marketDay;
function award(id){
  if(S.stamps.includes(id))return;
  const had=rank();S.stamps.push(id);
  toast(rank()>had?fill(TXT.rosetteWon,AWARDS.list[had]):'★ '+stamps.find(s=>s.id===id).name);beep('open');save();
}

/* ---------- Biscuit ---------- */
const catFriend=()=>S.cat.love>=M.catAdopt;
const trail=[], hearts=[];
function love(x,y){hearts.push({x,y,t:0});beep('purr')}
function newCatSpot(){const s=rand(spots.filter(s=>s.y<C.perchBelow));S.cat.x=s.x;S.cat.y=s.y}
// Where the cat is now: a few moments behind you once you're friends.
function catPos(){
  // At home, your friend heads for the cat bed if there is one.
  const bed=S.where==='home'&&catFriend()&&S.home.items.find(i=>i.id==='catbed');
  if(bed)return {x:bed.x,y:bed.y-3,left:false,sit:true};
  if(!catFriend())return !away()&&S.day>0&&S.cat.x!==undefined?{x:S.cat.x,y:S.cat.y,sit:true,left:gap(P.x+9,S.cat.x)<0}:null;
  const at=trail[0]||{x:P.x-12,y:P.y,left:P.left};
  return {x:at.x+(at.left?14:4),y:at.y,left:at.left,sit:!P.go&&P.ground};
}
function stepTown(dt){
  trail.push({x:P.x,y:P.y,left:P.left});while(trail.length>C.catDelay)trail.shift();
  for(let i=hearts.length-1;i>=0;i--)if((hearts[i].t+=dt)>C.heartSecs)hearts.splice(i,1);
  if(S.phase!=='day'||away()||S.panel||catFriend()||S.cat.found===S.day||S.cat.x===undefined)return;
  if(Math.abs(gap(S.cat.x,P.x+9))<C.catFind&&Math.abs(S.cat.y-P.y)<12&&P.ground){
    S.cat.found=S.day;S.cat.love++;love(S.cat.x,S.cat.y);
    if(catFriend()){toast(fill(TXT.catYours,{name:catName}));award('cat')}
    else toast(fill(TXT.catFound,{name:catName}));
    save();
  }
}
// Waffle trots a little way behind you, or curls up in their own bed at home.
function dogPos(){
  if(!S.dog)return null;
  const bed=S.where==='home'&&S.home.items.find(i=>i.id==='dogbed');
  if(bed)return {x:bed.x,y:bed.y-3,left:true,sit:true};
  const at=trail[Math.max(0,trail.length-C.dogLag)]||{x:P.x,y:P.y,left:P.left};
  return {x:at.x+(at.left?24:-5),y:at.y,left:at.left,sit:!P.go&&P.ground};
}
function dogDraw(){
  const d=dogPos();if(d)put(d.sit?'dogsit':'dog'+Math.floor(T*9)%2,near01(d.x-7,40),d.y,d.left);
}
function catDraw(){
  dogDraw();
  const c=catPos();if(!c)return;
  put(c.sit?'catsit':'cat'+Math.floor(T*8)%2,near01(c.x-6,40),c.y,c.left);
}
function heartsDraw(){
  for(const h of hearts){const k=h.t/C.heartSecs;g.globalAlpha=1-k;put('heart',near01(h.x-3,20),h.y-10-k*18);g.globalAlpha=1}
}

/* ---------- market and weather ---------- */
function marketDraw(){if(marketDay())marketAt.forEach((x,i)=>put('stall'+i%2,near01(x-15,60),C.ground-2))}
function umbrella(x,base,c){
  x=Math.round(x);const y=Math.round(base)-30;
  g.fillStyle=c;g.fillRect(x+6,y,6,1);g.fillRect(x+3,y+1,12,2);g.fillRect(x+1,y+3,16,2);
  g.fillStyle='#1d1a2e';g.fillRect(x+9,y+5,1,9);for(let i=1;i<17;i+=4)g.fillRect(x+i,y+5,1,1);
}
const UMBRELLAS=['#c8313c','#2f5fa8','#ffd24a','#3f7e55','#8a4a78'];
function weatherDraw(){
  const w=S.weather,H=C.viewH;
  if(w==='rain'){
    g.fillStyle='#141238';g.globalAlpha=.12;g.fillRect(0,0,VW,H);
    g.fillStyle='#cfe0ff';g.globalAlpha=.55;
    for(let i=0;i<C.rainDrops;i++){const x=mod(i*97-T*40-cam,VW),y=mod(i*53+T*(230+i%5*14),H);g.fillRect(Math.round(x),Math.round(y),1,4)}
  }else if(w==='snow'){
    g.fillStyle='#ffffff';
    for(let i=0;i<C.snowFlakes;i++){const x=mod(i*89+Math.sin(T+i)*9-cam,VW),y=mod(i*47+T*(16+i%4*6),H),s=i%3?1:2;g.fillRect(Math.round(x),Math.round(y),s,s)}
  }else if(w==='fog'){
    g.fillStyle='#dfe4ee';
    for(let i=0;i<6;i++){g.globalAlpha=C.fogAlpha*(i+1)/6;g.fillRect(0,110+i*14,VW,14)}
    g.globalAlpha=C.fogAlpha;g.fillRect(0,194,VW,H-194);
  }else if(w==='sun'){g.fillStyle='#ffb24a';g.globalAlpha=.09;g.fillRect(0,0,VW,H)}
  g.globalAlpha=1;
}
function snowCaps(){
  if(S.weather!=='snow')return;
  g.fillStyle='#f4f8ff';
  for(const p of platforms)for(let x=near01(p.x0,p.x1-p.x0);x<VW;x+=C.town){g.fillRect(Math.round(x),p.y-1,p.x1-p.x0,2)}
  g.globalAlpha=.8;g.fillRect(0,C.ground,VW,1);g.globalAlpha=1;
}

/* ---------- hats ---------- */
function hatDraw(px,y,left){
  if(!S.hat)return;
  const bob=P.ground&&P.go&&Math.floor(P.dist/C.stride)%3===0?1:0,w=ATLAS.sprites['hat_'+S.hat][2];
  put('hat_'+S.hat,px+(left?8:10)-Math.floor(w/2),y-24+bob+3,left);
}
const hatOpen=h=>String(h.prize)!=='true'||S.won;
function wearHat(h){
  if(!S.hats.includes(h.id)){
    if(!hatOpen(h)||S.money<h.cost)return;
    S.money-=h.cost;S.hats.push(h.id);beep('pick');
  }
  S.hat=S.hat===h.id?'':h.id;save();
}

/* ---------- tap to walk ---------- */
// Turns a touch on the picture into a place in the world.
function spot(e){
  const p=pointer(e),x=cam+p.sx;
  return {x:away()?x:mod(x,C.town),y:p.y};
}
function tap(e){
  if(S.panel)return;
  if(S.trip){S.trip=null;return}
  if(S.talk)return advance();
  if(S.deco)return decoDown(e);
  const p=spot(e),onStreet=p.y>C.ground-44&&p.y<C.ground+14;
  const list=[...(away()?[]:Object.values(actors).filter(shown)),...things()];
  let who=onStreet&&list.filter(a=>Math.abs(gap(a.x,p.x))<C.tapReach)
    .sort((a,b)=>Math.abs(gap(a.x,p.x))-Math.abs(gap(b.x,p.x)))[0];
  if(S.where==='home'&&!who?.person){const n=itemAt(p.x,p.y);if(n>=0)who=list.find(t=>t.id==='item'+n)||who}
  const c=catFriend()&&catPos();
  if(c&&Math.abs(gap(c.x,p.x))<10&&Math.abs(c.y-6-p.y)<12)return love(c.x,c.y);
  const d=dogPos();
  if(d&&!who&&Math.abs(gap(d.x,p.x))<10&&Math.abs(d.y-6-p.y)<12)return love(d.x,d.y);
  const x=who?who.x:p.x;
  S.goto={x:away()?Math.max(8,Math.min(roomWidth()-8,x)):x,who:who?who.id:null};
}
// Which way to walk to get to the tapped place; talks or uses on arrival.
function steer(){
  const t=S.goto;if(!t)return 0;
  const dx=gap(t.x,P.x+9);
  if(Math.abs(dx)>C.tapStop)return Math.sign(dx);
  if(P.ground){
    S.goto=null;
    if(t.who&&P.y>C.ground-8){const th=things().find(i=>i.id===t.who);if(th)th.act();else interact();hud()}
  }
  return 0;
}
function gotoDraw(){
  if(!S.goto||S.goto.who)return;
  const x=Math.round(near01(S.goto.x-3,20)),y=C.ground+2+Math.round(Math.sin(T*8));
  g.fillStyle='#ffd24a';for(let i=0;i<3;i++)g.fillRect(x+i,y+i,7-i*2,1);
}
