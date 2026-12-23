const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','game'),OUT=path.join(__dirname,'..','build');
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(e?'':d)})});
const hook='window.G={S,P,step,move,interact,advance,press,key,failJob,get C(){return C},get jobs(){return jobs},get actors(){return actors},get platforms(){return platforms},say};}//end';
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
  window.at=(x,y)=>{G.P.x=x-9;G.P.y=y??G.C.ground;G.P.vy=0;G.P.ground=true;G.step(1/60)};
  window.talkTo=a=>{at(G.actors[a].x);G.interact();skip()};
  window.play=id=>{const j=G.jobs.find(j=>j.shop===id);talkTo(j.owner);if(!G.S.job)return 'not started';
    if(j.type==='collect')for(const i of j.items){at(i.x,i.y);skip()}
    if(j.type==='chase')for(let n=0;n<40&&!G.S.job.caught;n++){const q=G.S.job;if(!q.flee){const p=j.perches[q.at];at(p.x,p.y)}else for(let k=0;k<130;k++)G.step(1/60)}
    for(const v of j.visits){talkTo(v.actor)}
    if(j.back)talkTo(j.owner);skip();return G.S.done.includes(id)?'ok':'FAILED'};
};
// 1. full story, failure paths and reload
const p=await open();await p.evaluate(helpers);
await p.screenshot({path:path.join(OUT,'t1.png')});
const out=await p.evaluate(()=>{const r={};skip();
  talkTo('raj');r.lockedEarly=!G.S.job;
  r.crumbs=play('crumbs');
  talkTo('jo');G.press();G.step(1/60);r.jumpSpills=!G.S.job;
  at(300);
  for(const id of ['spine','cod','secondgo','stewed'])r[id]=play(id);
  talkTo('raj');for(let i=0;i<30*60&&G.S.job;i++)G.step(1/60);r.chipsGoCold=!G.S.job&&!G.S.done.includes('duck');
  r.duck=play('duck');talkTo('bev');r.finished=G.S.finished;return r});
await p.waitForTimeout(900);await p.screenshot({path:path.join(OUT,'t2.png')});
await p.reload();await p.waitForFunction(()=>window.G&&G.jobs);
out.savedAfterReload=await p.evaluate(()=>G.S.done.length===6&&G.S.finished&&!G.S.talk);
// 2. which ledges can really be reached by jumping
const q=await open();
out.reach=await q.evaluate(()=>{G.S.talk=null;const C=G.C,P=G.P,ps=G.platforms;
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
  shot('t3.png',undefined,()=>{play('crumbs');talkTo('okafor');at(402,94)}),
  shot('t4.png',{viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2},()=>{talkTo('priya');at(1150)}),
]);
console.log(JSON.stringify(out),errs);await b.close();server.close();
const failed=Object.entries(out).filter(([k,v])=>v===false||v==='FAILED'||v==='not started');
if(errs.length||failed.length||out.reach.unreachableLedges.length||out.reach.unreachableGoals.length)process.exit(1)})();
