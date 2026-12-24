// Plays the game end to end in a real browser: week one, the managed weeks, both shop games
// and the vote, then checks saves, controls, reachable places and takes pictures.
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
    else while(!game.over){const i=game.queue[game.at];sortInto(good?rightBin(i,game.rule):SORT.bins.find(b=>b!==rightBin(i,game.rule)))}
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
  document.querySelectorAll('#panel .row').forEach((_,i)=>{const b=document.querySelectorAll('#panel .row')[i];if(!b.disabled)b.click()});
  r.cannotOverspend=spent()<=daylight()&&!!document.querySelector('#panel .row:disabled');r.notEnoughForAll=r.wanted>r.daylight;return r});
await reload(p);
out.morningSurvivesReload=await p.evaluate(()=>S.phase==='morning'&&S.panel==='board'&&S.plan.some(t=>t.picked));
await p.evaluate(()=>{S.plan.forEach(t=>t.picked=false)});
out.season=await p.evaluate(()=>{const bad=[],log=[];walked=0;let days=0;
  while(!S.won&&days<30){days++;const day=S.day,vote=voteToday();bad.push(...playDay().map(x=>'day '+day+': '+x));
    log.push({day,money:S.money,owned:S.owned.length,support:support()});
    if(!S.won){nextDay();skip()}}
  return {days,won:S.won,bad,owned:S.owned.length,of:upgrades.length,money:S.money,support:support(),need:M.supportNeeded,drone:S.droneDone,
    regulars:neighbours.filter(favourite).length,moves:S.moveCount,walkSecondsPerDay:Math.round(walked/C.walk/days),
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

// 6. A save from the earlier game carries its six shops over.
const o=await open();
await o.evaluate(()=>{removeEventListener('pagehide',save);localStorage.clear();
  localStorage.setItem('drizzleton-high-street-1',JSON.stringify({done:['crumbs','spine','cod','secondgo','stewed','duck','crumbs2'],intro:true,seen:['hello','six']}))});
await reload(o);
out.oldSaveCarriesOn=await o.evaluate(()=>{const n=opened();settle();return n===6&&S.phase==='evening'});

// 7. Controls: tap to hop, hold to jump higher, arrows walk, Flatley stops walkers only, music plays.
const k=await open();await k.evaluate(()=>{skip();S.seen.push(...beats.map(b=>b.id));S.guard=0;at(900)});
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

// 9. Pictures.
const phone={viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const wide={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const shot=async(name,o,fn)=>{const p=await open(o);await p.evaluate(fn);await p.waitForTimeout(600);await p.screenshot({path:path.join(OUT,name)})};
const board=()=>{weekOne();toWeekTwo();S.move={type:'offer',shop:'spine',age:0};morning();plan();showBoard();$('panel').scrollTop=0};
const street=x=>`(()=>{weekOne();S.owned.push(...upgrades.map(u=>u.id));toWeekTwo();S.seen.push('drone','won');like('nan','crumbs',9);like('kev','cod',9);like('ash','cod',9);S.stock.stewed=0;S.move={type:'notice',shop:'spine',age:0};closePanel();startDay();settle();$('toast').hidden=true;at(${x});wait(.3)})()`;
await Promise.all([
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
