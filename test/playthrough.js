// Plays the game end to end in a real browser: week one, the managed weeks, every shop game,
// the vote, the house and the trips to the village, sea, city and abroad,
// parcels, Christmas, friends round, the bicycle, busking, Town of the Year,
// the map and cooking, then checks saves, controls, reachable places and takes pictures.
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','game'),OUT=path.join(__dirname,'..','build');
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(e?'':d)})});

// Helpers that live in the page. The game's own globals are used directly.
const helpers=()=>{
  window.skip=()=>{let n=0;while(S.talk&&!(S.talk.i===S.talk.list.length-1&&S.talk.choices)&&n++<30)advance()};
  window.wait=s=>{for(let i=0;i<s*30;i++)step(1/30)};
  window.at=(x,y)=>{P.x=x-9;P.y=y??C.ground;P.vy=0;P.ground=true;step(1/60)};
  window.walked=0;
  window.talkTo=a=>{skip();walked+=Math.abs(gap(actors[a].x,P.x+9));at(actors[a].x);skip();interact();skip()};
  window.settle=()=>{for(let i=0;i<12&&(S.talk||S.dev||S.evening>0);i++){skip();wait(1.5)}};
  // Jumps straight to each goal of the job in hand, then hands it in.
  window.finishJob=()=>{const q=S.job;if(!q)return;const j=q.j;
    if(j.type==='collect')for(const i of j.items){walked+=Math.abs(gap(i.x,P.x+9));at(i.x,i.y);skip()}
    if(j.type==='chase')for(let n=0;n<60&&S.job&&!S.job.caught;n++){const k=S.job;if(!k.flee){const p=j.perches[k.at];at(p.x,p.y)}else wait(2.2)}
    for(const v of j.visits)if(S.job)talkTo(v.actor);
    if(S.job)talkTo(j.owner);skip()};
  window.story=id=>{const j=jobs.find(j=>j.id===id);talkTo(j.owner);if(S.job?.j.id!==id)return 'not started';finishJob();settle();return has(id)?'ok':'FAILED'};
  // A perfect (or useless) shift in either shop game.
  window.playGame=(good=true)=>{const game=S.game;if(!game)return;
    if(game.kind==='fry'){for(let f=0;f<30*400&&!game.over;f++){
        const o=game.order;
        if(o)game.baskets.forEach((b,i)=>{
          const need=k=>o.left[k]-game.baskets.filter(x=>x.kind===k).length;
          if(!b.kind){const k=['fish','chips'].find(k=>need(k)>0);if(k)drop(i,k)}
          else if(stage(b)==='golden'&&game.order&&game.order.left[b.kind])liftBasket(i);
          else if(stage(b)==='burnt')liftBasket(i)});
        step(1/30)}}
    else if(game.kind==='sort')while(!game.over){const i=game.queue[game.at];sortInto(good?rightBin(i,game.rule):SORT.bins.find(b=>b!==rightBin(i,game.rule)))}
    else if(game.kind==='cakes')while(!game.over){const want=game.orders[game.at];for(const p of PARTS)game.mine[p]=good?want[p]:(want[p]+1)%CAKES[p].length;cakeServe()}
    else if(game.kind==='teas')while(!game.over){
      if(game.asking<0)document.querySelector('#panel .gotit').click();
      else{const d=game.queue[game.asking].drink;teaServe(good?d:(d+1)%TEAS.drinks.length)}}
    else if(game.kind==='books')while(!game.over)bookPick(good?game.want:(game.want+1)%game.shelf.length);
    else if(game.kind==='quiz')while(!game.over){const q=game.qs[game.at];quizPick(good?q.right:q.options.find(o=>o!==q.right));document.querySelector('#panel .next').click()}
    const pay=game.pay;endGame();return pay};
  window.doOne=(t,pickShop)=>{
    talkTo(t.actor);
    for(let n=0;n<4&&S.talk?.choices;n++){
      const c=S.talk.choices;let pick=c[0];
      if(c.some(x=>x.label===rowText(t)))pick=c.find(x=>x.label===rowText(t));
      else if(t.kind==='chat'&&pickShop)pick=c.find(x=>x.label===pickShop(c.map(x=>x.label)))||c[0];
      choose(pick);skip()}
    if(S.job)finishJob();
    if(S.game)playGame();
    skip();return t.done};
  // Picks what a sensible player would: trouble first, then neighbours, then the emptiest shops.
  window.plan=()=>{
    const rank=t=>({move:0,drone:1,chat:2,shift:4,errand:3})[t.kind]+(t.kind==='errand'?stockOf(t.shop)/10:0);
    for(const t of [...S.plan].sort((a,b)=>rank(a)-rank(b)))if(!t.picked&&spent()+t.cost<=daylight())t.picked=true};
  // One whole managed day. Returns the names of any tasks that didn't complete.
  window.playDay=(opts={})=>{
    skip();if(!opts.idle)plan();startDay();const bad=[];
    if(opts.cat&&!catFriend()){at(S.cat.x,S.cat.y);step(1/30);skip()}
    for(let n=0;n<30&&waiting().length;n++){const t=waiting()[0];if(!doOne(t,opts.pickShop)){bad.push(t.id+' '+(S.job?.j.title||''));S.job=null;t.done=true}}
    settle();if(S.phase==='day'){closePanel();evening()}
    while(S.money>0){const u=upgrades.filter(u=>!owns(u.id)&&u.cost<=S.money).sort((a,b)=>a.cost-b.cost)[0];if(!u||opts.idle)break;buy(u)}
    return bad};
  window.weekOne=()=>{const r={};skip();for(const id of ['crumbs','spine','cod','secondgo','stewed','duck'])r[id]=story(id);settle();return r};
  window.toWeekTwo=()=>{nextDay();skip()};
};

