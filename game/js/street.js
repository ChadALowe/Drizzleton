// What the fund buys, and how each shop looks from the pavement.
// Where a shop stands, from the shutter art: left edge, width and ground line.
const front=id=>{const [,,w,h,x]=ATLAS.closed[id];return {x,w,line:ATLAS.line}};
const span=(x,w,fn)=>{for(let X0=near01(x,w);X0<VW;X0+=C.town)fn(Math.round(X0))};
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const DRAW={
  planter:u=>u.at.forEach(x=>put('planter',near01(x,40),C.ground)),
  bench:u=>u.at.forEach(x=>put('bench',near01(x,40),C.ground-1)),
  tree:u=>u.at.forEach(x=>put('tree',near01(x,60),C.ground-2)),
  baskets:u=>u.shops.forEach(id=>{const s=front(id);for(const dx of [1,s.w-10])span(s.x+dx,12,X0=>g.drawImage(spr.basket_flowers[0],X0,s.line-27))}),
  awning:u=>{const s=front(u.shop),line=s.line-23;span(s.x,s.w,X0=>{
    for(let i=1;i<s.w-1;i++){const c=u.colours[Math.floor(i/4)%2];rect(X0+i,line,1,6,c);rect(X0+i,line,1,1,'#ffffff');if(i%4===1||i%4===2)rect(X0+i,line+6,1,2,c)}
    rect(X0+1,line+5,s.w-2,1,'#1d1a2e55')})},
  bunting:u=>{const [a,b]=u.at,line=ATLAS.line-50;for(let x=a;x<b;x+=9)span(x,12,X0=>{
    const sag=Math.round(Math.sin(((x-a)%54)/54*Math.PI)*4),c=['#c8313c','#f4efe8','#2f5fa8','#ffd24a'][Math.floor((x-a)/9)%4];
    rect(X0,line+sag,9,1,'#1d1a2e');rect(X0+2,line+sag+1,5,2,c);rect(X0+3,line+sag+3,3,2,c);rect(X0+4,line+sag+5,1,1,c)})},
  lights:u=>{for(let k=0;k<u.at.length;k+=2)for(let x=u.at[k];x<u.at[k+1];x+=7)span(x,10,X0=>{
    const line=ATLAS.line-50+Math.round(Math.sin(((x-u.at[k])%63)/63*Math.PI)*6);rect(X0,line,7,1,'#1d1a2e');
    const on=Math.floor(T*2+x)%3;rect(X0+2,line+1,2,2,on?'#ffe27a':'#ff9a5a');if(on){g.globalAlpha=.25;rect(X0,line,6,5,'#ffe27a');g.globalAlpha=1}})},
  steam:u=>u.at.forEach(x=>{for(let i=0;i<6;i++){const k=(T*.45+i/6)%1;span(x+Math.sin(T+i*2)*3*k,10,X0=>{g.globalAlpha=.5*(1-k);rect(X0,Math.round(ATLAS.line-88-k*26),3+Math.round(k*3),2+Math.round(k*3),'#f4efe8');g.globalAlpha=1})}}),
};
function upgradesDraw(){for(const u of bought())DRAW[u.kind](u)}
// Stock pips, and whatever is wrong, over each open shop.
function shopSigns(){
  if(S.phase==='story')return;
  for(const s of shops){
    const f=front(s.id),line=f.line-40,mid=f.x+Math.floor(f.w/2),n=M.maxStock;
    span(mid-n*3,n*6,X0=>{rect(X0-1,line-1,n*6+1,6,'#1d1a2e');for(let i=0;i<n;i++)rect(X0+i*6,line,5,4,i<stockOf(s.id)?'#9af07a':'#4a4a5e')});
    const trouble=S.move&&S.move.shop===s.id?S.move.type:null;
    if(trouble==='notice')for(const dx of [-14,6])span(mid+dx,10,X0=>g.drawImage(spr.notice[0],X0,f.line-18));
    else if(trouble||stockOf(s.id)<=M.quietAt)put(trouble?'bang':'zz',near01(mid-(trouble?4:6),20),line-3);
  }
}
// The light goes as the day's daylight is used up.
function nightfall(){
  if(S.phase!=='day'&&S.phase!=='evening')return;
  const used=S.plan.filter(t=>t.done).reduce((n,t)=>n+t.cost,0);
  g.globalAlpha=C.duskAlpha*(S.phase==='evening'?1:Math.min(1,used/daylight()));rect(0,0,VW,C.viewH,C.duskColour);g.globalAlpha=1;
}
