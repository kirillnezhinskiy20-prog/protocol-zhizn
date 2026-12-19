/* Short, non-flashing status cues. These never depend on an audio element. */
(function(host){
'use strict';
const cards={
 seal:['КАПСУЛА','Фиксаторы отпущены. Крышка открывается.',3400,1],
 alarm:['КАПСУЛА','Повторное усыпление. Используй аварийное действие.',4700,2],
 medOpen:['МЕДОТСЕК','Питание включено. Дверь в лабораторию открыта.',3500,1],
 pressure:['ТРЕВОГА','В медотсеке нестабильна стеновая панель.',2900,2],
 breach:['ПРОЛОМ','Повреждена стена медотсека. Существо приближается.',4600,3],
 lunge:['ОПАСНОСТЬ','Существо готовится к рывку. Отойди в сторону.',1850,3],
 breachClear:['МЕДОТСЕК','Угроза устранена. Снова можно подойти к пролому.',3800,3],
 portal:['ПОРТАЛ','Поле стабильно. Войди в светящийся проход.',4200,2],
 hangarGate:['АНГАР','Лабораторная проверка принята. Шлюз открыт.',3600,1],
 hangarAnchor:['АНГАР','Якорь получен. Проверь текущую цель у маяка.',3600,1]
};
function mount($,clock=()=>performance.now()){
 const node=$('visualCue'),label=$('visualCueTitle'),text=$('visualCueText');
 if(!node||!label||!text)return null;
 let id='',until=0,priority=0,last=new Map();
 function hide(){node.hidden=true;id='';priority=0;until=0;}
 function show(key){
  const c=cards[key],now=clock();if(!c||key===id&&now<until||now-(last.get(key)??-Infinity)<1100)return false;
  if(now<until&&priority>c[3])return false;
  id=key;until=now+c[2];priority=c[3];last.set(key,now);
  node.dataset.alert=priority>=2?'warning':'status';label.textContent=c[0];text.textContent=c[1];node.hidden=false;return true;
 }
 return {show,hide,tick(){if(id&&clock()>=until)hide();}};
}
const api={mount,cards};host.EdenVisualCues=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
