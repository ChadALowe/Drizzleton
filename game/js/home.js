// Your house: the room, decorating it, the catalogue and the wardrobe.
const item=id=>furniture.find(f=>f.id===id);
const paperOf=(set,id)=>set.find(p=>p.id===id)||set[0];
const surfaces=()=>S.home.items.filter(i=>item(i.id).surf);
const sizeOf=id=>{const [,,w,h]=ATLAS.sprites['f_'+id];return {w,h}};

// Gives a new player (or an older save) their furniture and clothes.
function settleIn(){
  if(!S.home)S.home={items:all('start > i').map(e=>{const {id,x}=attrs(e);return {id,x,y:baseOf(id),flip:false}}),
    stash:{},paper:papers[0].id,floor:floorings[0].id,papers:[papers[0].id],floors:[floorings[0].id]};
  // The cooker turns up for everyone, older saves included.
  if(!S.home.items.some(i=>i.id==='cooker')&&!S.home.stash.cooker)S.home.items.push({id:'cooker',x:KITCHEN.cookerX,y:C.furnBase,flip:false});
  for(const [part,opts] of Object.entries(clothes))if(!opts.some(o=>o.id===S.look[part]))S.look[part]=opts[0].id;
}
const baseOf=id=>({rug:C.rugBase,wall:C.wallLow-12,floor:C.furnBase,small:C.furnBase})[item(id).at];

// Comfort counts each kind of thing once, so a room full of one chair doesn't count.
function cosiness(){
  const kinds=[...new Set(S.home.items.map(i=>i.id))];
  return kinds.reduce((n,id)=>n+item(id).cosy,0)+paperOf(papers,S.home.paper).cosy+paperOf(floorings,S.home.floor).cosy;
}
const restBonus=()=>S.home&&cosiness()>=M.cosyGoal?M.cosyDaylight:0;
function changed(){if(cosiness()>=M.cosyGoal)award('home');save()}

/* ---------- using things ---------- */
const USES={
  sleep(){
    if(S.phase!=='day')return toast(TXT.notTired);
    say('home',[TXT.sleepAsk],null,[{label:TXT.sleepYes,pick:()=>{S.job=null;evening()}},{label:TXT.notYet_,pick:()=>{}}]);
  },
  wardrobe(){overlay(showWardrobe)},
  music(){S.music=!S.music;tune.id=null;toast(S.music?TXT.musicOn:TXT.musicOff);save()},
  cuppa(){
    if(S.cuppa===S.day)return toast(TXT.cuppaHad);
    S.cuppa=S.day;beep('purr');toast(TXT.cuppaDone);save();
  },
  cat(){
    if(!catFriend())return toast(fill(TXT.catStray,{name:catName}));
    const c=catPos();love(c.x,c.y);
  },
  say(f){toast(rand(f.say));beep('talk')},
  piano(f){toast(rand(f.say));beep('open')},
  dog(){
    if(!S.dog)return toast(fill(TXT.dogNone,{name:dog.name}));
    const d=dogPos();love(d.x,d.y);
  },
  cook(){overlay(showKitchen)},
  records(){
    if(!S.records.length)return toast(TXT.noRecords);
    // Each press puts the next one on, then lifts the needle after the last.
    S.record=S.records[S.records.indexOf(S.record)+1]||'';
    if(S.record)S.music=true;
    toast(S.record?fill(TXT.nowPlaying,{name:records.find(r=>r.id===S.record).name}):TXT.recordOff);save();
  },
};
const LABELS={sleep:'sleep',wardrobe:'change',music:'listen',cuppa:'brew',cat:'pet',say:'use',piano:'playWord',dog:'pet',records:'recordsWord',cook:'cookWord'};
function homeThings(){
  const out=[thing('exit',places.home.exit,TXT.leave,()=>goTown())];
  out.push(thing('phone',places.home.phone,TXT.inviteWord,phone),...guestThings());
  S.home.items.forEach((it,i)=>{const f=item(it.id);if(f.act)out.push(thing('item'+i,it.x,TXT[LABELS[f.act]],()=>USES[f.act](f)))});
  return out;
}
// The item drawn on top under a point in the room, if any.
function itemAt(x,y){
  for(let i=drawOrder().length-1;i>=0;i--){
    const n=drawOrder()[i],it=S.home.items[n],{w,h}=sizeOf(it.id),pad=4;
    if(x>=it.x-w/2-pad&&x<=it.x+w/2+pad&&y>=it.y-h-pad&&y<=it.y+pad)return n;
  }
  return -1;
}
const LAYER={wall:0,rug:1,floor:2,small:3};
const drawOrder=()=>S.home.items.map((_,i)=>i).sort((a,b)=>LAYER[item(S.home.items[a].id).at]-LAYER[item(S.home.items[b].id).at]);

