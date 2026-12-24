// The full-screen boards: the morning list and the evening takings.
function openPanel(kind,title,...body){
  S.panel=kind;key.left=key.right=0;
  const p=$('panel');p.hidden=false;const top=p.dataset.kind===kind?p.scrollTop:0;p.dataset.kind=kind;
  p.replaceChildren(el('h2',null,title),...body);p.scrollTop=top;
}
function closePanel(){S.panel=null;$('panel').hidden=true;$('panel').dataset.kind=''}
function icon(name,scale){
  const s=spr[name][0],c=el('canvas','icon');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);
  c.style.width=s.width*scale+'px';c.style.height=s.height*scale+'px';return c;
}
const pips=shop=>'●'.repeat(stockOf(shop))+'○'.repeat(M.maxStock-stockOf(shop));
const fans=shop=>{const n=regulars(shop).length;return n===0?'':n===1?TXT.regular1:fill(TXT.regulars,{n})};
const head=()=>S.day?fill(TXT.morningTitle,{day:dayName(),week:weekNo()}):'';
function meter(){
  const box=el('div','meter'),bar=el('div','bar'),in_=el('i');
  in_.style.width=Math.min(100,100*support()/M.supportNeeded)+'%';bar.append(in_);
  const d=daysToVote();
  box.append(el('p',null,S.won?TXT.supportWon:fill(TXT.support,{n:support(),need:M.supportNeeded})+' · '+(d>0?fill(TXT.voteIn,{n:d}):TXT.voteToday)),bar);
  return box;
}
function rowText(t){
  const a=actors[t.actor].name;
  return fill(TXT[{errand:'errandRow',shift:'shiftRow',chat:'chatRow',move:'moveRow'}[t.kind]]||'{title}',{name:a,title:t.title});
}
function showBoard(){
  const planning=S.phase==='morning';
  const rows=S.plan.map(t=>{
    const full=!t.picked&&spent()+t.cost>daylight(),busy=S.job&&S.job.task===t;
    const b=button('',()=>{t.picked=!t.picked;save();showBoard();hud()},'row'+(t.picked?' on':'')+(t.done?' done':'')+(t.kind==='move'?' warn':''));
    b.disabled=t.done||busy||full||t.kind==='petition';b.setAttribute('aria-pressed',t.picked);
    const sub=[t.done?TXT.done:t.cost?fill(TXT.cost,{n:t.cost}):TXT.free];
    if(t.shop)sub.push(fill(TXT.shopStock,{shop:shopBy(t.shop).name,pips:pips(t.shop)}),...(fans(t.shop)?[fans(t.shop)]:[]));
    b.append(el('span','mark',t.picked?'✓':''),el('span','what',rowText(t)),el('small',null,sub.join(' · ')));
    return b;
  });
  const body=[];
  if(S.move){const m=moves.find(m=>m.type===S.move.type);body.push(el('p','news',fill(TXT.flatleyNews,{text:fill(m.news,{shop:shopBy(S.move.shop).name})})))}
  body.push(meter(),el('p','light',fill(TXT.daylight,{used:spent(),total:daylight()})),...rows);
  const foot=el('div','foot');
  if(planning)foot.append(button(TXT.start,startDay,'go'));
  else foot.append(button(TXT.back,closePanel,'go'),button(TXT.closeUp,()=>{S.job=null;closePanel();evening()}));
  body.push(foot);
  openPanel('board',head(),...body);
}
function showEvening(){
  const r=S.report,body=[];
  if(r.weekOne)body.push(el('p',null,TXT.weekOne));
  if(r.vote)body.push(el('p','news',r.vote==='won'?TXT.voteWon:TXT.voteLost));
  if(r.news)body.push(el('p','news',fill(TXT.flatleyNews,{text:r.news})));
  const sum=el('ul','takings');
  for(const [id,n] of r.shops){
    const li=el('li',null,fill(TXT.shopTake,{shop:shopBy(id).name,n}));
    const note=S.move&&S.move.shop===id?TXT[{notice:'shut',rumour:'rumoured'}[S.move.type]]:stockOf(id)<=M.quietAt?TXT.quiet:fans(id);
    if(note)li.append(el('small',null,' '+note));sum.append(li);
  }
  if(r.street)sum.append(el('li',null,fill(TXT.extra,{n:r.street})));
  if(r.gift)sum.append(el('li',null,fill(TXT.whipRound,{n:r.gift})));
  body.push(el('h3',null,TXT.takings),sum,el('p','fund',fill(TXT.fund,{money:S.money})));
  if(!r.weekOne)body.push(meter());
  body.push(el('h3',null,TXT.upgradesTitle));
  for(const u of upgrades){
    const row=el('div','up'+(owns(u.id)?' on':'')),words=el('div');
    words.append(el('b',null,u.name),el('small',null,u.text));
    const b=owns(u.id)?el('span','have',TXT.owned):button(fill(TXT.buy,{cost:u.cost}),()=>buy(u));
    if(b.tagName==='BUTTON')b.disabled=S.money<u.cost;
    row.append(words,b);body.push(row);
  }
  const foot=el('div','foot');foot.append(button(r.weekOne?TXT.startWeek:TXT.nextDay,nextDay,'go'));body.push(foot);
  openPanel('evening',r.weekOne?TXT.weekOneTitle:TXT.eveningTitle+' · '+dayName(),...body);
}