(async()=>{
fs.mkdirSync(OUT,{recursive:true});await new Promise(ok=>server.listen(0,ok));
const URL0='http://localhost:'+server.address().port+'/';
const b=await chromium.launch(),errs=[];
const ready=p=>p.waitForFunction(()=>window.ready_);
const open=async(o={viewport:{width:1280,height:720}})=>{const c=await b.newContext(o),p=await c.newPage();
  await p.clock.setFixedTime(new Date('2026-06-12T12:00'));
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
  await p.goto(URL0);await ready(p);await p.evaluate(helpers);return p};
const reload=async p=>{await p.reload();await ready(p);await p.evaluate(helpers)};
const out={};

// 1. Week one, then a player who keeps at it until the vote.
const p=await open();
out.weekOne=await p.evaluate(()=>{const r={};skip();talkTo('raj');r.lockedEarly=!S.job;
  talkTo('priya');finishJob();settle();r.first=has('crumbs');
  talkTo('jo');skip();press();wait(.2);press();wait(.2);r.tapAfterTalkIsSafe=!!S.job;wait(1);at(actors.jo.x);press();wait(.1);r.laterJumpSpills=!S.job;wait(1);
  for(const id of ['spine','cod','secondgo','stewed','duck'])r[id]=story(id);
  settle();r.evening=S.phase==='evening'&&S.panel==='evening';r.money=S.money;r.beats=['hello','two','four','six'].every(b=>S.seen.includes(b));return r});
await reload(p);
out.eveningSurvivesReload=await p.evaluate(()=>S.phase==='evening'&&S.panel==='evening');
const money1=await p.evaluate(()=>S.money);
await p.locator('#panel .up button:not([disabled])').first().click();
out.buyingWorks=await p.evaluate(m=>S.owned.length===1&&S.money<m,money1);
await p.locator('#panel .go').click();
out.morning=await p.evaluate(()=>{skip();const r={board:S.panel==='board'&&S.phase==='morning',choices:S.plan.length,
  wanted:S.plan.reduce((n,t)=>n+t.cost,0),daylight:daylight()};
  S.plan.forEach(t=>{const b=document.querySelector(`#panel [data-task="${t.id}"]`);if(b&&!b.disabled)b.click()});
  r.everyTaskShown=S.plan.every(t=>document.querySelector(`#panel [data-task="${t.id}"]`));
  r.cannotOverspend=spent()<=daylight()&&!!document.querySelector('#panel [data-task]:disabled');r.notEnoughForAll=r.wanted>r.daylight;return r});
await reload(p);
out.morningSurvivesReload=await p.evaluate(()=>S.phase==='morning'&&S.panel==='board'&&S.plan.some(t=>t.picked));
await p.evaluate(()=>{S.plan.forEach(t=>t.picked=false)});
out.season=await p.evaluate(()=>{const bad=[],log=[];walked=0;let days=0;
  while(!S.won&&days<30){days++;const day=S.day,vote=voteToday();bad.push(...playDay({cat:true}).map(x=>'day '+day+': '+x));
    log.push({day,money:S.money,owned:S.owned.length,support:support()});
    if(!S.won){nextDay();skip()}}
  return {days,won:S.won,bad,owned:S.owned.length,of:upgrades.length,money:S.money,support:support(),need:M.supportNeeded,drone:S.droneDone,
    regulars:neighbours.filter(favourite).length,moves:S.moveCount,cat:S.cat.love,stories:finished().length,stamps:S.stamps.join(' '),walkSecondsPerDay:Math.round(walked/C.walk/days),
    firstDays:log.slice(0,4),boughtByDay:log.map(l=>l.owned).join(',')}});
out.seasonWon=out.season.won&&out.season.days===15&&!out.season.bad.length;
out.afterWin=await p.evaluate(()=>{nextDay();skip();const r={board:S.panel==='board',noMoves:!S.move};
  startDay();wait(4);settle();r.flatleyGivesUp=S.seen.includes('won');r.noVote=!S.plan.some(t=>t.kind==='petition');return r});

const mk=await open();
out.shopMarkers=await mk.evaluate(()=>{weekOne();toWeekTwo();startDay();const drawn=[],real=put;window.put=(k,...a)=>{drawn.push(k);return real(k,...a)};
  S.stock.stewed=0;draw();window.put=real;return drawn.includes('zz')});

// 2. A player who does nothing: nothing breaks, nothing is lost for good, and the vote waits.
const q=await open();
out.idle=await q.evaluate(()=>{weekOne();toWeekTwo();let n=0;while(n<16){n++;playDay({idle:true});nextDay();skip()}
  const r={won:S.won,postponed:S.delay>0,quiet:shops.filter(s=>stockOf(s.id)===0).length,stillOpen:shops.every(s=>isOpen(s.id))};
  // ...and can still turn it round
  let k=0;while(!S.won&&k<30){k++;playDay();if(!S.won){nextDay();skip()}}r.recovered=S.won;r.daysToRecover=k;return r});

// 3. Each of Flatley's moves can be answered.
out.moves=await q.evaluate(()=>{const r={};S.won=false;S.delay=100;
  for(const m of moves){S.move={type:m.type,shop:'spine',age:0};nextDay();skip();
    const t=S.plan.find(t=>t.kind==='move');t.picked=true;startDay();r[m.type]=doOne(t)&&!S.move;S.phase='evening';S.report={}}
  S.move={type:'notice',shop:'crumbs',age:0};r.noticeStopsTakings=takings('crumbs')===0;
  S.stock.cod=4;S.move={type:'offer',shop:'cod',age:0};ageMove();ageMove();r.ignoredOfferHurts=stockOf('cod')===0&&!S.move;return r});

// 4. Where you send people decides the street.
const streets=[];
for(const favouriteShop of ['Spine','Oh My Cod']){
  const s=await open();
  streets.push(await s.evaluate(name=>{weekOne();toWeekTwo();for(let n=0;n<8;n++){playDay({pickShop:l=>l.includes(name)?name:l[0]});nextDay();skip()}
    return shops.map(s=>s.id+':'+regulars(s.id).length).join(' ')},favouriteShop));
}
out.streets=streets;out.streetsDiffer=streets[0]!==streets[1];

// 5. The shop games pay for skill and can't be failed.
const gm=await open();
out.games=await gm.evaluate(()=>{const r={};openGame('fry',()=>{});r.fryGood=playGame();
  openGame('fry',()=>{});const f=S.game;wait(60);r.fryWaitsForYou=!f.over&&f.pay===0;S.game=null;closePanel();
  openGame('sort',()=>{});r.sortGood=playGame(true);openGame('sort',()=>{});r.sortBad=playGame(false);
  openGame('fry',()=>{});const g1=S.game.baskets.length;S.game=null;S.owned.push('fryer');openGame('fry',()=>{});r.extraBasket=S.game.baskets.length===g1+1;S.game=null;closePanel();return r});
out.gamesPay=out.games.fryGood>0&&out.games.sortGood>0&&out.games.sortBad===0;

// Every game pays for skill, and none can be failed.
const g2=await open();
out.allGames=await g2.evaluate(()=>{const r={};S.seen.push(...beats.map(b=>b.id));
  for(const k of ['fry','sort','cakes','teas','books','quiz']){openGame(k,()=>{});const good=playGame(true);let bad=0;
    if(k!=='fry'){openGame(k,()=>{});bad=playGame(false)}r[k]=good+'/'+bad;r[k+'Ok']=good>20&&bad<good/3}
  r.sixShopsSixGames=shops.every(s=>s.game&&shifts.some(h=>h.shop===s.id));
  r.cluesUnique=[...Array(200)].every(()=>{openGame('books',()=>{});const x=S.game,words=x.clue.split(', ');
    const n=x.shelf.filter(b=>words.every(w=>Object.values(b).some(v=>(TXT[v]||v)===w))).length;S.game=null;closePanel();return n===1});return r});

// Town life: weather, the cat, stories, hats, the scrapbook and the menu.
const tl=await open();
out.town=await tl.evaluate(()=>{const r={};weekOne();toWeekTwo();
  r.weather=weathers.every(w=>{S.weather=w.id;startDay();draw();return true});
  S.weather='rain';const wet=takings('stewed');S.weather='clear';r.weatherMovesTakings=wet>takings('stewed');
  S.day=M.marketDay+1;const fri=takings('cod');S.day=1;r.marketMovesTakings=fri>takings('cod');
  // the cat: found once a day, adopted, then follows
  S.phase='day';for(let d=2;d<=9&&!catFriend();d++){S.day=d;newCatSpot();at(S.cat.x,S.cat.y);step(1/30);step(1/30)}
  r.catAdopted=catFriend()&&S.cat.love===M.catAdopt&&S.stamps.includes('cat');at(700);wait(3);r.catFollows=Math.abs(catPos().x-P.x)<30;
  // three chats finish a story
  S.day=1;for(let i=0;i<3;i++){const t={id:'x',kind:'chat',actor:'nan',cost:1,picked:true,done:false};S.plan=[t];S.phase='day';skip();settle();S.evening=0;closePanel();S.phase='day';doOne(t);S.evening=0}
  r.story=chapters('nan')===3&&finished().length===1&&S.stamps.includes('story');return r});
await tl.evaluate(()=>{S.money=500;S.day=2;S.plan=[];morning();skip()});
await tl.locator('#panel .foot button',{hasText:'Book'}).click();
await tl.locator('#panel [data-hat="bobble"]').click();
out.hats=await tl.evaluate(()=>{const r={worn:S.hat==='bobble'&&S.hats.includes('bobble'),paid:S.money===500-hats[0].cost};
  r.crownLocked=document.querySelector('#panel [data-hat="crown"]').disabled;return r});
await tl.locator('#panel .foot button').click();
out.bookClosesBackToBoard=await tl.evaluate(()=>S.panel==='board');
await tl.locator('#panel .foot button',{hasText:'Menu'}).click();
await tl.locator('#sound').click();
out.menu=await tl.evaluate(()=>S.panel==='menu'&&S.sound===false&&!!$('music')&&!!$('restart'));
await reload(tl);
out.townSurvivesReload=await tl.evaluate(()=>S.hat==='bobble'&&S.cat.love===M.catAdopt&&chapters('nan')===3&&S.stamps.length>2);
// a save from before this update has none of the new fields
await tl.evaluate(()=>{removeEventListener('pagehide',save);const d=JSON.parse(localStorage.getItem(store()));for(const k of ['weather','cat','story','hats','hat','stamps'])delete d[k];d.phase='day';localStorage.setItem(store(),JSON.stringify(d))});
await reload(tl);
out.olderSaveLoads=await tl.evaluate(()=>{wait(1);draw();return S.cat.love===0&&S.cat.x!==undefined&&S.hat===''});

// Tapping the street walks you there, and tapping a person talks to them.
const touch={viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const tp=await open(touch);await tp.evaluate(()=>{skip();S.seen.push(...beats.map(b=>b.id));at(1180)});await tp.waitForTimeout(400);
const screenAt=(x,y)=>tp.evaluate(([x,y])=>{const r=cv.getBoundingClientRect();return {x:r.left+near01(x,0)*r.width/VW,y:r.top+y*r.height/C.viewH}},[x,y]);
let pt=await screenAt(1150,185);await tp.touchscreen.tap(pt.x,pt.y);await tp.waitForTimeout(1200);
out.tapWalks=await tp.evaluate(()=>Math.abs(P.x+9-1150)<6&&!S.goto);
pt=await screenAt(1194,170);await tp.touchscreen.tap(pt.x,pt.y);await tp.waitForTimeout(1500);
out.tapTalks=await tp.evaluate(()=>!!S.talk&&S.talk.who==='Jo');
out.toolbarFits=await tp.evaluate(()=>{skip();hud();return [...document.querySelectorAll('#tools button')].filter(b=>!b.hidden).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})});

// 6. A save from the earlier game carries its six shops over.
const o=await open();
await o.evaluate(()=>{removeEventListener('pagehide',save);localStorage.clear();
  localStorage.setItem('drizzleton-high-street-1',JSON.stringify({done:['crumbs','spine','cod','secondgo','stewed','duck','crumbs2'],intro:true,seen:['hello','six']}))});
await reload(o);
out.oldSaveCarriesOn=await o.evaluate(()=>{const n=opened();settle();return n===6&&S.phase==='evening'});

// 7. Controls: tap to hop, hold to jump higher, arrows walk, Flatley stops walkers only, music plays.
const k=await open();await k.evaluate(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));S.guard=0;at(900)});
const peak=async ms=>{await k.evaluate(()=>{window.top1=C.ground;window.rec=1;const f=()=>{top1=Math.min(top1,P.y);if(rec)requestAnimationFrame(f)};f()});
  await k.keyboard.down('Space');await k.waitForTimeout(ms);await k.keyboard.up('Space');await k.waitForTimeout(900);return k.evaluate(()=>{rec=0;return Math.round(C.ground-top1)})};
