// Shared state, data loading and saving. All numbers and words come from game.xml.
const $=id=>document.getElementById(id), cv=$('game'), g=cv.getContext('2d'), img={};
const mod=(a,n)=>((a%n)+n)%n;
const rand=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let places,furniture,papers,floorings,clothes,crops,catches,news,records,dog,claw,fortunes,parcels,FEST,PARTY,BIKE,AWARDS,SKY,BUSK,KITCHEN;
let C,M,X,TXT,ATLAS,FRY,SORT,CAKES,TEAS,BOOKS,QUIZ,weathers,catName,stories,hats,stamps,marketAt,jobs,errands,moves,drone,petition,perks,beats,pitches,tracks,devId,actors,neighbours,platforms,zones,spots,shops,upgrades,shifts;
let spr={},hidden=0,VW=384,cam=0,T=0,last=0;
const P={x:0,y:0,vy:0,ground:true,left:false,go:0,dist:0,coyote:0,buffer:0,drop:0};
// Saved between visits.
const fresh=()=>({done:[],intro:false,seen:[],music:true,sound:true,day:0,phase:'story',money:0,stock:{},affinity:{},owned:[],plan:[],
  move:null,moveCount:0,droneDone:false,won:false,delay:0,report:null,
  weather:'clear',cat:{love:0},story:{},hats:[],hat:'',stamps:[],
  where:'town',townX:0,home:null,look:{},wardrobe:[],beds:[null,null,null],beach:{day:-1,got:[]},shells:0,casts:{day:-1,n:0},cuppa:-1,dog:false,records:[],record:'',ticket:'',photos:[],parcels:{},present:'',presents:0,guests:[],partyDay:-1,bike:false,riding:false,newsDay:-1,buskDay:-1,larder:{},dishes:{}});
const S=Object.assign(fresh(),{job:null,talk:null,guard:0,dev:null,deco:null,fish:null,trip:null,fed:0,stall:null,claw:null,busk:null,ride:null,snap:0,beatWait:0,stun:0,drive:null,toast:0,opening:{},panel:null,game:null,evening:0,party:0,goto:null});
const key={}, birds=[], parts=[], prevVeh={};

const num=v=>v!==null&&v!==''&&!isNaN(v)?+v:v;
const attrs=e=>Object.fromEntries([...e.attributes].map(a=>[a.name,num(a.value)]));
const all=(s,r=X)=>[...r.querySelectorAll(s)];
const one=(s,r=X)=>r.querySelector(s);
const lines=e=>e?all('l',e).map(l=>l.textContent):[];
const list=(e,n)=>String(e.getAttribute(n)||'').split(/[ ,]+/).filter(Boolean);
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]);

