const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','game'),OUT=path.join(__dirname,'..','build');
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(e?'':d)})});
const hook='window.G={S,P,step,move,interact,advance,press,release,key,vehicles,get tune(){return tune},trackNow,get tracks(){return tracks},get beats(){return beats},get cam(){return cam},failJob,targets,near,has,perk,get C(){return C},get jobs(){return jobs},get actors(){return actors},get platforms(){return platforms},say};}//end';
(async()=>{
fs.mkdirSync(OUT,{recursive:true});await new Promise(ok=>server.listen(0,ok));
const URL0='http://localhost:'+server.address().port+'/';
const b=await chromium.launch(),errs=[];
const open=async(o={viewport:{width:1280,height:720}})=>{const c=await b.newContext(o),p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
  await p.route('**/game.js',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text()).replace('}//end',hook)})});
  await p.goto(URL0);await p.waitForFunction(()=>window.G&&G.jobs);return p};
const helpers=()=>{
  window.skip=()=>{let n=0;while(G.S.talk&&n++<20)G.advance()};
  window.wait=s=>{for(let i=0;i<s*60;i++)G.step(1/60)};
  window.at=(x,y)=>{G.P.x=x-9;G.P.y=y??G.C.ground;G.P.vy=0;G.P.ground=true;G.step(1/60)};
  window.job=id=>G.jobs.find(j=>j.id===id);
  window.talkTo=a=>{skip();at(G.actors[a].x);skip();G.interact();skip()};
  window.settle=()=>{skip();wait(3);skip();wait(4)};
  // Jumps straight to each goal: checks the job logic.
  window.play=id=>{const j=job(id);talkTo(j.owner);if(G.S.job?.j.id!==id)return 'not started';
    if(j.type==='collect')for(const i of j.items){at(i.x,i.y);skip()}
    if(j.type==='chase')for(let n=0;n<40&&!G.S.job.caught;n++){const q=G.S.job;if(!q.flee){const p=j.perches[q.at];at(p.x,p.y)}else wait(2.2)}
    for(const v of j.visits){talkTo(v.actor)}
    if(String(j.back)==='true')talkTo(j.owner);skip();settle();return G.has(id)?'ok':'FAILED'};
  // Walks a timed job with the arrow keys and returns the seconds to spare.
  window.walkTimed=id=>{const j=job(id),C=G.C,W=C.town;talkTo(j.owner);if(G.S.job?.j.id!==id)return 'not started';
    let left=G.S.job.time;
    for(let f=0;f<60*90&&G.S.job;f++){
      const t=G.targets().map(t=>({t,d:((t.x-(G.P.x+9))%W+W*1.5)%W-W/2})).sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0];
      G.key.right=t.d>4;G.key.left=t.d<-4;
      const foe=G.S.job.foe;if(foe){const d=((foe.x-(G.P.x+9))%W+W*1.5)%W-W/2;if(G.P.ground&&Math.abs(d)<30&&d*t.d>0)G.press()}
      if(Math.abs(t.d)<C.reach&&G.near()?.id===t.t.a){G.interact();skip()}
      if(G.S.job)left=G.S.job.time;G.step(1/60)}
    G.key.left=G.key.right=0;settle();return G.has(id)?+left.toFixed(1):'FAILED'};
};
// 1. the whole story, the failure cases and a reload
const p=await open();await p.evaluate(helpers);
await p.screenshot({path:path.join(OUT,'t1.png')});
const view=await p.evaluate(()=>{const c=document.getElementById('game');return{rows:c.height,covers:c.getBoundingClientRect().width>=innerWidth}});
const out=await p.evaluate(()=>{const r={},C=()=>G.C;skip();
  talkTo('raj');r.lockedEarly=!G.S.job;
  r.crumbs=play('crumbs');
  talkTo('jo');G.press();wait(.2);G.press();wait(.2);r.tapAfterTalkIsSafe=!!G.S.job;
  wait(1);at(G.actors.jo.x);G.press();wait(.1);r.laterJumpSpills=!G.S.job;wait(1);
  // the gull can't be had from the street
  talkTo('terry');at(733);for(let i=0;i<6;i++){G.press();wait(.05);G.release();wait(1)}r.hopDoesNotScareGull=G.S.job.at===0;G.S.job=null;
  for(const id of ['spine','cod','secondgo','stewed','notices'])r[id]=play(id);
  talkTo('raj');wait(20);r.chipsRunOut=!G.S.job&&!G.has('duck');
  r.secondsSpare={duck:walkTimed('duck')};
  r.notFinishedAfterWeekOne=!G.S.finished&&job('crumbs2')!==undefined;
  r.secondsSpare.crumbs2=walkTimed('crumbs2');
  for(const id of ['spine2','cod2','secondgo2','stewed2'])r[id]=play(id);
  r.secondsSpare.duck2=walkTimed('duck2');
  // walking into Flatley on a timed run holds you up
  r.plans=play('plans');
  r.vote=play('vote');r.finished=G.S.finished;
  r.flatleyBeats=G.beats.every(b=>G.S.seen.includes(b.id));
  r.musicPartsLineUp=Object.values(G.tracks).every(t=>new Set(t.voices.map(v=>v.notes.length)).size===1&&t.voices[0].notes.length%8===0);
  r.festivalTune=G.trackNow()==='festival';return r});
