// Speech boxes, choices and short messages.
function say(who,text,after,choices){S.goto=null;S.talk={who:speaker(who).name,list:[...text],i:0,after,choices};key.left=key.right=0;showTalk();beep('talk')}
function showTalk(){
  const t=S.talk;$('talk').hidden=!t;if(!t)return;
  const last=t.i===t.list.length-1, ask=last&&t.choices;
  $('who').textContent=t.who;$('line').textContent=t.list[t.i];$('more').textContent=ask?'':TXT.next+' ▸';
  $('choices').replaceChildren(...(ask?t.choices:[]).map(c=>button(c.label,e=>{e.stopPropagation();choose(c)})));
}
function choose(c){S.talk=null;S.guard=C.talkGuard;showTalk();c.pick()}
function advance(){
  const t=S.talk;if(!t)return;
  if(t.i<t.list.length-1){t.i++;showTalk();beep('talk');return}
  if(t.choices)return;
  S.talk=null;S.guard=C.talkGuard;showTalk();if(t.after)t.after();
}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;S.toast=C.toastSecs}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(label,fn,cls){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