const tap=await peak(20),hold=await peak(600);out.keyTapAndHold=[tap,hold];out.keysJumpHigherWhenHeld=hold>tap+8;
const x0=await k.evaluate(()=>P.x);await k.keyboard.down('ArrowLeft');await k.waitForTimeout(500);await k.keyboard.up('ArrowLeft');
out.keysWalk=await k.evaluate(x=>x-P.x>20,x0);
const n0=await k.evaluate(()=>tune.step);await k.waitForTimeout(1500);out.musicPlaying=await k.evaluate(n=>tune.step-n>3,n0);
out.flatleyStopsWalkersOnly=await k.evaluate(()=>{S.seen.push(...beats.map(b=>b.id));
  const go=jumping=>{S.job=null;S.stun=0;const duck=jobs.find(j=>j.id==='duck');start(duck);S.guard=0;const f=S.job.foe;f.x=1300;f.a=f.b=1300;f.cool=0;at(1270);let held=false;key.right=1;
    for(let i=0;i<90;i++){if(jumping&&i===8)press();step(1/60);held=held||S.stun>0}key.right=0;return held};
  return go(false)&&!go(true)});
await k.evaluate(()=>{S.job=null;weekOne();toWeekTwo();startDay()});
await k.locator('#day').click();out.todayButton=await k.evaluate(()=>S.panel==='board');
await k.keyboard.press('Escape');out.escapeCloses=await k.evaluate(()=>!S.panel);

// Pressed and released before a single frame has run, it's still only a hop.
out.instantTapIsAHop=await k.evaluate(()=>{closePanel();const top=tap=>{P.y=C.ground;P.vy=0;P.ground=true;S.guard=0;press();if(tap)release();let t=P.y;for(let i=0;i<90;i++){move(1/60);t=Math.min(t,P.y)}return C.ground-t};
  const hop=top(true),full=top(false);return hop>0&&full>hop+8});

// 8. Every place something can be left is reachable.
const r=await open();
out.unreachable=await r.evaluate(()=>{S.talk=null;S.guard=0;
  const surf=[{x0:0,x1:C.town,y:C.ground},...platforms],seen=new Set([0]),todo=[0];
  while(todo.length){const s=surf[todo.shift()];
    for(let x=s.x0;x<=s.x1;x+=4)for(const d of[-1,0,1])for(const pause of[0,14,26])for(const jump of[1,0]){
      P.x=x-9;P.y=s.y;P.vy=0;P.ground=true;P.coyote=C.coyote;P.buffer=0;P.drop=0;key.left=key.right=0;if(jump)press();
      for(let f=0;f<100;f++){key.left=f>=pause&&d<0;key.right=f>=pause&&d>0;move(1/60);if(f>2&&P.ground&&(P.y!==s.y||!jump))break}
      if(P.ground){const i=surf.findIndex((t,i)=>i&&t.y===P.y&&((P.x+9-t.x0+3+C.town)%C.town)<=t.x1-t.x0+6);if(i>0&&!seen.has(i)){seen.add(i);todo.push(i)}}
    }}
  key.left=key.right=0;
  const need=[...spots,...jobs.flatMap(j=>[...j.items,...j.perches])];
  return need.filter(n=>!surf.some((s,i)=>seen.has(i)&&s.y===n.y&&n.x>=s.x0-6&&n.x<=s.x1+6))});

// 9. Your own house: going in, decorating by touch, changing clothes and sleeping.
const hp=await open(touch);
await hp.evaluate(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=2000;$('toast').hidden=true;at(places.home.door)});
const house=out.house={};
const inPage=(fn,a)=>hp.evaluate(fn,a);
// Where a point in the current place is on the glass.
const glass=(x,y)=>inPage(([x,y])=>{const r=cv.getBoundingClientRect();return {x:r.left+(x-cam)*r.width/VW,y:r.top+y*r.height/C.viewH}},[x,y]);
const drag=async(from,to)=>{await hp.mouse.move(from.x,from.y);await hp.mouse.down();await hp.mouse.move(to.x,to.y,{steps:8});await hp.mouse.up()};
const settleShot=()=>hp.waitForTimeout(250);
house.doorOffered=await inPage(()=>{hud();return $('act').textContent===TXT.goIn&&$('decorate').hidden});
await hp.click('#act');await settleShot();
house.entered=await inPage(()=>S.where==='home'&&S.home.items.length===5&&!$('decorate').hidden);
await hp.click('#decorate');await hp.click('#deco-shop');
house.shopTabs=await inPage(()=>S.panel==='shop'&&!!$('wallsTab')&&!document.querySelector('[data-buy=rocker]'));
await hp.click('[data-buy=sofa]');await settleShot();
house.bought=await inPage(()=>S.money===2000-item('sofa').cost&&S.home.items.length===6&&S.deco.sel===5&&!S.panel);
let it=await inPage(()=>({...S.home.items[5]}));
await drag(await glass(it.x,it.y-8),await glass(it.x+45,it.y-8));
house.dragged=await inPage(x=>Math.abs(S.home.items[5].x-x-45)<6,it.x);
await hp.click('#deco-left');house.nudged=await inPage(x=>S.home.items[5].x<x+45,it.x);
await hp.click('#deco-flip');house.flipped=await inPage(()=>S.home.items[5].flip===true);
await hp.click('#deco-away');house.putAway=await inPage(()=>S.home.items.length===5&&S.home.stash.sofa===1&&$('deco-away').disabled);
await hp.click('#deco-shop');const before=await inPage(()=>S.money);await hp.click('[data-buy=sofa]');
house.placedAgainFree=await inPage(m=>S.money===m&&S.home.items.length===6&&!S.home.stash.sofa,before);
// a plant dropped on a table sits on it
await inPage(()=>{S.home.items.length=5;for(const [id,x] of [['table',150],['plant',230]])S.home.items.push({id,x,y:C.furnBase,flip:false});S.deco.sel=-1;S.deco.cam=60;wait(.1)});await settleShot();
it=await inPage(()=>({...S.home.items[6]}));await drag(await glass(it.x,it.y-10),await glass(150,it.y-30));
house.sitsOnTable=await inPage(()=>S.home.items[6].y===S.home.items[5].y-item('table').surf);
const cam0=await inPage(()=>S.deco.cam);await drag(await glass(cam0+150,100),await glass(cam0+60,100));
house.roomPans=await inPage(c=>S.deco.cam>c+20,cam0);
await hp.click('#deco-shop');await hp.click('#wallsTab');await hp.click('[data-buy=rose]');await hp.click('#floorsTab');await hp.click('[data-buy=tiles]');
house.decorated=await inPage(()=>S.home.paper==='rose'&&S.home.floor==='tiles');
await hp.click('#furnitureTab');
const light=await inPage(()=>daylight());
for(const id of ['fireplace','bookshelf','armchair']){await hp.click(`[data-buy=${id}]`);await hp.click('#deco-shop')}
house.cosyAddsDaylight=await inPage(d=>cosiness()>=M.cosyGoal&&daylight()===d+M.cosyDaylight&&S.stamps.includes('home'),light);
await inPage(()=>closeOverlay());await hp.click('#deco-done');
house.doneDecorating=await inPage(()=>!S.deco&&!document.body.classList.contains('deco'));
const use=id=>inPage(id=>{$('toast').hidden=true;at(S.home.items.find(i=>i.id===id).x);things().find(t=>t.id==='item'+S.home.items.findIndex(i=>i.id===id)).act()},id);
await use('kettle');house.cuppa=await inPage(()=>S.cuppa===S.day);
await use('wardrobe');
house.wardrobeOpens=await inPage(()=>S.panel==='wardrobe');
const coins=await inPage(()=>S.money);
await hp.click('[data-wear="coat:red"]');await hp.click('[data-wear="hair:pink"]');await hp.click('[data-wear="style:long"]');await hp.click('[data-wear="skin:brown"]');await hp.click('[data-wear="legs:black"]');
house.clothesPaidFor=await inPage(m=>S.money===m-70&&S.look.coat==='red'&&S.stamps.includes('outfit'),coins);
house.clothesShow=await inPage(()=>{const markers=new Set(Object.values(ATLAS.dye).flat().map(d=>mixHex(d[0],null,0).join())),red=mixHex(clothes.coat[1].colour,null,0).join();
  return ['me0','me3','mei'].every(n=>spr[n].every(c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,seen=new Set();for(let i=0;i<a.length;i+=4)if(a[i+3])seen.add(a[i]+','+a[i+1]+','+a[i+2]);return seen.has(red)&&![...seen].some(s=>markers.has(s))}))});