await p.waitForTimeout(900);await p.screenshot({path:path.join(OUT,'t2.png')});
await p.reload();await p.waitForFunction(()=>window.G&&G.jobs);
out.screenFits=view.rows===216&&view.covers;
out.savedAfterReload=await p.evaluate(()=>G.S.done.length===G.jobs.length&&G.S.finished&&!G.S.talk);
// a save from the shorter game carries on into week two
await p.evaluate(()=>{G.S.done.length=0;G.S.done.push('crumbs','spine','cod','secondgo','stewed','duck');G.S.finished=true});
await p.reload();await p.waitForFunction(()=>window.G&&G.jobs);
out.oldSaveCarriesOn=await p.evaluate(()=>G.S.done.length===6&&!G.S.finished&&G.targets().length===7);
// tap for a hop, hold for a big jump
const hops=await (await open()).evaluate(()=>{G.S.talk=null;G.S.guard=0;const peak=tap=>{G.P.y=G.C.ground;G.P.ground=true;G.P.x=900;let top=G.P.y;G.press();for(let f=0;f<90;f++){G.step(1/60);if(tap&&f===2)G.release();top=Math.min(top,G.P.y)}return Math.round(G.C.ground-top)};return[peak(true),peak(false)]});
out.tapAndHoldHeights=hops;out.tapIsSmaller=hops[0]<hops[1]*.75;
// real key presses: a tap hops, a hold jumps, and the arrows walk
const k=await open();await k.evaluate(helpers);await k.evaluate(()=>{localStorage.clear();skip();G.S.guard=0;at(900)});
const peak=async ms=>{await k.evaluate(()=>{window.top1=G.C.ground;const f=()=>{top1=Math.min(top1,G.P.y);if(window.rec)requestAnimationFrame(f)};window.rec=1;f()});
  await k.keyboard.down('Space');await k.waitForTimeout(ms);await k.keyboard.up('Space');await k.waitForTimeout(900);return k.evaluate(()=>{rec=0;return Math.round(G.C.ground-top1)})};
const tap=await peak(20),hold=await peak(600);out.keyTapAndHold=[tap,hold];out.keysJumpHigherWhenHeld=hold>tap+8;
const x0=await k.evaluate(()=>G.P.x);await k.keyboard.down('ArrowLeft');await k.waitForTimeout(500);await k.keyboard.up('ArrowLeft');
out.keysWalk=await k.evaluate(x=>x-G.P.x>20,x0);
await k.evaluate(()=>{const P=G.P;at(640);for(let i=0;i<3000;i++){const s=G.vehicles?.(true);G.step(1/60);if(s&&s.some(v=>v.k==='bus'&&Math.abs(v.centre-(P.x+9-G.cam))<4))break}});
await k.screenshot({path:path.join(OUT,'t6.png')});
// Flatley blocks a walker, not a jumper
out.bump=await k.evaluate(()=>{skip();G.S.done.length=0;G.S.done.push('crumbs','spine','cod','secondgo','stewed');G.S.seen.push(...G.beats.map(b=>b.id));
  const go=jumping=>{G.S.job=null;G.S.stun=0;talkTo('raj');G.S.guard=0;const f=G.S.job.foe;f.x=1300;f.a=f.b=1300;f.cool=0;at(1270);let held=false;G.key.right=1;
    for(let i=0;i<90;i++){if(jumping&&i===8)G.press();G.step(1/60);held=held||G.S.stun>0}G.key.right=0;return held};
  return {walkerStopped:go(false),jumperStopped:go(true)}});
