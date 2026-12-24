// Parcels: neighbours would love things from the places you can get to. The list is in game.xml.
const openParcels=()=>S.day>0&&S.phase!=='story'?parcels.filter(p=>S.parcels[p.id]!=='done').slice(0,M.parcelsOpen):[];
const parcelFor=who=>openParcels().find(p=>p.who===who);
const sellerPlace=p=>Object.values(places).find(pl=>pl.people.some(q=>q.id===p.from));
const parcelWords=p=>({item:p.item,seller:personOf(p.from).name,place:sellerPlace(p).name,name:actors[p.who].name,n:p.cost,reward:p.reward});
// What a shopkeeper far away can sell you for someone back home.
const parcelOffers=q=>openParcels().filter(p=>p.from===q.id&&S.parcels[p.id]==='asked').map(p=>({label:fill(TXT.parcelBuy,parcelWords(p)),pick:()=>{
  if(S.money<p.cost)return toast(fill(TXT.needMoney,{n:p.cost}));
  S.money-=p.cost;S.parcels[p.id]='got';beep('pick');toast(fill(TXT.parcelGot,parcelWords(p)));save();
}}));
function deliver(p){
  S.parcels[p.id]='done';S.money+=p.reward;say(p.who,p.thanks);toast(fill(TXT.parcelPaid,parcelWords(p)));
  award('postie');if(parcels.every(x=>S.parcels[x.id]==='done'))award('neighbourly');save();hud();
}
// Asking the first time, then a nudge until you've found it.
function askParcel(p){
  if(S.parcels[p.id])return say(p.who,[fill(TXT.parcelRemind,parcelWords(p))]);
  S.parcels[p.id]='asked';say(p.who,p.ask);save();
}
// The scrapbook page listing who wants what.
function parcelPage(){
  const list=openParcels();if(!list.length)return [];
  const grid=el('div','grid');
  for(const p of list){
    const card=el('div','card'),words=el('div'),w=parcelWords(p),state=S.parcels[p.id];
    words.append(el('b',null,w.name),el('small',null,fill(TXT.parcelRow,{...w,item:w.item[0].toUpperCase()+w.item.slice(1)})),
      el('small','keep',fill(state==='got'?TXT.parcelBack:state?TXT.parcelFind:TXT.parcelNew,w)));
    card.append(icon('parcel',3),words);grid.append(card);
  }
  return [el('h3',null,TXT.parcelsHead),grid];
}
// A little parcel over anyone with something to ask, or something waiting for them.
function parcelMarks(taken,bob){
  const near_=near();
  for(const p of openParcels()){
    const a=actors[p.who];
    if(S.parcels[p.id]==='asked'||!shown(a)||taken.some(t=>t.a===a.id)||near_?.id===a.id)continue;
    put('parcel',near01(a.x-6,40),C.ground-27+bob);
  }
}
