import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
A=(ROOT/'build/scene_atlas.json').read_text()
open(ROOT/'scene/index.html','w').write('''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>Drizzleton</title>
<meta name="claude:search" content="Drizzleton, a retro pixel art side-scroller scene of a modern British town at dusk. Walk a character in a yellow coat past terraces, a pub, a chip shop, a church, flats, a market hall and a railway bridge, with traffic, a double-decker bus and wet-road reflections. A 16-bit style parallax platform game background.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap">
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
html,body{height:100%;margin:0;overflow:hidden;background:#38507f;color:#fff4d8;font:500 17px/1.35 "Pixelify Sans",ui-monospace,monospace}
canvas{position:fixed;left:0;bottom:0;image-rendering:pixelated;touch-action:none;display:block}
header{position:fixed;left:16px;top:12px;pointer-events:none;text-shadow:0 2px 0 #1d1a2e,2px 0 0 #1d1a2e,-2px 0 0 #1d1a2e,0 -2px 0 #1d1a2e}
h1{margin:0;font-size:clamp(30px,5vw,46px);line-height:1;font-weight:700;color:#ffd98a}
p{margin:4px 0 0;max-width:34ch}
nav{position:fixed;right:16px;top:14px;display:flex;gap:8px}
button{min-width:48px;height:48px;padding:0 12px;font:inherit;color:#fff4d8;background:#1d1a2e;border:3px solid #ffd98a;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
button:hover{background:#35283a}button:active{background:#c8313c}
button:focus-visible{outline:3px solid #fff;outline-offset:2px}
svg{display:block;margin:auto}
@media(max-width:560px){nav{top:auto;bottom:0;left:0;right:0;height:88px;padding:16px;background:#1d1a2e}nav button{flex:1;height:56px}}
</style></head><body>
<canvas id="game" role="img" aria-label="Pixel art British high street at dusk, scrolling sideways as a character in a yellow coat walks along the pavement"></canvas>
<header><h1>Drizzleton</h1><p id="hint">Arrow keys to walk, space to jump</p></header>
<nav aria-label="Controls">
<button id="left" aria-label="Walk left"><svg width="20" height="20" viewBox="0 0 10 10" fill="currentColor"><path d="M6 1h2v8H6V8H5V7H4V6H3V4h1V3h1V2h1z"/></svg></button>
<button id="right" aria-label="Walk right"><svg width="20" height="20" viewBox="0 0 10 10" fill="currentColor"><path d="M4 1H2v8h2V8h1V7h1V6h1V4H6V3H5V2H4z"/></svg></button>
<button id="jump">Jump</button>
</nav>
<script>
{
// Every tunable number lives here.
const CFG={
  viewH:216, minViewW:160, phoneW:560, padBar:88, town:1536, ground:168,
  walk:62, jumpV:-150, gravity:430, stride:6,
  parallax:{clouds:.05,far:.15,mid:.4,main:1}, cloudDrift:2.2,
  laneFar:195, laneNear:210, trafficLoop:2100,
  train:{from:1301,to:1412,base:105,speed:95,gap:900},
  belisha:[559,625], idleBeforeStroll:9, startX:300
};
const ATLAS='''+A+''';
const LAYERS=['sky','clouds','far','mid','main','sprites'];
const cv=document.getElementById('game'),g=cv.getContext('2d'),img={};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let VW=384,scale=1;
function size(){
  const d=devicePixelRatio||1,W=Math.round(innerWidth*d),bar=innerWidth<=CFG.phoneW?CFG.padBar:0,H=Math.round((innerHeight-bar)*d);
  // Whole-number zoom keeps every art pixel the same size.
  scale=Math.max(1,Math.min(Math.round(H/CFG.viewH),Math.floor(W/CFG.minViewW)));
  VW=Math.ceil(W/scale); cv.width=VW; cv.height=CFG.viewH;
  cv.style.bottom=bar+'px'; cv.style.width=VW*scale/d+'px'; cv.style.height=CFG.viewH*scale/d+'px'; g.imageSmoothingEnabled=false;
}
const mod=(a,n)=>((a%n)+n)%n;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const spr={};
function cut(){
  for(const [k,[x,y,w,h]] of Object.entries(ATLAS)){
    const r=mk(w,h),l=mk(w,h);
    r.getContext('2d').drawImage(img.sprites,x,y,w,h,0,0,w,h);
    const q=l.getContext('2d');q.translate(w,0);q.scale(-1,1);q.drawImage(r,0,0);
    spr[k]=[r,l].map(c=>{
      const m=mk(w,h),z=m.getContext('2d');z.translate(0,h);z.scale(1,-1);z.drawImage(c,0,0);z.setTransform(1,0,0,1,0,0);
      z.globalCompositeOperation='destination-in';
      const f=mk(1,h),e=f.getContext('2d');
      for(let j=0;j<h;j++){e.fillStyle='rgba(0,0,0,'+Math.max(0,.38-.014*j)*(j%3?1:.5)+')';e.fillRect(0,j,1,1)}
      z.drawImage(f,0,0,w,h);return{c,m};
    });
  }
}
function put(k,x,base,left,wet){const s=spr[k][left?1:0],h=s.c.height;x=Math.round(x);if(x>VW||x+s.c.width<0)return;if(wet)g.drawImage(s.m,x,base);g.drawImage(s.c,x,Math.round(base-h))}
function tile(im,off,y=0){for(let x=-Math.floor(mod(off,im.width));x<VW;x+=im.width)g.drawImage(im,x,y)}
// kind, start, speed (left-hand traffic: far lane runs right, near lane runs left)
const far=[['cyc',620,38],['car3',60,84],['bus',560,84],['car1',900,84],['van',1300,84],['car0',1720,84]];
const near=[['car2',180,-92],['car0',700,-92],['cyc',1050,-40],['car1',1250,-92],['van',1650,-92],['car3',1950,-92]];
const peds=[['p1',120,20],['p0',620,-16],['p3',860,-24],['p2',455,18],['p1',1130,-19],['p2',1420,17]];
const gulls=[[30,60,26],[560,24,20],[1010,50,-22],[1330,40,24]];
const birds=[674,684,694,1075,1086,306].map(x=>({x,y:0,t:0}));
const P={x:CFG.startX,y:0,v:0,left:false,go:0,dist:0};
const key={};let cam=0,T=0,idle=CFG.idleBeforeStroll,last=0;
const near01=(x,w)=>mod(x-cam+w,CFG.town)-w; // where a town position sits on screen
const dir=()=>(key.right?1:0)-(key.left?1:0);
function step(dt){
  T+=dt; let d=dir();
  if(d||P.y<0)idle=0;else idle+=dt;
  if(!d&&idle>=CFG.idleBeforeStroll&&!calm.matches)d=P.left?-1:1; // attract mode
  P.go=d; if(d){P.left=d<0;P.x+=d*CFG.walk*dt;P.dist+=CFG.walk*dt}
  if(P.v||P.y<0){P.v+=CFG.gravity*dt;P.y+=P.v*dt;if(P.y>=0){P.y=0;P.v=0}}
  cam=P.x-VW*.42;
  for(const b of birds){
    if(!b.t&&Math.abs(mod(b.x-P.x-4+768,CFG.town)-768)<16)b.t=.01;
    if(b.t){b.t+=dt;if(b.t>7)b.t=0}
  }
}
function draw(){
  const G=CFG.ground;
  for(let x=0;x<VW;x+=384)g.drawImage(img.sky,x,0);
  tile(img.clouds,cam*CFG.parallax.clouds+T*CFG.cloudDrift);
  tile(img.far,cam*CFG.parallax.far);tile(img.mid,cam*CFG.parallax.mid);
  const t=CFG.train,run=mod(T*t.speed+330,t.gap),tw=ATLAS.train[2];
  for(let o=near01(t.from,CFG.town-VW>0?300:0);o<VW;o+=CFG.town){
    g.save();g.beginPath();g.rect(Math.round(o),0,t.to-t.from,t.base+4);g.clip();put('train',o-tw+run,t.base);g.restore();
  }
  tile(img.main,cam);
  if(T%1.6>.8)for(const b of CFG.belisha)for(let x=near01(b-3,20);x<VW;x+=CFG.town){g.fillStyle='#a8623c';const X=Math.floor(x);g.fillRect(X+1,G-33,6,6);g.fillRect(X+2,G-34,4,8);g.fillRect(X,G-32,8,4)}
  for(const [x,y,s] of gulls)put('gull'+(Math.floor(T*3+x)%2),mod(x+T*s-cam*.7+40,CFG.town)-40,y+Math.sin(T+x)*4,s<0);
  for(const [x,n] of [[708,0],[726,1]])put('wait'+n,near01(x,40),G+9);
  peds.forEach(([k,x,s],i)=>put(k+Math.floor(T*Math.abs(s)/3.2+i)%6,near01(x+T*s,40),G+8+i%2,s<0));
  for(const b of birds){
    const f=b.t>0;
    if(!f)put('pig'+(Math.floor(T*2+b.x*.37)%3?0:1),near01(b.x,40),G+11,b.x%2);
    else if(b.t<3)put('gull'+Math.floor(b.t*12)%2,near01(b.x+b.t*45*(b.x%2?1:-1),40),G+8-b.t*60);
  }
  const px=Math.round(P.x-cam);
  g.fillStyle='rgba(29,26,46,.35)';g.fillRect(px+4,G+11,11,1);
  put(P.y<0?'player0':P.go?'player'+Math.floor(P.dist/CFG.stride)%6:'playeri',px,G+12+P.y,P.left);
  const L=CFG.trafficLoop;
  for(const [k,x,s] of far)put(k==='cyc'?'cyc'+Math.floor(T*6)%4:k,mod(x+T*s-cam+140,L)-140,CFG.laneFar+(k==='cyc'?-3:k==='bus'||k==='van'?1:0),false,true);
  for(const [k,x,s] of near)put(k==='cyc'?'cyc'+Math.floor(T*6)%4:k,mod(x+T*s-cam+140,L)-140,CFG.laneNear,true,true);
}
function loop(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  // Reduced motion: the town only moves while you do.
  if(!calm.matches||dir()||P.y<0||P.v)step(dt);
  draw();requestAnimationFrame(loop);
}
const jump=()=>{if(P.y===0)P.v=CFG.jumpV,P.y=-.01};
const map={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
addEventListener('keydown',e=>{
  if(map[e.key]){key[map[e.key]]=1;e.preventDefault()}
  else if((e.key===' '&&e.target.tagName!=='BUTTON')||e.key==='ArrowUp'||e.key==='w'){jump();e.preventDefault()}
});
addEventListener('keyup',e=>{if(map[e.key])key[map[e.key]]=0});
addEventListener('blur',()=>{key.left=key.right=0});
for(const k of ['left','right']){
  const b=document.getElementById(k);
  b.addEventListener('pointerdown',e=>{key[k]=1;b.setPointerCapture(e.pointerId)});
  for(const n of ['pointerup','pointercancel'])b.addEventListener(n,()=>key[k]=0);
  b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){key[k]=1;e.preventDefault()}});
  b.addEventListener('keyup',()=>key[k]=0);
}
const jb=document.getElementById('jump');jb.addEventListener('pointerdown',jump);jb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){jump();e.preventDefault()}});
if(matchMedia('(pointer: coarse)').matches)document.getElementById('hint').textContent='Hold an arrow to walk';
addEventListener('resize',()=>{size();cam=P.x-VW*.42});
Promise.all(LAYERS.map(n=>new Promise((ok,no)=>{const i=img[n]=new Image();i.onload=ok;i.onerror=no;i.src=n+'.png'})))
  .then(()=>{cut();size();cam=P.x-VW*.42;requestAnimationFrame(loop)})
  .catch(()=>{document.getElementById('hint').textContent='The artwork did not load. Reload the page to try again.'});
}
</script></body></html>
''')