/* ---------- decorating ---------- */
function decorate(){
  if(S.job)return toast(TXT.busy);
  S.deco={sel:-1,drag:null,cam};S.goto=null;key.left=key.right=0;hud();
}
function decoDone(){S.deco=null;changed();hud()}
const clampX=(id,x)=>{const {w}=sizeOf(id);return Math.round(Math.max(w/2+2,Math.min(C.roomW-w/2-2,x)))};
// Small things hop onto whatever they're dropped on.
function settle_(it){
  if(item(it.id).at!=='small')return;
  const s=surfaces().find(s=>s!==it&&Math.abs(s.x-it.x)<=sizeOf(s.id).w/2);
  it.y=s?s.y-item(s.id).surf:C.furnBase;
}
const pointer=e=>{const r=cv.getBoundingClientRect();return {sx:(e.clientX-r.left)*VW/r.width,y:(e.clientY-r.top)*C.viewH/r.height}};
function decoDown(e){
  const d=S.deco,p=pointer(e),x=p.sx+cam,n=itemAt(x,p.y);
  d.sel=n;
  if(n>=0){const it=S.home.items[n];d.drag={n,dx:it.x-x,dy:it.y-p.y,sx:p.sx,y:p.y}}
  else d.drag={n:-1,sx:p.sx,from:cam};
  hud();
}
function decoMove(e){
  const d=S.deco,g_=d?.drag;if(!g_)return;
  const p=pointer(e);
  if(g_.n<0){d.cam=g_.from-(p.sx-g_.sx);return}
  g_.sx=p.sx;g_.y=p.y;dragTo();
}
function dragTo(){
  const d=S.deco,g_=d.drag,it=S.home.items[g_.n],f=item(it.id);
  it.x=clampX(it.id,g_.sx+d.cam+g_.dx);
  if(f.at==='wall')it.y=Math.round(Math.max(C.wallHigh,Math.min(C.wallLow,g_.y+g_.dy)));
  if(f.at==='small')it.y=Math.round(Math.max(C.wallHigh,Math.min(C.furnBase,g_.y+g_.dy)));
}
function decoUp(){
  const d=S.deco;if(!d?.drag)return;
  if(d.drag.n>=0){settle_(S.home.items[d.drag.n]);changed()}
  d.drag=null;
}
const picked=()=>S.deco&&S.home.items[S.deco.sel];
const DECO={
  left(){const it=picked();if(it){it.x=clampX(it.id,it.x-C.nudge);settle_(it);save()}},
  right(){const it=picked();if(it){it.x=clampX(it.id,it.x+C.nudge);settle_(it);save()}},
  flip(){const it=picked();if(it){it.flip=!it.flip;save()}},
  away(){const it=picked();if(!it)return;S.home.items.splice(S.deco.sel,1);S.home.stash[it.id]=(S.home.stash[it.id]||0)+1;S.deco.sel=-1;changed();hud()},
  shop(){overlay(showCatalogue)},
  done(){decoDone()},
};
function stepHome(dt){
  const d=S.deco;
  if(!d){cam=camFor();return}
  const g_=d.drag;
  if(g_&&g_.n>=0){
    const push=g_.sx<C.panEdge?-1:g_.sx>VW-C.panEdge?1:0;
    if(push){d.cam+=push*C.panSpeed*dt;dragTo()}
  }
  d.cam=C.roomW<=VW?(C.roomW-VW)/2:Math.max(0,Math.min(C.roomW-VW,d.cam));
  cam=d.cam;
}
// Puts a thing in the middle of what you can see, ready to drag.
function put_(id){
  const it={id,x:clampX(id,cam+VW/2),y:baseOf(id),flip:false};
  settle_(it);S.home.items.push(it);
  if(!S.deco)decorate();
  S.deco.sel=S.home.items.length-1;under=null;closePanel();changed();hud();
}

