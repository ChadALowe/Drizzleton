// The managed days: the morning list, takings, upgrades, regulars, Flatley and the vote.
const shopBy=id=>shops.find(s=>s.id===id);
const owns=id=>S.owned.includes(id);
const bought=()=>upgrades.filter(u=>owns(u.id));
const total=k=>bought().reduce((n,u)=>n+(u[k]||0),0);
const daylight=()=>M.daylight+total('daylight')+restBonus();
const spent=()=>S.plan.filter(t=>t.picked).reduce((n,t)=>n+t.cost,0);
const stockOf=id=>S.stock[id]??M.startStock;
const addStock=(id,n)=>S.stock[id]=Math.max(0,Math.min(M.maxStock,stockOf(id)+n));
const weekNo=()=>Math.floor((S.day-1)/M.weekLength)+2;
const weekDay=()=>(S.day-1)%M.weekLength;
const dayName=()=>TXT.days.split(',')[weekDay()];
// Days until the vote. If it was missed, it's the coming Friday.
const daysToVote=()=>{const d=(M.voteWeek-1)*M.weekLength-S.day+S.delay;return d>=0?d:M.weekLength-1-weekDay()};
const voteToday=()=>!S.won&&daysToVote()===0&&weekDay()===M.weekLength-1;

// A neighbour's favourite shop: the one they've been sent to most.
function favourite(n){
  const f=Object.entries(S.affinity[n]||{}).filter(([,v])=>v>=M.regularAt).sort((a,b)=>b[1]-a[1])[0];
  return f&&f[0];
}
const regulars=shop=>neighbours.filter(n=>favourite(n)===shop);
function like(n,shop,by){
  const before=favourite(n),a=S.affinity[n]||(S.affinity[n]={});a[shop]=(a[shop]||0)+by;
  if(favourite(n)!==before&&favourite(n)===shop){award('regular');toast(fill(TXT.newRegular,{name:actors[n].name,shop:shopBy(shop).name}))}
  place();
}
// Regulars stand outside the shop they've taken to.
function place(){
  for(const n of neighbours)actors[n].x=actors[n].home;
  for(const s of shops)regulars(s.id).slice(0,s.slots.length).forEach((n,i)=>actors[n].x=s.slots[i]);
}

const task=o=>({picked:false,done:false,...o});
function todaysTasks(){
  const out=[];
  if(voteToday())out.push(task({id:'petition',kind:'petition',actor:petition.owner,cost:0,picked:true,title:petition.title}));
  if(S.move){
    const m=moves.find(m=>m.type===S.move.type),shop=shopBy(S.move.shop);
    out.push(task({id:'move',kind:'move',actor:m.type==='offer'?shop.owner:'bev',shop:shop.id,cost:m.type==='offer'?M.offerCost:M.answerCost,title:fill(m.title,{shop:shop.name})}));
  }
  if(!S.won&&!S.droneDone&&S.day>=M.droneDay)out.push(task({id:'drone',kind:'drone',actor:drone.owner,cost:M.errandCost,title:drone.title}));
  shops.forEach((s,i)=>{
    const mine=errands.map((e,n)=>[e,n]).filter(([e])=>e.shop===s.id),[e,n]=mine[(S.day+i)%mine.length];
    out.push(task({id:'errand-'+s.id,kind:'errand',actor:s.owner,shop:s.id,errand:n,cost:M.errandCost,title:e.title}));
  });
  for(const h of shifts){const s=shopBy(h.shop);out.push(task({id:'shift-'+s.id,kind:'shift',actor:s.owner,shop:s.id,cost:M.shiftCost,title:h.title}))}
  // Neighbours with more to tell come first.
  const told=shuffle(neighbours).sort((a,b)=>(chapters(a)>=M.chapters)-(chapters(b)>=M.chapters));
  for(const n of told.slice(0,M.chats+(perk('crowd')?.chats||0)))out.push(task({id:'chat-'+n,kind:'chat',actor:n,cost:M.chatCost}));
  return out;
}
function startWeekTwo(){
  S.day=1;S.phase='morning';S.report=null;S.job=null;closePanel();
  say(one('weektwo').getAttribute('who'),lines(one('weektwo')),morning);save();
}
function morning(){S.phase='morning';S.weather=pickWeather();S.cat.found=0;newCatSpot();S.plan=todaysTasks();S.report=null;place();save();showBoard()}
function startDay(){S.phase='day';S.goto=null;closePanel();save();hud()}

