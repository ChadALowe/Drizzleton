// Busking: tap as each note reaches the line and the tune plays. One go a day, coins for every hit.
const busking=()=>S.panel==='busk'&&!!S.busk&&!S.busk.done;
function startBusk(){
  if(S.buskDay===S.day)return toast(TXT.buskHad);
  overlay(()=>{
    const song=BUSK.songs[S.day%BUSK.songs.length];
    let t=BUSK.lead;
    const notes=song.notes.map(([n,beats])=>{const note={n,t,state:'wait'};t+=beats*60/song.bpm;return note});
    S.busk={song,notes,t:0,hits:0,pay:0,done:false,ui:null};S.buskDay=S.day;save();showBusk();
  });
}
function showBusk(){
  const b=S.busk,screen=el('canvas','claw'),msg=el('p','news');screen.width=240;screen.height=60;
  msg.textContent=b.done?fill(TXT.buskDone,{hits:b.hits,of:b.notes.length,n:b.pay}):TXT.buskHelp;
  const body=[screen,msg];
  if(!b.done){
    const go=button(TXT.strum,()=>{},'go');go.id='strum';
    go.addEventListener('pointerdown',e=>{e.preventDefault();strum()});body.push(go);
  }
  b.ui=screen.getContext('2d');
  openPanel('busk',fill(TXT.buskTitle,{name:b.song.name}),...body,closeFoot());
  buskDraw();
}
function strum(){
  const b=S.busk;if(!busking())return;
  const note=b.notes.find(n=>n.state==='wait'&&Math.abs(n.t-b.t)<=BUSK.window);
  if(!note)return beep('splash');
  note.state='hit';b.hits++;pluck(pitch(note.n),BUSK.gain);buskDraw();
}
function stepBusk(dt){
  const b=S.busk;if(!b)return;
  if(S.panel!=='busk'){S.busk=null;return}
  if(b.done)return;
  b.t+=dt;
  for(const n of b.notes)if(n.state==='wait'&&b.t-n.t>BUSK.window)n.state='missed';
  if(b.t>b.notes.at(-1).t+1){
    b.done=true;b.pay=b.hits*BUSK.pay+(b.hits===b.notes.length?BUSK.bonus:0);S.money+=b.pay;
    if(b.hits>=b.notes.length*BUSK.need)award('busker');
    beep('open');save();hud();return showBusk();
  }
  buskDraw();
}
function buskDraw(){
  const b=S.busk,q=b.ui;
  const box=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),w,h)};
  box(0,0,240,60,'#2f3349');box(0,29,240,2,'#4b4c61');
  box(34,6,2,48,'#ffd24a');box(48,6,2,48,'#ffd24a');
  // higher notes ride higher
  for(const n of b.notes){
    const x=42+(n.t-b.t)*BUSK.speed;
    if(x<-8||x>248)continue;
    const y=44-Math.max(0,Math.min(34,(Math.log2(pitch(n.n))-8)*26));
    const c=n.state==='hit'?'#9af07a':n.state==='missed'?'#8a5a6a':'#fff4d8';
    box(x-3,y,7,5,c);box(x+3,y-9,1,10,c);
  }
}
// The hat on the pavement.
function buskHat(){if(S.intro&&S.day>0)put('buskhat',near01(BUSK.spot-7,20),C.ground+2)}
