/* One non-blocking cue at a time; no campaign-save dependencies. */
(function(host){
'use strict';
const key='eden-movement-guide-v1';
const steps=Object.freeze(['move','look','run','jump']);
const labels={
 touch:['Сдвинь левый джойстик, чтобы пройти несколько шагов.','Проведи пальцем по правой части экрана.','Включи «БЕГ» и двигайся вперёд.','Нажми «ПРЫЖОК».'],
 desktop:['Пройдись клавишами W, A, S, D.','Поверни камеру мышью. Если курсор свободен, сначала щёлкни по сцене.','Удерживай Shift и двигайся вперёд (W).','Нажми пробел.'],
 pad:['Пройдись левым стиком.','Поверни камеру правым стиком.','Нажми левый стик и двигайся вперёд.','Нажми B / ○.'],
 padSwap:['Пройдись правым стиком.','Поверни камеру левым стиком.','Нажми левый стик и двигайся вперёд правым.','Нажми B / ○.']
};
const firstVisit=Object.freeze([...steps,'use','journal']);
const taskLabels={
 touch:['Подойди к бортовому терминалу и нажми «ДЕЙСТВИЕ».','Открой полевой журнал кнопкой «ЖУРНАЛ».'],
 desktop:['Подойди к бортовому терминалу и нажми E.','Открой «ЖУРНАЛ» кнопкой на экране.'],
 pad:['Подойди к бортовому терминалу и нажми A / ×.','Открой «ЖУРНАЛ» кнопкой на экране.'],
 padSwap:['Подойди к бортовому терминалу и нажми A / ×.','Открой «ЖУРНАЛ» кнопкой на экране.']
};
function create(store){
 let stored=null,step=-1,total=0,route=steps;
 try{stored=store?.getItem(key)??null;}catch{}
 function persist(status){stored=status;try{store?.setItem(key,status);}catch{}}
 return {
  get step(){return route[step]??null;},
  get active(){return step>=0&&step<route.length;},
  begin(fresh=false,story=false){
   if(stored==='queued'||fresh&&!stored&&!this.active){route=story&&stored!=='queued'?firstVisit:steps;step=0;total=0;if(stored==='queued')persist('started');}
  },
  queue(){step=-1;total=0;persist('queued');},
  skip(){step=-1;total=0;persist('skipped');},
  count(kind,amount){
   if(kind!==this.step||!Number.isFinite(amount)||amount<=0)return false;
   total+=amount;
   if(total<({move:.36,look:.19,run:.59,jump:1,use:1,journal:1})[kind])return false;
   step++;total=0;if(!this.active)persist('complete');return true;
  },
  cue(mode,swap=false){
   if(!this.active)return null;
   const scheme=mode==='pad'&&swap?'padSwap':mode;
   return {id:this.step,number:step+1,text:step<4?(labels[scheme]??labels.desktop)[step]:(taskLabels[scheme]??taskLabels.desktop)[step-4],skip:mode==='pad'?'R3':mode==='desktop'?'H':null,...(route===firstVisit?{total:route.length}:{})};
  }
 };
}
host.EdenMovementGuide={create,key};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMovementGuide;
})(typeof window==='undefined'?globalThis:window);
