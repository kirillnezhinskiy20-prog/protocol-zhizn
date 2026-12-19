/* The university indicator simulator uses named colours and a comparison scale, not a practical recipe. */
(function(host){
'use strict';
function mount(doc,container,study,{done=()=>{},reduced=false}={}){
 const D=host.EdenMayakDefenceState;
 const root=doc.createElement('div');root.className='indicator-lab';container.appendChild(root);
 const el=(p,t,x,c)=>{const a=doc.createElement(t);if(x)a.textContent=x;if(c)a.className=c;p.appendChild(a);return a;};
 const button=(p,label,fn)=>{const b=el(p,'button',label);b.type='button';b.onclick=fn;return b;};
 const graphs=el(root,'div','','indicator-graph');
 const water=el(graphs,'div','','indicator-beaker'),level=el(water,'div','','indicator-liquid');
 for(let i=0;i<5;i++){const m=el(water,'i','','mark');m.style.bottom=(20+i*12)+'%';}
 const crystal=el(graphs,'div','','indicator-crystal'),holo=el(crystal,'div','','indicator-gem');const strength=el(crystal,'strong','—');
 const summary=el(root,'p','Сначала сравни три виртуальных контроля по цвету учебного универсального индикатора.','indicator-status');summary.setAttribute('role','status');
 const info=el(root,'p','','indicator-detail'),bar=el(root,'div','','base-tools'),swatches=el(root,'div','','base-tools');
 const ctrl=el(root,'div','','base-tools'),classes=el(root,'div','','base-tools'),options=el(root,'section','','indicator-options');
 const g=el(options,'div','','base-tools'),k=el(options,'div','','base-tools'),readout=el(options,'div','','indicator-readout');
 const f=el(root,'p','Модель pH и условная шкала. Индикаторы бывают разными; цвет оценивают по их собственной шкале. Не повторяй виртуальный опыт с неизвестными растворами.','indicator-note');
 let phrase='',finished=false;
 const list=[];
 for(const [id,m] of Object.entries(D.controls)){
  const b=button(bar,m.name,()=>{study.select(id);phrase='';paint();});list.push({id,b});
  const chip=el(swatches,'span',D.types[id]+' · '+m.indicator,'indicator-chip');chip.style.setProperty('--swatch',m.hue);
 }
 const dye=button(ctrl,'ДОБАВИТЬ ВИРТУАЛЬНЫЙ ИНДИКАТОР',()=>{
  const a=study.indicator();if(!a)return;
  phrase='Цвет: '+a.indicator+'. Теперь отметь, какая это среда.';
  if(!reduced){level.classList.remove('mixing');requestAnimationFrame(()=>level.classList.add('mixing'));}
  paint();
 });
 const result=[];
 for(const [id,title] of Object.entries(D.types)){
  const b=button(classes,title,()=>{const q=study.classify(id);if(q)phrase=q.note;paint();});result.push(b);
 }
 const insert=button(ctrl,'ПОСТАВИТЬ С-01 В ИЗМЕРИТЕЛЬ',()=>{if(study.insert())phrase='Вымышленный образец установлен. Сними два показания свечения при разных условиях.';paint();});
 const choices=[];
 for(const [id,s] of Object.entries(D.settings)){
  choices.push([id,button(g,s.temp+' °C · симуляция',()=>{study.condition(id);phrase='Изменена температура виртуальной камеры.';paint();})]);
 }
 const measure=button(k,'ИЗМЕРИТЬ СВЕЧЕНИЕ',()=>{const v=study.measure();if(v)phrase='Сигнал С-01: '+v.signal+' усл. ед. Поведение образца вымышлено.';paint();});
 const finish=button(k,'СОХРАНИТЬ СРАВНЕНИЕ',()=>{
  const a=study.conclude();if(!a)return;
  finished=true;phrase=a.note;paint();done(a);
 });
 function paint(){
  const p=D.controls[study.sample],i=study.results(),c=study.classified(),r=study.measured(),n=Object.keys(c).length;
  for(const q of list){q.b.setAttribute('aria-pressed',String(q.id===study.sample));q.b.disabled=study.inserted;}
  for(const b of result)b.disabled=!i[study.sample]||study.inserted;
  dye.disabled=!!i[study.sample]||study.inserted;
  insert.disabled=!study.ready()||study.inserted;
  water.classList.toggle('tested',!!i[study.sample]);level.style.setProperty('--liquid',i[study.sample]?p.hue:'#a2d0e6');
  crystal.hidden=!study.inserted;options.hidden=!study.inserted;
  if(phrase)summary.textContent=phrase;
  const s=D.settings[study.setting];
  info.textContent=study.inserted?'Камера: '+s.temp+' °C. Реальная связь между pH и индикатором не объясняет вымышленное свечение С-01.':
   'Классифицировано: '+n+' / 3'+(i[study.sample]?' · pH '+p.pH.toFixed(1)+' · '+p.indicator+'.':' · добавь индикатор.');
  strength.textContent=r[study.setting]?s.signal+' УСЛ. ЕД.':'—';
  holo.style.setProperty('--power',s.signal/100);
  for(const [id,b] of choices){b.setAttribute('aria-pressed',String(id===study.setting));b.disabled=finished;}
  measure.disabled=finished||!!r[study.setting];finish.disabled=finished||!r.low||!r.high;
  readout.textContent='Измерения: 20 °C '+(r.low?'· 31 усл. ед.':'· —')+' / 32 °C '+(r.high?'· 67 усл. ед.':'· —');
 }
 paint();
 return {dispose(){root.remove();}};
}
host.EdenMayakIndicator={mount};
})(window);
