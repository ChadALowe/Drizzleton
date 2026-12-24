// The bicycle: bought once from outside Second Go, then ridden anywhere out of doors.
const riding=()=>S.bike&&S.riding&&!indoors()&&!S.ride;
const bikeForSale=()=>!S.bike&&S.day>0;
function buyBike(){
  say(BIKE.seller,[TXT.bikeAsk],null,[{label:fill(TXT.buy,{cost:BIKE.cost}),pick:()=>{
    if(S.money<BIKE.cost)return toast(fill(TXT.needMoney,{n:BIKE.cost}));
    S.money-=BIKE.cost;S.bike=S.riding=true;beep('open');toast(TXT.bikeGot);award('wheels');save();hud();
  }},{label:TXT.notYet_,pick:()=>{}}]);
}
function toggleBike(){
  if(!S.bike||indoors()||S.ride||S.talk||S.panel||S.game)return;
  S.riding=!S.riding;beep('talk');save();hud();
}
function bikeStand(){if(S.intro&&bikeForSale())put('bike0',near01(BIKE.stand-12,30),C.ground)}
// Player and, when they're riding, the bike under them.
function riderDraw(px){
  if(!riding())return false;
  put('mei',px,P.y-5,P.left);
  put('bike'+(P.go?Math.floor(P.dist/BIKE.spin)%2:0),px-3,P.y,P.left);
  hatDraw(px,P.y-5,P.left);
  return true;
}
