/* Three independent abstract science simulations and the fiction-only ruin encounters. */
(function(host){
'use strict';
const labs=['bio','crystal','membrane'];
const info={
 bio:{id:'Б-07',title:'Биологический узел',artefact:'Нервный узел',introduce:'Сравни времена передачи в условной клеточной цепи. Схема не копирует реальный организм.',
  result:'В живой системе сигнал распространяется по связям. Почти одновременный отклик всего узла — вымышленное свойство этого образца.',
  trials:[['chain','Связная цепь'],['gap','Отключённый участок'],['unknown','Неизвестный узел']]},
 crystal:{id:'С-11',title:'Кристаллография',artefact:'Образец с переменной структурой',introduce:'Сравни модель упорядоченной решётки, стекла и вымышленного образца при двух условиях.',
  result:'Кристалл имеет дальний порядок, стекло — нет. Смена геометрии и свечения С-11 при выбранных условиях вымышлена.',
  trials:[['lattice','Упорядоченный контроль'],['glass','Аморфный контроль'],['cold','С-11 · исходный режим'],['warm','С-11 · изменение условий']]},
 membrane:{id:'Б-03',title:'Мембранная камера',artefact:'Органическая мембрана',introduce:'Сравни осмос через условную мембрану с диффузией проницаемых частиц. Резервуары существуют только в симуляции.',
  result:'Если проходят только молекулы воды, её результирующий поток направлен к более концентрированному раствору. Если проходят и частицы растворённого вещества, они могут диффундировать по градиенту концентрации.',
  trials:[['iso','Равные концентрации'],['water','Проходит только вода'],['solute','Проходят вода и частицы']]}
};
const values={
 chain:{name:'Последовательный отклик',units:'условные отметки времени',nodes:[0,.23,.47,.68,.94],colors:['#80d9ff','#80d9ff','#80d9ff']},
 gap:{name:'После разрыва отклика нет',units:'условные отметки времени',nodes:[0,.27,null,null,null],colors:['#80d9ff','#80aaca','#deae96']},
 unknown:{name:'Почти одновременный отклик · вымысел',units:'условные отметки времени',nodes:[0,.09,.13,.15,.17],colors:['#d9b5fb','#edbb9e','#b9d8ff']},
 lattice:{name:'Дальний порядок решётки',arrange:'grid',color:'#91d4f0',ratio:1.04},
 glass:{name:'Нет периодической решётки',arrange:'glass',color:'#b2c1e1',ratio:1.0},
 cold:{name:'С-11 · устойчивая модель',arrange:'grid',color:'#86c8f4',ratio:.94},
 warm:{name:'С-11 · другой цвет и геометрия (вымысел)',arrange:'shift',color:'#d99cf0',ratio:1.18},
 iso:{name:'Нет результирующего потока воды',size:[.50,.50],dye:[.48,.48],flow:0,permeable:false},
 water:{name:'Вода перемещается к более концентрированному раствору',size:[.37,.63],dye:[.19,.78],flow:1,permeable:false},
 solute:{name:'Проницаемые частицы распределяются по обеим сторонам',size:[.50,.50],dye:[.47,.47],flow:0,permeable:true}
};
const marks={
 bio:[-14.08,-53.12,'Исследовать биологический узел'],crystal:[14.42,-53.28,'Сравнить кристаллические структуры'],
 membrane:[.13,-59.13,'Проверить проницаемость'],core:[-3.00,-47.48,'Восстановить центральный доступ'],sample:[1.22,-47.53,'Взять Б-10']
};
const fightAt=[[-3.73,-45.14],[3.58,-45.13],[.12,-48.67]];
const checkpoint=[[-2.23,-43.08],[2.43,-43.0],[.12,-54.39]];
const coreSteps=['link','compare','clearance'];
const none=-1,cap=(n,a,b)=>Math.max(a,Math.min(b,n));
const close=(a,p,r=2.4)=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.hypot(a[0]-p[0],a[1]-p[1])<=r;
function model(id){
 const q=info[id];if(!q)return null;
 let active=q.trials[0][0],run=null,done=false,angle={x:.24,y:-.39},zoom=1,selected=0;
 const readings={};
 function use(name){
  if(!q.trials.some(a=>a[0]===name))return false;
  active=name;run=null;return true;
 }
 function start(){
  if(run?.t<1)return false;
  run={id:active,t:0};return true;
 }
 function advance(dt){
  if(!run)return 0;
  run.t=cap(run.t+Math.max(0,Number(dt)||0)/(id==='membrane'?2.4:id==='bio'?1.85:1.40),0,1);
  return run.t;
 }
 function record(){
  if(run?.id!==active||run?.t<1)return false;
  readings[active]=values[active];
  return {count:Object.keys(readings).length,result:values[active]};
 }
 function conclude(){
  if(!q.trials.every(([k])=>Object.hasOwn(readings,k)))return false;
  done=true;return q.result;
 }
 function rotate(x,y,dz=0){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(dz))return false;
  angle.x=cap(angle.x+x,-1.45,1.45);angle.y+=y;zoom=cap(zoom+dz,.66,1.59);return true;
 }
 return {id,use,start,advance,record,conclude,rotate,
  get done(){return done;},get active(){return active;},get running(){return !!run&&run.t<1;},
  get recorded(){return {...readings};},frame:()=>({active,p:run?.t??0,value:values[active],angles:{...angle},zoom,selected})};
}
function clean(raw){
 const done=labs.filter(id=>Array.isArray(raw?.done)&&raw.done.includes(id));
 const cleared=Math.floor(cap(Number(raw?.cleared)||0,0,Math.min(3,done.length)));
 const engage=Number.isInteger(raw?.engage)&&raw.engage===cleared&&cleared<done.length?cleared:none;
 const sample=cleared===3&&raw?.sample===true;
 const core=Math.floor(cap(Number(raw?.core)||0,0,sample&&done.length===3?3:0));
 return {done,cleared,engage,sample,core,open:core===3};
}
function mount(R,initial,options={}){
 let state=clean(initial),trial=null;
 const snapshot=()=>clean(state),emit=(type,fields={})=>options.event?.({type,...fields,state:snapshot()}),save=()=>options.checkpoint?.(snapshot());
 function dataset(){return [...state.done.map(id=>info[id].id),...(state.sample?['Б-10']:[])];}
 function start(id,p,access){
  if(!access||!Object.hasOwn(info,id)||!close(marks[id],p)||state.engage>=0)return null;
  trial=model(id);return trial;
 }
 function finish(id,p){
  if(state.engage>=0||!trial?.done||trial.id!==id||!close(marks[id],p)||state.done.includes(id))return false;
  state.done.push(id);save();emit('study',{id,artifact:info[id].id});return true;
 }
 function trigger(p,access,inResearch){
  if(!access||!inResearch||state.engage>=0||state.cleared>=state.done.length)return false;
  const a=fightAt[state.cleared];if(!a||!close(a,p,state.cleared===2?3.5:4.7))return false;
  state.engage=state.cleared;save();emit('fight',{group:state.engage});return true;
 }
 function won(g){
  if(state.engage<0||state.engage!==g)return false;
  state.cleared++;state.engage=none;save();emit('quiet',{group:g});return true;
 }
 function pickup(p){
  if(state.sample||state.cleared!==3||!close(marks.sample,p))return false;
  state.sample=true;save();emit('sample',{artifact:'Б-10'});return true;
 }
 function install(id,p){
  if(state.core>=coreSteps.length||state.done.length!==3||!state.sample||!close(marks.core,p))return false;
  if(id!==coreSteps[state.core])return {matched:false,note:'Сначала выполни операцию '+(state.core+1)+'.'};
  state.core++;save();const open=state.core===coreSteps.length;
  if(open)emit('open');else emit('core',{i:state.core});return {matched:true,count:state.core,open};
 }
 function near(p,Rx=R){
  if(state.engage>=0||!Array.isArray(p))return null;
  let best=2.2,chosen=null;
  for(const [id,a] of Object.entries(marks)){
   if(id==='sample'&&(state.sample||state.cleared!==3)||id==='core'&&(!state.sample||state.done.length!==3))continue;
   const d=Math.hypot(a[0]-p[0],a[1]-p[1]);if(d<best){best=d;chosen={id,name:a[2],d};}
  }
  return chosen;
 }
 return {snapshot,start,finish,trigger,won,pickup,install,near,dataset,
  revive:()=>[...(checkpoint[state.engage]||checkpoint[0])]};
}
const api={labs,info,values,marks,fightAt,checkpoint,coreSteps,model,clean,mount};
host.EdenGenesisResearch=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