function read(){
  C=attrs(one('tuning'));M=attrs(one('management'));
  TXT=Object.fromEntries([...one('text').attributes].map(a=>[a.name,a.value]));
  platforms=all('platforms > p').map(attrs);zones=all('zone').map(e=>+e.getAttribute('x'));
  actors=Object.fromEntries(all('actors > a').map(e=>[e.getAttribute('id'),attrs(e)]));
  Object.values(actors).forEach(a=>a.home=a.x);
  neighbours=Object.values(actors).filter(a=>String(a.neighbour)==='true').map(a=>a.id);
  perks=all('perks > perk').map(attrs);
  devId=one('beats').getAttribute('who');pitches=lines(one('pitches'));
  beats=all('beats > beat').map(e=>({...attrs(e),say:lines(e)}));
  tracks=Object.fromEntries(all('music > track').map(t=>[t.getAttribute('id'),{bpm:+t.getAttribute('bpm'),
    voices:all('voice',t).map(v=>({...attrs(v),notes:v.textContent.trim().split(/\s+/)}))}]));
  // A job-like entry: its words, and whichever targets it lists.
  const job=e=>({...attrs(e),items:all('item',e).map(attrs),perches:all('perch',e).map(attrs),visits:all('visit',e).map(attrs),
    requires:list(e,'requires'),says:lines(one('say',e)),offer:lines(one('offer',e)),done:lines(one('done',e)),remind:lines(one('remind',e))[0]});
  jobs=all('jobs > job').map(job);errands=all('errands > errand').map(job);moves=all('moves > move').map(job);
  drone=job(one('drone'));petition=job(one('petition'));
  shops=all('shops > shop').map(e=>({...attrs(e),slots:list(e,'slots').map(Number)}));
  spots=all('spots > s').map(attrs);
  upgrades=all('upgrades > u').map(e=>({...attrs(e),at:list(e,'at').map(Number),shops:list(e,'shops'),colours:list(e,'colours')}));
  shifts=all('shifts > shift').map(e=>({...attrs(e),say:lines(e)}));
  FRY=attrs(one('fry'));
  const so=one('sorting');
  SORT={...attrs(so),bins:list(so,'bins'),items:all('item',so).map(attrs),rules:all('rule',so).map(attrs),
    good:lines(one('good',so)),bad:lines(one('bad',so)),badChance:+one('badChance',so).textContent};
  weathers=all('weathers > weather').map(e=>({...attrs(e),shops:list(e,'shops')}));
  catName=one('cat').getAttribute('name');marketAt=list(one('market'),'at').map(Number);
  stories=all('stories > story').map(e=>({...attrs(e),chapters:all('c',e).map(lines)}));
  hats=all('hats > hat').map(attrs);stamps=all('stamps > stamp').map(attrs);
  places=Object.fromEntries(all('places > place').map(e=>[e.getAttribute('id'),
    {...attrs(e),rides:all('ride',e).map(attrs),people:all('person',e).map(q=>({...attrs(q),l:lines(q)}))}]));
  fortunes=lines(one('fortunes'));
  parcels=all('parcels > p').map(e=>({...attrs(e),ask:lines(one('ask',e)),thanks:lines(one('thanks',e))}));
  const gs=one('guests');
  PARTY={...attrs(gs),seats:list(gs,'seats').map(Number),list:all('g',gs).map(e=>({...attrs(e),likes:list(e,'likes'),
    love:lines(one('love',e)),meh:lines(one('meh',e)),after:lines(one('after',e))}))};
  BIKE=attrs(one('bike'));
  const aw=one('awards');AWARDS={...attrs(aw),tubs:list(aw,'tubs').map(Number),list:all('a',aw).map(attrs)};
  const fw=one('fireworks');SKY={...attrs(fw),colours:list(fw,'colours')};
  const kt=one('kitchen');
  KITCHEN={...attrs(kt),recipes:all('r',kt).map(e=>({...attrs(e),needs:list(e,'needs')})),
    larder:all('larder > i').map(e=>({...attrs(e),from:list(e,'from')}))};
  const bs=one('busk');
  BUSK={...attrs(bs),songs:all('song',bs).map(e=>({...attrs(e),notes:e.textContent.trim().split(/\s+/).map(w=>{const [n,b]=w.split(':');return [n,b?+b:1]})}))};
  const fe=one('festive');
  FEST={...attrs(fe),colours:list(fe,'colours'),singers:all('singer',fe).map(attrs),presents:all('present',fe).map(attrs)};
  furniture=all('furniture > f').map(e=>({...attrs(e),say:lines(e)}));
  papers=all('papers > p').map(attrs);floorings=all('floorings > p').map(attrs);
  clothes=Object.fromEntries([...one('clothes').children].map(part=>[part.tagName,all('o',part).map(attrs)]));
  crops=all('crops > c').map(attrs);catches=all('catches > c').map(attrs);
  news=all('news > n').map(e=>({...attrs(e),l:lines(e)}));
  records=all('records > r').map(attrs);dog=attrs(one('dog'));
  const cw=one('claw');claw={...attrs(cw),prizes:all('prize',cw).map(attrs)};
  const cake=one('cakes'),bk=one('books');
  CAKES={...attrs(cake),base:all('base',cake).map(attrs),icing:all('icing',cake).map(attrs),topping:all('topping',cake).map(attrs)};
  TEAS={...attrs(one('teas'))};TEAS.drinks=list(one('teas'),'drinks');TEAS.who=one('teas').getAttribute('who').split(',');
  BOOKS={...attrs(bk),colours:all('colour',bk).map(attrs)};
  const qz=one('quiz');
  QUIZ={...attrs(qz),q:all('q',qz).map(e=>({ask:e.getAttribute('ask'),right:e.getAttribute('right'),wrong:e.getAttribute('wrong').split(',')}))};
}
const store=()=>one('save').getAttribute('key');
const KEEP=Object.keys(fresh());
function save(){try{localStorage.setItem(store(),JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]]))))}catch(e){}}
function load(){
  try{
    const now=localStorage.getItem(store());
    if(now)return Object.assign(S,JSON.parse(now));
    // Carry week one over from the earlier, shorter game.
    const old=JSON.parse(localStorage.getItem(one('save').getAttribute('old'))||'null');
    if(old){S.done=(old.done||[]).filter(id=>jobs.some(j=>j.id===id));S.intro=!!old.intro;S.seen=old.seen||[];S.sound=old.sound!==false;S.music=old.music!==false}
  }catch(e){}
}