/* ---------- buying ---------- */
function card(pic,name,note,label,fn,off,id){
  const c=el('div','card'),words=el('div'),b=button(label,fn),art=el('div','art');art.append(pic);
  b.disabled=!!off;b.dataset.buy=id;words.append(el('b',null,name),el('small',null,note),b);c.append(art,words);return c;
}
const price_=n=>n?fill(TXT.buy,{cost:n}):TXT.gratis;
function furnitureCard(f,again){
  const stored=S.home.stash[f.id]||0,inRoom=S.home.items.filter(i=>i.id===f.id).length;
  const note=['♥'+f.cosy,inRoom?fill(TXT.placed,{n:inRoom}):''].filter(Boolean).join(' · ');
  const atHome=S.where==='home';
  const get=()=>{
    if(atHome&&stored){S.home.stash[f.id]--;return put_(f.id)}
    if(S.money<f.cost)return;
    S.money-=f.cost;beep('pick');
    if(atHome)return put_(f.id);
    S.home.stash[f.id]=stored+1;toast(TXT.homeSoon);save();again();
  };
  const label=atHome&&stored?fill(TXT.inStore,{n:stored}):price_(f.cost);
  return card(icon('f_'+f.id,2),f.name,note,label,get,!(atHome&&stored)&&S.money<f.cost,f.id);
}
function swatch(p){
  const c=el('canvas','icon'),q=c.getContext('2d');c.width=c.height=20;c.style.width=c.style.height='40px';
  paint(q,0,0,20,20,p,0);return c;
}
function paperCard(p,set,owned,field,again){
  const has_=S.home[owned].includes(p.id),on=S.home[field]===p.id;
  return card(swatch(p),p.name,'♥'+p.cosy,on?TXT.using:has_?TXT.use:price_(p.cost),()=>{
    if(!has_){if(S.money<p.cost)return;S.money-=p.cost;S.home[owned].push(p.id);beep('pick')}
    S.home[field]=p.id;changed();again();
  },on||(!has_&&S.money<p.cost),p.id);
}
let tab='furnitureTab';
function showCatalogue(){
  const tabs=el('div','acts'),grid=el('div','grid stock'),mine=o=>!o.where;
  for(const t of ['furnitureTab','wallsTab','floorsTab']){const b=button(TXT[t],()=>{tab=t;showCatalogue()},t===tab?'go':'');b.id=t;tabs.append(b)}
  if(tab==='furnitureTab')for(const f of furniture.filter(f=>mine(f)||S.home.stash[f.id]))grid.append(furnitureCard(f,showCatalogue));
  else{
    const [set,owned,field]=tab==='wallsTab'?[papers,'papers','paper']:[floorings,'floors','floor'];
    for(const p of set.filter(p=>mine(p)||S.home[owned].includes(p.id)))grid.append(paperCard(p,set,owned,field,showCatalogue));
  }
  const cosy=cosiness();
  openPanel('shop',TXT.shopWord,el('p','fund',fill(TXT.fund,{money:S.money})),
    el('p','sky',cosy>=M.cosyGoal?TXT.cosyDone:fill(TXT.cosy,{n:cosy,need:M.cosyGoal})),tabs,grid,closeFoot());
}
// The shops you can only get to by going there. Each sells whatever is marked with its name.
function showStall(){
  const at_=S.stall.shop,grid=el('div','grid stock'),theirs=o=>o.where===at_,body=[el('p','fund',fill(TXT.fund,{money:S.money}))];
  const again=()=>{showStall();hud()},add=(c)=>grid.append(c);
  if(S.stall.sells==='shells'){
    const b=button(S.shells?fill(TXT.sell,{n:S.shells*M.shellPrice}):TXT.noShells,()=>{sellShells();showStall()},'go');b.id='sell';b.disabled=!S.shells;body.push(b);
  }
  if(at_==='paws')add(card(icon('dogsit',4),dog.name,'',S.dog?TXT.adoptedAlready:fill(TXT.adopt,{n:dog.cost}),()=>{
    if(S.money<dog.cost)return;
    S.money-=dog.cost;S.dog=true;love(P.x+9,P.y);toast(fill(TXT.adopted,{name:dog.name}));award('dog');save();again();
  },S.dog||S.money<dog.cost,'dog'));
  if(at_==='groove')for(const r of records){
    const has_=S.records.includes(r.id);
    add(card(icon('record',3),r.name,'',has_?TXT.owned_:price_(r.cost),()=>{
      if(S.money<r.cost)return;
      S.money-=r.cost;S.records.push(r.id);beep('pick');save();
      if(!S.home.items.some(i=>i.id==='recordplayer')&&!S.home.stash.recordplayer)toast(TXT.needPlayer);
      again();
    },has_||S.money<r.cost,r.id));
  }
  for(const f of furniture.filter(theirs))add(furnitureCard(f,showStall));
  for(const [part,opts] of Object.entries(clothes))for(const o of opts.filter(theirs)){
    const has_=S.wardrobe.includes(part+':'+o.id),on=S.look[part]===o.id,dot=el('i','dot');dot.style.background=o.colour;
    add(card(dot,o.name,TXT[part+'Head'],on?TXT.wearing:has_?TXT.wear:price_(o.cost),()=>{wearClothes(part,o);again()},on||(!has_&&S.money<o.cost),o.id));
  }
  for(const h of hats.filter(theirs)){
    const has_=S.hats.includes(h.id);
    add(card(icon('hat_'+h.id,3),h.name,'',S.hat===h.id?TXT.wearing:has_?TXT.wear:price_(h.cost),()=>{wearHat(h);again()},!has_&&S.money<h.cost,h.id));
  }
  for(const p of papers.filter(theirs))add(paperCard(p,papers,'papers','paper',showStall));
  for(const p of floorings.filter(theirs))add(paperCard(p,floorings,'floors','floor',showStall));
  openPanel('shop',S.stall.title,...body,grid,closeFoot());
}

