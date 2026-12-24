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
  if(t.kind==='chat')return fill(TXT.chatRow,{name:a});
  return fill(TXT[{errand:'errandRow',shift:'shiftRow',move:'moveRow'}[t.kind]]||'{title}',{name:a,title:t.title});
}
// One thing you could do today, as a button you can tick and untick.
function taskButton(t,cls,...kids){
  const b=button('',()=>{t.picked=!t.picked;save();showBoard();hud()},cls+(t.picked?' on':'')+(t.done?' done':''));
  b.disabled=t.done||(S.job&&S.job.task===t)||(!t.picked&&spent()+t.cost>daylight())||t.kind==='petition';
  b.setAttribute('aria-pressed',t.picked);b.dataset.task=t.id;b.append(...kids);return b;
}
const price=t=>t.done?TXT.done:t.cost?fill(TXT.cost,{n:t.cost}):TXT.free;
function showBoard(){
  const planning=S.phase==='morning',body=[];
  body.push(el('p','sky',fill(TXT.forecast,{text:weather().text})));
  if(marketDay())body.push(el('p','news',TXT.market));
  if(restBonus())body.push(el('p','sky',TXT.rested));
  if(S.move){const m=moves.find(m=>m.type===S.move.type);body.push(el('p','news',fill(TXT.flatleyNews,{text:fill(m.news,{shop:shopBy(S.move.shop).name})})))}
  body.push(meter());
  for(const t of S.plan.filter(t=>['petition','move','drone'].includes(t.kind)))
    body.push(taskButton(t,'row'+(t.kind==='move'?' warn':''),el('span','mark',t.picked?'✓':''),el('span','what',rowText(t)),
      el('small',null,[price(t),...(t.shop?[fill(TXT.shopStock,{shop:shopBy(t.shop).name,pips:pips(t.shop)})]:[])].join(' · '))));
  const grid=el('div','grid');
  for(const s of shops){
    const card=el('div','card shop'),words=el('div');
    const bonus=(weather().shops.includes(s.id)?weather().bonus:0)+(marketDay()?M.marketBonus:0);
    words.append(el('b',null,s.name+(bonus?' +£'+bonus:'')),el('small','pips',[pips(s.id),fans(s.id)].filter(Boolean).join(' · ')));
    const acts=el('div','acts');
    for(const t of S.plan.filter(t=>t.shop===s.id&&(t.kind==='errand'||t.kind==='shift'))){
      const b=taskButton(t,'pick',el('span',null,(t.picked?'✓ ':'')+fill(TXT[t.kind+'Button'],{n:t.cost})),el('small',null,t.done?TXT.done:t.title));
      acts.append(b);
    }
    card.append(words,acts);grid.append(card);
  }
  const folk=el('div','grid people');
  for(const t of S.plan.filter(t=>t.kind==='chat')){
    const story=stories.find(s=>s.who===t.actor);
    folk.append(taskButton(t,'pick',el('span',null,(t.picked?'✓ ':'')+actors[t.actor].name),el('small','hearts',heartsFor(chapters(t.actor),story.chapters.length)+' · '+price(t))));
  }
  body.push(el('h3',null,TXT.shopsHead),grid,el('h3',null,TXT.people),folk);
  const foot=el('div','foot'),acts=el('div','acts');
  if(planning)acts.append(button(TXT.start,startDay,'go'));
  else acts.append(button(TXT.back,closePanel,'go'),button(TXT.closeUp,()=>{S.job=null;closePanel();evening()}));
  acts.append(button(TXT.book,()=>overlay(showBook)),button(TXT.menu,()=>overlay(showMenu)));
  foot.append(el('p','light',fill(TXT.daylight,{used:spent(),total:daylight()})),acts);
  body.push(foot);
  openPanel('board',head(),...body);
}
function showEvening(){
  const r=S.report,body=[];
  if(r.weekOne)body.push(el('p',null,TXT.weekOne));
  if(r.market)body.push(el('p','news',TXT.market));
  if(r.cat)body.push(el('p','news',fill(TXT.catPresent,{name:catName,n:r.cat})));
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
  const foot=el('div','foot'),acts=el('div','acts');
  acts.append(button(r.weekOne?TXT.startWeek:TXT.nextDay,nextDay,'go'),button(TXT.book,()=>overlay(showBook)),button(TXT.menu,()=>overlay(showMenu)));
  foot.append(acts);body.push(foot);
  openPanel('evening',r.weekOne?TXT.weekOneTitle:TXT.eveningTitle+' · '+dayName(),...body);
}
