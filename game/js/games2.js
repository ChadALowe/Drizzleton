// Cakes at Crumbs, teas at Stewed, books at Spine and the quiz at the Duck.
const gameShow=(game,help,...body)=>openPanel('game',TXT[game.kind+'Title'],el('p',null,help),...body);
const pickRow=(choices,chosen,fn)=>{const row=el('div','bins');choices.forEach((c,i)=>{const b=button(c,()=>fn(i),chosen===i?'on':'');b.setAttribute('aria-pressed',chosen===i);row.append(b)});return row};
const distinct=(n,make,id)=>{const seen=new Set(),out=[];while(out.length<n){const x=make(),k=id(x);if(!seen.has(k)){seen.add(k);out.push(x)}}return out};

/* ---------- cakes ---------- */
const PARTS=['base','icing','topping'];
function cakePicture(cake){
  const c=el('canvas','icon'),q=c.getContext('2d');c.width=22;c.height=20;c.style.width='110px';c.style.height='100px';
  const box=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)};
  box(1,18,20,1,'#8b8aa5');box(3,19,16,1,'#5a5b6e');
  if(cake.base!==null){const col=CAKES.base[cake.base].colour;box(4,10,14,8,col);box(4,13,14,1,'#fff4d8');box(4,17,14,1,'#00000033')}
  if(cake.icing!==null){const col=CAKES.icing[cake.icing].colour;box(4,8,14,3,col);for(let x=5;x<18;x+=4)box(x,11,2,1+(x%3),col)}
  if(cake.topping!==null){
    const t=CAKES.topping[cake.topping];
    if(t.kind==='cherry'){box(9,4,4,4,t.colour);box(10,5,1,1,'#ffffff');box(12,2,1,2,'#3a5f45')}
    if(t.kind==='sprinkles')for(const [x,y,i] of [[5,8,0],[8,9,1],[11,7,2],[14,9,3],[16,8,0],[10,9,1],[7,7,2]])box(x,y,1,1,['#3a63b8','#c8313c','#3f7e55','#d8a21f'][i]);
    if(t.kind==='candle'){box(10,3,2,5,'#3a63b8');box(10,5,2,1,'#f4efe8');box(10,1,2,2,t.colour)}
  }
  return c;
}
const anyCake=()=>Object.fromEntries(PARTS.map(p=>[p,Math.floor(Math.random()*CAKES[p].length)]));
const noCake=()=>({base:null,icing:null,topping:null});
function cakesStart(game){
  Object.assign(game,{orders:distinct(CAKES.count,anyCake,c=>PARTS.map(p=>c[p]).join()),at:0,mine:noCake(),msg:''});cakesDraw(game);
}
function cakesDraw(game){
  const want=game.orders[game.at],look=el('div','pair');
  for(const [label,cake] of [[TXT.wanted,want],[TXT.yours,game.mine]]){const f=el('figure');f.append(cakePicture(cake),el('figcaption',null,label));look.append(f)}
  const serve=button(TXT.serve,cakeServe,'go serve');serve.disabled=PARTS.some(p=>game.mine[p]===null);
  gameShow(game,TXT.cakesHelp,el('p','light',fill(TXT.cakeCount,{n:game.at+1,total:CAKES.count})+' · £'+game.pay),look,
    ...PARTS.map(p=>pickRow(CAKES[p].map(x=>x.name),game.mine[p],i=>{game.mine[p]=i;beep('talk');cakesDraw(game)})),serve,el('p','msg',game.msg));
}
function cakeServe(){
  const game=S.game,want=game.orders[game.at],right=PARTS.filter(p=>game.mine[p]===want[p]).length;
  game.pay+=right*CAKES.pay;
  if(right===PARTS.length){game.pay+=CAKES.bonus;game.msg=TXT.cakeRight;beep('pick')}else{game.perfect=false;game.msg=TXT.cakeWrong;beep('fail')}
  game.mine=noCake();
  if(++game.at>=CAKES.count)finishCard(game);else cakesDraw(game);
}