await inPage(()=>closeOverlay());
const room=await inPage(()=>JSON.stringify([S.home,S.look,S.money]));
await reload(hp);
house.survivesReload=await inPage(r=>S.where==='home'&&JSON.stringify([S.home,S.look,S.money])===r,room);
const day=await inPage(()=>S.day);
await use('bed');await inPage(()=>{skip();S.talk.choices[0].pick();S.talk=null;showTalk()});
house.sleptToEvening=await inPage(()=>S.phase==='evening'&&S.panel==='evening');
house.wakesAtHome=await inPage(d=>{nextDay();return S.day===d+1&&S.where==='home'&&S.panel==='board'},day);
await inPage(()=>{startDay();skip();settle();at(places.home.exit);wait(.1);$('toast').hidden=true});await settleShot();
let at_=await glass(await inPage(()=>places.home.exit),150);await hp.touchscreen.tap(at_.x,at_.y);await hp.waitForTimeout(900);
house.tapDoorLeaves=await inPage(()=>S.where==='town'&&Math.abs(P.x+9-places.home.door)<2);
await inPage(()=>{at(places.home.door+30);wait(.1)});await settleShot();
at_=await glass(await inPage(()=>cam+near01(places.home.door,0)),170);await hp.touchscreen.tap(at_.x,at_.y);await hp.waitForTimeout(1200);
house.tapDoorEnters=await inPage(()=>S.where==='home');
await hp.click('#menu');house.noGoHomeAtHome=await inPage(()=>!$('gohome'));await inPage(()=>closeOverlay());
await inPage(()=>goTown());await hp.click('#menu');await hp.click('#gohome');
house.menuGoesHome=await inPage(()=>S.where==='home'&&!S.panel);

// 10. Days out: the taxi to the village and the plane to the sea.
const trips=out.trips={};
await inPage(()=>{goTown();S.money=0;ride('village')});
trips.needsFare=await inPage(()=>S.where==='town'&&!S.talk);
await inPage(()=>{S.money=500;$('toast').hidden=true;at(places.village.stand)});
await hp.click('#act');await inPage(()=>{skip();S.talk.choices[0].pick();S.talk=null;showTalk()});
trips.byTaxi=await inPage(()=>S.where==='village'&&S.money===500-places.village.fare&&S.trip.by==='cab'&&S.stamps.includes('village'));
trips.arrives=await inPage(()=>{wait(C.tripSecs+.2);return !S.trip});
const act=id=>inPage(id=>{const t=things().find(t=>t.id===id);$('toast').hidden=true;at(t.x);things().find(t=>t.id===id).act()},id);
const choose_=i=>inPage(i=>{skip();const c=S.talk.choices[i];S.talk=null;showTalk();c.pick()},i);
await act('bed0');await choose_(0);
trips.planted=await inPage(()=>S.beds[0].crop==='carrot'&&S.money===500-places.village.fare-crops[0].seed);
await act('bed0');trips.notRipeYet=await inPage(()=>!!S.beds[0]);
await inPage(()=>S.day++);const poor=await inPage(()=>S.money);await act('bed0');
trips.harvested=await inPage(m=>!S.beds[0]&&S.money===m+crops[0].sell&&S.stamps.includes('harvest'),poor);
await act('ducks');trips.ducksFed=await inPage(m=>S.money===m+crops[0].sell-M.duckBread,poor);
await act('hettie');await choose_(0);
await hp.click('[data-buy=rocker]');await hp.click('[data-buy=flowers]');await hp.click('[data-buy=meadow]');
trips.villageShopping=await inPage(()=>S.home.stash.rocker===1&&S.hats.includes('flowers')&&S.home.paper==='meadow');
await inPage(()=>closeOverlay());
const paid=await inPage(()=>S.money);await act('back');
trips.homeForFree=await inPage(m=>{wait(C.tripSecs+.2);return S.where==='town'&&S.money===m&&Math.abs(P.x+9-places.village.stand)<2},paid);
await inPage(()=>{ride('seaside');skip();S.talk.choices[0].pick();S.talk=null;showTalk();wait(C.tripSecs+.2)});
trips.byPlane=await inPage(()=>S.where==='seaside'&&S.stamps.includes('seaside'));
trips.shells=await inPage(()=>{for(const s of shellSpots()){at(s.x);wait(.1)}return S.shells===C.shellCount&&shellSpots().length===0});
const purse=await inPage(()=>S.money);await act('marge');await choose_(0);await hp.click('#sell');await hp.click('[data-buy=fishtank]');await hp.click('[data-buy=captain]');
trips.seasideShopping=await inPage(m=>S.shells===0&&S.home.stash.fishtank===1&&S.hat==='captain'&&S.money===m+C.shellCount*M.shellPrice-item('fishtank').cost-hats.find(h=>h.id==='captain').cost,purse);
await inPage(()=>closeOverlay());
await act('pier');trips.lineOut=await inPage(()=>S.fish.state==='wait');
trips.bite=await inPage(()=>{for(let i=0;i<300&&S.fish?.state!=='bite';i++)wait(.05);hud();return S.fish?.state==='bite'&&$('act').textContent===TXT.reel});
const wet=await inPage(()=>S.money);await hp.click('#act');trips.reeledIn=await inPage(m=>!S.fish&&S.money>=m,wet);
await act('pier');trips.getsAway=await inPage(()=>{wait(C.biteMax+C.biteSecs+.5);return !S.fish});
await act('pier');await inPage(()=>{S.fish=null});await act('pier');
trips.dailyLimit=await inPage(()=>!S.fish&&castsLeft()===0);
const scoop=await inPage(()=>S.money);await act('dev');await choose_(0);
trips.iceCream=await inPage(m=>S.money===m-places.seaside.people[1].treat,scoop);
await act('back');trips.flewHome=await inPage(()=>{wait(C.tripSecs+.2);return S.where==='town'});
house.newThingsPlace=await inPage(()=>{enter('home');decorate();showCatalogue();return !!document.querySelector('[data-buy=fishtank]')&&!!document.querySelector('[data-buy=rocker]')});

// A save from before this update gets a furnished house and hears about it.
await inPage(()=>{removeEventListener('pagehide',save);const d=JSON.parse(localStorage.getItem(store()));for(const k of ['where','townX','home','look','wardrobe','beds','beach','shells','casts','cuppa'])delete d[k];d.seen=d.seen.filter(s=>s!=='moved');d.phase='day';d.plan=[];localStorage.setItem(store(),JSON.stringify(d))});
await reload(hp);
trips.olderSaveMovesIn=await inPage(()=>{wait(.2);return S.where==='town'&&S.home.items.length===5&&S.talk?.who===actors.bev.name});

