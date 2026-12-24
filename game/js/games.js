// The shop games. Each reports what you earned; none can be failed.
// Frying and sorting are here; the other four are in games2.js.
function openGame(kind,done){
  const game=S.game={kind,done,pay:0,perfect:true};
  GAMES[kind](game);
}
function endGame(){
  const game=S.game;S.game=null;closePanel();game.done(game.pay);
}
function finishCard(game){
  game.over=true;
  const body=[];
  if(game.perfect){game.pay+=M.perfectBonus;award('perfect');body.push(el('p','news',fill(TXT.perfect,{n:M.perfectBonus})))}
  body.push(el('p','fund',fill(TXT.gamePay,{n:game.pay})),button(TXT.gameDone,endGame,'go'));
  openPanel('game',TXT[game.kind+'Title'],...body);
}

/* ---------- frying ---------- */
const KINDS=['fish','chips'];
function order(){
  const o={};
  do{for(const k of KINDS)o[k]=Math.floor(Math.random()*(FRY['max'+k[0].toUpperCase()+k.slice(1)]+1))}while(!KINDS.some(k=>o[k]));
  return {want:o,left:{...o},wait:0,burnt:false};
}
function fryStart(game){
  const n=FRY.baskets+total('baskets');
  Object.assign(game,{baskets:Array.from({length:n},()=>({kind:null,t:0})),served:0,order:order(),pause:0});
  const who=el('p','order'),bar=el('div','bar'),fill_=el('i'),count=el('p','light'),msg=el('p','msg'),row=el('div','baskets');
  bar.append(fill_);
  game.ui={who,bar:fill_,count,msg,baskets:game.baskets.map((b,i)=>{
    const box=el('div','basket'),pic=el('div','pic'),label=el('span'),meter=el('div','bar'),m=el('i'),acts=el('div','acts');
    meter.append(m);
    const drops=KINDS.map(k=>button(TXT['drop'+k[0].toUpperCase()+k.slice(1)],()=>{drop(i,k);fryDraw(game)}));
    const lift=button('',()=>{liftBasket(i);if(S.game===game&&!game.over)fryDraw(game)},'lift');
    acts.append(...drops,lift);box.append(pic,label,meter,acts);row.append(box);
    return {box,pic,label,m,drops,lift,shown:null};
  })};
  openPanel('game',TXT.fryTitle,el('p',null,TXT.fryHelp),count,who,bar,row,msg);fryDraw(game);
}
const stage=b=>!b.kind?'empty':b.t<FRY[b.kind+'Secs']?'cooking':b.t<FRY[b.kind+'Secs']+FRY.goldenSecs?'golden':'burnt';
function drop(i,kind){const b=S.game.baskets[i];if(!b.kind){b.kind=kind;b.t=0;beep('talk')}}
function liftBasket(i){
  const game=S.game,b=game.baskets[i],s=stage(b);
  if(s==='empty')return;
  if(s==='cooking'){game.ui.msg.textContent=TXT.notYet;return}
  const kind=b.kind;b.kind=null;b.t=0;
  if(s==='burnt'){if(game.order)game.order.burnt=true;game.perfect=false;beep('fail');return}
  const o=game.order;
  if(!o||!o.left[kind]){game.ui.msg.textContent=TXT.notWanted;beep('fail');return}
  o.left[kind]--;game.pay+=FRY.pay;beep('pick');game.ui.msg.textContent='';
  if(!KINDS.some(k=>o.left[k])){
    if(!o.burnt&&o.wait<=FRY.patience){game.pay+=FRY.tip;game.ui.msg.textContent=TXT.tip;beep('open')}else game.perfect=false;
    game.served++;game.order=null;game.pause=FRY.gap;
    if(game.served>=FRY.customers)finishCard(game);
  }
}
function fryDraw(game){
  const u=game.ui,o=game.order;
  u.count.textContent=fill(TXT.served,{n:game.served,total:FRY.customers})+' · £'+game.pay;
  u.who.textContent=o?fill(TXT.order,{want:KINDS.filter(k=>o.left[k]).map(k=>o.left[k]+' '+TXT[k]).join(', ')}):'…';
  u.bar.style.width=(o?Math.max(0,100-100*o.wait/FRY.patience):0)+'%';
  game.baskets.forEach((b,i)=>{
    const v=u.baskets[i],s=stage(b),look=!b.kind?'basket':b.kind+'_'+({cooking:'raw',golden:'gold',burnt:'burnt'})[s];
    if(v.shown!==look){v.shown=look;v.pic.replaceChildren(icon(look,3))}
    v.box.className='basket '+s;v.label.textContent=b.kind?TXT[b.kind]:TXT.empty;
    const to=b.kind?FRY[b.kind+'Secs']:1;
    v.m.style.width=(!b.kind?0:s==='cooking'?100*b.t/to:s==='golden'?100-100*(b.t-to)/FRY.goldenSecs:100)+'%';
    for(const d of v.drops)d.hidden=!!b.kind;
    v.lift.hidden=!b.kind;v.lift.textContent=s==='cooking'?TXT.cooking:TXT[s];
  });
}

/* ---------- sorting ---------- */
function sortStart(game){
  const rule=rand(SORT.rules),queue=[];
  while(queue.length<SORT.count)queue.push(...shuffle(SORT.items));
  Object.assign(game,{rule,queue:queue.slice(0,SORT.count).map(i=>({...i,bad:!i.treasure&&Math.random()<SORT.badChance})),at:0,streak:0,msg:''});
  for(const i of game.queue)i.note=rand(i.bad?SORT.bad:SORT.good);
  sortDraw(game);
}
// Broken things are binned; then today's rule; then the usual place.
function rightBin(i,rule){
  if(i.bad)return 'bin';
  if(rule.bin&&((rule.colour&&i.colour===rule.colour)||(rule.kind&&i.kind===rule.kind)))return rule.bin;
  return i.bin;
}
function sortInto(bin){
  const game=S.game,i=game.queue[game.at],right=rightBin(i,game.rule);
  if(bin===right){
    game.pay+=SORT.pay+(String(i.treasure)==='true'?SORT.treasurePay:0);game.streak++;game.msg=TXT.right;beep('pick');
    if(game.streak%SORT.streakEvery===0){game.pay+=SORT.streakPay;game.msg=fill(TXT.streak,{n:game.streak});beep('open')}
  }else{game.perfect=false;game.streak=0;game.msg=fill(TXT.wrong,{bin:SORT[right]});beep('fail')}
  if(++game.at>=game.queue.length)finishCard(game);else sortDraw(game);
}
function sortDraw(game){
  const i=game.queue[game.at],shelf=el('div','bins'),show=el('div','thing'+(i.bad?' bad':''));
  show.append(icon(i.sprite,6));
  shelf.append(...SORT.bins.map(b=>button(SORT[b],()=>sortInto(b))));
  openPanel('game',TXT.sortTitle,el('p',null,TXT.sortHelp),el('p','news',game.rule.text),
    el('p','light',fill(TXT.item,{n:game.at+1,total:game.queue.length})+' · £'+game.pay),show,el('p','order',i.name+'. '+i.note),shelf,el('p','msg',game.msg));
}
const GAMES={fry:fryStart,sort:sortStart};
function stepGame(dt){
  const game=S.game;if(!game||game.over||game.kind!=='fry')return;
  for(const b of game.baskets)if(b.kind)b.t+=dt;
  if(game.order)game.order.wait+=dt;else if((game.pause-=dt)<=0)game.order=order();
  fryDraw(game);
}
