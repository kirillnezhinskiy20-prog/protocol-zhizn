/* C-01: simplified equilibrium for safe classroom controls, and a separate fictional optical channel. */
(function(host){
'use strict';
const THERMAL=Object.freeze({
 salt:{label:'Поваренная соль (NaCl)',bounds:{20:36,50:37}},
 sugar:{label:'Сахароза',bounds:{20:204,50:260}}
});
const species=['salt','sugar'],temps=[20,50];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tenth=n=>Math.round(n*10)/10;
const round=n=>Math.round(n*100)/100;
function settings(raw={}){
 return {
  species:species.includes(raw?.species)?raw.species:'salt',
  temperature:temps.includes(raw?.temperature)?raw.temperature:20,
  water:Number.isFinite(raw?.water)?tenth(clamp(raw.water,4,10)):5,
  input:Number.isFinite(raw?.input)?tenth(clamp(raw.input,1,26)):15
 };
}
function trial(raw){
 const s=settings(raw);const bound=THERMAL[s.species].bounds[s.temperature];
 const limit=round(s.water*bound/100);
 const dissolved=round(Math.min(limit,s.input)),remaining=round(Math.max(0,s.input-dissolved));
 return {...s,limit,dissolved,remaining,saturated:s.input>=limit};
}
function experiment(raw){
 const result=trial(raw);
 return {sample:result,animation(delta,elapsed=0){
  // Stylistic mixing animation; never use its duration to explain real kinetics.
  const t=clamp(elapsed+Math.max(0,Number(delta)||0),0,1.8);
  const fraction=clamp((t-.35)/1.31,0,1);
  const blend=fraction*fraction*(3-2*fraction);
  return {elapsed:t, blend, grains:round(result.input-result.dissolved*blend),done:t>=1.8};
 }};
}
function signature(s){return [s.species,s.temperature,s.water,s.input].join(':')}
const mandatory=['salt:20','salt:50','sugar:20','sugar:50'];
function comparison(data){
 const bins=new Map();
 for(const r of data){
  const n=trial(r);
  if(n.remaining<=.019)continue;
  const k=[n.water,n.input].join('/');
  let m=bins.get(k);if(!m){m=new Map();bins.set(k,m);}
  m.set(n.species+':'+n.temperature,n);
  if(m.size===mandatory.length){
   const rows=mandatory.map(x=>m.get(x));
   return {matched:true,full:rows,contrast:{salt:round(rows[1].dissolved-rows[0].dissolved),sugar:round(rows[3].dissolved-rows[2].dissolved)}};
  }
 }
 return {matched:false,full:[],contrast:null};
}
function optics(meters){
 if(!Number.isFinite(meters)||meters<0)return null;
 const n=clamp((2.7-meters)/(2.7-1.4),0,1);
 return {intensity:round(18+66*n*n*(3-2*n)),sample:meters>=2.7?'baseline':meters<=1.4?'near':null};
}
function clean(raw){
 const checked=[];
 if(raw?.found===true&&raw?.mounted===true&&Array.isArray(raw?.trials)){
  for(const entry of raw.trials.slice(-24)){
   if(!species.includes(entry?.species)||!temps.includes(entry?.temperature)||!Number.isFinite(entry?.water)||!Number.isFinite(entry?.input))continue;
   const t=trial(entry);
   if(!checked.some(o=>signature(o)===signature(t)))checked.push(t);
  }
 }
 const found=raw?.found===true,mounted=found&&raw?.mounted===true,c1=mounted&&raw?.realLattice===true,c2=mounted&&raw?.anomalyLattice===true;
 const baseline=mounted&&raw?.baseline===true,near=mounted&&raw?.near===true;
 const completed=c1&&c2&&baseline&&near&&comparison(checked).matched&&raw?.completed===true;
 return {found,mounted,realLattice:c1,anomalyLattice:c2,baseline,near,trials:checked,completed};
}
function create(initial){
 const s=clean(initial);let pending=null,progress=null;
 function scan(kind){
  if(!s.mounted)return false;
  const current=kind==='reference'?'realLattice':kind==='fiction'?'anomalyLattice':null;
  if(!current)return false;s[current]=true;return true;
 }
 function status(){
  const steady=comparison(s.trials);
  return {steady,find:s.found,secured:s.mounted,lattices:s.realLattice&&s.anomalyLattice,optical:s.baseline&&s.near,complete:s.completed,resultReady:s.mounted&&s.realLattice&&s.anomalyLattice&&s.baseline&&s.near&&steady.matched};
 }
 return {
  take(){if(s.found)return false;s.found=true;return true;},
  mount(){if(!s.found||s.mounted)return false;s.mounted=true;return true;},scan,
  start(raw){if(!s.mounted||pending)return null;pending=experiment(raw);progress=pending.animation(0,0);return {...pending.sample};},
  tick(dt){if(!pending)return null;progress=pending.animation(dt,progress.elapsed);return {...progress};},
  capture(){
   if(!pending||!progress.done)return false;
   const sample=pending.sample;pending=progress=null;
   if(s.trials.some(x=>signature(x)===signature(sample)))return false;
   // Maintain enough recent trials to recreate multiple control sets, with a storage cap.
   s.trials.push(sample);if(s.trials.length>24)s.trials.shift();return true;
  },
  cancel(){pending=progress=null;},
  readLight(distance){
   if(!s.mounted)return null;const p=optics(distance);if(!p||!p.sample)return p;
   s[p.sample]=true;return p;
  },
  finish(answer){if(s.completed||answer!=='sugar-more'||!status().resultReady)return false;s.completed=true;return true;},
  status,data:()=>clean(s)
 };
}
const api={THERMAL,settings,trial,experiment,comparison,optics,clean,create};
host.EdenResonance=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