/* ---------- teas ---------- */
function teasStart(game){Object.assign(game,{round:0,msg:''});teaRound(game)}
function teaRound(game){
  const n=TEAS.start+game.round;
  game.table=shuffle(TEAS.who).slice(0,n).map(who=>({who,drink:Math.floor(Math.random()*TEAS.drinks.length)}));
  game.asking=-1;teasDraw(game);
}
function teasDraw(game){
  const head=el('p','light',fill(TXT.roundCount,{n:game.round+1,total:TEAS.rounds})+' · £'+game.pay);
  if(game.asking<0){
    const list=el('ul','orders');for(const c of game.table)list.append(el('li',null,c.who+': '+TEAS.drinks[c.drink]));
    return gameShow(game,TXT.teasHelp,head,list,button(TXT.gotIt,()=>{game.queue=shuffle(game.table);game.asking=0;game.msg='';teasDraw(game)},'go gotit'),el('p','msg',game.msg));
  }
  gameShow(game,TXT.teasHelp,head,el('p','order',fill(TXT.whoWants,{who:game.queue[game.asking].who})),
    pickRow(TEAS.drinks,null,teaServe),el('p','msg',game.msg));
}
function teaServe(i){
  const game=S.game,c=game.queue[game.asking];
  if(i===c.drink){game.pay+=TEAS.pay;game.msg=TXT.teaRight;beep('pick')}
  else{game.perfect=false;game.msg=fill(TXT.teaWrong,{drink:TEAS.drinks[c.drink]});beep('fail')}
  if(++game.asking<game.queue.length)return teasDraw(game);
  if(++game.round<TEAS.rounds)teaRound(game);else finishCard(game);
}

/* ---------- books ---------- */
const TRAITS=['size','colour','band'];
const anyBook=()=>({colour:rand(BOOKS.colours).name,size:rand(['tall','short']),band:rand(['gold','plain'])});
// The fewest words that pick out one book on this shelf.
function clueFor(book,shelf){
  const sets=[];for(let m=1;m<8;m++)sets.push(TRAITS.filter((_,i)=>m>>i&1));
  const fits=shuffle(sets).filter(s=>shelf.filter(b=>s.every(k=>b[k]===book[k])).length===1).sort((a,b)=>a.length-b.length);
  return fits[0].map(k=>k==='colour'?book[k]:TXT[book[k]]).join(', ');
}
function booksStart(game){Object.assign(game,{at:0,msg:''});bookShelf(game)}
function bookShelf(game){
  game.shelf=distinct(BOOKS.shelf,anyBook,b=>TRAITS.map(k=>b[k]).join());
  game.want=Math.floor(Math.random()*game.shelf.length);game.clue=clueFor(game.shelf[game.want],game.shelf);booksDraw(game);
}
function booksDraw(game){
  const shelf=el('div','shelf');
  game.shelf.forEach((b,i)=>{
    const spine=button('',()=>bookPick(i),'spine '+b.size),col=BOOKS.colours.find(c=>c.name===b.colour).value;
    spine.style.background=b.band==='gold'?`linear-gradient(${col} 16%,#ffd24a 16% 25%,${col} 25% 72%,#ffd24a 72% 81%,${col} 81%)`:col;
    spine.setAttribute('aria-label',[b.size,b.colour,b.band].map(k=>TXT[k]||k).join(', '));
    shelf.append(spine);
  });
  gameShow(game,TXT.booksHelp,el('p','light',fill(TXT.customer,{n:game.at+1,total:BOOKS.count})+' · £'+game.pay),
    el('p','order',fill(TXT.clue,{words:game.clue})),shelf,el('p','msg',game.msg));
}
function bookPick(i){
  const game=S.game;
  if(i===game.want){game.pay+=BOOKS.pay;game.msg=TXT.bookRight;beep('pick')}else{game.perfect=false;game.msg=TXT.bookWrong;beep('fail')}
  if(++game.at>=BOOKS.count)finishCard(game);else bookShelf(game);
}

/* ---------- quiz ---------- */
function quizStart(game){
  Object.assign(game,{qs:shuffle(QUIZ.q).slice(0,QUIZ.count).map(q=>({...q,options:shuffle([q.right,...q.wrong])})),at:0,picked:null});quizDraw(game);
}
function quizDraw(game){
  const q=game.qs[game.at],opts=el('div','bins answers');
  q.options.forEach(o=>{
    const b=button(o,()=>quizPick(o),game.picked===null?'':o===q.right?'right':o===game.picked?'wrong':'');
    b.disabled=game.picked!==null;opts.append(b);
  });
  const body=[el('p','light',fill(TXT.question,{n:game.at+1,total:game.qs.length})+' · £'+game.pay),el('p','order',q.ask),opts];
  if(game.picked!==null)body.push(el('p','msg',game.picked===q.right?TXT.quizRight:fill(TXT.quizWrong,{answer:q.right})),
    button(TXT.next_,()=>{game.picked=null;if(++game.at>=game.qs.length)finishCard(game);else quizDraw(game)},'go next'));
  gameShow(game,TXT.quizHelp,...body);
}
function quizPick(o){
  const game=S.game,q=game.qs[game.at];if(game.picked!==null)return;
  game.picked=o;
  if(o===q.right){game.pay+=QUIZ.pay;beep('pick')}else{game.perfect=false;beep('fail')}
  quizDraw(game);
}
Object.assign(GAMES,{cakes:cakesStart,teas:teasStart,books:booksStart,quiz:quizStart});
