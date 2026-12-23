{
// All numbers, words, people and jobs come from game.xml.
const $=id=>document.getElementById(id), cv=$('game'), g=cv.getContext('2d'), img={};
const mod=(a,n)=>((a%n)+n)%n;
let C,X,TXT,ATLAS,jobs,perks,beats,pitches,tracks,devId,actors,platforms,zones,spr={},hidden=0,VW=384,cam=0,T=0,last=0;
const P={x:0,y:0,vy:0,ground:true,left:false,go:0,dist:0,coyote:0,buffer:0,drop:0};
const S={done:[],time:0,intro:false,finished:false,job:null,talk:null,guard:0,seen:[],music:true,dev:null,beatWait:0,stun:0,drive:null,toast:0,sound:true,opening:{}};
const key={}, birds=[], parts=[], prevVeh={};

const num=v=>v!==null&&v!==''&&!isNaN(v)?+v:v;
const attrs=e=>Object.fromEntries([...e.attributes].map(a=>[a.name,num(a.value)]));
const all=(s,r=X)=>[...r.querySelectorAll(s)];
const lines=e=>all('l',e).map(l=>l.textContent);
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]);

function read(){
  C=attrs(X.querySelector('tuning'));TXT=attrs(X.querySelector('text'));
  TXT=Object.fromEntries(Object.entries(TXT).map(([k,v])=>[k,String(v)]));
  platforms=all('platforms > p').map(attrs);zones=all('zone').map(e=>+e.getAttribute('x'));
  actors=Object.fromEntries(all('actors > a').map(e=>[e.getAttribute('id'),attrs(e)]));
  perks=all('perks > perk').map(attrs);
  devId=X.querySelector('beats').getAttribute('who');pitches=lines(X.querySelector('pitches'));
  beats=all('beats > beat').map(e=>({...attrs(e),after:(e.getAttribute('after')||'').split(' ').filter(Boolean),say:lines(e)}));
  tracks=Object.fromEntries(all('music > track').map(t=>[t.getAttribute('id'),{bpm:+t.getAttribute('bpm'),
    voices:all('voice',t).map(v=>({...attrs(v),notes:v.textContent.trim().split(/\s+/)}))}]));
  jobs=all('job').map(e=>({...attrs(e),items:all('item',e).map(attrs),perches:all('perch',e).map(attrs),
    visits:all('visit',e).map(attrs),requires:(e.getAttribute('requires')||'').split(' ').filter(Boolean),
    offer:lines(e.querySelector('offer')),remind:e.querySelector('remind').textContent,done:lines(e.querySelector('done'))}));
}
const store=()=>C&&X.querySelector('save').getAttribute('key');
function save(){try{localStorage.setItem(store(),JSON.stringify({done:S.done,time:S.time,intro:S.intro,finished:S.finished,sound:S.sound,music:S.music,seen:S.seen}))}catch(e){}}
function load(){try{Object.assign(S,JSON.parse(localStorage.getItem(store())||'{}'))}catch(e){}}

/* ---------- sound ---------- */
let audio;
function beep(name){
  if(!S.sound||!audio)return;
  const s=X.querySelector('sounds'),step=+s.getAttribute('step');
  String(s.getAttribute(name)).split(',').forEach((f,i)=>{
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*step;
    o.type='square';o.frequency.value=+f;v.gain.setValueAtTime(+s.getAttribute('gain'),t);v.gain.exponentialRampToValueAtTime(.001,t+step);
    o.connect(v).connect(audio.destination);o.start(t);o.stop(t+step);
  });
}
const wake=()=>{try{audio=audio||new AudioContext();audio.resume()}catch(e){}};

