/* Shared mission log, derived from authoritative checkpoint flags. */
(function(host){
'use strict';
const row=(id,done,label,clue='',optional=false)=>({id,done:!!done,label,clue,optional});
function edenRows(s){
 const story=s.chapterProtocol===true&&s.edenRoute!=='legacy';
 const wake=s.wake??0;
 return [
  row('awake',s.calmIntroSeen||s.shattered,'Капсула открыта'),
  row('power',wake>=1,'Питание медотсека включено'),
  row('diagnosis',s.cellComplete,'Диагностика №07 пройдена','Б-02: анализатор отметил необычный показатель объекта №07.'),
  row('suit',s.suitWorn,'Костюм надет'),
  row('light',s.lightTrial&&wake===1,'Сделан замер на свету'),
  row('dark',s.darkTrial&&wake===1,'Сделан замер в темноте'),
  row('plants',wake>=2,'Вывод об освещении растений записан'),
  row('pour',s.waterTrial&&wake===2,'Вода перелита в смесь'),
  row('filter',s.filterTrial&&wake===2,'Смесь отфильтрована'),
  row('mixture',wake>=3,'Вывод о разделении смеси записан'),
  row('locker',story&&s.lockerOpened&&wake<4,'Аварийный шкаф открыт'),
  row('emitter',wake>=4,'Излучатель получен'),
  row('breach',s.breachState>=1,'После получения излучателя в медотсеке раздался шум'),
  row('safe',s.breachState===2,'Существо остановлено'),
  row('sample',s.firstTissue,'Образец Б-01 собран','Б-01: у пролома обнаружена неизвестная ткань.'),
  row('tissue',s.tissueComplete,'Образец Б-01 исследован','В симуляции образец зарастает необычно быстро. Это свойство вымышлено.'),
  row('legacyExit',wake>=5&&s.edenRoute==='legacy','Внешний шлюз открыт'),
  row('legacyPower',s.reactor&&s.edenRoute==='legacy','Питание наземного комплекса восстановлено'),
  row('legacyAntenna',s.relay>=4&&s.edenRoute==='legacy','Координаты сигнала экипажа сохранены'),
  row('portal',s.portalReady,'Поле портала стабилизировано'),
  row('earth',s.earthArrived||s.earthRead,'Выполнен переход на станцию 07'),
  row('earthNote',s.earthRead,'Сообщение станции 07 сохранено','Последний сеанс связи станции совпал с отметкой 03:17.'),
  row('crew',s.crewSnapshot,'Копия сообщения смены «А» сохранена','Сотрудник ушёл в центральный отсек 1 октября. На момент пробуждения ответа не было 47 дней.',true),
  row('crew-strip',s.crewTransferStrip,'Найдена лента пропусков','Три отметки на вход, ни одной на выход до обрыва учёта в 03:17.',true),
  row('pod',s.seenPod,'Капсула №06 осмотрена','Капсула №06 пуста, её медицинская карточка зашифрована.',true),
  row('knife',s.knifeFound,'Аварийный нож подобран','',true),
  row('wallTrace',s.breachInspected,'Край пролома осмотрен','Металл отогнут к медотсеку; само по себе это не объясняет повреждение.',true),
  row('evaLog',s.logsFound?.evaLog===true,'Запись ЭВЫ сохранена','03:16: прибор уже показывал Леру по обе стороны стекла.',true),
  row('streetLog',s.logsFound?.streetLog===true,'Запись охраны сохранена','03:17: один из силуэтов повторил голос охранника с задержкой.',true),
  row('crewLog',s.logsFound?.crewLog===true,'Запись Леры сохранена','03:17: Лера просит сохранить питание до обнаружения второго сигнала.',true)
 ];
}
const hangarLabels={
 token:'Найден жетон инженера Волковой',
 record:'Сохранён буфер переговоров',
 lab:'Проверены показания лаборатории O₂',
 chem:'Проверена проводимость растворов',
 artifact:'Получен фазовый якорь',
 complete:'Сверка записей завершена на «Маяке»'
};
const hangarRows=(s,evidence)=>Object.entries(hangarLabels).map(([id,label])=>row(id,s[id]===true,label,['token','record','artifact','complete'].includes(id)?evidence?.[id]?.[2]:''));
function remember(prior,current,tracked){
 const fresh=current.filter(r=>r.done&&!prior.some(old=>old.id===r.id&&old.done));
 return fresh.filter(r=>!r.optional).at(-1)?.id??fresh.at(-1)?.id??(current.some(r=>r.done&&r.id===tracked)?tracked:null);
}
function report(rows,lastEvent,current,place,reason){
 const found=rows.filter(r=>r.done);
 const last=found.find(r=>r.id===lastEvent)||found.filter(r=>!r.optional).at(-1)||null;
 return {current,place,reason,last: last?.label??null,done:found.filter(r=>!r.optional).map(r=>r.label),clues:found.map(r=>r.clue).filter(Boolean)};
}
const escape=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[c]);
const list=(items,empty)=>items.length?'<ul>'+items.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ul>':'<p>'+escape(empty)+'</p>';
function markup(t,{showClues=true}={}){
 if(!t?.current)return '';
 return '<section class="mission-log" aria-label="Задания"><div class="mission-now"><h3>Текущий шаг</h3><strong>'+escape(t.current)+'</strong>'+(t.place?'<span class="mission-place">'+escape(t.place)+'</span>':'')+'<p>'+escape(t.reason)+'</p></div><div class="mission-history"><h3>Выполнено</h3>'+list(t.done,'Сюжетные действия появятся после первой контрольной точки.')+(showClues?'<h3>Найденные улики</h3>'+list(t.clues,'Улик пока нет.'):'')+'</div></section>';
}
const sections=Object.freeze({mission:'Задача',story:'Сюжет',science:'Опыты',reference:'Энциклопедия'});
function fieldPanes({tasks='',story='',science='',reference=''}={}){
 const html={mission:tasks,story,science,reference};
 const ids=Object.keys(sections);
 const menu='<nav class="field-panes" aria-label="Разделы журнала">'+ids.map((id,i)=>'<button type="button" id="fieldtab-'+id+'" aria-controls="fieldpane-'+id+'" aria-pressed="'+(i===0)+'">'+sections[id]+'</button>').join('')+'</nav>';
 return menu+ids.map((id,i)=>'<section id="fieldpane-'+id+'" class="field-pane" aria-labelledby="fieldtab-'+id+'"'+(i?' hidden':'')+'>'+html[id]+'</section>').join('');
}
function bindFieldPanes($){
 const ids=Object.keys(sections);
 function select(target){
  if(!Object.hasOwn(sections,target))return false;
  for(const id of ids){const active=id===target;$('fieldpane-'+id).hidden=!active;$('fieldtab-'+id).setAttribute('aria-pressed',String(active));}
  return true;
 }
 for(const id of ids){const button=$('fieldtab-'+id);if(!button)return null;button.onclick=()=>select(id);}
 select('mission');return {select};
}

function recap($,{quiet,read}){
 const box=$('missionRecap');
 if(!box)return null;
 let queued=false,expires=0,earliest=0,deadline=0;
 const clear=()=>{queued=false;expires=0;box.hidden=true;};
 const queue=now=>{clear();queued=true;earliest=now+350;deadline=now+32000;};
 const tick=now=>{
  if(expires){if(now>=expires||!quiet())clear();return;}
  if(!queued)return;
  if(now>=deadline){clear();return;}
  if(now<earliest||!quiet())return;
  const t=read();queued=false;
  if(!t?.last||!t.current)return;
  $('missionLast').textContent=t.last;
  $('missionNext').textContent=t.current+(t.place?' · '+t.place:'');
  box.hidden=false;expires=now+8200;
 };
 return {queue,tick,clear};
}
host.EdenMissionJournal={edenRows,hangarRows,remember,report,markup,fieldPanes,bindFieldPanes,escape,recap};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMissionJournal;
})(typeof window==='undefined'?globalThis:window);
