// Having friends round: ring from the phone at home, and see what they make of the place.
const guests=()=>S.partyDay===S.day?S.guests:[];
const guestOf=who=>PARTY.list.find(g=>g.who===who);
const asked=new Set();
const snacks=()=>PARTY.snack*asked.size;
function phone(){
  if(S.day<1)return toast(TXT.partyLater);
  if(S.partyDay===S.day)return toast(TXT.partyHad);
  asked.clear();overlay(showInvite);
}
function showInvite(){
  const list=el('div','grid stock'),go=button(fill(TXT.partyGo,{n:snacks()}),startParty,'go');
  go.id='party';go.disabled=!asked.size||S.money<snacks();
  for(const g of PARTY.list.filter(g=>shown(actors[g.who]))){
    const on=asked.has(g.who),card=el('div','card'+(on?' on':'')),words=el('div');
    const b=button(on?TXT.coming:TXT.askRound,()=>{if(on)asked.delete(g.who);else asked.add(g.who);
      const at_=$('panel').scrollTop;showInvite();$('panel').scrollTop=at_});
    b.dataset.ask=g.who;b.disabled=!on&&asked.size>=PARTY.seats.length;
    words.append(el('b',null,actors[g.who].name),el('small',null,g.hint),b);
    card.append(icon(actors[g.who].sprite,3),words);list.append(card);
  }
  openPanel('invite',TXT.partyTitle,el('p','news',fill(TXT.partyHelp,{n:PARTY.seats.length})),list,go,closeFoot());
}
function startParty(){
  if(!asked.size||S.money<snacks())return;
  S.money-=snacks();S.partyDay=S.day;
  S.guests=[...asked].map(who=>({who,done:false,happy:false}));
  beep('open');closeOverlay();toast(TXT.partyOn);save();hud();
}
// Each guest looks for one of the things they love. All of them happy is a proper do.
function chatGuest(who){
  const guest=guests().find(g=>g.who===who),g=guestOf(who);
  if(guest.done)return say(who,[rand(g.after)]);
  const found=g.likes.find(id=>S.home.items.some(i=>i.id===id));
  const dish=found?null:serveDish();
  guest.done=true;guest.happy=!!(found||dish);
  say(who,[found?fill(rand(g.love),{item:item(found).name.toLowerCase()}):dish?fill(TXT.guestFed,{dish:dish.name.toLowerCase()}):rand(g.meh)]);
  if(guest.happy){S.money+=PARTY.thanks;love(P.x+9,P.y);toast(fill(TXT.guestThanks,{name:actors[who].name,n:PARTY.thanks}))}
  if(guests().every(g=>g.happy)){S.money+=PARTY.bonus;toast(fill(TXT.partyGreat,{n:PARTY.bonus}));award('host')}
  save();hud();
}
const guestThings=()=>guests().map((g,i)=>thing('guest-'+g.who,PARTY.seats[i],TXT.talk,()=>chatGuest(g.who),{person:true}));
function guestsDraw(){
  guests().forEach((g,i)=>{
    const x=PARTY.seats[i];
    put(actors[g.who].sprite,x-cam-9,C.ground,P.x+9<x);
    if(!g.done)put('chat',x-cam-6,C.ground-27+Math.round(Math.sin(T*5+i)));
  });
}