/* ---------- music ---------- */
const tune={id:null,step:0,next:0};
let noise;
const pitch=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*2**((12*(+m[3]+1)+'C D EF G A B'.indexOf(m[1])+(m[2]?1:0)-69)/12)};
const trackNow=()=>S.finished&&!S.dev?'festival':S.dev?'crane':S.job&&S.job.j.timer?'hurry':'street';
function note(v,n,t,len){
  const vol=audio.createGain(),end=t+len;vol.connect(audio.destination);
  if(v.wave==='drum'){
    if(n==='h'){
      if(!noise){noise=audio.createBuffer(1,audio.sampleRate/10,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
      const s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=6000;s.connect(f).connect(vol);
      vol.gain.setValueAtTime(v.gain*.6,t);vol.gain.exponentialRampToValueAtTime(.001,t+.05);s.start(t);s.stop(t+.06);
    }else{
      const o=audio.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);o.connect(vol);
      vol.gain.setValueAtTime(v.gain*2,t);vol.gain.exponentialRampToValueAtTime(.001,t+.14);o.start(t);o.stop(t+.15);
    }
    return;
  }
  const o=audio.createOscillator();o.type=v.wave;o.frequency.value=pitch(n);o.connect(vol);
  vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(v.gain,t+.01);vol.gain.setValueAtTime(v.gain,t+len*.6);vol.gain.exponentialRampToValueAtTime(.001,end);
  o.start(t);o.stop(end);
}
function playMusic(){
  if(!audio||!S.music||audio.state!=='running')return;
  const id=trackNow(),tr=tracks[id],beat=30/tr.bpm,now=audio.currentTime;
  if(id!==tune.id){tune.id=id;tune.step=0;tune.next=now+.05}
  if(tune.next<now)tune.next=now+.05;
  const open=shops().filter(j=>has(j.id)).length;
  while(tune.next<now+.25){
    for(const v of tr.voices){
      const i=tune.step%v.notes.length,n=v.notes[i];
      if(open<v.from||n==='.'||n==='-')continue;
      let len=1;while(v.notes[i+len]==='-')len++;
      note(v,n,tune.next,len*beat);
    }
    tune.next+=beat;tune.step++;
  }
}

/* ---------- words ---------- */
function say(who,list,after){S.talk={who:actors[who].name,list:[...list],i:0,after};key.left=key.right=0;showTalk();beep('talk')}
function showTalk(){const t=S.talk;$('talk').hidden=!t;if(t){$('who').textContent=t.who;$('line').textContent=t.list[t.i];$('more').textContent=TXT.next+' ▸'}}
function advance(){
  const t=S.talk;if(!t)return;
  if(++t.i<t.list.length){showTalk();beep('talk');return}
  S.talk=null;S.guard=C.talkGuard;showTalk();if(t.after)t.after();
}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;S.toast=C.toastSecs}

/* ---------- jobs ---------- */
const has=id=>S.done.includes(id);
const perk=id=>perks.find(p=>p.id===id&&has(p.job));
const opened=()=>jobs.filter(j=>j.opens&&has(j.id)).length;
const ready=j=>!has(j.id)&&j.requires.every(has)&&opened()>=(j.needShops||0);
const shown=a=>a.hidden!=='true'||(S.finished&&S.seen.includes('won')&&!S.dev);
const shops=()=>jobs.filter(j=>j.opens), again=()=>jobs.filter(j=>j.week===2);
const day=()=>Math.floor(S.time/C.daySecs);
function start(j){
  S.job={j,got:new Set(),at:0,caught:false,flee:null,time:j.timer?j.timer+(perk('crowd')?.secs||0):0};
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
  const j=S.job.j;S.job=null;
  say(j.owner,j.done,()=>{
    S.done.push(j.id);beep('open');if(j.final)S.drive=0;
    if(j.opens){S.opening[j.opens]=0;const p=perks.find(p=>p.job===j.id);if(p)toast(p.text)}
    if(j.final){S.finished=true;burst(C.confetti,P.x,20)}else burst(40,actors[j.owner].x,130);
    save();hud();
  });
}
function failJob(msg){const n=actors[S.job.j.owner].name;S.job=null;toast(fill(msg,{name:n}));beep('fail');hud()}
// Where the player should head next, in town coordinates.
function targets(){
  const at=a=>({x:actors[a].x,y:C.ground-24,a});
  if(!S.job)return S.finished?[]:[...new Set(jobs.filter(ready).map(j=>j.owner))].map(at);
  const {j,got}=S.job;
  if(!remaining())return [at(j.owner)];
  if(j.type==='collect')return j.items.filter((_,i)=>!got.has(i)).map(i=>({x:i.x,y:i.y-14}));
  if(j.type==='visit')return j.visits.filter(v=>!got.has(v.actor)).map(v=>at(v.actor));
  const p=S.job.flee||j.perches[S.job.at];return [{x:p.x,y:p.y-12}];
}
const gap=(a,b)=>mod(a-b+C.town/2,C.town)-C.town/2;
const near=()=>Object.values(actors).filter(a=>shown(a)&&Math.abs(gap(a.x,P.x+9))<=C.reach&&P.y>C.ground-8)
  .sort((a,b)=>Math.abs(gap(a.x,P.x+9))-Math.abs(gap(b.x,P.x+9)))[0];

