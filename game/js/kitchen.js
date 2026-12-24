// Cooking: a larder, the cooker at home, the corner shop and your own stall. Recipes are in game.xml.
const have=id=>S.larder[id]||0;
const stock=(id,n=1)=>{S.larder[id]=have(id)+n};
const ingredient=id=>KITCHEN.larder.find(i=>i.id===id);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const canCook=r=>r.needs.every(id=>have(id)>=r.needs.filter(n=>n===id).length);
const dishCount=()=>Object.values(S.dishes).reduce((a,n)=>a+n,0);
const stallWorth=()=>KITCHEN.recipes.reduce((n,r)=>n+r.sell*(S.dishes[r.id]||0),0)*(marketDay()?KITCHEN.market:1);

function cook(r){
  if(!canCook(r))return;
  r.needs.forEach(id=>stock(id,-1));S.dishes[r.id]=(S.dishes[r.id]||0)+1;
  beep('open');toast(fill(TXT.cooked,{name:r.name}));award('chef');save();showKitchen();
}
function showKitchen(){
  const shelf=KITCHEN.larder.filter(i=>have(i.id)).map(i=>cap(i.name)+' × '+have(i.id)).join(', ');
  const grid=el('div','grid stock');
  for(const r of KITCHEN.recipes){
    const card=el('div','card'),words=el('div');
    const b=button(TXT.cookWord,()=>cook(r),'go');b.dataset.cook=r.id;b.disabled=!canCook(r);
    words.append(el('b',null,r.name),
      el('small',null,fill(TXT.needs,{list:r.needs.map(id=>ingredient(id).name).join(', ')})),
      el('small','keep',fill(TXT.worth,{n:r.sell})+(S.dishes[r.id]?' · '+fill(TXT.made,{n:S.dishes[r.id]}):'')),b);
    card.append(icon('dish_'+r.id,4),words);grid.append(card);
  }
  openPanel('kitchen',TXT.kitchenTitle,el('p','news',shelf?fill(TXT.larderLine,{list:shelf}):TXT.larderEmpty),grid,closeFoot());
}

function buyFood(i){
  if(S.money<i.cost)return toast(fill(TXT.needMoney,{n:i.cost}));
  S.money-=i.cost;stock(i.id);beep('pick');toast(fill(TXT.youHave,{name:cap(i.name),n:have(i.id)}));save();hud();
}
// The corner shop in town sells the everyday things.
function showPantry(){
  const grid=el('div','grid stock');
  for(const i of KITCHEN.larder.filter(i=>i.from.includes(KITCHEN.corner))){
    const b=button(fill(TXT.buy,{cost:i.cost}),()=>{buyFood(i);showPantry()});b.dataset.food=i.id;b.disabled=S.money<i.cost;
    const card=el('div','card'),words=el('div');
    words.append(el('b',null,cap(i.name)),el('small',null,fill(TXT.youHave,{name:cap(i.name),n:have(i.id)})),b);
    card.append(words);grid.append(card);
  }
  openPanel('pantry',TXT.pantryTitle,el('p','fund',fill(TXT.fund,{money:S.money})),grid,closeFoot());
}
// Things from further off are bought from whoever you're talking to.
const foodOffers=q=>KITCHEN.larder.filter(i=>i.from.includes(q.id))
  .map(i=>({label:fill(TXT.buyTreat,{name:cap(i.name),n:i.cost}),pick:()=>buyFood(i)}));

function sellDishes(){
  const n=stallWorth();if(!n)return toast(TXT.stallEmpty);
  S.money+=n;S.dishes={};beep('open');burst(C.burst,KITCHEN.stall,150);toast(fill(TXT.stallSold,{n}));award('stall');save();hud();
}
// A guest who doesn't care for the decor can still be won over with a plate of something.
function serveDish(){
  const r=KITCHEN.recipes.filter(r=>S.dishes[r.id]).sort((a,b)=>a.sell-b.sell)[0];
  if(r)S.dishes[r.id]--;
  return r;
}
function kitchenDraw(){
  if(!S.intro||S.day<1)return;
  const x=near01(KITCHEN.stall-15,40);put('foodstall',x,C.ground);
  KITCHEN.recipes.filter(r=>S.dishes[r.id]).slice(0,3).forEach((r,i)=>put('dish_'+r.id,x+3+i*9,C.ground-12));
  put('basket',near01(KITCHEN.shop-6,20),C.ground);
}
