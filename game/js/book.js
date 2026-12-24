// The scrapbook and the menu. Either can open over a board, and closing returns to it.
let under=null;
const OVER=['book','menu','shop','wardrobe','claw','invite'];
function overlay(show){
  if(S.game||S.talk)return;
  if(!OVER.includes(S.panel))under=S.panel;
  show();
}
function closeOverlay(){
  if(under==='board')showBoard();else if(under==='evening')showEvening();else closePanel();
  under=null;hud();
}
const chapters=n=>S.story[n]||0;
const finished=()=>stories.filter(s=>chapters(s.who)>=s.chapters.length);
const heartsFor=(n,of)=>'♥'.repeat(n)+'♡'.repeat(Math.max(0,of-n));
const closeFoot=()=>{const f=el('div','foot');f.append(button(TXT.close,closeOverlay,'go'));return f};

function showBook(){
  const body=[el('h3',null,TXT.neighboursHead)],people=el('div','grid');
  for(const id of neighbours){
    const a=actors[id],story=stories.find(s=>s.who===id),card=el('div','card'),fav=favourite(id);
    card.append(icon(a.sprite,2));
    const words=el('div');words.append(el('b',null,a.name),el('small','hearts',heartsFor(chapters(id),story.chapters.length)),
      el('small',null,fav?fill(TXT.shopsAt,{shop:shopBy(fav).name}):TXT.undecided));
    if(chapters(id)>=story.chapters.length)words.append(el('small','keep',fill(TXT.keepsake,{what:story.keepsake})));
    card.append(words);people.append(card);
  }
  body.push(people,el('h3',null,fill(TXT.catHead,{name:catName})));
  const cat=el('div','card');cat.append(icon('catsit',3));
  const about=el('div');about.append(el('small','hearts',heartsFor(Math.min(S.cat.love,M.catAdopt),M.catAdopt)),el('small',null,fill(catFriend()?TXT.catYours:TXT.catStray,{name:catName})));
  cat.append(about);body.push(cat);

  body.push(...parcelPage(),el('h3',null,TXT.hatsHead),el('p','fund',fill(TXT.fund,{money:S.money})));
  const wardrobe=el('div','grid');
  for(const h of hats.filter(h=>!h.where||S.hats.includes(h.id))){
    const card=el('div','card'+(S.hat===h.id?' on':'')),has_=S.hats.includes(h.id),words=el('div');
    const label=S.hat===h.id?TXT.wearing:has_?TXT.wear:String(h.prize)==='true'?(S.won?TXT.wear:TXT.prize):fill(TXT.buy,{cost:h.cost});
    const b=button(label,()=>{wearHat(h);showBook();hud()});b.dataset.hat=h.id;
    b.disabled=!has_&&(!hatOpen(h)||S.money<h.cost);
    words.append(el('b',null,h.name),b);card.append(icon('hat_'+h.id,3),words);wardrobe.append(card);
  }
  body.push(wardrobe,el('h3',null,TXT.stampsHead));
  const page=el('div','stamps');
  for(const s of stamps)page.append(el('span','stamp'+(S.stamps.includes(s.id)?' got':''),s.name));
  body.push(page,closeFoot());
  openPanel('book',TXT.bookTitle,...body);
}
function showMenu(){
  const music=button(S.music?TXT.musicOn:TXT.musicOff,()=>{S.music=!S.music;tune.id=null;save();showMenu()});
  const sound=button(S.sound?TXT.soundOn:TXT.soundOff,()=>{S.sound=!S.sound;save();showMenu()});
  music.id='music';sound.id='sound';
  let sure=false;
  const restart=button(TXT.restart,e=>{
    if(!sure){sure=true;e.currentTarget.textContent=TXT.restartSure;return}
    try{localStorage.removeItem(store());localStorage.removeItem(one('save').getAttribute('old'))}catch(x){}
    removeEventListener('pagehide',save);location.reload();
  });
  restart.id='restart';
  const box=el('div','menu');box.append(music,sound,restart);
  if(!under&&!S.job&&S.intro&&S.where!=='home'){
    const home=button(TXT.homeButton,()=>{closeOverlay();enter('home')},'go');home.id='gohome';box.prepend(home);
  }
  openPanel('menu',TXT.menuTitle,box,closeFoot());
}
