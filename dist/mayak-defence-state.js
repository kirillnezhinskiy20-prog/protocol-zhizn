/* Campaign stage 23. Virtual indicator observations, clearly fictional optics, and independent base checkpoints. */
(function(host){
'use strict';
const controls=Object.freeze({
 acid:{name:'А · контрольный раствор',pH:3.1,hue:'#e98b5f',indicator:'оранжевый',expected:'acid'},
 neutral:{name:'Б · контрольный раствор',pH:7.0,hue:'#78d897',indicator:'зелёный',expected:'neutral'},
 base:{name:'В · контрольный раствор',pH:9.1,hue:'#879ee8',indicator:'сине-фиолетовый',expected:'base'}
});
const types={acid:'Кислая',neutral:'Близкая к нейтральной',base:'Щелочная'};
const settings={low:{temp:20,signal:31},high:{temp:32,signal:67}};
const cycles=['селектор','шина','проверка'];
const nodes={lab:[-14.51,-11.10],med:[9.06,-.73],archive:[-10.87,-46.25],console:[-14.73,-34.56],victory:[3.84,-45.64],store:[-19.30,-12.32],exit:[-7.11,7.17]};
const routes={chem:[-12.12,-10.37],fight0:[-4.1,-13.6],fight1:[-4.0,-29.4],fight2:[-9.16,-46.24]};
const phases=['lab','alert','fight','power','repair','ready'];
const at=(q,p,r=2.38)=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.hypot(q[0]-p[0],q[1]-p[1])<r;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function study(){
 const results={},light={},logged={};let sample='acid',material=false,active='low',done=false;
 function select(id){if(!Object.hasOwn(controls,id))return false;sample=id;return true;}
 function indicator(){
  if(!Object.hasOwn(controls,sample)||material)return false;
  results[sample]=true;return controls[sample];
 }
 function classify(id){
  if(!results[sample]||!Object.hasOwn(types,id)||material)return false;
  const ok=controls[sample].expected===id;
  if(ok)logged[sample]=true;
  return {ok,note:ok?'Записано: '+types[id].toLowerCase()+' среда.':'Этот цвет не соответствует выбранной категории. Сверься со шкалой.'};
 }
 function ready(){return Object.keys(controls).every(id=>logged[id]);}
 function insert(){
  if(!ready()||material)return false;material=true;return true;
 }
 function condition(id){if(!material||!Object.hasOwn(settings,id))return false;active=id;return true;}
 function measure(){
  if(!material)return false;
  light[active]=true;return {...settings[active],fictional:true};
 }
 function conclude(){
  if(!material||!light.low||!light.high)return false;done=true;
  return {note:'В виртуальном опыте при смене температуры изменилось свечение С-01. Это свойство вымышленного материала, а не наблюдение о настоящих кристаллах.'};
 }
 return {select,indicator,classify,ready,insert,condition,measure,conclude,get inserted(){return material;},
  get complete(){return done;},get sample(){return sample;},get setting(){return active;},
  results:()=>({...results}),classified:()=>({...logged}),measured:()=>({...light})};
}
function clean(raw){
 const phase=phases.includes(raw?.phase)?raw.phase:'lab',id=phases.indexOf(phase);
 const wave=phase==='fight'?Math.round(clamp(Number(raw?.wave)||0,0,2)):phase==='alert'?0:id>=3?3:-1;
 const power=phase==='power'?Math.round(clamp(Number(raw?.power)||0,0,2)):id>=4?3:0;
 const known=new Set(Array.isArray(raw?.awards)?raw.awards:[]);
 const awards=known.has('C05')&&id>=4?['C02','C05']:id>=1?['C02']:[];
 return {phase,wave,power,awards,reserve:raw?.reserve&&typeof raw.reserve==='object'?{...raw.reserve}:null,briefed:phase==='ready'};
}
function mount(initial,opts={}){
 let state=clean(initial),trial=null,age=0,integrity=100;
 const snapshot=()=>clean(state),emit=(type,q={})=>opts.event?.({type,...q,state:snapshot()}),save=()=>opts.checkpoint?.(snapshot());
 function set(phase,fields={}){
  state=clean({...state,...fields,phase});save();return state;
 }
 function open(p,unlocked){
  if(!unlocked||state.phase!=='lab'||!at(nodes.lab,p))return null;
  trial=study();return trial;
 }
 function commit(p){
  if(!trial?.complete||state.phase!=='lab'||!at(nodes.lab,p))return false;
  set('alert');emit('alarm');return true;
 }
 function tick(dt,threats){
  dt=clamp(Number(dt)||0,0,state.phase==='alert'?.34:.085);
  if(state.phase==='alert'){
   age+=dt;
   if(age>2.85){set('fight',{wave:0});emit('startFight');}
  }else if(state.phase==='fight'&&Array.isArray(threats)){
   const n=threats.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)&&o.hp>0&&Math.hypot(o.x-nodes.archive[0],o.z-nodes.archive[1])<4.2).length;
   if(n){integrity=Math.max(0,integrity-n*dt*5.2);if(integrity<=0)emit('archiveLost');}
  }
 }
 function advance(n,reserve){
  if(state.phase!=='fight'||n!==state.wave+1||n>3)return false;
  if(n===3){set('power',{reserve});emit('secured');}
  else {set('fight',{wave:n,reserve});emit('wave',{wave:n});}
  return true;
 }
 function repair(id,player){
  if(state.phase!=='power'||!at(nodes.console,player))return false;
  if(id!==cycles[state.power])return {matched:false,note:'Сначала этап: '+cycles[state.power]+'.'};
  const n=state.power+1;
  if(n===3){set('repair');emit('restored');}else set('power',{power:n});
  return {matched:true,count:n,done:n===3};
 }
 function catalyst(p){
  if(!['repair','ready'].includes(state.phase)||!at(nodes.store,p)||state.awards.includes('C05'))return false;
  set(state.phase,{awards:[...state.awards,'C05']});emit('catalyst');return true;
 }
 function debrief(p){
  if(state.phase!=='repair'||!at(nodes.victory,p,2.77))return false;
  set('ready');emit('debrief');return true;
 }
 function supplies(q){
  if(state.phase!=='fight'||!q||!Array.isArray(q.used))return false;
  const before=state.reserve?.used??[];
  if(before.length>=q.used.length)return false;
  set('fight',{reserve:{...q}});return true;
 }
 function reset(){age=0;integrity=100;emit('reset');return [...(routes['fight'+state.wave]||routes.chem)];}
 return {open,commit,tick,advance,repair,catalyst,debrief,snapshot,reset,supplies,integrity:()=>integrity};
}
const api={controls,types,settings,cycles,nodes,routes,phases,study,clean,mount};
host.EdenMayakDefenceState=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
