/* Virtual biological comparison. Educational models only, no real-world testing or diagnosis. */
(function(host){
'use strict';
const names={
 human:{name:'Образец Ч · человек',species:'Homo sapiens',focus:42,shape:'Эпителиальная клетка условной формы.',color:'#80d7ec'},
 mouse:{name:'Образец М · мышь',species:'Mus musculus',focus:58,shape:'Эпителиальная клетка другого млекопитающего.',color:'#b8a6ee'},
 unknown:{name:'Образец Н · неизвестный',species:'Вымышленный организм',focus:67,shape:'Вымышленная клеточная модель; пульсирующий контур изображает игровой эффект.',color:'#edb38c'}
};
const ids=Object.keys(names),required=['membrane','nucleus','marker'];
const guide={
 membrane:'Мембрана отделяет клетку от среды и избирательно пропускает вещества.',
 nucleus:'Ядро содержит основную часть ДНК этих клеток. Такие структуры есть и у человека, и у других животных.',
 marker:'Здесь условный архивный индикатор. Его цвет назначен в игре; это не диагностический тест и не метод определения вида.'
};
const scans={
 scanWard:{name:'Статус палаты',text:'Койка свободна. Автоматическая проверка прошла; после 03:17 визиты не зарегистрированы.'},
 scanDiag:{name:'Панель диагностики',text:'Устройство работает в режиме ожидания. Модель измеряет только параметр в игровом симуляторе.'},
 scanArt:{name:'Архивный маркер',text:'Исторический снимок панели. Цвет метки — условный признак игрового архива, а не анализ реальной ДНК.'}
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function tidy(raw){
 const flags=['seen','compared','artifact','kit','scanner','outgoing'];
 const q=Object.fromEntries(flags.map(x=>[x,raw?.[x]===true]));
 if(q.compared)q.seen=true;
 if(q.scanner||q.artifact||q.kit||q.outgoing)q.seen=q.compared=true;
 if(q.outgoing)q.kit=q.scanner=true;
 q.scans=q.scanner?Object.keys(scans).filter(id=>Array.isArray(raw?.scans)&&raw.scans.includes(id)):[];
 return q;
}
function progress(raw,options={}){
 let state=tidy(raw),staged=null;
 function snapshot(){return tidy(state);}
 function persist(id){
  const copy=snapshot();options.checkpoint?.(copy);options.event?.({type:id,state:copy});return copy;
 }
 function enter(atReception){
  if(!atReception)return false;
  if(!state.seen){state.seen=true;persist('seen');}return true;
 }
 function start(){
  if(!state.seen)return null;staged=experiment();return staged;
 }
 function commit(){
  if(!staged?.complete||state.compared)return false;
  state.compared=true;persist('compared');return true;
 }
 function claim(id,near){
  if(!near||!state.compared||!['artifact','kit','scanner'].includes(id)||state[id])return false;
  state[id]=true;persist(id);return true;
 }
 function scan(id,near){
  if(!near||!state.scanner||!Object.hasOwn(scans,id))return false;
  const fresh=!state.scans.includes(id);
  if(fresh){state.scans.push(id);persist('scan');}return {fresh,...scans[id]};
 }
 function exit(near){
  if(!near||!state.kit||!state.scanner)return false;
  if(!state.outgoing){state.outgoing=true;persist('outgoing');}return true;
 }
 return {snapshot,enter,start,commit,claim,scan,exit};
}
function experiment(){
 const focus={human:24,mouse:68,unknown:80},records={human:[],mouse:[],unknown:[]};
 let active='human',view='scan',complete=false;
 const sharp=(id=active)=>Object.hasOwn(names,id)&&Math.abs(focus[id]-names[id].focus)<=5;
 const examined=()=>ids.every(id=>required.every(key=>records[id].includes(key)));
 function select(id){if(!Object.hasOwn(names,id))return false;active=id;return true;}
 function move(v){if(!Number.isFinite(v))return false;focus[active]=clamp(v,0,100);return true;}
 function observe(feature){
  if(!required.includes(feature)||!sharp())return false;
  if(!records[active].includes(feature))records[active].push(feature);
  return {feature,sample:active,note:guide[feature],shape:names[active].shape,marker:active==='unknown'?'в архиве нет совпадения (вымысел)':'контрольная метка (учебный индикатор)'};
 }
 function overlay(k){if(!['scan','membrane','nucleus','marker'].includes(k))return false;view=k;return true;}
 function conclude(code){
  if(!examined())return false;
  if(code!=='limits')return {accepted:false,explanation:code==='same'?'Общие клетки человека и мыши не делают их одним видом. По форме или мембране одной клетки вид не определяют.':'Условный индикатор — часть сюжета. Он не является медицинским способом диагностики.'};
  complete=true;return {accepted:true,explanation:'У человека и мыши есть общие клеточные структуры. По одной клетке нельзя определить вид. В истории игры дополнительная архивная сверка не подтвердила человеческое происхождение образца Н.'};
 }
 return {select,move,observe,overlay,conclude,sharp,examined,get active(){return active;},get overlayMode(){return view;},get complete(){return complete;},focus:()=>({...focus}),records:()=>Object.fromEntries(ids.map(id=>[id,records[id].slice()]))};
}
const api={names,ids,guide,scans,required,tidy,progress,experiment};
host.EdenEastHospitalStudy=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