function interact(){
  if(S.talk)return advance();
  const a=near();if(!a)return;
  const q=S.job;
  if(q){
    const j=q.j,v=j.visits.find(v=>v.actor===a.id&&!q.got.has(a.id));
    if(v){
      q.got.add(a.id);beep('pick');
      const end=!remaining()&&String(j.back)!=='true';
      if(j.timer||j.fragile||j.quick){toast(a.name+': '+v.line);if(end)complete()}
      else say(a.id,[v.line],()=>{if(end)complete();hud()});
      return hud();
    }
    if(a.id===j.owner)return !remaining()?complete():say(a.id,[j.remind]);
    return say(a.id,[a.idle]);
  }
  const j=jobs.find(j=>j.owner===a.id&&ready(j));
  if(j)return say(a.id,j.offer,()=>start(j));
  say(a.id,[jobs.some(j=>j.owner===a.id&&j.opens&&!has(j.id))?TXT.closedOwner:a.idle]);
}

function hud(){
  const n=shops().filter(j=>has(j.id)).length,m2=again().filter(j=>has(j.id)).length,total=shops().length;
  const days=TXT.days.split(','),d=days[day()]||TXT.lateDay;
  const c=d+' · '+(n<total?fill(TXT.shops,{n,total}):m2<total?fill(TXT.busy,{n:m2,total}):S.finished?TXT.won:!has('plans')?TXT.stop:TXT.voteDay);
  if($('count').textContent!==c)$('count').textContent=c;
  let s=TXT.noJob;const q=S.job;
  if(q){
    s=q.j.title;
    if(q.j.timer)s+=' · '+fill(TXT.time,{n:Math.ceil(q.time)});
    else if(remaining()>1)s+=' · '+fill(TXT.left,{n:remaining()});
    else if(!remaining())s+=' · '+actors[q.j.owner].name;
  }else if(S.finished){
    const m=Math.floor(S.time/60),sec=String(Math.floor(S.time%60)).padStart(2,'0');s=fill(day()<4?TXT.early:day()===4?TXT.friday:TXT.late,{time:m+':'+sec});
  }
  if($('goal').textContent!==s)$('goal').textContent=s;
  $('hint').hidden=S.done.length>0;
  const b=near();$('act').textContent=S.talk?TXT.next:TXT.talk;$('act').style.opacity=S.talk||b?1:.55;
}