/* ---------- clothes ---------- */
const worn=part=>clothes[part].find(o=>o.id===S.look[part]);
const mixHex=(a,b,t)=>[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt((b||a).slice(i,i+2),16)*t));
// The player is drawn in marker colours; swap them for whatever's being worn.
function dress(){
  const swap=new Map();
  for(const [part,shades] of Object.entries(ATLAS.dye))for(const [marker,to,t] of shades)
    swap.set(mixHex(marker,null,0).join(),mixHex(worn(part).colour,to,t));
  const from=worn('style').sprite;
  for(const n of ['0','1','2','3','4','5','i']){
    spr['me'+n]=spr[from+n].map(src=>{
      const c=mk(src.width,src.height),q=c.getContext('2d');q.drawImage(src,0,0);
      const d=q.getImageData(0,0,c.width,c.height),a=d.data;
      for(let i=0;i<a.length;i+=4){
        const to=a[i+3]&&swap.get(a[i]+','+a[i+1]+','+a[i+2]);
        if(to){a[i]=to[0];a[i+1]=to[1];a[i+2]=to[2]}
      }
      q.putImageData(d,0,0);return c;
    });
  }
}
function wearClothes(part,o){
  const id=part+':'+o.id,cost=o.cost||0;
  if(cost&&!S.wardrobe.includes(id)){if(S.money<cost)return;S.money-=cost;S.wardrobe.push(id);beep('pick')}
  S.look[part]=o.id;dress();award('outfit');save();
}
function showWardrobe(){
  const me=icon('mei',5);me.classList.add('me');
  const top=el('div','mirror');top.append(me);
  if(S.hat){const h=icon('hat_'+S.hat,5);h.classList.add('onhead');top.append(h)}
  const body=[top,el('p','fund',fill(TXT.fund,{money:S.money}))];
  for(const [part,opts] of Object.entries(clothes)){
    const row=el('div','swatches');
    // City clothes turn up here once you've bought them.
    for(const o of opts.filter(o=>!o.where||S.wardrobe.includes(part+':'+o.id))){
      const owned=!o.cost||S.wardrobe.includes(part+':'+o.id),on=S.look[part]===o.id;
      const b=button('',()=>{wearClothes(part,o);showWardrobe()},'swatch'+(on?' on':''));
      if(o.colour){const dot=el('i');dot.style.background=o.colour;b.append(dot)}
      b.append(el('small',null,o.name+(owned?'':' £'+o.cost)));
      b.dataset.wear=part+':'+o.id;b.setAttribute('aria-pressed',on);b.disabled=!owned&&S.money<o.cost;row.append(b);
    }
    body.push(el('h3',null,TXT[part+'Head']),row);
  }
  const mine=hats.filter(h=>S.hats.includes(h.id));
  const row=el('div','swatches');
  if(!mine.length)row.append(el('p',null,TXT.noHats));
  else for(const h of [null,...mine]){
    const on=(h?h.id:'')===S.hat,b=button('',()=>{S.hat=h?h.id:'';save();showWardrobe()},'swatch'+(on?' on':''));
    if(h)b.append(icon('hat_'+h.id,2));
    b.append(el('small',null,h?h.name:TXT.noHat));b.dataset.hat=h?h.id:'none';row.append(b);
  }
  body.push(el('h3',null,TXT.hatHead),row,closeFoot());
  openPanel('wardrobe',TXT.wardrobeTitle,...body);
}