// 11. The train to the city: every shop, the puppy, records and the claw machine.
const cp=await open(touch),city=out.city={};
const run=(fn,a)=>cp.evaluate(fn,a);
await run(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=3000;$('toast').hidden=true;at(places.city.stand)});
city.stationOffersTrain=await run(()=>{hud();return $('act').textContent===TXT.trainButton});
await cp.click('#act');await run(()=>{skip();S.talk.choices[0].pick();S.talk=null;showTalk()});
city.byTrain=await run(()=>{const ok=S.where==='city'&&S.money===3000-places.city.fare&&S.trip.by==='train';wait(C.tripSecs+.2);return ok&&!S.trip&&S.stamps.includes('city')});
// the far end is more than half the town's width away, so this catches any wrapping
city.walksEndToEnd=await run(()=>{const end=places.city.people.at(-1).x;S.goto={x:end,who:null};wait(24);const there=Math.abs(P.x+9-end)<4;S.goto={x:places.city.back,who:null};wait(24);return there&&Math.abs(P.x+9-places.city.back)<4});
const meet=id=>run(id=>{$('toast').hidden=true;at(personOf(id).x);things().find(t=>t.id===id).act();skip();const c=S.talk.choices[0];S.talk=null;showTalk();c.pick()},id);
const buy=async id=>{await cp.click(`#panel [data-buy="${id}"]`)};
const shut=()=>run(()=>closeOverlay());
await meet('mina');city.hartleys=await run(()=>S.panel==='shop'&&$('panel').querySelector('h2').textContent==='Hartleys');
await buy('piano');await buy('skyline');await shut();
city.furnitureBought=await run(()=>S.home.stash.piano===1&&S.home.paper==='skyline');
await meet('coco');await buy('flamingo');await buy('beret');await shut();
city.newClothes=await run(()=>S.look.coat==='flamingo'&&S.wardrobe.includes('coat:flamingo')&&S.hat==='beret');
await meet('vinnie');await buy('jazz');city.saysNeedsPlayer=await run(()=>$('toast').textContent===TXT.needPlayer);await buy('disco');await buy('recordplayer');await shut();
city.records=await run(()=>S.records.join()==='jazz,disco'&&S.home.stash.recordplayer===1);
await meet('posy');await buy('dog');await buy('dogbed');await shut();
city.adopted=await run(()=>S.dog&&S.stamps.includes('dog')&&S.home.stash.dogbed===1);
city.puppyFollows=await run(()=>{at(400);key.right=1;wait(1.5);key.right=0;wait(1);const d=dogPos();return Math.abs(d.x-(P.x+9))<40&&d.sit});
let m0=await run(()=>S.money);await meet('yan');city.noodles=await run(m=>S.money===m-personOf('yan').treat&&S.cuppa===S.day,m0);
m0=await run(()=>S.money);await meet('sam');city.busker=await run(m=>S.money===m-personOf('sam').treat,m0);
m0=await run(()=>S.money);await meet('ziggy');
city.clawSwings=await run(()=>{const xs=[];for(let i=0;i<120;i++){wait(.1);xs.push(S.claw.x)}return S.panel==='claw'&&Math.min(...xs)>=12&&Math.max(...xs)<=188&&Math.max(...xs)-Math.min(...xs)>150});
await run(()=>{S.claw.x=claw.prizes[0].x;S.claw.dir=1});await cp.locator('#drop').dispatchEvent('click');
city.clawWins=await run(m=>{wait(claw.secs+.3);return S.claw.won==='plushbear'&&S.home.stash.plushbear===1&&S.money===m-M.clawCost&&S.stamps.includes('claw')},m0);
await cp.click('#again');await run(()=>{S.claw.x=(claw.prizes[0].x+claw.prizes[1].x)/2});await cp.locator('#drop').dispatchEvent('click');
city.clawMisses=await run(()=>{wait(claw.secs+.3);return S.claw.won===null&&!!$('again')});
await shut();city.clawCloses=await run(()=>!S.panel);
city.tapsTalk=await run(()=>{at(personOf('coco').x-60);wait(.1);return true});await cp.waitForTimeout(300);
const pt2=await run(()=>{const r=cv.getBoundingClientRect();return {x:r.left+(personOf('coco').x-cam)*r.width/VW,y:r.top+170*r.height/C.viewH}});
await cp.touchscreen.tap(pt2.x,pt2.y);await cp.waitForTimeout(1600);city.tapsTalk=await run(()=>!!S.talk&&S.talk.who==='Coco');
await run(()=>{S.talk=null;showTalk();travel('town','train');wait(C.tripSecs+.2)});
city.homeByTrain=await run(()=>S.where==='town'&&Math.abs(P.x+9-places.city.stand)<2);
city.stationDoesNotSplash=await run(()=>zones.every(z=>Math.abs(gap(z,places.city.stand))>=C.splashHalf));
await run(()=>{enter('home');for(const id of ['recordplayer','dogbed','piano','plushbear']){S.home.stash[id]--;const it={id,x:120+S.home.items.length*30,y:C.furnBase,flip:false};S.home.items.push(it)}});
const useIt=id=>run(id=>{const i=S.home.items.findIndex(t=>t.id===id);$('toast').hidden=true;at(S.home.items[i].x);things().find(t=>t.id==='item'+i).act()},id);
const played=[];for(let i=0;i<3;i++){await useIt('recordplayer');played.push(await run(()=>S.record+':'+trackNow()))}
city.recordsPlayInTurn=played.join()==='jazz:jazz,disco:disco,:street';
await useIt('recordplayer');
city.puppyInBed=await run(()=>{const bed=S.home.items.find(i=>i.id==='dogbed'),d=dogPos();return d.sit&&d.x===bed.x});
city.allTunesPlay=await run(()=>Object.values(tracks).every(t=>t.voices.every(v=>v.notes.every(n=>n==='.'||n==='-'||(v.wave==='drum'?'kh'.includes(n):Number.isFinite(pitch(n)))))));
await run(()=>showWardrobe());
city.wardrobeShowsOwned=await run(()=>!!$('panel').querySelector('[data-wear="coat:flamingo"]')&&!$('panel').querySelector('[data-wear="coat:gold"]'));
await shut();
const kept=await run(()=>JSON.stringify([S.dog,S.records,S.record,S.wardrobe,S.home,S.hats]));
await reload(cp);
city.survivesReload=await run(k=>JSON.stringify([S.dog,S.records,S.record,S.wardrobe,S.home,S.hats])===k,kept);

// 12. The airport and holidays abroad.
const ap=await open(touch),hols=out.holidays={};
const go=(fn,a)=>ap.evaluate(fn,a);
await go(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=2000;S.weather='rain';$('toast').hidden=true;at(places.airport.stand)});
hols.busStopOffersBus=await go(()=>{hud();return $('act').textContent===TXT.busButton});
hols.busDoesNotSplash=await go(()=>zones.every(z=>Math.abs(gap(z,places.airport.stand))>=C.splashHalf));
await ap.click('#act');await go(()=>{skip();S.talk.choices[0].pick();S.talk=null;showTalk()});
hols.byBus=await go(()=>{const ok=S.where==='airport'&&S.money===2000-places.airport.fare&&S.trip.by==='bus'&&indoors();wait(C.tripSecs+.2);return ok&&!S.trip&&S.stamps.includes('airport')});
const press=id=>go(id=>{$('toast').hidden=true;const t=things().find(t=>t.id===id);at(t.x);t.act()},id);
const said=()=>go(()=>$('toast').textContent);
await press('gate');hols.gateNeedsTicket=await go(()=>S.where==='airport'&&$('toast').textContent===TXT.noTicket);
const tickets=async i=>{await press('pat');await go(()=>skip());await ap.locator('#choices button').nth(i).click()};
let cash=await go(()=>S.money);await tickets(0);
hols.ticketBought=await go(m=>S.ticket==='paris'&&S.money===m-places.paris.fare,cash);
await press('pat');hols.oneTicketAtATime=await go(()=>{skip();const ok=!S.talk?.choices;S.talk=null;showTalk();return ok});
const fly=async()=>{await press('gate');return go(()=>{const by=S.trip?.by;wait(C.tripSecs+.2);return by==='jet'&&!S.ticket})};
hols.boards=await fly()&&await go(()=>S.where==='paris'&&S.stamps.includes('paris'));
const home=()=>go(()=>{$('toast').hidden=true;const t=things().find(t=>t.id==='back');at(t.x);const label=t.label;t.act();wait(C.tripSecs+.2);return label===TXT.jetButton&&S.where==='airport'&&Math.abs(P.x+9-places.airport.gate)<2});
const meetAt=id=>go(id=>{$('toast').hidden=true;at(personOf(id).x);things().find(t=>t.id===id).act();skip();const c=S.talk.choices[0];S.talk=null;showTalk();c.pick()},id);
const get=id=>ap.click(`#panel [data-buy="${id}"]`);
const close=()=>go(()=>closeOverlay());
const photo=async()=>{await press('photo');return go(()=>S.snap>0)};
hols.photoTaken=await photo()&&await go(()=>S.photos.join()==='photoparis'&&S.home.stash.photoparis===1);
await photo();hols.onePhotoEach=await go(()=>S.home.stash.photoparis===1&&$('toast').textContent===TXT.photoHad);
cash=await go(()=>S.money);await meetAt('amelie');hols.croissant=await go(m=>S.money===m-personOf('amelie').treat,cash);
await meetAt('louis');await get('eiffel');await get('toyboat');await close();
hols.parisSouvenirs=await go(()=>S.home.stash.eiffel===1&&S.home.stash.toyboat===1);
cash=await go(()=>S.money);await press('carousel');
hols.carouselSpins=await go(m=>{const paid=S.money===m-places.paris.rides[0].cost,x=P.x;key.right=1;wait(2);key.right=0;return paid&&!!S.ride&&P.x===x&&things().length===0},cash);
hols.carouselEnds=await go(()=>{wait(places.paris.rides[0].secs);return !S.ride&&things().length>0});
hols.fliesBack=await home();
await tickets(1);await fly();hols.venice=await go(()=>S.where==='venice');
await photo();await meetAt('gino');await meetAt('rosa');await get('mask');await get('gondolier');await close();
hols.veniceSouvenirs=await go(()=>S.home.stash.mask===1&&S.hat==='gondolier');
await press('gondola');
hols.gondolaGoes=await go(()=>{const r=places.venice.rides[0],start=P.x+9;wait(r.secs/2);const far=P.x+9;return Math.abs(start-r.x)<=C.reach&&Math.abs(far-r.to)<20&&!!S.ride});
hols.gondolaReturns=await go(()=>{const r=places.venice.rides[0];wait(r.secs/2+.3);return !S.ride&&Math.abs(P.x+9-r.x)<2&&P.y===C.ground});
await press('gondola');await go(()=>{wait(2);closeOverlay();goTown();enter('home')});
hols.canLeaveMidRide=await go(()=>S.where==='home'&&!S.ride&&things().length>0);
await go(()=>{goTown();travel('airport','bus');wait(C.tripSecs+.2)});
await tickets(2);await fly();hols.kyoto=await go(()=>S.where==='kyoto');
await photo();hols.globetrotter=await go(()=>S.stamps.includes('globetrotter'));
cash=await go(()=>S.money);await press('wish');hols.wish=await go(m=>S.money===m-M.wishCost&&fortunes.includes($('toast').textContent),cash);
await meetAt('hana');hols.ramenPerksYouUp=await go(()=>S.cuppa===S.day);
await meetAt('ken');await get('lantern');await get('sakura');await get('hachimaki');await close();
hols.kyotoSouvenirs=await go(()=>S.home.stash.lantern===1&&S.home.paper==='sakura'&&S.hats.includes('hachimaki'));
await home();await meetAt('claire');await get('worldmap');await get('suitcase');await close();
hols.dutyFree=await go(()=>S.home.stash.worldmap===1&&S.home.stash.suitcase===1);
hols.busHome=await go(()=>{things().find(t=>t.id==='back').act();const by=S.trip.by;wait(C.tripSecs+.2);return by==='bus'&&S.where==='town'&&Math.abs(P.x+9-places.airport.stand)<2});
await go(()=>{travel('airport','bus');wait(C.tripSecs+.2)});await tickets(0);
const carried=await go(()=>JSON.stringify([S.ticket,S.photos,S.home,S.hats,S.stamps,S.where]));
await reload(ap);
hols.survivesReload=await go(k=>JSON.stringify([S.ticket,S.photos,S.home,S.hats,S.stamps,S.where])===k&&S.ticket==='paris',carried);
hols.skintCannotFly=await go(()=>{S.ticket='';S.money=0;at(personOf('pat').x);checkIn(personOf('pat'));skip();S.talk.choices[0].pick();return !S.ticket&&S.money===0});