/* ---------- world ---------- */
function burst(n,x,y){
  const cols=['#c8313c','#f4efe8','#2f5fa8','#ffd24a','#9af07a','#ff6ac0'];
  for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*(n>50?VW:40),y:y+Math.random()*(n>50?-60:10),vx:(Math.random()-.5)*50,vy:-Math.random()*60,life:2+Math.random()*3,c:cols[i%6],g:90});
}
function splash(x){
  for(let i=0;i<26;i++)parts.push({x:x+(Math.random()-.5)*30,y:196,vx:(Math.random()-.5)*60,vy:-60-Math.random()*90,life:.8,c:i%3?'#b9d4ea':'#eef6ff',g:300});
}
// Taps that carry on after a conversation closes are ignored, so they can't spill anything.
const press=()=>{if(S.guard>0){S.guard=C.talkGuard;return}P.buffer=C.jumpBuffer};
const release=()=>{const q=S.job,full=C.jump*(q&&q.j.jumpMul&&!remaining()?q.j.jumpMul:1);if(!P.ground&&P.vy<full*C.jumpCut)P.vy=full*C.jumpCut};
function move(dt){
  const q=S.job,heavy=q&&q.j.speed&&!remaining();
  const d=S.talk||S.stun>0?0:(key.right?1:0)-(key.left?1:0);
  P.go=d;if(d){P.left=d<0;const v=C.walk*(perk('bun')?.walk||1)*(heavy?q.j.speed:1);P.x+=d*v*dt;P.dist+=v*dt}
  P.coyote=P.ground?C.coyote:P.coyote-dt;P.buffer-=dt;P.drop-=dt;
  if(S.talk||S.stun>0)P.buffer=0;
  if(P.buffer>0&&P.coyote>0){
    P.vy=C.jump*(heavy?q.j.jumpMul:1);P.ground=false;P.coyote=P.buffer=0;beep('jumpUp');
    if(q&&q.j.fragile&&!perk('flask'))failJob(TXT.spilled);
  }
  const cx=P.x+9,on=p=>mod(cx-p.x0+3,C.town)<=p.x1-p.x0+6;
  if(key.down&&P.ground&&P.y<C.ground){P.drop=.25;P.ground=false}
  if(P.ground&&P.y<C.ground&&!platforms.some(p=>p.y===P.y&&on(p)))P.ground=false;
  if(!P.ground){
    const was=P.y;P.vy+=C.gravity*dt;P.y+=P.vy*dt;
    if(P.vy>0){
      const hit=P.drop<=0&&platforms.filter(p=>was<=p.y&&P.y>=p.y&&on(p)).sort((a,b)=>a.y-b.y)[0];
      if(hit){P.y=hit.y;P.vy=0;P.ground=true}
      else if(P.y>=C.ground){P.y=C.ground;P.vy=0;P.ground=true}
    }
  }
}
function step(dt){
  T+=dt;
  if(S.intro&&!S.finished&&!S.talk)S.time+=dt;
  S.guard-=dt;S.stun-=dt;
  if(S.drive!==null&&!S.talk)S.drive+=dt;
  if(S.dev&&S.dev.leave>0){S.dev.x+=S.dev.dir*C.leaveSpeed*dt;if((S.dev.leave-=dt)<=0)S.dev=null}
  // Flatley turns up once things have moved on, between jobs.
  if(S.intro&&!S.talk&&!S.job&&!S.dev&&P.ground){
    const due=beats.filter(b=>!S.seen.includes(b.id)&&opened()>=(b.shops||0)&&b.after.every(has));
    if(due.length&&(S.beatWait+=dt)>C.beatDelay){
      const b=due.at(-1),side=P.left?-1:1;due.forEach(d=>S.seen.push(d.id));S.beatWait=0;
      S.dev={x:P.x+9+side*30,dir:side,leave:0};
      say(devId,b.say,()=>{S.dev.leave=C.leaveSecs;save()});
    }
  }
  move(dt);
  cam=P.x-VW*C.camLead;
  const q=S.job;
  if(q&&!S.talk){
    const j=q.j,cx=P.x+9,f=q.foe;
    if(f){
      f.x+=f.dir*C.foeSpeed*dt;f.cool-=dt;if(f.x<f.a)f.dir=1;if(f.x>f.b)f.dir=-1;
      if(f.cool<=0&&Math.abs(gap(f.x,cx))<C.bumpReach&&P.y>C.ground-C.bumpHeight){
        f.cool=C.bumpCool;S.stun=C.stunSecs;beep('fail');toast(pitches[Math.floor(Math.random()*pitches.length)]);
      }
    }
    if(j.type==='collect')j.items.forEach((it,i)=>{
      if(!q.got.has(i)&&Math.abs(gap(it.x,cx))<12&&Math.abs(it.y-P.y)<18){q.got.add(i);beep('pick');burst(8,it.x,it.y-8);hud()}
    });
    if(j.type==='chase'&&!q.caught){
      const last=q.at===j.perches.length-1,p=j.perches[q.at];
      if(q.flee){
        const f=q.flee,n=j.perches[q.at];f.t+=dt/f.dur;const k=Math.min(1,f.t);
        f.x=f.from.x+gap(n.x,f.from.x)*k;f.y=f.from.y+(n.y-f.from.y)*k-Math.sin(k*Math.PI)*50;
        if(k===1)q.flee=null;
      }else if(P.ground&&Math.abs(gap(p.x,cx))<(last?14:C.gullNear)&&Math.abs(p.y-P.y)<=((j.flyer!=='drone'&&perk('gull')?.reach)||C.gullReach)){
        if(last){q.caught=true;beep('pick');burst(12,p.x,p.y-8)}
        else{q.at++;q.flee={from:p,x:p.x,y:p.y,t:0,dur:1.6};beep('fail')}
        hud();
      }
    }
    if(q.j.timer){q.time-=dt;if(q.time<=0)failJob(TXT.cold);hud()}
  }
  for(const v of vehicles(true))for(const z of zones){
    const k=v.i+':'+z,d=v.centre-near01(z,200),was=prevVeh[k];prevVeh[k]=d;
    if(was<0&&d>=0&&d<20){
      const sx=near01(z,200);if(sx<-40||sx>VW+40)continue;
      splash(cam+sx);
      if(Math.abs(gap(z,P.x+9))<C.splashHalf&&P.y>C.ground-C.splashBelow&&!S.talk){
        beep('splash');
        if(perk('wellies'))toast(TXT.dry);
        else if(S.job&&S.job.j.fragile)failJob(TXT.spilled);
        else if(S.job&&S.job.j.timer){S.job.time-=C.splashCost;toast(TXT.chilly)}
        else toast(TXT.splash);
      }
    }
  }
  for(const b of birds){
    if(!b.t&&Math.abs(gap(b.x+4,P.x+9))<16&&P.y>C.ground-10)b.t=.01;
    if(b.t){b.t+=dt;if(b.t>7)b.t=0}
  }
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.vy+=p.g*dt;p.vx*=.99;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g<200&&p.vy>30)p.vy=30;if(p.life<=0)parts.splice(i,1)}
  for(const k in S.opening){S.opening[k]+=dt/C.shutterSecs;if(S.opening[k]>=1)delete S.opening[k]}
  if(S.toast>0&&(S.toast-=dt)<=0)$('toast').hidden=true;
}

