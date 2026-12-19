/* Quiet, local EVA assistance. Dialogues and save files are never altered. */
(function(host){
'use strict';
const preference='eden-eva-help-v1';
const clues={
 orientation:['Нужна подсказка к стойке?','Стойка с костюмом слева позади капсулы. Обойди койку и двигайся по янтарной линии на карте.'],
 journal:['Подсказать, где включить питание?','Найди экран «Бортовой журнал» у двери медотсека. Открой его и нажми «Включить питание медотсека».'],
 power:['Подсказать, как открыть дверь?','Нажми «Включить питание медотсека» в открытом бортовом журнале.'],
 scan:['Показать, где пройти медосмотр?','Анализатор справа от капсулы. В открытом окне вращай модель клетки и отмечай структуры по подсказке терминала.'],
 suit:['Подсказать, как надеть костюм?','Возвращайся к стойке рядом с капсулой. После диагностики открой стойку, выбери цвет и нажми «Надеть костюм».'],
 'bio-open':['Подсказать, где начать опыт?','Камера с растениями слева во второй комнате. Наведи на неё взгляд и открой опыт.'],
 'bio-light':['Подсказать, где включить свет?','Нажми «Включить лампу 01» у левой камеры. После включения кнопка сменится на замер.'],
 'bio-dark':['Подсказать, где выключить свет?','Нажми «Выключить лампу 02» у правой камеры. Затем сравни показания обеих камер.'],
 'bio-light-read':['Подсказать, где сделать замер?','Нажми «Сделать замер на свету» у левой камеры и дождись показания O₂.'],
 'bio-dark-read':['Подсказать, где сделать замер?','Нажми «Сделать замер в темноте» у правой камеры и дождись показания O₂.'],
 'bio-record':['Подсказать, как записать вывод?','Сравни оба числа O₂ со стартовым значением. Выбери в панели опыта камеру, в которой кислорода стало больше.'],
 'chem-flask':['Подсказать, где взять колбу?','Стол смесей справа во второй комнате. Подойди, наведи на него взгляд и нажми «Взять колбу с водой».'],
 'chem-pour':['Подсказать, как перелить воду?','В панели химического опыта нажми «Перелить в смесь». Дождись, пока струя остановится.'],
 'chem-filter':['Подсказать, как отделить песок?','На столе смесей открой панель опыта и нажми «Пропустить через фильтр». Дождись окончания.'],
 'chem-record':['Подсказать, как закончить опыт?','Посмотри, что задержал фильтр, и подумай, прошла ли растворённая соль. Запиши вывод в панели опыта.'],
 locker:['Подсказать, какой шкаф нужен?','Ищи аварийный шкаф в лаборатории, справа от портала. Осмотри шкаф и нажми «Открыть шкаф».'],
 emitter:['Подсказать, где взять излучатель?','Вернись к уже открытому аварийному шкафу. Нажми «Взять первый излучатель».'],
 sample01:['Подсказать, где образец?','Вернись в медотсек. Ищи закрытый контейнер Б-01 среди обломков у пробоины.'],
 micro:['Подсказать, куда отнести образец?','Микроскоп Б-01 стоит в лаборатории, у левой стены. Открой установку и сравни измерения двух тканей.'],
 engineering:['Подсказать, где выход на палубу?','У портала открой пульт служебного шлюза. Выбери «Войти на техническую палубу», не запуск портала.'],
 'portal-start':['Подсказать, где запустить портал?','Подойди к пульту справа от портала. Заверши подготовку, указанную в панели, затем выбери запуск.'],
 'portal-cross':['Подсказать, где вход в портал?','После открытия выйди из панели пульта и пройди через светящийся центр кольца.'],
 'earth-note':['Подсказать, где проверить связь?','В приёмной подойди к пульту связи и нажми «Сохранить сообщение».'],
 'earth-return':['Подсказать, как вернуться к маршруту?','Открой пульт связи в приёмной и выбери «Настроиться на ангар 03:17».'],
 'hangar-token':['Подсказать, где первая улика?','От входа иди к западному шлюзу, по левой стороне ангара. Забери жетон инженера.'],
 'hangar-record':['Подсказать, где запись экипажа?','Узел связи находится дальше по правой стороне ангара. Осмотри буфер и сохрани запись.'],
 'hangar-lab':['Подсказать, как открыть шлюз ангара?','Подойди к блоку анализа перед закрытым шлюзом. Сравни опыт А с двумя контрольными камерами и подтверди вывод.'],
 'hangar-chem':['Подсказать, как проверить проводимость?','За уже открытым шлюзом найди стенд проводимости. Сравни показания контрольных проб и сформулируй вывод.'],
 'hangar-artifact':['Подсказать, где фазовый якорь?','После проверки проводимости осмотри контейнер якоря в глубине за шлюзом и забери находку.'],
 'hangar-return':['Подсказать, как попасть на «Маяк»?','Вернись к маяку у входа в ангар. Открой его панель и выбери «Открыть переход на „Маяк“».']
};
function clue(id,place){
 if(clues[id])return clues[id];
 return ['Подсказать, куда идти дальше?',place?'На карте ищи янтарную отметку: '+place+'. Подойди к этому месту и проверь доступное действие.':'Открой полевой журнал и проверь текущую цель.'];
}
function create({delay=25,cooldown=48,lifetime=11,cap=4,guided=()=>false}={}){
 let id='',clock=0,stalled=0,best=Infinity,count=0,lastOffer=-Infinity,lastGate=-Infinity,blocked=0,wasBlocked=false,panel=null,pending=0;
 const offered=new Set();
 function use(key){
  if(key===id)return;
  id=key;stalled=0;best=Infinity;blocked=0;wasBlocked=false;lastGate=-Infinity;panel=null;pending=0;
 }
 function show(level,reason='manual'){panel={level,reason,until:clock+(level===2?18:lifetime)};}
 function note(){
  if(!id||clock-lastGate<.50)return false;
  blocked=clock-lastGate>18?1:blocked+1;lastGate=clock;return true;
 }
 function tick({key='',dt=0,distance=null,eligible=true,quiet=true,auto=true,pushing=false}={}){
  use(key);
  if(!eligible||!id){wasBlocked=false;return null;}
  if(!quiet)return null;
  clock+=Math.max(0,Math.min(.25,Number(dt)||0));
  if(panel&&clock>=panel.until)panel=null;
  if(pending){show(pending);pending=0;}
  if(pushing&&!wasBlocked)note();
  wasBlocked=pushing;
  if(Number.isFinite(distance)&&distance<best-.68){
   best=distance;stalled=0;
   if(panel?.reason==='stalled')panel=null;
  }else if(!panel){stalled+=Math.max(0,Math.min(.25,Number(dt)||0));}
  if(auto&&!panel&&!offered.has(id)&&count<cap&&clock-lastOffer>=cooldown&&(stalled>=(guided()?Math.min(delay,13):delay)||blocked>=3)){
   count++;lastOffer=clock;offered.add(id);show(guided()?2:1,blocked>=3?'locked':'stalled');
  }
  return panel;
 }
 return {tick,tryLocked(key){use(key);return note();},request(key,precise=false){
  use(key);if(!id)return;pending=guided()||precise||panel?.level===1||pending===1?2:1;
 },dismiss(){if(panel)offered.add(id);panel=null;pending=0;stalled=0;blocked=0;}};
}
// Check a deliberate push towards the actual gate plane, never lateral movement.
function towardsGate(gate,x,z,dx,dz,max=2.7){
 if(!gate)return false;
 const a=gate.x-x,b=gate.z-z,d=Math.hypot(dx,dz);
 return Math.abs(a)<gate.w/2+.24&&Math.abs(b)<max&&Math.abs(b)>.015&&d>.001&&b*dz>0&&Math.abs(dz/d)>.56;
}
function mount($,state,read,{auto=()=>true}={}){
 let stamp='',armed=false;
 const ask=$('evaHelpAsk'),box=$('evaHelpPanel'),text=$('evaHelpText'),more=$('evaHelpMore');
 const focus=()=>{const v=read();if(v.eligible)state.request(v.key);};
 ask.onclick=focus;
 more.onclick=()=>{const v=read();if(v.eligible)state.request(v.key,true);};
 $('evaHelpClose').onclick=()=>state.dismiss();
 return {
  tick(dt,pushing=false){
   const v=read(), p=state.tick({...v,dt,pushing,auto:auto()});
   ask.hidden=!v.eligible;box.hidden=!p;
   if(!p){armed=false;stamp='';return;}
   const copy=clue(v.key,v.place)[p.level-1],next=v.key+'|'+p.level;
   if(stamp!==next){text.textContent=copy;stamp=next;}
   more.hidden=p.level===2;armed=true;
  },hide(){ask.hidden=box.hidden=true;armed=false;},request:focus,locked(){const v=read();if(v.eligible)state.tryLocked(v.key);},
  get visible(){return armed;}
 };
}
host.EdenContextHelp={create,clue,mount,towardsGate,preference};
if(typeof module==='object'&&module.exports)module.exports=host.EdenContextHelp;
})(typeof window==='undefined'?globalThis:window);