// 13. Parcels for the neighbours.
const pp=await open(touch),par=out.parcels={};
const pq=(fn,a)=>pp.evaluate(fn,a);
par.noneInWeekOne=await pq(()=>{skip();return openParcels().length===0});
await pq(()=>{S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=3000;S.plan.forEach(t=>t.done=true);$('toast').hidden=true});
par.fourAtATime=await pq(()=>openParcels().length===M.parcelsOpen);
par.everyParcelCanBeGot=await pq(()=>parcels.every(p=>actors[p.who]&&shown(actors[p.who])&&personOf(p.from)&&sellerPlace(p)&&p.ask.length&&p.thanks.length));
par.everyOneWorthTheTrip=await pq(()=>parcels.every(p=>{const pl=sellerPlace(p),bus=pl.from?places[pl.from].fare:0;return p.reward>p.cost+pl.fare+bus}));
par.asked=await pq(()=>{talkTo('nan');return S.parcels.rock==='asked'});
par.listedInScrapbook=await pq(()=>{skip();S.talk=null;showTalk();showBook();const t=$('panel').textContent;closeOverlay();return t.includes(TXT.parcelsHead)&&t.includes('Gullhaven rock')});
par.nudges=await pq(()=>{at(actors.nan.x);interact();const ok=S.talk.list[0].includes('Dev');skip();S.talk=null;showTalk();return ok});
await pq(()=>{travel('seaside','plane');wait(C.tripSecs+.2);at(personOf('dev').x);visit(personOf('dev'));skip()});
let cash0=await pq(()=>S.money);await pp.locator('#choices button').first().click();
par.bought=await pq(m=>S.parcels.rock==='got'&&S.money===m-3,cash0);
par.notSoldTwice=await pq(()=>parcelOffers(personOf('dev')).length===0);
await reload(pp);
par.survivesReload=await pq(()=>S.parcels.rock==='got');
cash0=await pq(()=>{skip();S.talk=null;showTalk();goTown();S.plan.forEach(t=>t.done=true);return S.money});
par.delivered=await pq(m=>{talkTo('nan');return S.parcels.rock==='done'&&S.money===m+parcels.find(p=>p.id==='rock').reward&&S.stamps.includes('postie')},cash0);
par.nextOneOpens=await pq(()=>openParcels().length===M.parcelsOpen&&!openParcels().some(p=>p.id==='rock'));
par.bestNeighbour=await pq(()=>{skip();S.talk=null;showTalk();for(const p of parcels){if(S.parcels[p.id]!=='done'){S.parcels[p.id]='got';deliver(p)}}return S.stamps.includes('neighbourly')&&openParcels().length===0});

// 14. Christmas, with the clock set to Christmas Eve.
const xc=await b.newContext(touch),xp=await xc.newPage(),xmas=out.christmas={};
xp.on('pageerror',e=>errs.push(e.message));
await xp.clock.setFixedTime(new Date('2026-12-24T12:00'));await xp.goto(URL0);await ready(xp);await xp.evaluate(helpers);
const x=(fn,a)=>xp.evaluate(fn,a);
await x(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.filter(n=>!n.season).map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();$('toast').hidden=true});
xmas.on=await x(()=>festive()&&trackNow()==='carols');
xmas.bevSaysSo=await x(()=>{S.plan.forEach(t=>t.done=true);wait(1);const ok=S.seen.includes('festive');skip();S.talk=null;showTalk();return ok});
await x(()=>{$('toast').hidden=true;S.money=100;at(FEST.tree);hud()});
xmas.treeOffersPresent=await x(()=>$('act').textContent===TXT.openWord);
await xp.click('#act');
xmas.santaHat=await x(()=>S.hat==='santa'&&S.hats.includes('santa')&&S.stamps.includes('christmas'));
xmas.oneADay=await x(()=>{const n=S.presents;openPresent();return S.presents===n&&$('toast').textContent===TXT.presentHad});
const nextDay_=async d=>{await xp.clock.setFixedTime(new Date(d));await x(()=>openPresent())};
for(const d of ['2026-12-25','2026-12-26','2026-12-27'])await nextDay_(d+'T12:00');
xmas.decorations=await x(()=>['minitree','stocking','snowman'].every(i=>S.home.stash[i]===1));
cash0=await x(()=>S.money);await nextDay_('2026-12-28T12:00');xmas.thenMoney=await x(m=>S.money===m+10,cash0);
xmas.musicFileOk=await x(()=>tracks.carols.voices.every(v=>v.notes.every(n=>n==='.'||n==='-'||(v.wave==='drum'?'kh'.includes(n):Number.isFinite(pitch(n))))));
await xp.clock.setFixedTime(new Date('2027-01-05T12:00'));xmas.stillOnTwelfthNight=await x(()=>festive());
await xp.clock.setFixedTime(new Date('2027-01-06T12:00'));
xmas.goneInJanuary=await x(()=>{wait(.2);return !festive()&&!things().some(t=>t.id==='tree')&&trackNow()==='street'});

// 15. Friends round, and the bicycle.
const fp=await open(touch),pal=out.friends={},vel=out.bike={};
const fq=(fn,a)=>fp.evaluate(fn,a);
await fq(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=1000;$('toast').hidden=true});
pal.everyLikeExists=await fq(()=>PARTY.list.every(g=>actors[g.who]&&g.likes.every(id=>item(id))&&g.love.length&&g.meh.length&&g.after.length));
await fq(()=>{enter('home');S.home.items.push({id:'plant',x:100,y:C.furnBase,flip:false});at(places.home.phone);hud()});
pal.phoneOffered=await fq(()=>$('act').textContent===TXT.inviteWord);
await fp.click('#act');pal.listOpens=await fq(()=>S.panel==='invite'&&$('party').disabled);
for(const who of ['nan','sunil','kev'])await fp.click(`[data-ask=${who}]`);
pal.threeAtMost=await fq(()=>[...$('panel').querySelectorAll('[data-ask]')].filter(b=>!b.disabled).length===PARTY.seats.length);
let cash1=await fq(()=>S.money);await fp.click('#party');
pal.theyArrive=await fq(m=>!S.panel&&guests().length===3&&S.money===m-PARTY.snack*3&&trackNow()==='festival'&&things().filter(t=>t.person).length===3,cash1);
const visit_=who=>fq(who=>{$('toast').hidden=true;const i=guests().findIndex(g=>g.who===who);at(PARTY.seats[i]);things().find(t=>t.id==='guest-'+who).act();const said=S.talk.list[0];skip();S.talk=null;showTalk();return said},who);
cash1=await fq(()=>S.money);const nice=await visit_('nan');
pal.happyGuest=nice.includes('cheese plant')&&await fq(m=>S.money===m+PARTY.thanks,cash1);
cash1=await fq(()=>S.money);await visit_('sunil');pal.unimpressedGuest=await fq(m=>S.money===m,cash1);
await visit_('nan');pal.thankedOnce=await fq(m=>S.money===m,cash1);
await visit_('kev');pal.noBonusUnlessAllHappy=await fq(()=>!S.stamps.includes('host'));
await fq(()=>{at(places.home.phone);things().find(t=>t.id==='phone').act()});pal.oneADay=await fq(()=>!S.panel&&$('toast').textContent===TXT.partyHad);
await reload(fp);pal.survivesReload=await fq(()=>guests().length===3&&guests().every(g=>g.done));
await fq(()=>{skip();S.talk=null;showTalk();S.day++;enter('home')});
pal.goneNextDay=await fq(()=>guests().length===0&&trackNow()==='street'||guests().length===0);
pal.allHappyBonus=await fq(()=>{S.home.items.push({id:'sofa',x:250,y:C.furnBase,flip:false},{id:'tv',x:300,y:C.furnBase,flip:false});S.partyDay=S.day;S.guests=['nan','mick','sunil'].map(who=>({who,done:false,happy:false}));
  const m=S.money;for(const g of guests()){chatGuest(g.who);skip();S.talk=null;showTalk()}return S.money===m+PARTY.thanks*3+PARTY.bonus&&S.stamps.includes('host')});