/* ---------- drawing ---------- */
const near01=(x,w)=>mod(x-cam+w,C.town)-w;
const traffic={far:[['cyc',620,38],['car3',60,84],['bus',560,84],['car1',900,84],['van',1300,84],['car0',1720,84]],
  near:[['car2',180,-92],['car0',700,-92],['cyc',1050,-40],['car1',1250,-92],['van',1650,-92],['car3',1950,-92]]};
function vehicles(farLane){
  const L=C.trafficLoop;
  return traffic[farLane?'far':'near'].map(([k,x,s],i)=>{
    const sx=mod(x+T*s-cam+140,L)-140,name=k==='cyc'?'cyc'+Math.floor(T*6)%4:k;
    return {i,k,name,sx,centre:sx+ATLAS.sprites[name][2]/2};
  });
}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function cut(){
  for(const [k,[x,y,w,h]] of Object.entries(ATLAS.sprites)){
    spr[k]=[false,true].map(flip=>{const c=mk(w,h),q=c.getContext('2d');if(flip){q.translate(w,0);q.scale(-1,1)}q.drawImage(img.sprites,x,y,w,h,0,0,w,h);return c});
  }
}
function put(k,x,base,left){const s=spr[k][left?1:0];x=Math.round(x);if(x>VW||x+s.width<0)return;g.drawImage(s,x,Math.round(base-s.height))}
function tile(im,off,y=0){for(let x=-Math.floor(mod(off,im.width));x<VW;x+=im.width)g.drawImage(im,x,y)}
function shutters(){
  for(const [k,[sx,sy,w,h,x,y]] of Object.entries(ATLAS.closed)){
    const t=S.opening[k]??(S.done.includes(k)?1:0);if(t>=1)continue;
    const cutY=Math.round(h*t*t);
    for(let dx=near01(x,w);dx<VW;dx+=C.town)g.drawImage(img.closed,sx,sy+cutY,w,h-cutY,Math.round(dx),y,w,h-cutY);
  }
}
// Every climbable edge gets the same gold trim, drawn from the platform list.
function ledges(){
  for(const p of platforms){
    const w=p.x1-p.x0;
    for(let x=near01(p.x0,w);x<VW;x+=C.town){
      const X0=Math.round(x);g.fillStyle=C.ledgeTop;g.fillRect(X0,p.y,w,1);g.fillStyle=C.ledgeEdge;g.fillRect(X0,p.y+1,w,1);
      g.globalAlpha=.5;g.fillStyle=C.ledgeShade;g.fillRect(X0+1,p.y+2,w-2,1);
      for(let b=3;b<w-1;b+=24){g.fillRect(X0+b,p.y+2,2,3)}g.globalAlpha=1;
    }
  }
}
// The town map from the bookshop: you, and where you're wanted.
function townMap(list){
  const w=Math.min(C.mapW,VW-24),x=Math.round((VW-w)/2),y=Math.round(hidden)+C.mapY,at=v=>x+Math.round(mod(v,C.town)/C.town*w);
  g.globalAlpha=.7;g.fillStyle='#1d1a2e';g.fillRect(x-3,y-4,w+6,9);g.globalAlpha=1;g.fillStyle='#8b8aa5';g.fillRect(x,y,w,1);
  g.fillStyle='#ffd24a';for(const t of list)g.fillRect(at(t.x)-1,y-2,3,5);
  g.fillStyle='#9af07a';g.fillRect(at(P.x+9)-1,y-3,2,7);
}
function actorsDraw(){
  for(const a of Object.values(actors).filter(shown)){
    const x=near01(a.x-9,40);put(a.sprite,x,C.ground,gap(P.x+9,a.x)<0);
  }
}
const peds=[['p1',120,20],['p0',620,-16],['p3',860,-24],['p2',455,18],['p1',1130,-19],['p2',1420,17],['p0',300,22],['p3',60,-15]];
function draw(){
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,cam*C.clouds+T*C.cloudDrift);tile(img.far,cam*C.far);tile(img.mid,cam*C.mid);
  const tr=ATLAS.sprites.train,run=mod(T*95+330,900);
  for(let o=near01(1301,300);o<VW;o+=C.town){g.save();g.beginPath();g.rect(Math.round(o),0,111,109);g.clip();put('train',o-tr[2]+run,105);g.restore()}
  tile(img.main,cam);shutters();ledges();
  if(!S.finished){put('digger'+Math.floor(T*1.2)%2,near01(C.diggerX-32,80),C.ground);put('board',near01(C.signX-25,60),C.ground)}
  else if(S.drive!==null&&S.drive<C.driveSecs)put('digger0',near01(C.diggerX-32-S.drive*C.driveSpeed,80),C.ground);
  const count=S.finished?peds.length:Math.min(peds.length,C.basePeds+S.done.length);
  peds.slice(0,count).forEach(([k,x,s],i)=>put(k+Math.floor(T*Math.abs(s)/3.2+i)%6,near01(x+T*s,40),C.ground-3+i%2,s<0));
  actorsDraw();
  for(const b of birds){
    if(!b.t)put('pig'+(Math.floor(T*2+b.x*.37)%3?0:1),near01(b.x,40),C.ground-1,b.x%2);
    else if(b.t<3)put('gull'+Math.floor(b.t*12)%2,near01(b.x+b.t*45*(b.x%2?1:-1),40),C.ground-4-b.t*60);
  }
  const q=S.job;
  if(S.dev){const l=S.dev.leave>0;put(l?'flat'+Math.floor(T*8)%6:'flatley',near01(S.dev.x-9,40),C.ground,l?S.dev.dir<0:gap(P.x+9,S.dev.x)<0)}
  if(q?.foe)put('flat'+Math.floor(T*6)%6,near01(q.foe.x-9,40),C.ground,q.foe.dir<0);
  if(q){
    if(q.j.type==='collect')q.j.items.forEach((it,i)=>{if(!q.got.has(i))put(it.sprite,near01(it.x-5,40),it.y-1+Math.round(Math.sin(T*4+i)))});
    if(q.j.type==='chase'&&!q.caught){
      const p=q.flee||q.j.perches[q.at],x=near01(p.x-7,40),flap=q.flee?Math.floor(T*12)%2:Math.floor(T*2)%2;
      put((q.j.flyer||'gull')+flap,x,p.y);put(q.j.loot,x+2,p.y+3);
    }
  }
  const px=Math.round(P.x-cam);
  put(!P.ground?'player0':P.go?'player'+Math.floor(P.dist/C.stride)%6:'playeri',px,P.y,P.left);
  if(q){
    const c=q.j.carry||(q.j.speed&&!remaining()?'sack':q.caught?q.j.loot:null);
    if(c){const s=ATLAS.sprites[c];put(c,px+(P.left?4-s[2]:13),P.y-6,P.left)}
  }
  for(const v of vehicles(true)){
    const hides=px+14>v.sx&&px+4<v.sx+ATLAS.sprites[v.name][2]&&P.y>C.laneFar-ATLAS.sprites[v.name][3];
    g.globalAlpha=hides?C.seeThrough:1;put(v.name,v.sx,C.laneFar+(v.k==='cyc'?-3:v.k==='bus'||v.k==='van'?1:0),false);g.globalAlpha=1;
  }
  for(const v of vehicles(false))put(v.name,v.sx,C.laneNear,true);
  // puddle warning while a vehicle is closing in
  if(vehicles(true).some(v=>zones.some(z=>{const d=near01(z,200)-v.centre;return d>0&&d<C.splashWarn&&Math.abs(gap(z,P.x+9))<80}))){
    for(const z of zones){const x=near01(z,200);if(Math.floor(T*8)%2)put('bang',x-4,194)}
  }
  for(const p of parts){g.fillStyle=p.c;g.fillRect(Math.round(p.x-cam),Math.round(p.y),2,2)}
  const bob=Math.round(Math.sin(T*5)),list=targets();
  if(perk('map'))townMap(list);
  for(const t of list){const x=near01(t.x-4,40);put('bang',x,t.y-2+bob)}
  const a=near();if(a&&!S.talk&&!list.some(t=>t.a===a.id))put('chat',near01(a.x-6,40),C.ground-26+bob);
  if(list.length){
    const t=list.map(t=>({d:gap(t.x,P.x+9),t})).sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0],sx=t.d+P.x+9-cam;
    if(sx<0||sx>VW){const x=sx<0?5:VW-6,s=sx<0?-1:1;
      g.fillStyle='#1d1a2e';for(let i=0;i<9;i++)g.fillRect(x+s*(3-i)-1,130-i-1,3,i*2+3);
      g.fillStyle='#ffd24a';for(let i=0;i<8;i++)g.fillRect(x+s*(2-i),130-i,1,i*2+1)}
  }
}

