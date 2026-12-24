// Christmas on the High Street, between the dates in game.xml: lights, a tree, carols and presents.
const today=()=>{const d=new Date();return [d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
// Whether today falls in a from/to range from game.xml, which may run over the new year.
const between=({from,to})=>{const d=today();return from<=to?d>=from&&d<=to:d>=from||d<=to};
const festive=()=>between(FEST);
const presentWaiting=()=>S.present!==new Date().toDateString();
function openPresent(){
  if(!presentWaiting())return toast(TXT.presentHad);
  // Everything special comes out first, then it's cards with money in.
  const list=FEST.presents,gifts=list.filter(p=>!p.money),money=list.filter(p=>p.money);
  const p=S.presents<gifts.length?gifts[S.presents]:money[(S.presents-gifts.length)%money.length];
  S.present=new Date().toDateString();S.presents++;
  if(p.money){S.money+=p.money;toast(fill(TXT.presentMoney,{n:p.money}))}
  else if(p.hat){S.hats.push(p.hat);S.hat=p.hat;toast(fill(TXT.presentThing,{name:hats.find(h=>h.id===p.hat).name}))}
  else{S.home.stash[p.item]=(S.home.stash[p.item]||0)+1;toast(fill(TXT.presentThing,{name:item(p.item).name}))}
  burst(C.burst,FEST.tree,140);award('christmas');beep('open');save();hud();
}
// The tree and the carol singers, behind everyone walking past.
function festiveTown(){
  if(!festive())return;
  const x=near01(FEST.tree-22,60);
  put('xmastree',x,C.ground);
  const bulbs=[[21,14],[15,24],[27,27],[11,36],[22,39],[32,38],[9,49],[18,52],[29,50],[36,53],[14,61],[25,63],[33,62]];
  bulbs.forEach(([bx,by],i)=>rect(Math.round(x)+bx,C.ground-72+by,2,2,FEST.colours[(i+Math.floor(T*2))%FEST.colours.length]));
  if(S.intro&&presentWaiting())put('present',x+27,C.ground);
  FEST.singers.forEach((s,i)=>{
    put(s.sprite,near01(s.x-9,30),C.ground,s.x>FEST.tree);
    const k=(T*.5+i/FEST.singers.length)%1,nx=Math.round(near01(s.x-2,20)+Math.sin(T*3+i*2)*3),ny=Math.round(C.ground-28-k*16);
    g.globalAlpha=1-k;rect(nx+2,ny,1,6,'#fff4d8');rect(nx,ny+5,3,2,'#fff4d8');rect(nx+3,ny,2,2,'#fff4d8');g.globalAlpha=1;
  });
}
// Strings of bulbs the length of the street, drawn after dark falls so they glow.
function festiveLights(){
  if(!festive())return;
  const span=FEST.span,colours=FEST.colours;
  for(let from=0;from<C.town;from+=span){
    const sx=near01(from,span);if(sx>VW||sx+span<0)continue;
    for(let i=0;i<span;i+=8){
      const y=FEST.lightY+Math.round(Math.sin(Math.PI*i/span)*FEST.droop),x=Math.round(sx)+i;
      rect(x,y-1,8,1,'#2a2236');
      const c=colours[(i/8+from/span)%colours.length|0];
      g.globalAlpha=.3;rect(x-1,y,4,4,c);g.globalAlpha=Math.sin(T*3+from+i)>-.6?1:.45;rect(x,y+1,2,2,c);g.globalAlpha=1;
    }
  }
  if(S.weather==='clear'){
    g.fillStyle='#ffffff';
    for(let i=0;i<FEST.flakes;i++)g.fillRect(Math.round(mod(i*89+Math.sin(T+i)*9-cam,VW)),Math.round(mod(i*47+T*(12+i%4*5),C.viewH)),1,1);
  }
}