out.flatleyStopsWalkersOnly=out.bump.walkerStopped&&!out.bump.jumperStopped;delete out.bump;
await k.keyboard.press('KeyM');await k.waitForTimeout(400);
const n0=await k.evaluate(()=>G.tune.step);await k.waitForTimeout(1500);out.musicPlaying=await k.evaluate(n=>G.tune.step-n>3,n0);
// each theme, at the right moment
out.themes=await k.evaluate(()=>{G.S.job=null;G.S.dev=null;G.S.finished=false;const a=G.trackNow();G.S.job={j:G.jobs.find(j=>j.timer),got:new Set()};const b=G.trackNow();G.S.job=null;G.S.dev={x:0,leave:0};const c=G.trackNow();G.S.dev=null;return a+','+b+','+c});
out.themesSwitch=out.themes==='street,hurry,crane';
// 2. which ledges can really be reached by jumping
const q=await open();
out.reach=await q.evaluate(()=>{G.S.talk=null;G.S.guard=0;const C=G.C,P=G.P,ps=G.platforms;
  const surf=[{x0:0,x1:C.town,y:C.ground},...ps],seen=new Set([0]),todo=[0];
  while(todo.length){const s=surf[todo.shift()];
    for(let x=s.x0;x<=s.x1;x+=4)for(const d of[-1,0,1])for(const wait of[0,14,26])for(const jump of[1,0]){
      P.x=x-9;P.y=s.y;P.vy=0;P.ground=true;P.coyote=C.coyote;P.buffer=0;P.drop=0;G.key.left=G.key.right=0;if(jump)G.press();
      for(let f=0;f<100;f++){G.key.left=f>=wait&&d<0;G.key.right=f>=wait&&d>0;G.move(1/60);if(f>2&&P.ground&&(P.y!==s.y||!jump))break}
      if(P.ground){const i=surf.findIndex((t,i)=>i&&t.y===P.y&&((P.x+9-t.x0+3+C.town)%C.town)<=t.x1-t.x0+6);if(i>0&&!seen.has(i)){seen.add(i);todo.push(i)}}
    }}
  G.key.left=G.key.right=0;
  const bad=surf.filter((_,i)=>!seen.has(i));
  const need=G.jobs.flatMap(j=>[...j.items,...j.perches]);
  const lost=need.filter(n=>!surf.some((s,i)=>seen.has(i)&&s.y===n.y&&n.x>=s.x0-6&&n.x<=s.x1+6));
  return {unreachableLedges:bad,unreachableGoals:lost}});
// 3. pictures mid-game, desktop and phone
const shot=async(name,o,fn)=>{const p=await open(o);await p.evaluate(helpers);await p.evaluate(()=>{localStorage.clear();skip()});await p.evaluate(fn);await p.waitForTimeout(700);await p.screenshot({path:path.join(OUT,name)})};
await Promise.all([
  shot('t3.png',undefined,()=>{play('crumbs');play('spine');talkTo('terry');at(733,144);wait(.3);at(1150,86);wait(1.8)}),
  shot('t7.png',undefined,()=>{wait(2.6)}),
  shot('t8.png',undefined,()=>{talkTo('raj');G.S.job={j:job('duck'),got:new Set(),time:11,foe:{a:1180,b:1180,x:1180,dir:-1,cool:0}};at(1140);skip()}),
  shot('t4.png',{viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2},()=>{talkTo('priya');at(1150)}),
  shot('t5.png',{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},()=>{talkTo('priya');at(1150)}),
]);
console.log(JSON.stringify(out),errs);await b.close();server.close();
const failed=Object.entries(out).filter(([k,v])=>v===false||v==='FAILED'||v==='not started');
if(errs.length||failed.length||out.reach.unreachableLedges.length||out.reach.unreachableGoals.length)process.exit(1)})();
