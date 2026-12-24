// The town map, with a list of everything that's waiting for you. Tap to walk there.
const stopFor=place=>places[place].from?places[places[place].from].stand:places[place].stand;
function todo(){
  const rows=[],add=(text,x,who)=>rows.push({text,x,who});
  if(S.job){const t=targets()[0];if(t)add(S.job.j.title,t.x,t.a)}
  else if(S.phase==='day')for(const t of waiting())add(rowText(t),actors[t.actor].x,t.actor);
  for(const p of openParcels()){
    const state=S.parcels[p.id],w=parcelWords(p);
    if(state==='asked')add(fill(TXT.todoFetch,w),stopFor(Object.keys(places).find(k=>places[k]===sellerPlace(p))));
    else add(fill(state?TXT.todoDeliver:TXT.todoAsk,w),actors[p.who].x,p.who);
  }
  if(festive()&&presentWaiting())add(TXT.todoPresent,FEST.tree,'tree');
  if(guests().some(g=>!g.done))add(TXT.todoGuests,places.home.door,'door');
  if(S.beds.some(b=>b&&daysLeft(b)<=0))add(TXT.todoHarvest,places.village.stand,'village');
  if(dishCount())add(fill(TXT.todoSell,{n:stallWorth()}),KITCHEN.stall,'stall');
  if(S.ticket)add(fill(TXT.todoFly,{place:places[S.ticket].name}),places.airport.stand,'airport');
  if(S.day>0&&S.buskDay!==S.day)add(TXT.todoBusk,BUSK.spot,'busk');
  return rows;
}
const stops=()=>[['door',TXT.homeName,places.home.door],
  ...['village','seaside','city','airport'].map(id=>[id,places[id].name,places[id].stand]),
  ...(S.day>0?[['nipin',TXT.pantryTitle,KITCHEN.shop],['stall',TXT.stallWord,KITCHEN.stall],['busk',TXT.buskWord,BUSK.spot]]:[])];
function walkTo(x,who){
  closeOverlay();
  if(S.where==='home')goTown(places.home.door);
  if(away())return toast(TXT.mapAway);
  S.goto={x,who:who||null};
}
// The whole street, cut into strips so it's readable on a phone.
function mapPicture(rows){
  const strips=C.mapRows,wide=C.town/strips,h=C.mapBottom-C.mapTop,view=el('canvas','map'),q=view.getContext('2d');
  view.width=wide;view.height=h*strips;
  q.fillStyle='#4a5f8f';q.fillRect(0,0,wide,h*strips);
  for(let i=0;i<strips;i++){
    q.drawImage(img.main,i*wide,C.mapTop,wide,h,0,i*h,wide,h);
    if(i){q.fillStyle='#ffd98a';q.fillRect(0,i*h-1,wide,2)}
  }
  const mark=(name,x,up,scale)=>{const s=spr[name][0],w=s.width*scale;
    const at=Math.max(w/2,Math.min(wide-w/2,x%wide));
    q.drawImage(s,Math.round(at-w/2),Math.round(Math.floor(x/wide)*h+C.ground-C.mapTop-up-s.height*scale),w,s.height*scale)};
  for(const r of rows)mark('bang',mod(r.x,C.town),26,3);
  if(!away())mark('mei',mod(P.x+9,C.town),0,2);
  view.addEventListener('click',e=>{
    const b=view.getBoundingClientRect(),strip=Math.min(strips-1,Math.floor((e.clientY-b.top)/b.height*strips));
    walkTo(strip*wide+(e.clientX-b.left)/b.width*wide);
  });
  return view;
}
function showMap(){
  const rows=todo(),list=el('div','todo'),go=el('div','stops');
  rows.forEach((r,i)=>{const b=button(r.text,()=>walkTo(r.x,r.who));b.dataset.todo=i;list.append(b)});
  if(!rows.length)list.append(el('p','news',TXT.todoNone));
  for(const [id,name,x] of stops()){const b=button(name,()=>walkTo(x,id));b.dataset.stop=id;go.append(b)}
  openPanel('map',TXT.mapTitle,mapPicture(rows),el('h3',null,TXT.todoHead),list,el('h3',null,TXT.goToHead),go,closeFoot());
}
function openMap(){
  if(!S.intro||S.talk||S.game||S.deco||S.trip||S.ride||(S.panel&&S.panel!=='map'))return;
  overlay(showMap);
}
