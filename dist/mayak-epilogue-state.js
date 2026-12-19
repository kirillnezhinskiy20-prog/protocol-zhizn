/* Act I completion; portable saves never alter earlier campaigns. */
(function(host){
'use strict';
const signals=['south','relay','cuts'];
const extra={
 'Б-06':{title:'Фермент и субстрат',field:'Биологический катализатор',options:['Фермент меняет скорость реакции','Фермент превращается в продукт','Реакция возможна только при свете'],answer:0,
 lines:['Контроль без фермента: 12 условных единиц продукта.','При добавлении условного фермента: 43 за тот же интервал. После реакции метка фермента остаётся.'],fact:'Фермент ускоряет реакцию, не расходуясь суммарно. Это виртуальные показатели, не методика эксперимента.'},
 'С-03':{title:'Полимерное волокно',field:'Деформация',options:['Оба образца одинаково упруги','Волокно А лучше возвращает форму','Волокно Б полностью восстанавливается'],answer:1,
 lines:['После снятия нагрузки длина А возвращается с 14 к 10 делениям.','Б остаётся на 12 делениях при исходной отметке 10.'],fact:'При упругой деформации тело возвращает форму после снятия нагрузки. Реальное поведение зависит от материала и условий.'},
 'С-07':{title:'Раствор и остаток',field:'Сравнение растворимости',options:['В сосуде А растворилось больше вещества','Обе порции растворились одинаково','В сосуде Б растворилось больше вещества'],answer:2,
 lines:['В обеих камерах по 12 условных долей вещества и одинаковый объём растворителя.','В А на дне осталось 7 долей, в Б — 1.'],fact:'Разница в осадке при одинаковом количестве растворителя означает разницу в количестве растворённого вещества.'},
 'С-09':{title:'Слоистый композит',field:'Испытание двух панелей',options:['Поведение одинаково','Панель Б распределяет нагрузку шире','Панель А распределяет нагрузку шире'],answer:1,
 lines:['При одинаковой нагрузке на А меняются показания двух центральных датчиков.','На панели Б меняются шесть датчиков, включая боковые.'],fact:'Слоистая структура меняет распределение нагрузок. Этот стенд показывает условную модель материалов, а не реальные защитные параметры.'},
 'С-10':{title:'Газовый образец',field:'Модель объёма газа',options:['В сосуде Б выше плотность','В сосуде А выше плотность','Масса газа меняется при сжатии'],answer:1,
 lines:['В обоих закрытых макетах одинаковая масса условного газа.','В А свободный объём 5 делений, в Б — 10.'],fact:'Плотность равна массе, делённой на объём. Сжатие в закрытой системе не меняет массу содержащегося газа.'}
};
const catalog=Object.freeze({
 ...Object.fromEntries(Array.from({length:12},(_,i)=>['Б-'+String(i+1).padStart(2,'0'),['Регенерирующая ткань','Клеточная модель','Органическая мембрана','Биолюминесценция','Панцирь Титана','Фермент и субстрат','Нервный узел','Генетическая запись','Адаптация растений','Ткань заражённого робота','Пищевая цепь','Узел биосети'][i]])),
 ...Object.fromEntries(Array.from({length:12},(_,i)=>['С-'+String(i+1).padStart(2,'0'),['Резонансный кристалл','Учебный индикатор','Полимерное волокно','Минеральный образец','Катализатор','Флуоресцентный образец','Раствор и остаток','Многокомпонентная смесь','Слоистый композит','Газовый образец','Переменная структура','Переходный материал'][i]]))
});
const notes=[
 {key:'south',name:'ЮЖНАЯ АНТЕННА',az:169,confidence:89,info:'Запись содержит позывной станции южного сектора.'},
 {key:'relay',name:'ОРБИТАЛЬНЫЙ РЕТРАНСЛЯТОР',az:184,confidence:83,info:'Пакет пришёл с южной полярной дуги.'},
 {key:'cuts',name:'КОНТРОЛЬНАЯ ПОМЕХА',az:51,confidence:8,info:'Пустой шумовой отсчёт. Нет согласованной последовательности.'}
];
const anomaly=[[-72.8,46.6],[-69.1,-74.7],[-81.7,7.7],[-45.6,130.3],[-21.5,-84.4]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clean=raw=>{
 const manifest=raw?.manifest===true,seventh=manifest&&raw?.seventh===true,list=seventh?signals.filter(k=>raw?.list?.includes?.(k)):[],
  done=list.length===3&&raw?.done===true,awards=done?Object.keys(extra).filter(k=>raw?.awards?.includes?.(k)):[];
 return {manifest,seventh,list,done,awards,phase:done?'free':seventh?'signal':manifest?'seventh':'arrival',rescued:30,actTwo:'locked'};
};
function mount(R,data={},events={}){
 let state=clean(data),time=0;
 const snapshot=()=>clean(state),emit=(id,q)=>events.emit?.(id,q),save=()=>events.checkpoint?.(snapshot()),set=q=>{state=clean({...state,...q});save();};
 const at=(p,id,r=2.61)=>p&&R.spots[id]&&dist(p,R.spots[id])<r;
 function near(p){
  let q=null,d=2.58;
  for(const [id,v] of Object.entries(R.spots)){const here=dist(p,v);if(here<d){d=here;q={...v,id};}}
  return q;
 }
 function manifest(p){if(!at(p,'iris'))return false;if(!state.manifest){set({manifest:true});emit('manifest');}return true;}
 function wake(p){if(!state.manifest||!at(p,'seventh'))return false;if(!state.seventh){set({seventh:true});emit('seventh');}return true;}
 function listen(p,id){
  if(!state.seventh||!at(p,'signal')||!signals.includes(id))return false;
  if(!state.list.includes(id)){set({list:[...state.list,id]});emit('signal',id);}return true;
 }
 function finish(p,source){
  if(!state.seventh||state.list.length<3||!at(p,'signal')||source!=='antarctica')return false;
  if(!state.done){set({done:true});emit('finale');}return true;
 }
 function research(p,k,index,measures){
  if(!state.done||!at(p,'archive')||!extra[k]||index!==extra[k].answer||!Array.isArray(measures)||!measures.includes(0)||!measures.includes(1))return false;
  if(!state.awards.includes(k)){set({awards:[...state.awards,k]});emit('award',k);}return true;
 }
 function tick(dt){time+=Math.max(0,Math.min(.13,Number(dt)||0));return time;}
 return {snapshot,near,manifest,wake,listen,finish,research,tick};
}
const api={mount,clean,signals,notes,anomaly,extra,catalog};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenMayakEpilogueState=api;
})(typeof globalThis==='undefined'?window:globalThis);