await fq(()=>{goTown();S.money=1000;$('toast').hidden=true;at(BIKE.stand);hud()});
vel.forSale=await fq(()=>$('act').textContent===TXT.bikeWord&&$('bike').hidden);
await fp.click('#act');await fq(()=>{skip()});await fp.locator('#choices button').first().click();
vel.bought=await fq(()=>S.bike&&S.riding&&S.money===1000-BIKE.cost&&S.stamps.includes('wheels')&&!things().some(t=>t.id==='bike'));
const run_=()=>fq(()=>{S.talk=null;showTalk();S.stun=0;at(500);const a=P.x;key.right=1;wait(1);key.right=0;return P.x-a});
const fast=await run_();await fq(()=>hud());await fp.click('#bike');const slow=await run_();
vel.faster=fast>slow*1.4&&await fq(()=>!S.riding);
await fp.keyboard.press('b');vel.keyToggles=await fq(()=>S.riding);
vel.notIndoors=await fq(()=>{enter('home');hud();return !riding()&&$('bike').hidden});
await reload(fp);vel.survivesReload=await fq(()=>S.bike&&S.riding);

// News arrives one piece a day, not all at once.
const np=await open(touch);
out.oneNewsADay=await np.evaluate(()=>{skip();S.seen.push(...beats.map(b=>b.id));weekOne();toWeekTwo();startDay();skip();settle();
  S.seen=S.seen.filter(i=>!news.some(n=>n.id===i));S.newsDay=-1;S.plan.forEach(t=>t.done=false);
  const got=()=>news.filter(n=>S.seen.includes(n.id)).length,clear=()=>{skip();S.talk=null;showTalk()};
  wait(1);clear();wait(3);clear();const first=got();S.day++;wait(1);clear();return first===1&&got()===2});

// 16. Busking, and Town of the Year.
const bp=await open(touch),busk=out.busking={},town=out.townOfTheYear={};
const bq=(fn,a)=>bp.evaluate(fn,a);
busk.notInWeekOne=await bq(()=>{skip();return !things().some(t=>t.id==='busk')});
await bq(()=>{S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.stamps=[];$('toast').hidden=true;at(BUSK.spot);hud()});
busk.songsAreSound=await bq(()=>BUSK.songs.every(s=>s.notes.every(([n,b])=>Number.isFinite(pitch(n))&&b*60/s.bpm>BUSK.window)));
busk.offered=await bq(()=>$('act').textContent===TXT.buskWord);
await bp.click('#act');busk.starts=await bq(()=>S.panel==='busk'&&!!$('strum')&&trackNow()==='hush');
// play every note on time
let takings0=await bq(()=>S.money);
busk.perfectSong=await bq(m=>{const b=S.busk;for(const n of b.notes){while(b.t<n.t)step(1/60);strum()}wait(2);
  return b.done&&b.hits===b.notes.length&&S.money===m+b.hits*BUSK.pay+BUSK.bonus&&S.stamps.includes('busker')},takings0);
busk.showsTakings=await bq(()=>$('panel').textContent.includes(String(S.busk.pay))&&!$('strum'));
await bq(()=>closeOverlay());
busk.oneADay=await bq(()=>{startBusk();return !S.panel&&$('toast').textContent===TXT.buskHad});
takings0=await bq(()=>{S.day++;return S.money});
busk.silenceEarnsNothing=await bq(m=>{startBusk();wait(S.busk.notes.at(-1).t+2);return S.busk.done&&S.busk.pay===0&&S.money===m},takings0);
await bq(()=>{closeOverlay();S.day++;startBusk();BUSK.window=60});
await bp.locator('#strum').tap();busk.tapStrums=await bq(()=>S.busk.hits===1);
await bp.keyboard.press('Space');busk.spaceStrums=await bq(()=>S.busk.hits===2);
takings0=await bq(()=>S.money);await bq(()=>closeOverlay());
busk.walkingAwayPaysNothing=await bq(m=>{wait(30);return !S.panel&&!S.busk&&S.money===m&&trackNow()!=='hush'},takings0);

town.everyStampHasAHint=await bq(()=>stamps.every(s=>s.hint)&&new Set(stamps.map(s=>s.id)).size===stamps.length);
town.goldWithoutChristmas=await bq(()=>AWARDS.list.every((a,i,l)=>!i||a.stamps>l[i-1].stamps)&&AWARDS.list.at(-1).stamps<=stamps.length-1);
town.startsPlain=await bq(()=>{S.stamps=[];return rank()===0&&!things().some(t=>t.id==='statue')});
town.bronzeAnnounced=await bq(()=>{S.stamps=stamps.slice(0,AWARDS.list[0].stamps-1).map(s=>s.id);award(stamps[AWARDS.list[0].stamps-1].id);
  return rank()===1&&$('toast').textContent.includes(AWARDS.list[0].name)});
town.bevHasNews=await bq(()=>{S.seen=S.seen.filter(i=>i!=='bronze');S.newsDay=-1;closePanel();S.phase='day';S.plan.forEach(t=>t.done=false);wait(1);const ok=S.talk?.who===actors.bev.name&&S.seen.includes('bronze');skip();S.talk=null;showTalk();return ok});
town.scrapbookExplains=await bq(()=>{showBook();$('panel').querySelector('[data-stamp=busker]').click();const ok=$('toast').textContent===stamps.find(s=>s.id==='busker').hint;closeOverlay();return ok});
town.statueAtGold=await bq(()=>{S.stamps=stamps.slice(0,AWARDS.list[2].stamps).map(s=>s.id);S.hat='beret';S.hats.push('beret');at(AWARDS.statue);
  const t=things().find(t=>t.id==='statue');t.act();draw();return rank()===3&&$('toast').textContent===TXT.statueLine&&statue().width>0});
town.newYearFireworks=true;
for(const [d,want] of [['12-31',true],['01-01',true],['01-02',false],['06-12',false]]){
  await bp.clock.setFixedTime(new Date((d.startsWith('01')?'2027-':'2026-')+d+'T20:00'));town.newYearFireworks=town.newYearFireworks&&await bq(w=>{draw();return between(SKY)===w},want);
}

// 17. The map, and cooking.
const mp=await open(touch),chart=out.map={},kit=out.kitchen={};
const mq=(fn,a)=>mp.evaluate(fn,a);
await mq(()=>{skip();S.seen.push(...beats.map(b=>b.id),...news.map(n=>n.id));weekOne();toWeekTwo();startDay();skip();settle();S.money=1000;$('toast').hidden=true;at(560);hud()});
await mp.click('#map');chart.opens=await mq(()=>S.panel==='map'&&!!$('panel').querySelector('canvas.map'));
chart.listsWhatsWaiting=await mq(()=>{const t=$('panel').textContent;return waiting().length===0&&openParcels().every(p=>t.includes(actors[p.who].name))&&t.includes(TXT.todoBusk)});
await mp.locator('#panel [data-stop=nipin]').click();
chart.walksThere=await mq(()=>{if(S.panel||!S.goto)return false;wait(20);return Math.abs(gap(P.x+9,KITCHEN.shop))<=C.tapStop+1});
chart.thenOpensTheShop=await mq(()=>S.panel==='pantry');
await mq(()=>closeOverlay());await mq(()=>hud());await mp.click('#map');
// tapping the middle strip of the picture walks to that bit of street
const box=await mp.locator('canvas.map').boundingBox();
await mp.touchscreen.tap(box.x+box.width*.25,box.y+box.height*.5);
chart.tapThePicture=await mq(()=>!S.panel&&!!S.goto&&Math.abs(S.goto.x-C.town*(1/3+1/12))<20);
chart.fromHome=await mq(()=>{S.goto=null;enter('home');walkTo(KITCHEN.stall,null);return S.where==='town'&&!!S.goto});
chart.notFromAbroad=await mq(()=>{S.goto=null;S.where='paris';walkTo(KITCHEN.stall,null);const ok=!S.goto&&$('toast').textContent===TXT.mapAway;goTown();return ok});
await mp.keyboard.press('m');chart.keyOpens=await mq(()=>S.panel==='map');
await mp.keyboard.press('Escape');chart.escapeCloses=await mq(()=>!S.panel);

