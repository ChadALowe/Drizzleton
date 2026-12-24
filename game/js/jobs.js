// Jobs: what you're asked to do, where to go, and talking to people.
const has=id=>S.done.includes(id);
const storyShops=()=>jobs.filter(j=>j.opens);
const opened=()=>storyShops().filter(j=>has(j.id)).length;
const isOpen=shop=>has(jobs.find(j=>j.opens===shop).id);
const perk=id=>perks.find(p=>p.id===id&&has(p.job));
const ready=j=>!has(j.id)&&j.requires.every(has);
const shown=a=>a.hidden!=='true'||(S.won&&S.seen.includes('won')&&!S.dev);

// Fills in an errand's items, perches or visits afresh each time.
function build(t,opts={}){
  const j={...t,items:t.items.slice(),perches:t.perches.slice(),visits:t.visits.slice()};
  const near=x=>(a,b)=>Math.abs(gap(a.x,x))-Math.abs(gap(b.x,x));
  if(t.count){
    if(t.type==='collect'){
      const pool=opts.near!==undefined?spots.slice().sort(near(opts.near)).slice(0,t.count*2)
        :spots.filter(s=>String(t.climb)==='true'||s.y===C.ground);
      j.items=shuffle(pool).slice(0,t.count).map(s=>({...s,sprite:t.sprite}));
    }
    if(t.type==='chase')j.perches=shuffle(spots.filter(s=>s.y<C.perchBelow)).slice(0,t.count);
    if(t.type==='visit')j.visits=shuffle(neighbours.filter(n=>n!==j.owner)).slice(0,t.count).map(a=>({actor:a,line:rand(t.says)}));
  }
  return j;
}
function start(j,task){
  S.job={j,task,got:new Set(),at:0,caught:false,flee:null};
  if(j.block){const [a,b]=String(j.block).split(',').map(Number);S.job.foe={a,b,x:b,dir:-1,cool:0}}
  hud();
}
function remaining(){
  const q=S.job,j=q.j;
  if(j.type==='collect')return j.items.filter((_,i)=>!q.got.has(i)).length;
  if(j.type==='visit')return j.visits.filter(v=>!q.got.has(v.actor)).length;
  return q.caught?0:1;
}
function complete(){
  const {j,task}=S.job;S.job=null;
  say(j.owner,j.done,()=>{
    if(task){task.visited=j.visits.map(v=>v.actor);return finishTask(task)}
    S.done.push(j.id);beep('open');
    if(j.opens){S.opening[j.opens]=0;const p=perks.find(p=>p.job===j.id);if(p)toast(p.text)}
    burst(C.burst,actors[j.owner].x,130);
    if(opened()===storyShops().length)S.evening=M.eveningDelay;
    save();hud();
  });
}
function failJob(msg){const n=actors[S.job.j.owner].name;S.job=null;toast(fill(msg,{name:n}));beep('fail');hud()}

const gap=(a,b)=>away()?a-b:mod(a-b+C.town/2,C.town)-C.town/2;
const waiting=()=>S.plan.filter(t=>t.picked&&!t.done);
// Who has something for you right now.
function wanted(){
  if(S.job)return [];
  if(S.phase==='story')return [...new Set(jobs.filter(ready).map(j=>j.owner))];
  return S.phase==='day'?[...new Set(waiting().map(t=>t.actor))]:[];
}
// Where the player should head next, in town coordinates.
function targets(){
  if(away())return [];
  const at=a=>({x:actors[a].x,y:C.ground-24,a});
  if(!S.job)return wanted().map(at);
  const {j,got}=S.job;
  if(!remaining())return [at(j.owner)];
  if(j.type==='collect')return j.items.filter((_,i)=>!got.has(i)).map(i=>({x:i.x,y:i.y-14}));
  if(j.type==='visit')return j.visits.filter(v=>!got.has(v.actor)).map(v=>at(v.actor));
  const p=S.job.flee||j.perches[S.job.at];return [{x:p.x,y:p.y-12}];
}
// The nearest person in reach, preferring one you're looking for.
function near(){
  if(P.y<=C.ground-8)return;
  if(away())return nearThing();
  const want=new Set(targets().map(t=>t.a));
  return Object.values(actors).filter(a=>shown(a)&&Math.abs(gap(a.x,P.x+9))<=C.reach)
    .sort((a,b)=>want.has(b.id)-want.has(a.id)||Math.abs(gap(a.x,P.x+9))-Math.abs(gap(b.x,P.x+9)))[0]||nearThing();
}
function interact(){
  if(S.panel||S.deco||S.trip)return;
  if(S.talk)return advance();
  const a=near();if(!a)return;
  if(a.act)return a.act();
  const q=S.job;
  if(q){
    const j=q.j,v=j.visits.find(v=>v.actor===a.id&&!q.got.has(a.id));
    if(v){
      q.got.add(a.id);beep('pick');
      const end=!remaining()&&String(j.back)!=='true';
      if(j.fragile||j.quick){toast(a.name+': '+v.line);if(end)complete()}
      else say(a.id,[v.line],()=>{if(end)complete();hud()});
      return hud();
    }
    if(a.id===j.owner)return !remaining()?complete():say(a.id,[j.remind]);
    return say(a.id,[a.idle]);
  }
  if(S.phase==='story'){
    const j=jobs.find(j=>j.owner===a.id&&ready(j));
    if(j)return say(a.id,j.offer,()=>start(j));
    return say(a.id,[jobs.some(j=>j.owner===a.id&&j.opens&&!has(j.id))?TXT.closedOwner:a.idle]);
  }
  const parcel=parcelFor(a.id);
  if(parcel&&S.parcels[parcel.id]==='got')return deliver(parcel);
  const ts=waiting().filter(t=>t.actor===a.id);
  if(ts.length>1)return say(a.id,[TXT.which],null,ts.map(t=>({label:rowText(t),pick:()=>doTask(t)})));
  if(ts.length)return doTask(ts[0]);
  if(parcel)return askParcel(parcel);
  say(a.id,[a.idle]);
}
