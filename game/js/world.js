// Moving, jumping, traffic and everything that changes over time.
function burst(n,x,y){
  const cols=['#c8313c','#f4efe8','#2f5fa8','#ffd24a','#9af07a','#ff6ac0'];
  for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*(n>50?VW:40),y:y+Math.random()*(n>50?-60:10),vx:(Math.random()-.5)*50,vy:-Math.random()*60,life:2+Math.random()*3,c:cols[i%6],g:90});
}
function splash(x){
  for(let i=0;i<26;i++)parts.push({x:x+(Math.random()-.5)*30,y:196,vx:(Math.random()-.5)*60,vy:-60-Math.random()*90,life:.8,c:i%3?'#b9d4ea':'#eef6ff',g:300});
}
// Taps that carry on after a conversation closes are ignored, so they can't spill anything.
const press=()=>{if(S.panel||S.deco||S.trip)return;if(S.guard>0){S.guard=C.talkGuard;return}P.buffer=C.jumpBuffer;P.letGo=false};
// A tap can be over before the next frame has even started the jump, so remember that it was let go.
const release=()=>{if(P.buffer>0)P.letGo=true;const q=S.job,full=C.jump*(q&&q.j.jumpMul&&!remaining()?q.j.jumpMul:1);if(!P.ground&&P.vy<full*C.jumpCut)P.vy=full*C.jumpCut};
function move(dt){
  const q=S.job,heavy=q&&q.j.speed&&!remaining();
  const keys=(key.right?1:0)-(key.left?1:0);if(keys)S.goto=null;
  const d=S.talk||S.panel||S.deco||S.stun>0?0:keys||steer();
  P.go=d;if(d){P.left=d<0;const v=C.walk*(riding()?BIKE.speed:1)*(perk('bun')?.walk||1)*(S.cuppa===S.day?C.cuppaWalk:1)*(heavy?q.j.speed:1);P.x+=d*v*dt;P.dist+=v*dt}
  P.coyote=P.ground?C.coyote:P.coyote-dt;P.buffer-=dt;P.drop-=dt;
  if(S.talk||S.panel||S.stun>0)P.buffer=0;
  if(P.buffer>0&&P.coyote>0){
    P.vy=C.jump*(heavy?q.j.jumpMul:1)*(P.letGo?C.jumpCut:1);P.letGo=false;P.ground=false;P.coyote=P.buffer=0;beep('jumpUp');
    if(q&&q.j.fragile&&!perk('flask'))failJob(TXT.spilled);
  }
  if(away())P.x=Math.max(-1,Math.min(roomWidth()-17,P.x));
  const cx=P.x+9,on=p=>!away()&&mod(cx-p.x0+3,C.town)<=p.x1-p.x0+6;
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
  S.guard-=dt;S.stun-=dt;S.party-=dt;
  stepGame(dt);stepBusk(dt);
  if(S.trip){if((S.trip.t+=dt)>C.tripSecs)S.trip=null;return stepFx(dt)}
  if(away()){stepAway(dt);return stepFx(dt)}
  if(S.drive!==null&&!S.talk)S.drive+=dt;
  if(S.dev&&S.dev.leave>0){S.dev.x+=S.dev.dir*C.leaveSpeed*dt;if((S.dev.leave-=dt)<=0)S.dev=null}
  const free=!S.talk&&!S.job&&!S.panel&&!S.game;
  // Flatley turns up once things have moved on, between jobs. A day winds up after he's had his say.
  const due=S.intro&&free?beats.filter(b=>!S.seen.includes(b.id)&&(b.on==='drone'?S.phase==='day'&&S.day>=M.droneDay:b.on==='won'?S.won&&S.phase==='day':S.phase==='story'&&opened()>=b.shops)):[];
  if(due.length){
    if(!S.dev&&P.ground&&(S.beatWait+=dt)>C.beatDelay){
      const b=due.at(-1),side=P.left?-1:1;due.forEach(d=>S.seen.push(d.id));S.beatWait=0;
      S.dev={x:P.x+9+side*30,dir:side,leave:0};
      if(b.on==='won')S.drive=0;
      say(devId,b.say,()=>{S.dev.leave=C.leaveSecs;save()});
    }
  }else if(S.evening>0&&free&&!S.dev&&(S.evening-=dt)<=0)evening();
  // Older saves hear about the house and the trips out.
  // One piece of news a day, and anything seasonal jumps the queue.
  const fresh_=S.intro&&free&&!S.talk&&!S.dev&&S.newsDay!==S.day&&(S.phase==='day'||S.phase==='story')&&
    news.filter(n=>!S.seen.includes(n.id)&&(!n.phase||n.phase===S.phase)&&(!n.season||festive())&&(!n.rosette||rank()>=n.rosette))
      .sort((a,b)=>!!(b.season||b.rosette)-!!(a.season||a.rosette))[0];
  if(fresh_){S.newsDay=S.day;S.seen.push(fresh_.id);say(fresh_.who,fresh_.l);save()}
  move(dt);
  cam=P.x-VW*C.camLead;
  stepTown(dt);
  const q=S.job;
  if(q&&!S.talk&&!S.panel){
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
        else toast(TXT.splash);
      }
    }
  }
  for(const b of birds){
    if(!b.t&&Math.abs(gap(b.x+4,P.x+9))<16&&P.y>C.ground-10)b.t=.01;
    if(b.t){b.t+=dt;if(b.t>7)b.t=0}
  }
  stepFx(dt);
}
// Confetti, splashes, shutters and messages carry on wherever you are.
function stepFx(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.vy+=p.g*dt;p.vx*=.99;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g<200&&p.vy>30)p.vy=30;if(p.life<=0)parts.splice(i,1)}
  for(const k in S.opening){S.opening[k]+=dt/C.shutterSecs;if(S.opening[k]>=1)delete S.opening[k]}
  if(S.toast>0&&(S.toast-=dt)<=0)$('toast').hidden=true;
}