kit.recipesMakeSense=await mq(()=>KITCHEN.recipes.every(r=>r.needs.every(id=>ingredient(id))&&spr['dish_'+r.id])&&
  KITCHEN.recipes.every(r=>r.sell>r.needs.reduce((n,id)=>n+(ingredient(id).cost||0),0))&&
  KITCHEN.larder.every(i=>i.from.length?i.from.every(f=>f===KITCHEN.corner||personOf(f))&&i.cost>0:crops.some(c=>c.id===i.id)||catches.some(c=>c.id===i.id)));
kit.cookerAtHome=await mq(()=>{enter('home');return S.home.items.some(i=>i.id==='cooker')});
await mq(()=>{S.larder={};const c=S.home.items.find(i=>i.id==='cooker');$('toast').hidden=true;at(c.x);things().find(t=>t.id==='item'+S.home.items.indexOf(c)).act()});
kit.emptyLarder=await mq(()=>S.panel==='kitchen'&&[...$('panel').querySelectorAll('[data-cook]')].every(b=>b.disabled));
await mq(()=>{closeOverlay();S.beds[0]={crop:'pumpkin',day:S.day-9};goTown();travel('village','cab');wait(C.tripSecs+.2);tend(0)});
kit.harvestGoesInLarder=await mq(()=>S.larder.pumpkin===1);
await mq(()=>{goTown();at(KITCHEN.shop);things().find(t=>t.id==='nipin').act()});
let pennies=await mq(()=>S.money);await mp.click('#panel [data-food=flour]');
kit.boughtFlour=await mq(m=>S.larder.flour===1&&S.money===m-ingredient('flour').cost,pennies);
await mq(()=>{closeOverlay();enter('home');overlay(showKitchen)});await mp.click('#panel [data-cook=pie]');
kit.cookedPie=await mq(()=>S.dishes.pie===1&&S.larder.pumpkin===0&&S.larder.flour===0&&S.stamps.includes('chef')&&$('panel').querySelector('[data-cook=pie]').disabled);
await reload(mp);kit.survivesReload=await mq(()=>S.dishes.pie===1&&S.larder.pumpkin===0);
kit.fridayPaysDouble=await mq(()=>{skip();S.talk=null;showTalk();const d=S.day,plain=(S.day=1,stallWorth());while(!marketDay())S.day++;const fri=stallWorth();S.day=d;return fri===plain*KITCHEN.market});
pennies=await mq(()=>{closePanel();goTown();at(KITCHEN.stall);$('toast').hidden=true;return [S.money,stallWorth()]});
await mq(()=>things().find(t=>t.id==='stall').act());
kit.sold=await mq(([m,w])=>w>0&&S.money===m+w&&dishCount()===0&&S.stamps.includes('stall'),pennies);
await mq(()=>things().find(t=>t.id==='stall').act());kit.nothingLeft=await mq(()=>$('toast').textContent===TXT.stallEmpty);
kit.farAwayFood=await mq(()=>{const p=personOf('amelie'),m=S.money;foodOffers(p)[0].pick();return S.larder.butter===1&&S.money===m-ingredient('butter').cost});
kit.aPlateWinsAGuest=await mq(()=>{S.dishes={soup:1};S.home.items=S.home.items.filter(i=>!['sofa','armchair'].includes(i.id));S.partyDay=S.day;S.guests=[{who:'sunil',done:false,happy:false}];
  enter('home');const m=S.money;chatGuest('sunil');const said=S.talk.list[0];skip();S.talk=null;showTalk();return guests()[0].happy&&!S.dishes.soup&&S.money===m+PARTY.thanks+PARTY.bonus&&said.includes('carrot soup')});

// 18. Pictures.
const phone={viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const wide={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const shot=async(name,o,fn)=>{const p=await open(o);await p.evaluate(fn);await p.waitForTimeout(600);await p.screenshot({path:path.join(OUT,name)})};
const outing=(where,x,o=[],suffix='')=>shot(where+suffix+'.png',o[0],`(()=>{weekOne();toWeekTwo();startDay();settle();S.money=300;S.where='${where}';stand(${x});S.cat.love=M.catAdopt;$('toast').hidden=true})()`);
const board=()=>{weekOne();toWeekTwo();S.move={type:'offer',shop:'spine',age:0};morning();plan();showBoard();$('panel').scrollTop=0};
const street=x=>`(()=>{weekOne();S.owned.push(...upgrades.map(u=>u.id));toWeekTwo();S.seen.push('drone','won');like('nan','crumbs',9);like('kev','cod',9);like('ash','cod',9);S.stock.stewed=0;S.move={type:'notice',shop:'spine',age:0};closePanel();startDay();settle();$('toast').hidden=true;at(${x});wait(.3)})()`;
await Promise.all([
  shot('book-phone.png',phone,()=>{weekOne();toWeekTwo();S.cat.love=2;S.story={nan:3,kev:1};like('nan','crumbs',9);S.money=300;S.hats=['cap'];S.hat='cap';S.stamps=['open','regular','story'];overlay(showBook);$('panel').scrollTop=0}),
  outing('home',180,[undefined]),outing('home',180,[phone],'-phone'),outing('village',600,[undefined]),outing('seaside',350,[undefined]),outing('seaside',742,[phone],'-phone'),
  outing('city',300,[undefined]),outing('city',980,[phone],'-phone'),
  outing('airport',300,[undefined]),outing('paris',420,[phone],'-phone'),outing('venice',420,[undefined]),outing('kyoto',330,[phone],'-phone'),
  shot('rain.png',phone,()=>{weekOne();toWeekTwo();S.weather='rain';S.hat='bobble';S.day=M.marketDay+1;closePanel();startDay();settle();$('toast').hidden=true;at(1100);wait(.5)}),
  shot('snow.png',undefined,()=>{weekOne();toWeekTwo();S.weather='snow';S.cat.love=M.catAdopt;S.hat='party';S.day=M.marketDay+1;closePanel();startDay();settle();$('toast').hidden=true;at(1060);key.left=1;wait(.6);key.left=0}),
  shot('cakes-phone.png',phone,()=>{weekOne();toWeekTwo();closePanel();openGame('cakes',()=>{});Object.assign(S.game.mine,{base:1,icing:0});cakesDraw(S.game)}),
  shot('books-phone.png',phone,()=>{weekOne();toWeekTwo();closePanel();openGame('books',()=>{})}),
  shot('teas-phone.png',phone,()=>{weekOne();toWeekTwo();closePanel();openGame('teas',()=>{});S.game.round=3;teaRound(S.game)}),
  shot('quiz-wide.png',wide,()=>{weekOne();toWeekTwo();closePanel();openGame('quiz',()=>{})}),
  shot('board.png',undefined,board),shot('board-phone.png',phone,board),shot('board-wide.png',wide,board),
  shot('evening.png',undefined,()=>{weekOne();$('panel').scrollTop=0}),
  shot('street-east.png',undefined,street(1180)),shot('street-west.png',undefined,street(340)),shot('street-mid.png',undefined,street(1010)),
  shot('fry.png',undefined,()=>{weekOne();toWeekTwo();closePanel();openGame('fry',()=>{});drop(0,'fish');drop(1,'chips');S.game.baskets[0].t=1;S.game.baskets[1].t=4}),
  shot('fry-phone.png',phone,()=>{weekOne();toWeekTwo();closePanel();openGame('fry',()=>{});drop(0,'chips');S.game.baskets[0].t=8}),
  shot('sort-phone.png',phone,()=>{weekOne();toWeekTwo();closePanel();openGame('sort',()=>{})}),
]);
console.log(JSON.stringify(out,null,1),errs);await b.close();server.close();
const bad=[];const scan=(o,at)=>Object.entries(o).forEach(([k,v])=>{if(v===false||v==='FAILED'||v==='not started')bad.push(at+k);else if(v&&typeof v==='object'&&!Array.isArray(v))scan(v,at+k+'.')});
scan(out,'');
// Flags that are meant to be false.
const expected=['idle.won'];
const failed=bad.filter(x=>!expected.includes(x));
if(failed.length)console.log('FAILED:',failed.join(', '));
if(errs.length||failed.length||out.unreachable.length)process.exit(1)})();
