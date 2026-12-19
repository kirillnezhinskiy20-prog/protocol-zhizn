/* Fictional hydroponic training cartridge; not watering advice or measured plant data. */
(function(host){
'use strict';
const volumes=Object.freeze([0,10,20,30,40]);
const hydration=Object.freeze([
 {label:'Сухой субстрат',growth:.32},
 {label:'Недостаток воды',growth:.66},
 {label:'Умеренный полив',growth:1},
 {label:'Вода вытесняет часть воздуха из субстрата',growth:.71},
 {label:'Избыток воды, мало воздуха у корней',growth:.45}
].map(Object.freeze));
const levels=Object.freeze([0,25,60,100]);
function newTrial(){return {selected:20,water:null,level:60,factor:'light'};}
function light(trial,level){return levels.includes(level)?{...trial,level,observation:null}:trial;}
function photosynthesis(level,water){
 if(!levels.includes(level)||!read(water))return null;
 const balance=Math.round((1.45*level/100*read(water).growth-.3)*100)/100;
 return {balance,description:balance<=0?'Фотосинтез не покрывает расход кислорода на дыхание.':'В модели фотосинтез даёт больше кислорода, чем расходует дыхание.'};
}
function selectFactor(trial,factor){
 return ['water','light'].includes(factor)?{...trial,factor,observation:null}:trial;
}
function paired(trial){
 if(!read(trial?.water))return null;
 const factor=trial.factor==='water'?'water':'light',control={water:20,level:60};
 if(factor==='light')control.water=trial.water;
 else control.level=trial.level;
 const station={water:trial.water,level:trial.level};
 const result=({water,level})=>({water,level,start:8,net:photosynthesis(level,water).balance});
 return {factor,control:result(control),station:result(station),equal:control[factor==='light'?'level':'water']===station[factor==='light'?'level':'water']};
}
const lessonSeconds=5,lessonHours=24;
function run(trial){
 const pair=paired(trial);
 return pair&&!pair.equal?{...trial,observation:{...pair,seconds:0}}:trial;
}
function advance(obs,dt){
 return !obs||obs.seconds>=lessonSeconds?obs:{...obs,seconds:Math.min(lessonSeconds,obs.seconds+Math.max(0,Number(dt)||0))};
}
function timeline(obs){
 if(!obs)return null;
 const progress=obs.seconds/lessonSeconds;
 const oxygen=sample=>Math.round((sample.start+sample.net*progress)*100)/100;
 return {hours:Math.floor(lessonHours*progress),finished:progress===1,control:oxygen(obs.control),station:oxygen(obs.station)};
}
function apply(trial){return volumes.includes(trial?.selected)?{...trial,water:trial.selected,observation:null}:trial;}
function read(water){
 const id=volumes.indexOf(water);
 return id<0?null:{...hydration[id],water};
}
const studyKey='eden-botany-study-1';
function clean(entry){
 if(!entry||!volumes.includes(entry.water)||!levels.includes(entry.level)||!['water','light'].includes(entry.factor))return null;
 const pair=paired(entry);
 if(!pair||pair.equal)return null;
 const values=timeline({...pair,seconds:lessonSeconds});
 const delta=Math.round((values.station-values.control)*100)/100;
 return {water:entry.water,level:entry.level,factor:entry.factor,controlWater:pair.control.water,controlLight:pair.control.level,control:values.control,station:values.station,delta};
}
function loadJournal(storage){
 try{
  const value=JSON.parse(storage?.getItem(studyKey)||'null');
  return value?.format===1&&Array.isArray(value.records)?value.records.slice(0,8).map(clean).filter(Boolean):[];
 }catch{return [];}
}
function saveStudy(storage,trial){
 if(!timeline(trial?.observation)?.finished||typeof storage?.setItem!=='function')return false;
 const record=clean(trial);if(!record)return false;
 const records=loadJournal(storage).filter(x=>x.factor!==record.factor||x.water!==record.water||x.level!==record.level);
 try{storage.setItem(studyKey,JSON.stringify({format:1,records:[record,...records].slice(0,8)}));return true;}catch{return false;}
}
function describe(study){
 const number=n=>n.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
 const conclusion=study.delta>0?'В опыте больше O₂':study.delta<0?'В опыте меньше O₂':'По округлённым данным разницы нет';
 return 'Проверяли '+(study.factor==='light'?'свет':'полив')+'. Опыт '+study.water+' мл / '+study.level+'%, контроль '+study.controlWater+' мл / '+study.controlLight+'%. Через 24 ч модели: '+number(study.station)+' против '+number(study.control)+' мг/л. '+conclusion+'.';
}
host.EdenBotany=Object.freeze({volumes,levels,newTrial,apply,read,light,photosynthesis,selectFactor,paired,run,advance,timeline,studyKey,loadJournal,saveStudy,describe});
})(typeof window==='undefined'?globalThis:window);