function doTask(t){
  const who=t.actor,shop=t.shop&&shopBy(t.shop);
  const go=j=>say(who,j.offer,()=>start(j,t));
  if(t.kind==='errand')return go(build({...errands[t.errand],owner:who}));
  if(t.kind==='drone')return go(build(drone));
  if(t.kind==='petition'){
    const others=Object.values(actors).filter(a=>a.id!==who&&a.id!==devId);
    return go({...petition,visits:others.map(a=>({actor:a.id,line:rand(petition.says)}))});
  }
  if(t.kind==='chat'){
    const picks=shuffle(shops).slice(0,3);
    const ask=()=>say(who,[rand(lines(one('chats > ask')))],null,picks.map(s=>({label:s.name,pick:()=>{
      like(who,s.id,M.chatAffinity);say(who,[fill(TXT.thanks,{shop:s.name})],()=>finishTask(t))}})));
    const story=stories.find(s=>s.who===who),n=chapters(who);
    if(n>=story.chapters.length)return ask();
    return say(who,story.chapters[n],()=>{S.story[who]=n+1;if(n+1===story.chapters.length)keepsake(who,story);save();ask()});
  }
  if(t.kind==='shift'){const h=shifts.find(h=>h.shop===t.shop);return say(who,h.say,()=>openGame(shop.game,pay=>{S.money+=pay;addStock(shop.id,M.shiftStock);finishTask(t)}))}
  const m=moves.find(m=>m.type===S.move.type);
  if(m.type==='offer'){
    const answer=(stock,cost)=>()=>{S.money-=cost;addStock(shop.id,stock);say(who,m.done,()=>finishTask(t))};
    const picks=[{label:TXT.cheer,pick:answer(M.cheerStock,0)}];
    if(S.money>=M.giftCost)picks.push({label:fill(TXT.gift,{cost:M.giftCost}),pick:answer(M.giftStock,M.giftCost)});
    return say(who,m.offer,null,picks);
  }
  const j=build({...m,owner:who,title:t.title,type:m.type==='notice'?'collect':'visit'},m.type==='notice'?{near:actors[shop.owner].home}:{});
  return go(j);
}
function finishTask(t){
  t.done=true;beep('open');burst(C.burst,actors[t.actor].x,130);
  if(t.kind==='errand'){
    addStock(t.shop,M.errandStock);S.money+=M.tip;
    for(const n of t.visited||[])if(neighbours.includes(n))like(n,t.shop,M.errandAffinity);
  }
  if(t.kind==='move')S.move=null;
  if(t.kind==='drone')S.droneDone=true;
  if(!waiting().length)S.evening=M.eveningDelay;
  save();hud();
}

function keepsake(who,story){
  award('story');if(finished().length===stories.length)award('allstories');
  toast(fill(TXT.story,{name:actors[who].name,what:story.keepsake}));
}
// What one shop takes today.
function takings(shop){
  const m=S.move;
  if(m&&m.shop===shop&&m.type==='notice')return 0;
  const each=M.perRegular+total('perRegular');
  let n=M.base+M.perStock*stockOf(shop)+each*regulars(shop).length+bought().filter(u=>u.shop===shop).reduce((a,u)=>a+u.bonus,0);
  if(weather().shops.includes(shop))n+=weather().bonus;
  if(marketDay())n+=M.marketBonus;
  if(m&&m.shop===shop&&m.type==='rumour')n=Math.round(n*M.rumourCut);
  return n;
}
function support(){
  return M.supportRegular*neighbours.filter(favourite).length+M.supportStock*shops.reduce((n,s)=>n+stockOf(s.id),0)
    +M.supportUpgrade*S.owned.length+total('support')+(S.droneDone?M.supportDrone:0)+M.supportStory*finished().length;
}
// Flatley goes after whichever shop is doing best.
function nextMove(){
  if(S.won||S.move||S.day<M.moveFrom||S.day%M.moveEvery)return null;
  const best=Math.max(...shops.map(s=>regulars(s.id).length));
  const shop=rand(shops.filter(s=>regulars(s.id).length===best)).id;
  const m=moves[S.moveCount++%moves.length];
  return {type:m.type,shop,age:0};
}
function ageMove(){
  const m=S.move;if(!m||m.type==='notice'||++m.age<M.moveLasts)return;
  // Left alone, it does some harm and then blows over.
  if(m.type==='offer')addStock(m.shop,-M.maxStock);
  else{const n=regulars(m.shop)[0];if(n)delete S.affinity[n][m.shop]}
  S.move=null;
}
function evening(){
  S.evening=0;S.job=null;S.deco=null;S.fish=null;S.trip=null;S.goto=null;
  if(S.phase==='story'){S.report={weekOne:true,shops:shops.map(s=>[s.id,takings(s.id)]),street:total('street'),gift:M.openingGift}}
  else{
    const rows=shops.map(s=>[s.id,takings(s.id)]);
    const r={shops:rows,street:total('street'),news:null,vote:null,market:marketDay(),cat:catFriend()?M.catGift:0};
    if(!S.plan.some(t=>t.kind==='petition'&&!t.done)&&S.plan.some(t=>t.kind==='petition')){
      if(support()>=M.supportNeeded){S.won=true;S.move=null;S.money+=M.wonBonus;r.vote='won';S.party=C.partySecs;award('vote')}
      else{S.delay+=M.weekLength;r.vote='lost'}
    }
    for(const s of shops)addStock(s.id,-M.decay);
    ageMove();
    const m=nextMove();
    if(m){S.move=m;r.news=fill(moves.find(x=>x.type===m.type).news,{shop:shopBy(m.shop).name})}
    S.report=r;
  }
  S.money+=S.report.shops.reduce((n,[,v])=>n+v,0)+S.report.street+(S.report.gift||0)+(S.report.cat||0);
  if(S.report.weekOne)award('open');
  S.phase='evening';place();save();showEvening();beep('open');
}
function nextDay(){
  if(S.report.weekOne)return startWeekTwo();
  if(S.report.vote==='won')burst(C.confetti,P.x,20);
  S.day++;closePanel();
  // Day trippers are home by morning.
  if(away()&&S.where!=='home')goTown();
  morning();
}
function buy(u){
  if(owns(u.id)||S.money<u.cost)return;
  S.money-=u.cost;S.owned.push(u.id);beep('pick');if(upgrades.every(x=>owns(x.id)))award('upgrades');save();showEvening();hud();
}
