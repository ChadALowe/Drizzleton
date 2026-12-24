// Start-up, the screen, the controls and the frame loop.
function hud(){
  const story=S.day===0;
  const c=story?fill(TXT.shops,{n:opened(),total:storyShops().length}):fill(TXT.dayLine,{week:weekNo(),day:dayName(),money:S.money});
  if($('count').textContent!==c)$('count').textContent=c;
  const q=S.job,left=waiting().length;
  let s=story?TXT.noJob:left?fill(TXT.planned,{n:left}):TXT.nothingPicked;
  if(q){
    s=q.j.title;
    if(remaining()>1)s+=' · '+fill(TXT.left,{n:remaining()});
    else if(!remaining())s+=' · '+actors[q.j.owner].name;
  }
  if(away())s=S.deco?TXT.decoHint:here().name;
  if($('goal').textContent!==s)$('goal').textContent=s;
  $('hint').hidden=S.done.length>0||away();
  $('day').hidden=S.phase!=='day'||!!S.deco;
  $('bike').hidden=!S.bike||indoors()||!!(S.ride||S.deco||S.talk||S.game||S.trip);
  $('map').hidden=!S.intro||!!(S.talk||S.game||S.deco||S.trip||S.ride||(S.panel&&S.panel!=='map'));
  const wheels=S.riding?TXT.walkWord:TXT.bikeWord;if($('bike').textContent!==wheels)$('bike').textContent=wheels;
  $('decorate').hidden=S.where!=='home'||!!(S.deco||S.talk||S.game||S.trip);
  $('book').hidden=$('menu').hidden=!!(S.talk||S.game||S.deco);
  $('deco').hidden=!S.deco||!!S.panel;
  for(const n of ['left','right','flip','away'])$('deco-'+n).disabled=!picked();
  document.body.classList.toggle('deco',!!S.deco);
  const b=near(),label=S.talk?TXT.next:b?.label||TXT.talk;
  if($('act').textContent!==label)$('act').textContent=label;
  $('act').style.opacity=S.talk||b?1:.55;
}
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
    if(S.panel==='busk'&&(k===' '||k==='enter')){e.preventDefault();if(!e.repeat)strum();return}
    if(S.panel){if(k==='escape'){if(OVER.includes(S.panel))closeOverlay();else if(S.panel==='board'&&S.phase==='day')closePanel()}return}
    if(S.deco){if(k==='escape')decoDone();else if(map[k]&&DECO[map[k]]){e.preventDefault();DECO[map[k]]()}return}
    const pick=S.talk&&S.talk.i===S.talk.list.length-1&&S.talk.choices?.[k-1];
    if(pick)return choose(pick);
    if(k==='b')return toggleBike();
    if(k==='m')return openMap();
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
  for(const k of ['left','right']){
    const b=$(k);
    b.addEventListener('pointerdown',e=>{key[k]=1;b.setPointerCapture(e.pointerId)});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>key[k]=0);
  }
  $('jump').addEventListener('pointerdown',e=>{e.currentTarget.setPointerCapture(e.pointerId);S.talk?advance():press()});
  for(const n of ['pointerup','pointercancel'])$('jump').addEventListener(n,release);
  $('act').addEventListener('click',()=>{interact();hud()});
  $('talk').addEventListener('click',advance);
  $('day').textContent=TXT.board;
  $('map').textContent=TXT.mapWord;$('map').addEventListener('click',e=>{e.currentTarget.blur();openMap()});
  $('bike').addEventListener('click',e=>{e.currentTarget.blur();toggleBike()});
  $('day').addEventListener('click',e=>{e.currentTarget.blur();if(S.phase==='day'&&!S.talk&&!S.panel)showBoard()});
  for(const [id,show] of [['book',showBook],['menu',showMenu]]){
    $(id).textContent=TXT[id];$(id).addEventListener('click',e=>{e.currentTarget.blur();if(S.panel===id)closeOverlay();else overlay(show)});
  }
  cv.addEventListener('pointerdown',e=>{wake();tap(e);if(e.pointerId!==undefined&&(S.goto||S.deco))cv.setPointerCapture(e.pointerId)});
  // Holding a finger down keeps you heading for it.
  cv.addEventListener('pointermove',e=>{if(S.deco)return decoMove(e);if(e.buttons&&S.goto&&!S.goto.who)S.goto.x=Math.max(away()?8:-C.town,Math.min(away()?roomWidth()-8:2*C.town,spot(e).x))});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,decoUp);
  $('decorate').textContent=TXT.decorate;$('decorate').addEventListener('click',e=>{e.currentTarget.blur();decorate()});
  for(const [n,word] of [['left','◀'],['right','▶'],['flip',TXT.flip],['away',TXT.putAway],['shop',TXT.shopWord],['done',TXT.decoDone]]){
    const b=$('deco-'+n);b.textContent=word;b.addEventListener('click',()=>{DECO[n]();hud()});
  }
  addEventListener('resize',size);addEventListener('pagehide',save);
}
// Puts the player back where the save says they were.
function resume(){
  if(away()){if(places[S.where])stand(entry());else S.where='town'}
  if(S.day>0&&S.cat.x===undefined)newCatSpot();
  if(!S.intro){const i=one('intro');return say(i.getAttribute('who'),lines(i),()=>{S.intro=true;S.seen.push(...news.filter(n=>!n.phase&&!n.season&&!n.rosette).map(n=>n.id));save()})}
  if(S.phase==='story'){if(opened()===storyShops().length)S.evening=M.eveningDelay;return}
  if(S.phase==='morning'){if(S.plan.length)showBoard();else morning();return}
  if(S.phase==='evening'&&S.report)return showEvening();
  if(S.phase==='day'&&!waiting().length&&S.plan.some(t=>t.done))S.evening=M.eveningDelay;
}
const get=async(u,t)=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r[t]()};
const pic=n=>new Promise((ok,no)=>{const i=img[n]=new Image();i.onload=ok;i.onerror=no;i.src=n+'.png'});
Promise.all([get('game.xml','text'),get('atlas.json','json'),...['sky','clouds','far','mid','main','sprites','closed','village','seaside','city','airport','paris','venice','kyoto'].map(pic)]).then(([xml,atlas])=>{
  X=new DOMParser().parseFromString(xml,'application/xml');if(X.querySelector('parsererror'))throw Error('xml');
  ATLAS=atlas;read();load();settleIn();cut();dress();size();bind();place();
  $('title').textContent=TXT.title;$('hint').textContent=matchMedia('(pointer: coarse)').matches?TXT.hintTouch:TXT.hintKeys;
  P.x=C.startX;P.y=C.ground;cam=P.x-VW*C.camLead;
  [674,684,694,1075,1086,306].forEach(x=>birds.push({x,t:0}));
  resume();hud();requestAnimationFrame(loop);window.ready_=true;
}).catch(e=>{console.error(e);$('goal').textContent=TXT?TXT.loadFail:'The game did not load. Reload the page to try again.'});