/* ---------- drawing the room ---------- */
function paint(q,x,y,w,h,p,shift){
  const r=(a,b,c,d,col)=>{const x0=Math.max(a,x),y0=Math.max(b,y),x1=Math.min(a+c,x+w),y1=Math.min(b+d,y+h);if(x1>x0&&y1>y0){q.fillStyle=col;q.fillRect(x0,y0,x1-x0,y1-y0)}};
  r(x,y,w,h,p.a);
  const each=(dx,dy,fn)=>{for(let j=0,Y=y;Y<y+h;j++,Y+=dy)for(let X0=x-mod(x+shift,dx)-dx,i=Math.floor((X0+shift)/dx);X0<x+w;X0+=dx,i++)fn(X0,Y,i,j)};
  if(p.pattern==='plain')each(12,14,(X0,Y,i,j)=>r(X0+(j%2)*6,Y+6,1,1,p.b));
  if(p.pattern==='stripe')each(12,h,(X0,Y)=>{r(X0,Y,5,h,p.b);r(X0+8,Y,1,h,p.b)});
  if(p.pattern==='dots')each(10,10,(X0,Y,i,j)=>r(X0+(j%2)*5,Y+3,3,3,p.b));
  if(p.pattern==='check')each(8,8,(X0,Y,i,j)=>{if(mod(i+j,2))r(X0,Y,8,8,p.b)});
  if(p.pattern==='brick')each(14,6,(X0,Y,i,j)=>{r(X0,Y+5,14,1,p.b);r(X0+(j%2)*7,Y,1,5,p.b)});
  if(p.pattern==='stars')each(18,14,(X0,Y,i,j)=>{const k=mod(i*7+j*3,11),a=X0+mod(k*5,13),b=Y+mod(k*3,9);r(a,b+1,3,1,p.b);r(a+1,b,1,3,p.b)});
  if(p.pattern==='flowers')each(16,16,(X0,Y,i,j)=>{const a=X0+(j%2)*8+3,b=Y+5;r(a+1,b,2,1,p.b);r(a,b+1,4,2,p.b);r(a+1,b+3,2,1,p.b);r(a+1,b+1,2,2,'#ffe27a');r(a+1,b+4,1,4,'#5f8547')});
  if(p.pattern==='waves')each(12,12,(X0,Y,i,j)=>{const a=X0+(j%2)*6;r(a,Y+5,3,1,p.b);r(a+3,Y+4,3,1,p.b);r(a+6,Y+5,3,1,p.b)});
  if(p.pattern==='sakura')each(26,18,(X0,Y,i,j)=>{const x=X0+mod(i*11+j*7,16)+3,y=Y+mod(i*5+j*13,10)+3;r(x,y-2,2,6,p.b);r(x-2,y,6,2,p.b);r(x,y,2,2,'#fff4d8');r(X0+mod(j*9+i,20),Y+14,2,1,p.b)});
  if(p.pattern==='skyline')each(16,h,(X0,Y,i)=>{const top=18+mod(i*13,30);r(X0+1,Y+h-top,13,top,'#2f2a50');for(let j=3;j<top-2;j+=6){r(X0+3,Y+h-top+j,2,2,p.b);if(mod(i+j,4))r(X0+9,Y+h-top+j,2,2,p.b)}r(X0+mod(i*7,12),Y+mod(i*11,22)+3,1,1,p.b)});
  if(p.pattern==='marble')each(22,11,(X0,Y,i,j)=>{r(X0,Y+10,22,1,p.b);r(X0+(j%2)*11,Y,1,10,p.b);r(X0+mod(i*7+j*5,15)+2,Y+3,5,1,p.b);r(X0+mod(i*7+j*5,15)+6,Y+4,3,1,p.b)});
  if(p.pattern==='boards')each(34,7,(X0,Y,i,j)=>{r(X0,Y+6,34,1,p.b);r(X0+(j*13)%34,Y,1,6,p.b)});
  if(p.pattern==='carpet')each(4,4,(X0,Y,i,j)=>r(X0+(j%2)*2,Y,1,1,p.b));
}
function windowDraw(x){
  const X0=Math.round(x-cam)-22,y=94,w=44,h=34;
  g.save();g.beginPath();g.rect(X0,y,w,h);g.clip();
  g.drawImage(img.sky,60,100,w,h,X0,y,w,h);g.drawImage(img.mid,x,124,w,h,X0,y+2,w,h);
  if(S.weather==='rain'){g.fillStyle='#cfe0ff';for(let i=0;i<14;i++)g.fillRect(X0+mod(i*17,w),y+mod(i*11+T*90,h),1,3)}
  if(S.weather==='snow'){g.fillStyle='#fff';for(let i=0;i<14;i++)g.fillRect(X0+Math.round(mod(i*13+Math.sin(T+i)*3,w)),y+Math.round(mod(i*7+T*9,h)),2,2)}
  if(S.weather==='fog'){g.globalAlpha=.5;rect(X0,y,w,h,'#dfe4ee');g.globalAlpha=1}
  g.restore();
  for(const [a,b,c,d] of [[-2,-2,w+4,2],[-2,h,w+4,2],[-2,0,2,h],[w,0,2,h],[w/2-1,0,2,h],[0,h/2-1,w,2]])rect(X0+a,y+b,c,d,'#f4efe8');
  rect(X0-4,y+h+2,w+8,3,'#d6c5a4');rect(X0-7,y-5,w+14,2,'#6e4a34');
  for(const side of [X0-7,X0+w]){rect(side,y-3,7,h+4,'#8a2340');rect(side+2,y-3,2,h+4,'#c8414b')}
}
// The sky, garden and roof around the room, as if the front of the house were off.
function dollhouse(x0,top,floor,H){
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,T*C.cloudDrift);
  rect(0,floor,VW,H-floor,'#5f8547');rect(0,floor,VW,1,'#9aae55');
  weatherDraw();
  const a=x0-12,b=x0+C.roomW+12;
  rect(b-70,top-58,14,30,'#a04f43');rect(b-72,top-60,18,4,'#d6c5a4');
  for(let j=0;j<40;j++){
    const y=top-6-j,in_=Math.round(j*.8);
    rect(a+in_,y,b-a-in_*2,1,j%5===0?'#743740':'#97493f');
    if(j%5>0)for(let x=a+in_+(Math.floor(j/5)%2)*4;x<b-in_;x+=9)if(x>-2&&x<VW)rect(x,y,1,1,'#743740');
  }
  rect(a+31,top-47,b-a-62,2,'#d6c5a4');
  for(const x of [x0-8,x0+C.roomW]){rect(x,top-6,8,H-top+6,'#a04f43');for(let y=top;y<H;y+=4){rect(x,y,8,1,'#7a3a3c');rect(x+(y%8?2:5),y-3,1,3,'#7a3a3c')}}
}
function drawHome(){
  const x0=Math.round(-cam),top=C.roomTop,floor=C.roomFloor,H=C.viewH;
  dollhouse(x0,top,floor,H);
  g.save();g.beginPath();g.rect(x0,0,C.roomW,H);g.clip();
  const wx=Math.max(0,x0),ww=Math.min(VW,x0+C.roomW)-wx;
  paint(g,wx,top,ww,floor-top,paperOf(papers,S.home.paper),Math.round(cam));
  paint(g,wx,floor,ww,H-floor,paperOf(floorings,S.home.floor),Math.round(cam));
  rect(wx,top-6,ww,6,'#5a4038');rect(wx,top,ww,2,'#6e4a34');rect(wx,floor-4,ww,4,'#f4efe8');rect(wx,floor,ww,2,'#1d1a2e55');
  String(places.home.windows).split(',').forEach(x=>windowDraw(+x));
  const exit=places.home.exit;
  put('f_door',exit-11-cam,floor+2);rect(Math.round(exit-12-cam),floor+9,26,6,'#6b4a44');
  put('phone',places.home.phone-5-cam,C.phoneY);
  for(const n of drawOrder()){
    const it=S.home.items[n],f=item(it.id),{w,h}=sizeOf(it.id);
    if(String(f.glow)==='true'){
      g.fillStyle='#ffd27a';
      for(let r=3;r>0;r--){g.globalAlpha=.05+Math.sin(T*6+it.x)*.008;g.beginPath();g.arc(Math.round(it.x-cam),it.y-h*.7,r*11,0,7);g.fill()}
      g.globalAlpha=1;
    }
    put('f_'+it.id,it.x-w/2-cam,it.y,it.flip);
    if(it.id==='fireplace')for(let i=0;i<4;i++)rect(Math.round(it.x-cam-6+i*4),it.y-7-mod(Math.floor(T*9+i*3),7),2,3,i%2?'#ffd24a':'#f07a3c');
    if(S.deco&&n===S.deco.sel){
      const a=Math.round(it.x-w/2-cam)-2,b=it.y-h-2,c=Math.floor(T*4)%2?'#ffffff':'#ffd24a';
      for(const [i,j,k,l_] of [[0,0,5,1],[0,0,1,5],[w-1,0,5,1],[w+3,0,1,5],[0,h+3,5,1],[0,h-1,1,5],[w-1,h+3,5,1],[w+3,h-1,1,5]])rect(a+i,b+j,k,l_,c);
    }
  }
  if(!S.deco){
    guestsDraw();catDraw();drawPlayer();
    heartsDraw();gotoDraw();
  }
  for(const p of parts){g.fillStyle=p.c;g.fillRect(Math.round(p.x-cam),Math.round(p.y),2,2)}
  g.restore();
}
