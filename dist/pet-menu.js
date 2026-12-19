/* Suit-styled companion carousel. Draft selection remains local until confirmation. */
(function(host){
'use strict';
const pets=Object.freeze([
 {id:'jordan',name:'Jordan',tag:'Чёрный костюм',note:'Пиксельный напарник в чёрном костюме',tone:'#525c6a'},
 {id:'chico',name:'Chico',tag:'Серый костюм',note:'Пиксельный напарник в сером костюме',tone:'#9ca7b5'},
 {id:'rabbit',name:'Кролик',tag:'Розовый бант',note:'Белая шерсть, розовый бант',tone:'#ebb3c9'},
 {id:'cat',name:'Кот',tag:'Синяя футболка',note:'Серая шерсть, синяя футболка',tone:'#6ba9e7'}
].map(Object.freeze));
function mount(root,doc,{selected,volume=.7,enabled=true,profiles={},onConfirm,onCancel,preview,rotatePreview}){
 const wrap=node('section','esm epm');wrap.setAttribute('aria-label','Выбор питомца');
 const hero=node('div','esm-hero'),controls=node('div','esm-controls'),gallery=node('div','esm-gallery');
 const canvas=node('canvas','esm-preview');canvas.width=320;canvas.height=420;canvas.setAttribute('role','img');
 const petName=node('strong','esm-current'),note=node('p','epm-note'),position=node('span','epm-position');
 position.setAttribute('aria-live','polite');
 hero.append(node('span','esm-badge','▲  PROTOCOL LIFE · PR-01'),canvas,petName);
 const volumeLabel=node('label','epm-volume','Громкость питомцев '),slider=node('input');
 slider.type='range';slider.min='0';slider.max='100';slider.step='5';slider.value=String(Math.round(volume*100));
 slider.setAttribute('aria-label','Громкость питомцев');volumeLabel.append(slider);
 controls.append(node('h3','esm-title','Выбор питомца'),note,volumeLabel);
 gallery.append(node('h3','esm-kicker','НАПАРНИКИ'));
 const deck=node('div','esm-deck epm-deck'),bar=node('div','epm-bar'),prev=btn('‹','Предыдущий питомец'),next=btn('›','Следующий питомец');
 bar.append(prev,position,next);gallery.append(bar,deck);
 const toggle=btn('Брать питомца с собой'),toggleText=node('span','','Брать питомца с собой'),track=node('span','esm-track');
 toggle.textContent='';toggle.append(toggleText,track);toggle.className='esm-toggle epm-enabled';toggle.setAttribute('role','switch');
 const custom=node('details','epm-custom');
 const nicknameLabel=node('label','','Имя'),nickname=node('input');nickname.type='text';nickname.maxLength=20;nickname.autocomplete='off';
 nicknameLabel.append(nickname);
 const signalLabel=node('label','','Цвет сигнала'),signal=node('select');
 for(const [id,title] of [['standard','Голубой'],['amber','Янтарный'],['violet','Сиреневый']]){
  const option=node('option','',title);option.value=id;signal.append(option);
 }
 signalLabel.append(signal);
 custom.append(node('summary','','Настроить питомца'),nicknameLabel,signalLabel);
 const draft={...profiles};
 const yes=btn('Подтвердить'),back=btn('Назад');
 yes.className='esm-wear';back.className='esm-back';controls.append(toggle,custom,yes,back);
 let at=Math.max(pets.findIndex(p=>p.id===selected),0),live=true,release=null,active=enabled!==false;
 function enabledUI(){toggle.setAttribute('aria-checked',String(active));yes.textContent=active?'Подтвердить':'Оставить в контейнере';}
 toggle.onclick=()=>{if(!live)return;active=!active;enabledUI();};enabledUI();
 const actions=[yes,toggle,back];
 let focusAt=0;
 function focusAction(d=0){
  focusAt=(focusAt+d+actions.length)%actions.length;
  actions[focusAt].focus?.();
  actions[focusAt].scrollIntoView?.({block:'nearest'});
 }
 function activate(){if(live)actions[focusAt].onclick?.();}
 const options=pets.map((pet,i)=>{
  const b=btn('',pet.name+' · '+pet.tag);b.className='esm-card epm-card';
  b.style.setProperty('--pet-tone',pet.tone);
  b.append(node('strong','epm-card-name',pet.name),node('span','epm-card-tag',pet.tag));
  b.onclick=()=>choose(i);deck.append(b);return b;
 });
 prev.onclick=()=>choose(at-1);next.onclick=()=>choose(at+1);
 function editProfile(){
  draft[pets[at].id]={name:nickname.value||'',signal:signal.value||'standard'};
  petName.textContent=nickname.value?.trim()||pets[at].name;
 }
 nickname.addEventListener('input',editProfile);signal.addEventListener('change',editProfile);
 yes.onclick=()=>{if(live)onConfirm(active?pets[at].id:(selected??pets[at].id),Number(slider.value)/100,{enabled:active,profiles:draft});};back.onclick=()=>{if(live)onCancel();};
 function node(tag,cls='',label=''){const el=doc.createElement(tag);el.className=cls;el.textContent=label;return el;}
 function btn(label,aria){const b=node('button','',label);b.type='button';if(aria)b.setAttribute('aria-label',aria);return b;}
 function choose(i){
  if(!live)return;at=(i+pets.length)%pets.length;const pet=pets[at];
  for(let n=0;n<options.length;n++)options[n].setAttribute('aria-pressed',String(n===at));
  const look=draft[pet.id]||{};nickname.value=look.name||'';nickname.placeholder=pet.name;signal.value=look.signal||'standard';
  petName.textContent=look.name||pet.name;note.textContent=pet.note;position.textContent=`${at+1} / ${pets.length}`;
  canvas.setAttribute('aria-label',(pet.id==='jordan'||pet.id==='chico'?'Пиксельный персонаж: ':'Трёхмерная модель: ')+pet.name);release?.();release=preview?.(canvas,pet.id)??null;
 }
 function key(e){
  if(!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault?.();choose(at+(e.code==='ArrowLeft'?-1:1));}
  if(e.code==='Tab'){
   const available=Array.from(wrap.querySelectorAll?.('button, input, select, summary')||[])
    .filter(x=>!x.disabled&&!x.closest?.('details:not([open]) label'));
   if(!available.length)return;
   const at=available.indexOf(doc.activeElement);
   if(at<0||(!e.shiftKey&&at===available.length-1)||(e.shiftKey&&at===0)){
    e.preventDefault?.();available[e.shiftKey?available.length-1:0].focus?.();
   }
  }
  if(e.code==='Escape'){e.preventDefault?.();e.stopPropagation?.();back.onclick();}
 }
 let drag=null;
 canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};});
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
  if(!drag.active&&Math.abs(dx)<9)return;
  if(!drag.active){drag.active=true;canvas.setPointerCapture?.(e.pointerId);}
  e.preventDefault?.();e.stopPropagation?.();rotatePreview?.(dx*.018);
  drag.x=e.clientX;drag.y=e.clientY;
 });
 const releaseDrag=e=>{if(drag?.id===e.pointerId)drag=null;};
 canvas.addEventListener('pointerup',releaseDrag);canvas.addEventListener('pointercancel',releaseDrag);canvas.addEventListener('lostpointercapture',releaseDrag);
 wrap.addEventListener('keydown',key);
 wrap.append(hero,gallery,controls);root.append(wrap);choose(at);yes.focus?.();
 return {choose,prev:()=>choose(at-1),next:()=>choose(at+1),confirm:yes.onclick,cancel:back.onclick,focusAction,activate,get selected(){return pets[at].id;},dispose(){if(!live)return;live=false;release?.();release=null;wrap.remove();}};
}
host.EdenPetMenu={pets,mount};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetMenu;
})(typeof window==='undefined'?globalThis:window);
