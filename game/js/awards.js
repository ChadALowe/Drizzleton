// Town of the Year: the more you've done, the grander the street. Levels and places are in game.xml.
const rank=()=>AWARDS.list.filter(a=>S.stamps.length>=a.stamps).length;
const nextAward=()=>AWARDS.list[rank()];
// Progress and the stamps themselves, for the scrapbook. Tap a stamp to find out how to get it.
function stampPage(){
  const page=el('div','stamps'),next=nextAward();
  for(const s of stamps){
    const b=button(s.name,()=>toast(s.hint),'stamp'+(S.stamps.includes(s.id)?' got':''));
    b.dataset.stamp=s.id;page.append(b);
  }
  return [el('h3',null,TXT.stampsHead),
    el('p','fund',fill(TXT.awardLine,{n:S.stamps.length,of:stamps.length})),
    el('p','news',next?fill(TXT.awardNext,{reward:next.reward,name:next.name,n:next.stamps-S.stamps.length}):TXT.awardDone),page];
}

/* ---------- what the street gets ---------- */
let statueArt={key:'',pic:null};
// You, in whatever you're wearing, cast in something like gold.
function statue(){
  const key=JSON.stringify([S.look,S.hat]);
  if(statueArt.key!==key){
    const c=mk(24,34),q=c.getContext('2d');
    q.drawImage(spr.mei[0],3,10);
    if(S.hat){const h=spr['hat_'+S.hat][0];q.drawImage(h,13-Math.floor(h.width/2),13-h.height)}
    q.globalCompositeOperation='source-atop';q.globalAlpha=.8;q.fillStyle=AWARDS.gilt;q.fillRect(0,0,24,34);
    statueArt={key,pic:c};
  }
  return statueArt.pic;
}
function awardsDraw(){
  const won=rank();
  if(won>=1)for(const x of AWARDS.tubs)put('tub',near01(x-8,20),C.ground+1);
  if(won>=2){
    const x=Math.round(near01(AWARDS.fountain-17,40));
    put('fountain',x,C.ground);
    for(let i=0;i<14;i++){
      const k=(T*.9+i/14)%1,side=i%2?1:-1;
      rect(Math.round(x+17+side*k*11),Math.round(C.ground-25+k*k*19-k*6),1,2,i%3?'#9fd4e8':'#ffffff');
    }
  }
  if(won>=3){
    const x=Math.round(near01(AWARDS.statue-12,30));
    put('plinth',x,C.ground);
    if(x>-30&&x<VW)g.drawImage(statue(),x,C.ground-13-34);
  }
}

/* ---------- fireworks ---------- */
// Every so often once you've got the gold, and all the time over New Year.
function fireworksDraw(){
  const gold=rank()>=3,newYear=between(SKY);
  if(!gold&&!newYear)return;
  const every=newYear?SKY.every:SKY.goldEvery,n=Math.floor(T/every),age=T-n*every;
  if(age>SKY.lasts)return;
  const x=30+mod(n*137,Math.max(1,VW-60)),y=36+mod(n*53,50),colour=SKY.colours[n%SKY.colours.length];
  g.globalAlpha=Math.max(0,1-age/SKY.lasts);
  for(let i=0;i<20;i++){
    const a=i/20*Math.PI*2,r=(i%2?1:.6)*age*SKY.spread;
    rect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r+age*age*9),2,2,i%4?colour:'#ffffff');
  }
  g.globalAlpha=1;
}
