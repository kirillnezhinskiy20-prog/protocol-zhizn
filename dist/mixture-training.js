/* Separate virtual training bench. Never mutates the story experiment. */
(function(host){
'use strict';
const choices=Object.freeze({
 clear:Object.freeze({label:'Чистая вода',symbol:'В',temp:20,tone:'#61c4e7',acidity:0}),
 mineral:Object.freeze({label:'Солёная вода',symbol:'С',temp:25,tone:'#68a7f1',acidity:0}),
 acid:Object.freeze({label:'Учебный кислый образец',symbol:'К',temp:30,tone:'#e18780',acidity:1e-4})
});
const portions=Object.freeze([10,20,40]),capacity=100;
const order=Object.freeze(Object.keys(choices));
const empty=()=>({clear:0,mineral:0,acid:0});
function newBench(){return {total:0,content:empty()};}
const newTrial=(control=null)=>({state:newBench(),key:'clear',portion:10,control});
const cleanTrial=(trial,keepControl=true)=>newTrial(keepControl?trial?.control??null:null);
const newGasTrial=()=>({key:'reference',temp:20});
function add(bench,key,ml){
 if(!Object.hasOwn(choices,key)||!portions.includes(ml)||!bench)return {ok:false,state:bench,tip:'Выбери пробу и объём.'};
 if(bench.total+ml>capacity)return {ok:false,state:bench,tip:'В сосуде не хватит места. Попробуй меньшую порцию.'};
 return {ok:true,state:{total:bench.total+ml,content:{...bench.content,[key]:bench.content[key]+ml}}};
}
// An idealized water model. Standardize the pH comparison at 25 °C;
 // the temperature estimate is a separate equal-heat-capacity model.
function measure(state){
 if(!state?.total)return null;
 let temperature=0,excess=0;
 for(const k of order){
  const fraction=state.content[k]/state.total,recipe=choices[k];
  temperature+=fraction*recipe.temp;
  excess+=fraction*recipe.acidity;
 }
 const activity=(excess+Math.sqrt(excess*excess+4e-14))*.5;
 return {volume:state.total,temperature:+temperature.toFixed(1),pH:+(-Math.log10(activity)).toFixed(2)};
}
// Ordinary dry-air school approximation (trace gases omitted).
 const gasSamples=Object.freeze({
 reference:Object.freeze({label:'Контрольный воздух',oxygen:21}),
 sample:Object.freeze({label:'Образец из отсека · симуляция',oxygen:15})
 });
 const temperatures=Object.freeze([10,20,40]),referencePressure=101.3;
 function gasRead(key,celsius){
  if(!Object.hasOwn(gasSamples,key)||!temperatures.includes(celsius))return null;
  const kelvin=celsius+273.15,oxygen=gasSamples[key].oxygen,nitrogen=100-oxygen;
  const p=referencePressure*kelvin/293.15;
  return {celsius,kelvin,oxygen,nitrogen,pressure:+p.toFixed(2),oxygenPressure:+(p*oxygen/100).toFixed(2)};
 }
function assess(state){
 const reading=measure(state);
 if(!reading)return {ok:false,reason:'Сначала добавь виртуальную пробу.'};
 if(reading.volume!==40)return {ok:false,reason:'Для честного сравнения нужен одинаковый объём: 40 мл.'};
 if(reading.pH<6.9)return {ok:false,reason:'Индикатор показывает кислую пробу. Для нейтральной контрольной пробы нужен другой выбор.'};
 return {ok:true,reason:'Контрольная проба готова: 40 мл, pH около 7.'};
}
function compare(control,trial){
 const a=measure(control),b=measure(trial);
 return a&&b?{sameVolume:a.volume===b.volume,pH:+(b.pH-a.pH).toFixed(2),temperature:+(b.temperature-a.temperature).toFixed(1)}:null;
}
const recordKey='eden-lab-study-1',recordLimit=4;
function record(kind,raw){
 if(!raw||typeof raw!=='object')return null;
 if(kind==='gas'){
  const reading=gasRead(raw.key,raw.temp);
  return reading?{kind,input:{key:raw.key,temp:raw.temp},reading,conclusion:'Доли компонентов не зависят от изменения температуры.'}:null;
 }
 if(kind!=='liquid'||!raw.content||typeof raw.content!=='object')return null;
 const content=empty();
 for(const k of order){
  const n=raw.content[k];
  if(!Number.isInteger(n)||n<0||n>capacity||n%10!==0)return null;
  content[k]=n;
 }
 const total=Object.values(content).reduce((a,b)=>a+b,0);
 if(!total||total>capacity)return null;
 const input={total,content},reading=measure(input);
 return {kind,input,reading,conclusion:assess(input).reason};
}
function loadJournal(store){
 try{
  const raw=store?.getItem(recordKey);
  if(!raw||raw.length>3200)return [];
  const d=JSON.parse(raw);
  if(d?.version!==1||!Array.isArray(d.records))return [];
  return d.records.slice(-recordLimit).map(x=>record(x?.kind,x?.input)).filter(Boolean);
 }catch{return [];}
}
function saveRecord(store,kind,input){
 const value=record(kind,input);
 if(!value||!store?.setItem)return false;
 const entries=loadJournal(store);
 const previous=entries.at(-1),key=x=>JSON.stringify([x?.kind,x?.input]);
 if(key(previous)===key(value))return true;
 const records=[...entries,value].slice(-recordLimit).map(({kind,input})=>({kind,input}));
 try{
  const body=JSON.stringify({version:1,records});
  store.setItem(recordKey,body);return store.getItem(recordKey)===body;
 }catch{return false;}
}
function describe(entry){
 const ru=x=>x.toLocaleString('ru-RU'),r=entry.reading;
 if(entry.kind==='gas')return gasSamples[entry.input.key].label+': O₂ '+r.oxygen+' %, N₂ '+r.nitrogen+' %, '+ru(r.celsius)+' °C ('+ru(r.kelvin)+' K), '+ru(r.pressure)+' кПа. '+entry.conclusion;
 return order.filter(k=>entry.input.content[k]).map(k=>choices[k].label+' '+entry.input.content[k]+' мл').join(', ')+
  '. Итого '+r.volume+' мл; pH '+ru(r.pH)+'; '+ru(r.temperature)+' °C. '+entry.conclusion;
}
function labelMixture(state){
 const selected=order.filter(k=>state.content[k]);
 return selected.length?selected.map(k=>choices[k].symbol).join(' + '):'Сосуд пуст';
}
host.EdenMixtureTraining={choices,order,portions,capacity,newBench,newTrial,cleanTrial,newGasTrial,add,measure,assess,compare,labelMixture,gasSamples,temperatures,gasRead,loadJournal,saveRecord,describe};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMixtureTraining;
})(typeof window==='undefined'?globalThis:window);
