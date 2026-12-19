(function(host){
'use strict';
const hull='<svg viewBox="0 0 64 108" aria-hidden="true" focusable="false"><path fill="#13191f" d="M25 5h14l8 13-5 12 13 6 8 34-7 6-7-10-3-17-1 22 5 31-4 5H34l-2-29-2 29H18l-4-5 5-31-1-22-3 17-7 10-7-6 8-34 13-6-5-12z"/><path fill="currentColor" stroke="#85909c" stroke-opacity=".55" d="M23 10l5-6h8l6 6 3 10-5 7H24l-5-7zM20 31l12 2 12-2 5 10-7 11-10 5-10-5-7-11zM12 32l8 1-3 12-9 4-2-6zm40 0-8 1 3 12 9 4 2-6zM7 51l7-1-2 17-5 4-4-3zm50 0-7-1 2 17 5 4 4-3zM22 60h20l-1 11-9 4-9-4zm0 15 8 4-1 12-10-2zm20 0-8 4 1 12 10-2zM18 92l10 2-1 8-2 3h-9l-1-3zm28 0-10 2 1 8 2 3h9l1-3z"/><path fill="#0c1218" d="M22 14l5-3h10l5 3-2 7H24z"/><path fill="none" stroke="#ffaa67" stroke-width="1.3" d="M24 21l3 2m13-2-3 2m-11 24 6 3 6-3"/></svg>';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function mount(root,{colors,selected,options={},onSelect,onOption,onWear,onBack,onPreview}){
 const optionsState={emblem:true,lights:true,wear:true,...options};
 const keys=Object.keys(colors);
 const order=['pearl','graphite','red','amber','orange','yellow','olive','cobalt','violet','rose','camo'];
 keys.sort((a,b)=>(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99));
 let active=own(colors,selected)?selected:keys[0];
 let confirmed=active,angle=0,drag=null;
 function node(tag,cls,label){const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;}
 function button(cls,label){const n=node('button',cls,label);n.type='button';return n;}
 function swatch(key){const n=node('span','esm-swatch');n.style.background=key==='camo'?'repeating-linear-gradient(123deg,#53513a 0 8px,#333627 8px 13px,#878071 13px 20px)':'#'+colors[key][1].toString(16).padStart(6,'0');return n;}
 const wrap=node('section','esm');wrap.setAttribute('aria-label','Настройка костюма');
 const hero=node('div','esm-hero'),gallery=node('div','esm-gallery'),controls=node('div','esm-controls');
 const canvas=node('canvas','esm-preview');canvas.width=320;canvas.height=420;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Трёхмерная модель костюма');
 const badge=node('div','esm-badge','▲  PROTOCOL LIFE'), heroName=node('strong','esm-current');
 hero.append(badge,canvas,heroName);
 gallery.append(node('h3','esm-kicker','ЦВЕТОВЫЕ ВАРИАНТЫ'));
 const deck=node('div','esm-deck');gallery.append(deck);
 controls.append(node('h3','esm-title','Настройка костюма'),node('div','esm-kicker','ЦВЕТ'));
 const swatches=node('div','esm-swatches');controls.append(swatches,node('div','esm-kicker esm-extras','ДОП. ПАРАМЕТРЫ'));
 const choices=[];
 const notice=node('small','esm-selection-state');notice.setAttribute('role','status');
 const confirm=button('esm-confirm','Сохранить цвет');
 const turnRow=node('div','esm-turn');
 turnRow.setAttribute('aria-label','Осмотр костюма');
 const repaint=()=>onPreview?.(canvas,{key:active,angle});
 const spin=delta=>{angle=Math.atan2(Math.sin(angle+delta),Math.cos(angle+delta));repaint();};
 for(const [text,label,delta] of [['↶','Повернуть влево',-.52],['•','Вид спереди',null],['↷','Повернуть вправо',.52]]){
  const u=button('esm-turn-button',text);u.setAttribute('aria-label',label);
  u.onclick=()=>delta===null?(angle=0,repaint()):spin(delta);turnRow.append(u);
 }
 canvas.onpointerdown=e=>{
  if(drag||e.button>0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.horizontal&&Math.max(Math.abs(dx),Math.abs(dy))>=6){
   if(Math.abs(dy)>Math.abs(dx)){drag=null;return;}
   drag.horizontal=true;canvas.setPointerCapture?.(e.pointerId);
  }
  if(drag.horizontal){spin(dx*.012);drag.x=e.clientX;}
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onpointerleave=e=>{
  if(drag?.id===e.pointerId&&(e.type!=='pointerleave'||!drag.horizontal))drag=null;
 };
 hero.append(turnRow,notice);
 const save=()=>{
  if(confirmed!==active){const ok=onSelect?.(active);if(ok===false)return false;confirmed=active;}
  paint();return true;
 };
 confirm.onclick=save;
 const paint=()=>{heroName.textContent=colors[active]?.[0]||'';for(const [key,n] of choices)n.setAttribute('aria-pressed',String(key===active));confirm.disabled=active===confirmed;notice.textContent=active===confirmed?'Цвет сохранён':'Предпросмотр. Цвет ещё не сохранён.';repaint();};
 const choose=key=>{active=key;paint();};
 for(const key of keys){
  const [name,color]=colors[key],card=button('esm-card'),svg=node('span','esm-icon');
  svg.innerHTML=hull;svg.style.color='#'+color.toString(16).padStart(6,'0');
  const label=node('span','esm-caption');label.append(swatch(key),node('span','',name));card.append(svg,label);card.onclick=()=>choose(key);
  const small=button('esm-color');small.title=name;small.setAttribute('aria-label',name);small.append(swatch(key));small.onclick=()=>choose(key);
  choices.push([key,card],[key,small]);deck.append(card);swatches.append(small);
 }
 for(const [key,name] of [['emblem','Эмблема «Protocol»'],['lights','Подсветка'],['wear','Износ брони']]){
  const toggle=button('esm-toggle');toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(optionsState[key]));
  toggle.append(node('span','',name),node('span','esm-track'));toggle.onclick=()=>{optionsState[key]=!optionsState[key];toggle.setAttribute('aria-checked',String(optionsState[key]));onOption?.(key,optionsState[key]);paint();};controls.append(toggle);
 }
 const wear=button('esm-wear','Надеть костюм'),back=button('esm-back','Назад');
 wear.onclick=()=>{if(save())onWear?.();};back.onclick=()=>onBack?.();controls.append(confirm,wear,back);
 wrap.append(hero,gallery,controls);root.append(wrap);paint();
 return wrap;
}
host.EdenSuitMenu={mount};
})(typeof window==='undefined'?globalThis:window);
