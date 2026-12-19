/* Engineering deck layout + milestone rules. Both renderer and map should consume this data. */
(function(host){
'use strict';
const width=.30;
const zones=Object.freeze({
 dock:{x0:-5,x1:5,z0:-4,z1:6,label:'Шлюз обслуживания'},
 pipes:{x0:-3,x1:3,z0:-17,z1:-4,label:'Трубный коридор'},
 distribution:{x0:-9,x1:9,z0:-34,z1:-17,label:'Распределительный зал'},
 service:{x0:-16,x1:-9,z0:-30,z1:-21,label:'Ремонтная ниша'},
 link:{x0:-3,x1:3,z0:-44,z1:-34,label:'Силовой переход'},
 engine:{x0:-11,x1:11,z0:-65,z1:-44,label:'Главный машинный зал'},
 exit:{x0:-4,x1:4,z0:-73,z1:-65,label:'Выход в жилой сектор'}
});
const edges=[
 ['dock','pipes','z',-4,-2,2],
 ['pipes','distribution','z',-17,-2.1,2.1],
 ['distribution','service','x',-9,-27,-24],
 ['distribution','link','z',-34,-2,2],
 ['link','engine','z',-44,-2.1,2.1],
 ['engine','exit','z',-65,-2,2]
];
function footprint(x,z,w,d,h,id){return {x,z,w,d,h,id}}
const equipment=[
 footprint(0,-25,4.7,7.8,2.85,'splitter'),
 footprint(6.6,-22,2.5,4.6,2.2,'electrical'),
 footprint(7.4,-31,1.8,3.8,1.45,'relay'),
 footprint(-14.55,-25,1.6,4.2,1.45,'workbench'),
 footprint(-5,-52,3.8,8.4,3.15,'motorA'),
 footprint(5,-52,3.8,8.4,3.15,'motorB'),
 footprint(-7.3,-61,2.6,3.9,1.65,'tankA'),
 footprint(7.3,-61,2.6,3.9,1.65,'tankB')
];
const catwalk=Object.freeze({x0:-10.63,x1:-9.03,top:1.04,south:-46.8,topSouth:-49.1,topNorth:-59.4,north:-61.75});
function heightAt(x,z){
 const c=catwalk;if(x<c.x0||x>c.x1||z>c.south||z<c.north)return 0;
 return c.top*Math.min(1,(c.south-z)/(c.south-c.topSouth),(z-c.north)/(c.topNorth-c.north));
}
const points={
 start:[0,3.9], relay:[6.05,-31], battery:[-13.35,-25], atlas:[0,-59.4], exit:[0,-69.8],
 entries:{relay:[-1,-31.6],identified:[0,-46.5],cleared:[0,-57],repaired:[0,-57]}
};
function wallSegments(space=zones,frames=edges){
 const result=new Map();
 for(const [id,r] of Object.entries(space)){
  for(const [axis,at,lo,hi] of [['x',r.x0,r.z0,r.z1],['x',r.x1,r.z0,r.z1],['z',r.z0,r.x0,r.x1],['z',r.z1,r.x0,r.x1]]){
   const cuts=frames.filter(e=>(e[0]===id||e[1]===id)&&e[2]===axis&&e[3]===at)
                    .map(e=>[Math.max(lo,e[4]),Math.min(hi,e[5])]).sort((a,b)=>a[0]-b[0]);
   let cursor=lo;
   function add(l,u){
    if(u<=l)return;
    const k=axis+':'+at, a=result.get(k)||{axis,at,intervals:[]};
    a.intervals.push([l,u]);result.set(k,a);
   }
   for(const [a,b] of cuts){add(cursor,a);cursor=Math.max(cursor,b)}
   add(cursor,hi);
  }
 }
 return [...result.values()].flatMap(({axis,at,intervals})=>{
  const union=[];
  for(const next of intervals.sort((a,b)=>a[0]-b[0])){
   const tail=union.at(-1);
   if(tail&&next[0]<=tail[1])tail[1]=Math.max(tail[1],next[1]);else union.push([...next]);
  }
  return union.map(([a,b])=>axis==='x'?footprint(at,(a+b)/2,width,b-a,3.7):footprint((a+b)/2,at,b-a,width,3.7));
 });
}
const walls=wallSegments();
const gates=[
 {phase:'relay',box:footprint(0,-34,4,.28,3.7,'powerGate')},
 {phase:'repaired',box:footprint(0,-65,4,.28,3.7,'crewGate')}
];
const steps=['arrival','relay','identified','cleared','repaired','departed'];
function clean(data){
 const phase=steps.includes(data?.phase)?data.phase:'arrival';
 return {phase,battery:steps.indexOf(phase)>=4?false:data?.battery===true};
}
function pass(raw,x,z,r=.32){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Object.values(zones).some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1))return false;
 const s=clean(raw);
 const colliders=[...walls,...equipment];
 for(const g of gates)if(steps.indexOf(s.phase)<steps.indexOf(g.phase))colliders.push(g.box);
 return !colliders.some(b=>Math.abs(x-b.x)<b.w*.5+r&&Math.abs(z-b.z)<b.d*.5+r);
}
function walk(raw,ax,az,x,z,r=.32){return pass(raw,x,z,r)&&Math.abs(heightAt(ax,az)-heightAt(x,z))<.22;}
function advance(raw,event){
 const s=clean(raw);
 if(event==='restoreLink'&&s.phase==='arrival')s.phase='relay';
 else if(event==='meetAtlas'&&s.phase==='relay')s.phase='identified';
 else if(event==='clearWave'&&s.phase==='identified')s.phase='cleared';
 else if(event==='getBattery'&&steps.indexOf(s.phase)<4)s.battery=true;
 else if(event==='installBattery'&&s.phase==='cleared'&&s.battery){s.phase='repaired';s.battery=false}
 else if(event==='leave'&&s.phase==='repaired')s.phase='departed';
 return s;
}
function spawn(raw){return (points.entries[clean(raw).phase]||points.start).slice()}
const api={zones,edges,walls,wallSegments,equipment,gates,points,steps,catwalk,heightAt,clean,pass,walk,advance,spawn};
host.EdenEngineeringDeck=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
