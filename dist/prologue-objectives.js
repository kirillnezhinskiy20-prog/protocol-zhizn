/* One source for the prologue goal, display and current waypoint. */
(function(host){
'use strict';
const goal=(id,text,target=null,place=null)=>({id,text,target,place});
function resolve(s){
 const g=goal, w=s.wake, portal=s.hangar?'в ангар 03:17':'на Землю';
 const choose=(pair)=>g(...pair);
 if(s.earth&&!s.legacy){
  if(s.earthRead)return s.hangar?g('earth-return','Настроиться на ангар 03:17','earthLink'):g('earth-recover','Вернуться на «Эдем»','earthLink');
  return g('earth-note','Проверить наземную связь','earthLink');
 }
 if(s.won)return g('archive-done','Эпизод пройден');
 if(s.orientation)return g('orientation','Подойти к стойке костюмов','introRack');
 if(w===0)return s.panel==='wakeup'?g('power','Включить питание медотсека','wakeup'):g('journal','Прочитать бортовой журнал','wakeup');
 if(s.breach===1&&!s.legacy)return s.enemyPresent?
  g('breach-fight','Остановить существо','enemy'):g('breach-alert','Проверить шум в медотсеке',null,'Медотсек');
 if(s.chapter&&s.breach===2&&!s.sample)return g('sample01','Забрать образец у пролома','sample01');
 if(s.chapter&&s.breach===2&&!s.tissue)return g('micro','Исследовать Б-01','micro');
 if((w<=2||!s.legacy)&&s.chapter&&!s.diagnosed)return g('scan','Пройти медосмотр','scan');
 if((w<=2||!s.legacy)&&s.rack&&!s.suit)return g('suit','Надеть костюм','rack');
 if(w===1){
  if(s.work)return g('bio-running',s.work==='writeBio'?'Запись вывода…':s.work==='lightOn'||s.work==='darkOff'?'Свет переключается…':'Идёт замер…','light');
  if(s.panel!=='light')return g('bio-open','Открыть опыт с растениями','light');
  if(!s.lamp)return g('bio-light','Включить свет слева','light');
  if(!s.darkOff)return g('bio-dark','Выключить свет справа','light');
  if(!s.lightTrial)return g('bio-light-read','Сделать замер на свету','light');
  if(!s.darkTrial)return g('bio-dark-read','Сделать замер в темноте','light');
  return g('bio-record','Записать вывод об освещении','light');
 }
 if(w===2){
  if(s.work)return g('chem-running',s.work==='writeChem'?'Запись вывода…':s.work==='filter'?'Идёт фильтрация…':'Идёт переливание…','filter');
  if(s.filterTrial)return g('chem-record','Записать вывод о смеси','filter');
  if(s.waterTrial)return g('chem-filter','Отфильтровать смесь','filter');
  return s.flask?g('chem-pour','Перелить воду в смесь','filter'):g('chem-flask','Взять колбу с водой','filter');
 }
 if(w===3&&s.chapter)return s.locker?g('emitter','Взять излучатель','emitter'):g('locker','Открыть аварийный шкаф','locker');
 if(!s.legacy&&s.transit&&w>=3){
  if(s.portal===1)return g('portal-charge','Дождаться открытия портала',null,'Портальный отсек');
  if(s.portal===2)return g('portal-cross','Войти в портал '+portal,'portal');
  if(s.chapter&&s.tissue&&!s.hangar)return g('engineering','Войти на техническую палубу','engineering');
  return g('portal-start','Запустить портал '+portal,'portalControl');
 }
 if(w===3)return g('legacy-emitter','Взять аварийный излучатель','pickup');
 if(w===4)return g('legacy-airlock','Открыть внешний шлюз','airlock');
 if(s.stage===4){
  if(s.relay<=1)return g('archive-water','Проверить контур охлаждения','water');
  if(s.relay===2)return g('archive-shift','Сравнить записи датчика поля','shift');
  return s.live?g('archive-hold','Защитить антенну','signal'):g('archive-reply','Ответить экипажу','signal');
 }
 if(s.stage===3){
  if(!s.lensChem&&!s.lensBio)return s.right?g('archive-bio','Отключить биологический контур','bio'):g('archive-chem','Отключить химический контур','chem');
  if(!s.lensChem)return g('archive-chem','Отключить химический контур','chem');
  if(!s.lensBio)return g('archive-bio','Отключить биологический контур','bio');
  return s.boss?g('archive-boss','Остановить Стража','vault'):g('archive-archive','Передать архив','final');
 }
 if(s.stage===2)return s.phase===1?g('archive-ph','Проверить pH раствора','ph'):g('archive-green','Осмотреть растения','green');
 if(s.stage===1)return s.live?g('archive-defend','Защитить подход к маяку','street'):g('archive-beacon','Активировать маяк','beacon');
 return choose(s.analyzed?['archive-power','Восстановить питание','reactor']:s.hasSample?['archive-analyze','Исследовать образец','analyzer']:['archive-sample','Найти биологический образец','sample']);
}
// A straight reading is safe only when a clear path actually reaches the approach area.
// No pathfinding here: a blocked or distant reading is intentionally omitted.
function distanceToApproach(x,z,tx,tz,pass,visible,reach=1.6){
 if(![x,z,tx,tz].every(Number.isFinite)||!visible)return null;
 const d=Math.hypot(tx-x,tz-z);
 if(d>24)return null;
 for(let i=1,n=Math.max(1,Math.ceil(d/.14));i<=n;i++){
  const t=i/n;
  if(!pass(x+(tx-x)*t,z+(tz-z)*t,.34))return d*(1-(i-1)/n)<=reach?Math.ceil(d*(i-1)/n):null;
 }
 return Math.ceil(d);
}
function labPermit({chapter=false,diagnosed=false,suit=false}={}){
 const medical=!chapter||diagnosed===true,equipped=suit===true;
 return {medical,equipped,ready:medical&&equipped,reason:!medical?'medical':!equipped?'cold':null};
}
host.EdenPrologueObjectives={resolve,distanceToApproach,labPermit};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPrologueObjectives;
})(typeof window==='undefined'?globalThis:window);
