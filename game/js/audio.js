// Sound effects and the chiptune scheduler. The tunes are in game.xml.
let audio, noise;
const tune={id:null,step:0,next:0};
function beep(name){
  if(!S.sound||!audio)return;
  const s=X.querySelector('sounds'),step=+s.getAttribute('step');
  String(s.getAttribute(name)).split(',').forEach((f,i)=>{
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*step;
    o.type='square';o.frequency.value=+f;v.gain.setValueAtTime(+s.getAttribute('gain'),t);v.gain.exponentialRampToValueAtTime(.001,t+step);
    o.connect(v).connect(audio.destination);o.start(t);o.stop(t+step);
  });
}
// One plucked note, for tunes the player plays.
function pluck(f,gain){
  if(!S.sound||!audio)return;
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.001,t+.5);
  o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.5);
}
const wake=()=>{try{audio=audio||new AudioContext();audio.resume()}catch(e){}};
const pitch=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*2**((12*(+m[3]+1)+'C D EF G A B'.indexOf(m[1])+(m[2]?1:0)-69)/12)};
const trackNow=()=>busking()?'hush':S.game?'hurry':S.dev?'crane':S.party>0?'festival':S.where==='home'&&S.record?S.record:S.where==='home'&&guests().length?'festival':tracks[S.where]?S.where:S.where==='town'&&festive()?'carols':'street';
function note(v,n,t,len){
  const vol=audio.createGain(),end=t+len;vol.connect(audio.destination);
  if(v.wave==='drum'){
    if(n==='h'){
      if(!noise){noise=audio.createBuffer(1,audio.sampleRate/10,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
      const s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=6000;s.connect(f).connect(vol);
      vol.gain.setValueAtTime(v.gain*.6,t);vol.gain.exponentialRampToValueAtTime(.001,t+.05);s.start(t);s.stop(t+.06);
    }else{
      const o=audio.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);o.connect(vol);
      vol.gain.setValueAtTime(v.gain*2,t);vol.gain.exponentialRampToValueAtTime(.001,t+.14);o.start(t);o.stop(t+.15);
    }
    return;
  }
  const o=audio.createOscillator();o.type=v.wave;o.frequency.value=pitch(n);o.connect(vol);
  vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(v.gain,t+.01);vol.gain.setValueAtTime(v.gain,t+len*.6);vol.gain.exponentialRampToValueAtTime(.001,end);
  o.start(t);o.stop(end);
}
function playMusic(){
  if(!audio||!S.music||audio.state!=='running')return;
  const id=trackNow(),tr=tracks[id],beat=30/tr.bpm,now=audio.currentTime;
  if(id!==tune.id){tune.id=id;tune.step=0;tune.next=now+.05}
  if(tune.next<now)tune.next=now+.05;
  const open=opened();
  while(tune.next<now+.25){
    for(const v of tr.voices){
      const i=tune.step%v.notes.length,n=v.notes[i];
      if(open<v.from||n==='.'||n==='-')continue;
      let len=1;while(v.notes[i+len]==='-')len++;
      note(v,n,tune.next,len*beat);
    }
    tune.next+=beat;tune.step++;
  }
}
