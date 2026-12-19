/* In-game scans and evacuation checkpoint. No biomarker thresholds for real use. */
(function(host){
'use strict';
const diagnostics=['calibration','lifeA','lifeB','lifeC'],supply=['supplyA','supplyB','cargo'];
const channels={calibration:{pressure:.12,electric:.09,rate:.47,label:'Пустая капсула',detail:'Колебаний нет. Сохранилась только фоновая дрожь датчиков.'},
 lifeA:{pressure:.73,electric:.69,rate:.85,label:'Пациент А-03',detail:'Два канала показывают согласованное повторение.'},
 lifeB:{pressure:.38,electric:.75,rate:.69,label:'Пациент Б-08',detail:'Первый канал слабее, но оба сигнала повторяются.'},
 lifeC:{pressure:.58,electric:.65,rate:.74,label:'Пациент В-02',detail:'Сигнал обоих каналов устойчив, но во втором есть повторяющийся дополнительный пик. Источник пока не установлен.'}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clean=raw=>{
 const scanned=diagnostics.filter(k=>raw?.scanned?.includes?.(k)),evidence=scanned.includes('calibration')&&diagnostics.every(k=>scanned.includes(k))&&raw?.evidence===true;
 const prep=evidence?supply.filter(k=>raw?.prep?.includes?.(k)):[],locked=prep.length===3&&raw?.locked===true;
 const study=raw?.study===true,found=raw?.found===true||scanned.some(k=>k!=='calibration');
 return {scanned,evidence,prep,locked,found,study,artifacts:study?['Б-12']:[],people:30,phase:locked?'sealed':evidence?'prepare':found?'diagnose':'arrival'};
};
function mount(R,data={},events={}){
 let state=clean(data),time=0,seal=state.locked?4.8:0,announced=state.locked;
 const snapshot=()=>clean(state),emit=(id,q)=>events.emit?.(id,q),save=()=>events.checkpoint?.(snapshot()),set=q=>{state=clean({...state,...q});save();};
 const at=(p,id,r=2.41)=>p&&R.spots[id]&&dist(p,R.spots[id])<r;
 function near(p){
  let q=null,d=2.60;
  for(const [id,v] of Object.entries(R.spots)){
   if(id==='blocked'&&!state.locked)continue;
   const here=dist(p,v);if(here<d){d=here;q={...v,id};}
  }return q;
 }
 function tick(dt,p){
  dt=Math.max(0,Math.min(.13,Number(dt)||0));time+=dt;
  if(!state.found&&p?.z<-22.4){set({found:true});emit('found');}
  if(state.locked&&seal<4.8){
   seal+=dt;
   if(seal>2.65&&!announced){announced=true;emit('blocked');}
  }
 }
 function scan(id,p,modes){
  if(!diagnostics.includes(id)||!at(p,id,2.77)||!Array.isArray(modes)||!modes.includes('pressure')||!modes.includes('electric'))return false;
  if(id!=='calibration'&&!state.scanned.includes('calibration'))return false;
  if(!state.scanned.includes(id)){set({scanned:[...state.scanned,id]});emit('scan',id);}return true;
 }
 function conclude(id,p){
  if(!at(p,'terminal',2.77)||state.scanned.length<4||id!=='two-channels')return false;
  if(!state.evidence){set({evidence:true});emit('verify');}return true;
 }
 function prepare(id,p){
  if(!supply.includes(id)||!state.evidence||!at(p,id,2.77))return false;
  if(id==='cargo'&&(!state.prep.includes('supplyA')||!state.prep.includes('supplyB')))return false;
  if(!state.prep.includes(id)){set({prep:[...state.prep,id]});emit('prep',id);}return true;
 }
 function collect(p,order){
  if(!at(p,'nodule',2.77)||JSON.stringify(order)!=='["pulse","propagate","return"]')return false;
  if(!state.study){set({study:true});emit('artifact');}return true;
 }
 function lock(p){
  if(!at(p,'terminal',2.77)||state.prep.length<3||state.locked)return false;
  set({locked:true});seal=.000001;emit('seal');return true;
 }
 const visual=()=>({time,seal,locked:state.locked,closing:state.locked&&seal<4.8,back:isBlocked()});
 function isBlocked(){return state.locked&&seal>=1.55;}
 return {snapshot,near,tick,scan,conclude,prepare,collect,lock,visual};
}
const api={mount,clean,diagnostics,channels,supply};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenCapsuleComplexState=api;
})(typeof globalThis==='undefined'?window:globalThis);
