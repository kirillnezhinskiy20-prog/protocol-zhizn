/* Experiment controls for C-01. In-world pickup and optical readings are handled by the deck. */
(function(host){
'use strict';
const words={salt:'СОЛЬ · NaCl',sugar:'САХАРОЗА'};
function mount(doc,box,run,{
 commit=()=>{},redraw3d=()=>{},mode3d=()=>{},done=()=>{},reduced=false
}={}){
 let selected={species:'salt',temperature:20,water:5,input:15},tab='solutions',
  pending=null,mix=null,result='',pointer=null,lastX=0,lastY=0;
 const nodes={};
 function make(tag,text,className){
  const node=doc.createElement(tag);if(text!=null)node.textContent=text;if(className)node.className=className;return node;
 }
 function add(parent,tag,text,klass){const n=make(tag,text,klass);parent.appendChild(n);return n;}
 function btn(parent,name,label,act){
  const n=nodes[name]=add(parent,'button',label);n.type='button';n.onclick=act;return n;
 }
 function change(key,value){
  selected={...selected,[key]:value};run.cancel();pending=mix=null;drawControls();drawTallies();
 }
 function drawControls(){
  for(const [x,name] of [['salt','salt'],['sugar','sugar'],[20,'cold'],[50,'hot']])nodes[name]?.setAttribute('aria-pressed',String((typeof x==='number'?selected.temperature:selected.species)===x));
  if(nodes.waterValue)nodes.waterValue.textContent=String(selected.water).replace('.',',')+' г';
  if(nodes.inputValue)nodes.inputValue.textContent=String(selected.input).replace('.',',')+' г';
 }
 const display=n=>String(n).replace('.',',');
 const flags=()=>run.status();
 function drawTallies(){
  if(!nodes.reading)return;
  const q=run.status(),on=!!pending,ended=on&&mix?.done,data=run.data();
  nodes.start.disabled=on;nodes.capture.disabled=!ended;
  nodes.limits.textContent=q.steady.matched?
   'Пробы сопоставимы. При нагревании растворилось больше соли на '+display(q.steady.contrast.salt)+' г, сахарозы на '+display(q.steady.contrast.sugar)+' г.':
   'Для сравнения нужны 4 замера: оба вещества при 20 и 50 °C. Массы должны совпадать, а твёрдый остаток быть виден во всех четырёх пробах.';
  let displayRow=on?pending:result?null:data.trials.at(-1),lastLabel=result;
  if(on&&!ended)lastLabel='Смешивание и оседание частиц…';
  else if(displayRow)lastLabel='Растворилось '+display(displayRow.dissolved)+' г · остаток '+display(displayRow.remaining)+' г';
  nodes.reading.textContent=lastLabel||'Введите условия и запустите пробу.';
  nodes.history.replaceChildren();
  for(const s of data.trials.slice(-6).reverse())add(nodes.history,'li',words[s.species]+' · '+s.temperature+' °C · '+display(s.water)+' г воды + '+display(s.input)+' г образца → '+display(s.dissolved)+' г в растворе, '+display(s.remaining)+' г остаток');
 }
 function drawBeaker(){
  const c=nodes.beaker?.getContext('2d');if(!c)return;
  const w=nodes.beaker.width,h=nodes.beaker.height,x=55,y=20;let watery=116-selected.water*3.48,quantity=pending?.input??0;
  if(mix)quantity=mix.grains;
  c.clearRect(0,0,w,h);
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1c3440');bg.addColorStop(1,'#0e1c26');
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineWidth=1;c.strokeStyle='#b9def118';
  for(let i=12;i<h;i+=12){c.beginPath();c.moveTo(6,i);c.lineTo(w-7,i);c.stroke();}
  for(let i=16;i<w;i+=16){c.beginPath();c.moveTo(i,8);c.lineTo(i,h-8);c.stroke();}
  const wall=c.createLinearGradient(x,0,x+116,0);wall.addColorStop(0,'#91d2e637');wall.addColorStop(.33,'#c7eafa12');wall.addColorStop(1,'#81bdd755');
  c.fillStyle=wall;c.beginPath();c.moveTo(x,y+5);c.lineTo(x+103,y+5);c.lineTo(x+100,129);c.lineTo(x+3,129);c.closePath();c.fill();
  const liq=c.createLinearGradient(x,watery,x+100,126);liq.addColorStop(0,selected.temperature===50?'#68aeb76c':'#49a8d078');liq.addColorStop(1,'#559ed1a9');
  c.beginPath();c.moveTo(x+4,watery);c.quadraticCurveTo(x+51,watery+10,x+100,watery);c.lineTo(x+98,128);c.lineTo(x+5,128);c.closePath();c.fillStyle=liq;c.fill();
  c.strokeStyle='#a1d1e8';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y+6);c.lineTo(x+3,129);c.quadraticCurveTo(x+52,137,x+100,129);c.lineTo(x+103,y+6);c.stroke();
  c.beginPath();c.ellipse(x+51.5,y+5,51.25,8,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<6;i++){c.beginPath();c.moveTo(x+86,41+i*14);c.lineTo(x+100,41+i*14);c.stroke();}
  const n=Math.min(53,Math.round(quantity*2.15)),t=mix?.elapsed||0;
  for(let i=0;i<n;i++){
   const k=i*9.137,s=(Math.sin(k*57.118)+1)*.5,v=(Math.sin(k*19.971)+1)*.5;
   const fall=(!mix||mix.done||reduced)?1:Math.max(0,Math.min(1,t/(.77+s*.56)));
   const xx=x+13+78*s+(!reduced?Math.sin(k+t*9)*(1-fall)*6:0);
   const yy=fall*(119-v*Math.min(11,n*.26))+(1-fall)*(y+4+v*21);
   c.fillStyle=selected.species==='salt'?'#d8edf8cf':'#f1dab9e3';c.fillRect(xx,yy,1.35+v*2.9,1.3+v*2.6);
  }
  c.font='11px monospace';c.fillStyle='#bddee9';c.fillText(selected.temperature+' °C',181,37);
  c.fillStyle='#7fa6b6';c.fillText(display(selected.water)+' г',181,59);
  if(pending&&mix?.done){
   c.fillStyle='#f0ce99';c.fillText('ОСТАТОК',171,107);c.fillText(display(pending.remaining)+' г',182,125);
  }
 }
 function toggle(name){
  if(name===tab&&nodes[name+'View'])return;
  tab=name;
  for(const n of ['solutions','models','result']){
   nodes[n+'View'].hidden=n!==tab;nodes[n+'Tab'].setAttribute('aria-pressed',String(n===tab));
  }
  mode3d(tab==='models'?'reference':tab==='result'?'sample':'bench');
  drawTallies();refreshResult();
 }
 function refreshResult(){
  const q=flags(),s=run.data();
  if(!nodes.summary)return;
  nodes.summary.textContent=q.complete?'С-01 изучен; запись добавлена в энциклопедию.':[
   'Контроли: '+(q.steady.matched?'сопоставлены':'ждут замеров'),
   'Решётки: '+(q.lattices?'отмечены':'посмотри эталон и С-01 во вкладке «Структура»'),
   'Датчик С-01: '+(q.optical?'оба показания сохранены':'выйди к стенду и сними показания вблизи и издалека')
  ].join(' · ');
  for(const key of ['sugarAnswer','saltAnswer','sameAnswer'])nodes[key].disabled=!q.resultReady||s.completed;
  nodes.modelSummary.textContent='Эталон: '+(s.realLattice?'отмечен':'не отмечен')+' · С-01: '+(s.anomalyLattice?'отмечен':'не отмечен');
 }
 function answer(which){
  if(!run.finish(which)){nodes.answerNote.textContent='Посмотри, насколько меняется растворившаяся масса для каждого вещества при одинаковых условиях.';return;}
  nodes.answerNote.textContent='Верно. Температура влияет на растворимость разных веществ по-разному. Реакция С-01 на героя относится к сюжету игры.';
  commit();refreshResult();done();
 }
 box.replaceChildren();
 const tabs=add(box,'div',null,'resi-tabs');
 btn(tabs,'solutionsTab','Растворимость',()=>toggle('solutions'));
 btn(tabs,'modelsTab','Структура',()=>toggle('models'));
 btn(tabs,'resultTab','Вывод',()=>toggle('result'));
 const solutions=nodes.solutionsView=add(box,'div',null,'resi-pane resi-grid');
 const image=add(solutions,'div',null,'resi-image'),controls=add(solutions,'div',null,'resi-controls');
 nodes.beaker=add(image,'canvas');nodes.beaker.width=248;nodes.beaker.height=152;nodes.beaker.setAttribute('aria-label','Разрез колбы, вода и оседающие частицы');
 nodes.reading=add(image,'p',null,'resi-read');nodes.reading.setAttribute('role','status');
 const type=add(controls,'div',null,'resi-tools');
 btn(type,'salt','Соль NaCl',()=>change('species','salt'));
 btn(type,'sugar','Сахароза',()=>change('species','sugar'));
 const temp=add(controls,'div',null,'resi-tools');
 btn(temp,'cold','20 °C',()=>change('temperature',20));btn(temp,'hot','50 °C',()=>change('temperature',50));
 for(const [name,title,min,max] of [['water','Масса воды',4,10],['input','Масса образца',1,26]]){
  const label=add(controls,'label',title+' · ');
  nodes[name+'Value']=add(label,'strong');
  const input=add(label,'input');input.type='range';input.min=String(min);input.max=String(max);input.step='.1';input.value=String(selected[name]);
  input.oninput=e=>change(name,Number(e.target.value));
 }
 const actions=add(controls,'div',null,'resi-tools');
 btn(actions,'start','Смешать пробу',()=>{
  pending=run.start(selected);if(!pending)return;
  mix=run.tick(reduced?1.8:0);result='';drawTallies();drawBeaker();
 });
 btn(actions,'capture','Записать замер',()=>{
  const t=pending;
  if(!t||!mix?.done)return;
  const saved=run.capture();pending=mix=null;
  result=saved?'Записано: '+display(t.dissolved)+' г растворилось, '+display(t.remaining)+' г осталось.':'Такой замер уже есть в журнале.';
  if(saved)commit();drawTallies();drawBeaker();refreshResult();
 });
 nodes.limits=add(solutions,'p',null,'resi-guide');
 nodes.history=add(solutions,'ul',null,'resi-history');
 add(solutions,'p','Учебная симуляция равновесия. На практике скорость растворения зависит и от других условий. Здесь оценивается не скорость, а предельная масса.', 'resi-guide');
 const models=nodes.modelsView=add(box,'div',null,'resi-pane');
 add(models,'p','Поверни модель мышью или пальцем. В решётке NaCl показано условное чередование ионов. Модель «Резонанса» вымышлена, по ней нельзя определить химический состав.');
 const drag=add(models,'div','Перетаскивание: повернуть проекцию','resi-model-drag');drag.tabIndex=0;
 drag.onpointerdown=e=>{pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;try{drag.setPointerCapture(pointer)}catch{}};
 drag.onpointermove=e=>{if(pointer===e.pointerId){redraw3d((e.clientX-lastX)*.013,(e.clientY-lastY)*.012);lastX=e.clientX;lastY=e.clientY;}};
 for(const n of ['pointerup','pointercancel','lostpointercapture'])drag.addEventListener(n,e=>{if(e.pointerId===pointer)pointer=null;});
 drag.onkeydown=e=>{const d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.17],ArrowDown:[0,.17]}[e.key];if(d){e.preventDefault();redraw3d(...d);}};
 const mg=add(models,'div',null,'resi-tools');
 btn(mg,'real','Показать NaCl',()=>mode3d('reference'));btn(mg,'fiction','Показать С-01',()=>mode3d('sample'));
 btn(mg,'markReal','Отметить структуру NaCl',()=>{mode3d('reference');if(run.scan('reference'))commit();refreshResult();});
 btn(mg,'markFiction','Отметить структуру С-01',()=>{mode3d('sample');if(run.scan('fiction'))commit();refreshResult();});
 nodes.modelSummary=add(models,'p');
 const final=nodes.resultView=add(box,'div',null,'resi-pane');
 add(final,'p','На какую пробу нагрев от 20 до 50 °C сильнее повлиял при той же массе воды и образца?');
 nodes.summary=add(final,'p',null,'resi-guide');
 const ans=add(final,'div',null,'resi-tools');
 btn(ans,'saltAnswer','На соль',()=>answer('salt-more'));
 btn(ans,'sugarAnswer','На сахарозу',()=>answer('sugar-more'));
 btn(ans,'sameAnswer','Одинаково',()=>answer('same'));
 nodes.answerNote=add(final,'p');nodes.answerNote.setAttribute('role','status');
 tab='';toggle('solutions');drawControls();drawBeaker();
 function tick(dt){
  if(!pending||mix?.done)return;
  mix=run.tick(dt);drawBeaker();if(mix?.done)drawTallies();
 }
 return {tick,refresh:refreshResult,dispose(){run.cancel();box.replaceChildren();}};
}
const api={mount};
host.EdenResonancePanel=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
