/* Fictional microscopy interface. No real sample preparation or biological protocol. */
(function(host){
'use strict';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const labels={control:'Контроль · модель человеческой ткани',specimen:'Б-01 · неизвестная ткань'};
function study(){
 let loaded=false,moment=0;const focus={control:32,specimen:67},observed={control:[false,false],specimen:[false,false]};
 const target={control:48,specimen:56};
 function sharp(id){return Object.hasOwn(target,id)&&Math.abs(focus[id]-target[id])<=5;}
 return {
  get loaded(){return loaded;},get moment(){return moment;},get focus(){return {...focus};},
  get ready(){return observed.control.every(Boolean)&&observed.specimen.every(Boolean);},
  mount(){loaded=true;return true;},sharp,
  moved(id,value){if(!Object.hasOwn(focus,id)||!Number.isFinite(value))return false;focus[id]=clamp(value,0,100);return true;},
  detect(id){if(!loaded||!sharp(id))return false;observed[id][moment]=true;return true;},
  advanced(a){if(!loaded||!(a===0||a===1)||a===1&&(!observed.control[0]||!observed.specimen[0]))return false;moment=a;return true;},
  records:()=>({control:[...observed.control],specimen:[...observed.specimen]})
 };
}
const evidence=Object.freeze({
 measurement:'Разрыв в Б-01 заметно меньше после второго кадра; в контроле контур почти не изменился.',
 fiction:'Сюжетная улика: метка контейнера Б-01 совпала с реестром перемещений центрального отсека. В журнале стоит 03:16 — до аварийного сигнала. Это связь с отсеком, а не доказательство происхождения существа.'
});
function evidenceFor(status){
 return status?.firstTissue===true&&status?.tissueComplete===true?evidence:null;
}
const interpretations=Object.freeze({
 observed:Object.freeze({ok:true,message:'Верно: мы наблюдаем изменение формы разрыва. По двум кадрам нельзя установить, что происходило с каждой клеткой.'}),
 proof:Object.freeze({ok:false,message:'Меньший разрыв не доказывает, что только деление клеток его изменило. Два кадра показывают форму, а не весь клеточный процесс.'}),
 real:Object.freeze({ok:false,message:'Метки времени условные. Необычная скорость Б-01 придумана для сюжета и не описывает реальную ткань.'})
});
function interpret(id){return Object.hasOwn(interpretations,id)?interpretations[id]:null;}
function anatomy(ctx,w,h,kind,t,focus){
 const q=kind==='specimen',sharp=clamp(1-Math.abs(focus-(q?56:48))/31,.19,1);
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle='#061320';ctx.fillRect(0,0,w,h);
 const cx=w*.5,cy=h*.50,r=Math.min(w,h)*.47;
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 const bg=ctx.createRadialGradient(cx,cy,2,cx,cy,r);
 bg.addColorStop(0,q?'#3f2545':'#23464d');bg.addColorStop(.71,q?'#30182f':'#16343e');bg.addColorStop(1,'#091625');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 function seed(i){const a=Math.sin(i*12.9898+1.79)*43758.5453;return a-Math.floor(a);}
 ctx.globalAlpha=sharp;
 const wound=q?(.40-.31*t):(.40-.027*t);
 for(let row=0;row<8;row++)for(let col=0;col<10;col++){
  const i=row*10+col,x=(col-4.55)*w*.116+(seed(i)-.5)*w*.056,y=(row-3.5)*h*.146+(seed(i+4)-.5)*h*.060;
  if(Math.abs(x-w*.09*Math.sin((y/h)*4.2))<w*wound*.41&&Math.abs(y)<h*.54)continue;
  const rx=w*(.034+seed(i+9)*.020),ry=h*(.044+seed(i+15)*.027),heading=seed(i+19)*Math.PI;
  ctx.fillStyle=q?(i%4?'#a56b90':'#c484ad'):(i%4?'#699693':'#8eb6a4');ctx.strokeStyle=q?'#f0a8c9':'#b2d8be';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.ellipse(cx+x,cy+y,rx,ry,heading,0,Math.PI*2);ctx.fill();ctx.stroke();
  const splitting=(q&&t>.68&&(i%4===0))||(!q&&i===21);
  ctx.fillStyle=q?'#4a2d66':'#314c67';ctx.beginPath();
  ctx.ellipse(cx+x-(splitting?rx*.31:0),cy+y,rx*.36,ry*.37,heading,0,Math.PI*2);ctx.fill();
  if(splitting){ctx.beginPath();ctx.ellipse(cx+x+rx*.39,cy+y,rx*.34,ry*.34,heading,0,Math.PI*2);ctx.fill();}
 }
 if(sharp<.88){
  ctx.globalAlpha=(1-sharp)*.45;ctx.fillStyle='#91b9bc';ctx.fillRect(0,0,w,h);
 }
 ctx.globalAlpha=.46;ctx.strokeStyle='#e7ffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-7,cy);ctx.lineTo(cx+7,cy);ctx.moveTo(cx,cy-7);ctx.lineTo(cx,cy+7);ctx.stroke();ctx.restore();
 ctx.strokeStyle='#3f728e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
}
function mount(doc,container,{complete=()=>{},repeat=false,still=false}={}){
 const run=study();let displayMoment=0,raf=0,closed=false,conclusion=null;
 const aria=(tag,text,klass)=>{const a=doc.createElement(tag);a.textContent=text;if(klass)a.className=klass;return a;};
 const top=aria('div','','tissue-tools');container.appendChild(top);
 const command=(into,label,fn)=>{const b=aria('button',label);b.type='button';b.onclick=fn;into.appendChild(b);return b;};
 const readout=aria('p','Вставь Б-01. Затем наведи резкость и запиши оба препарата в исходном состоянии.','routeStatus');readout.setAttribute('role','status');
 const views=aria('div','','tissue-layout'),prepared={};container.appendChild(views);
 for(const id of ['control','specimen']){
  const tile=aria('section','','tissue-pane');views.appendChild(tile);tile.appendChild(aria('strong',labels[id]));
  const view=doc.createElement('canvas');view.width=264;view.height=216;view.setAttribute('aria-label',labels[id]);tile.appendChild(view);
  const label=aria('label','Фокус '),dial=doc.createElement('input');dial.type='range';dial.min='0';dial.max='100';dial.value=String(run.focus[id]);dial.setAttribute('aria-label','Фокус: '+labels[id]);
  const focusStatus=aria('span','Пока нет препарата.');label.appendChild(dial);tile.appendChild(label);tile.appendChild(focusStatus);
  const record=command(tile,'Записать наблюдение',()=>{if(run.detect(id)){readout.textContent=(run.moment?'После симуляции: ':'Исходный снимок: ')+labels[id]+'.';}else readout.textContent='Сначала добейся чёткой картинки регулятором фокуса.';redraw();});
  dial.oninput=()=>{run.moved(id,Number(dial.value));redraw();};
  prepared[id]={view,dial,focusStatus,record};
 }
 container.appendChild(readout);
 const load=command(top,'Поместить Б-01',()=>{run.mount();readout.textContent='Б-01 установлен рядом с контрольным препаратом. Найди резкость каждого.';redraw();});
 const start=command(top,'Исходный кадр',()=>jump(0));
 const next=command(top,'Запустить симуляцию',()=>jump(1));
 const choices=aria('div','','tissue-tools');container.appendChild(choices);
 choices.appendChild(aria('strong','Что можно заключить из этих кадров?'));
 for(const [id,title] of [['observed','Разрыв уменьшился, причину кадры не доказывают'],['proof','Кадры доказывают, что причина только в делении клеток'],['real','Такая скорость обычна для реальной ткани']]){
  command(choices,title,()=>{
   if(!run.ready)return;
   conclusion=interpret(id);readout.textContent=conclusion.message;redraw();
  });
 }
 const submit=command(container,'Сохранить вывод в энциклопедию',()=>{
  if(!run.ready||!conclusion?.ok)return;
  readout.textContent='Факт: клетки могут делиться, а ткани — восстанавливаться. Скорость зависит от ткани и условий. В игре: Б-01 заполняет разрыв необычно быстро. Эта скорость и свойства образца вымышлены.';
  if(!repeat)complete();
  readout.textContent+=' '+evidence.measurement+' '+evidence.fiction;
 });
 function jump(t){
  if(!run.advanced(t))return;
  readout.textContent=t?'Смотри, как меняется разрыв. Сравни оба препарата в одинаковом условном времени.':'Сравни исходные снимки двух препаратов.';
  if(!still&&typeof requestAnimationFrame==='function'&&t!==displayMoment){
   const start=performance.now(),from=displayMoment;
   if(raf)cancelAnimationFrame(raf);
   function draw(now){if(closed)return;const u=clamp((now-start)/910,0,1);displayMoment=from+(t-from)*u;redraw();if(u<1)raf=requestAnimationFrame(draw);}
   raf=requestAnimationFrame(draw);
  }else displayMoment=t;
  redraw();
 }
 function redraw(){
  if(closed)return;const records=run.records();
  for(const [id,p] of Object.entries(prepared)){
   const ctx=p.view.getContext('2d');
   if(run.loaded&&ctx)anatomy(ctx,p.view.width,p.view.height,id,displayMoment,run.focus[id]);
   p.dial.disabled=!run.loaded;p.record.disabled=!run.loaded||records[id][run.moment];
   p.record.textContent=records[id][run.moment]?'Снимок записан':'Записать наблюдение';
   p.focusStatus.textContent=run.loaded?(run.sharp(id)?'Чёткое изображение':'Расфокусировано'):'Пока нет препарата.';
  }
  load.disabled=run.loaded;start.disabled=!run.loaded||!run.moment;next.disabled=!run.loaded||run.moment===1||!records.control[0]||!records.specimen[0];
  choices.hidden=!run.ready;for(const child of choices.children)if(child.tagName==='BUTTON')child.disabled=!run.ready;
  submit.disabled=!run.ready||!conclusion?.ok;
 }
 redraw();
 return {run,redraw,dispose(){closed=true;if(raf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(raf);}};
}
host.EdenTissueLab={study,mount,anatomy,evidenceFor,interpret};
if(typeof module==='object'&&module.exports)module.exports=host.EdenTissueLab;
})(typeof window==='undefined'?globalThis:window);