/* ---------- page ---------- */
function size(){
  const d=devicePixelRatio||1,bar=innerWidth<=C.phoneW?C.padBar:0,W=Math.round(innerWidth*d),H=Math.round((innerHeight-bar)*d);
  const scale=Math.max(1,Math.min(Math.round(H/C.viewH),Math.floor(W/C.minViewW)));
  VW=Math.ceil(W/scale);hidden=Math.max(0,C.viewH-H/scale);cv.width=VW;cv.height=C.viewH;
  cv.style.bottom=bar+'px';cv.style.width=VW*scale/d+'px';cv.style.height=C.viewH*scale/d+'px';g.imageSmoothingEnabled=false;
}
function loop(now){playMusic();const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);hud();draw();requestAnimationFrame(loop)}
function bind(){
  const map={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'down',s:'down'};
  addEventListener('keydown',e=>{
    wake();const k=e.key.toLowerCase(),btn=e.target.tagName==='BUTTON';
    if(map[k]){key[map[k]]=1;e.preventDefault()}
    else if((k===' '||k==='arrowup'||k==='w')&&!S.talk&&!(btn&&k===' ')){e.preventDefault();if(!e.repeat)press()}
    else if(btn&&(k===' '||k==='enter'))return;
    else if(S.talk&&(k===' '||k==='enter'||k==='e')){e.preventDefault();if(!e.repeat)advance()}
    else if((k==='e'||k==='enter')&&!e.repeat){interact();hud()}
  });
  addEventListener('keyup',e=>{const n=e.key.toLowerCase(),k=map[n];if(k)key[k]=0;if(n===' '||n==='arrowup'||n==='w')release()});
  addEventListener('blur',()=>{key.left=key.right=key.down=0});
  addEventListener('pointerdown',wake);
  document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume()});
  const mlabel=()=>$('music').textContent=S.music?TXT.musicOn:TXT.musicOff;mlabel();
  $('music').addEventListener('click',e=>{S.music=!S.music;tune.id=null;mlabel();save();e.currentTarget.blur()});
  for(const k of ['left','right']){
    const b=$(k);
    b.addEventListener('pointerdown',e=>{key[k]=1;b.setPointerCapture(e.pointerId)});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>key[k]=0);
  }
  $('jump').addEventListener('pointerdown',e=>{e.currentTarget.setPointerCapture(e.pointerId);S.talk?advance():press()});
  for(const n of ['pointerup','pointercancel'])$('jump').addEventListener(n,release);
  $('act').addEventListener('click',()=>{interact();hud()});
  $('talk').addEventListener('click',advance);
  const label=()=>$('sound').textContent=S.sound?TXT.soundOn:TXT.soundOff;label();
  $('sound').addEventListener('click',e=>{S.sound=!S.sound;label();save();e.currentTarget.blur()});
  let sure=0;$('restart').textContent=TXT.restart;
  $('restart').addEventListener('click',e=>{
    if(!sure){e.currentTarget.textContent=TXT.restartSure;sure=setTimeout(()=>{sure=0;$('restart').textContent=TXT.restart},3000);return}
    try{localStorage.removeItem(store())}catch(x){}
    removeEventListener('pagehide',save);location.reload();
  });
  addEventListener('resize',size);addEventListener('pagehide',save);
}
const get=async(u,t)=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r[t]()};
const pic=n=>new Promise((ok,no)=>{const i=img[n]=new Image();i.onload=ok;i.onerror=no;i.src=n+'.png'});
Promise.all([get('game.xml','text'),get('atlas.json','json'),...['sky','clouds','far','mid','main','sprites','closed'].map(pic)]).then(([xml,atlas])=>{
  X=new DOMParser().parseFromString(xml,'application/xml');if(X.querySelector('parsererror'))throw Error('xml');
  ATLAS=atlas;read();load();S.finished=jobs.some(j=>j.final&&has(j.id));cut();size();bind();
  $('title').textContent=TXT.title;$('hint').textContent=matchMedia('(pointer: coarse)').matches?TXT.hintTouch:TXT.hintKeys;
  P.x=C.startX;P.y=C.ground;cam=P.x-VW*C.camLead;
  [674,684,694,1075,1086,306].forEach(x=>birds.push({x,t:0}));
  if(!S.intro){const i=X.querySelector('intro');say(i.getAttribute('who'),lines(i),()=>{S.intro=true;save()})}
  hud();requestAnimationFrame(loop);
}).catch(e=>{console.error(e);$('goal').textContent='The game did not load. Reload the page to try again.'});
}//end
