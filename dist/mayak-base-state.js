/* Campaign Mayak: auditable virtual economy, profile migration and role schedules. */
(function(host){
'use strict';
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t)),whole=(v,limit)=>Number.isFinite(v)?Math.floor(clamp(v,0,limit)):0;
const catalogue=Object.freeze({
 aid:{name:'Резервная аптечка',cost:5,max:3,kind:'shop',note:'Добавляется к запасу базы. Не расходуется при покупке.'},
 tint:{name:'Керамический корпус · сине-белый',cost:8,max:1,kind:'shop',note:'Разблокирует дополнительную расцветку костюма.'},
 capacitor:{name:'Дополнительный конденсатор',cost:8,max:1,kind:'upgrade',note:'Повышает номинальный запас костюма до 120; записывается для следующих миссий.'},
 filters:{name:'Резерв фильтра сканера',cost:6,max:1,kind:'upgrade',note:'В журнале сканера появится режим выделения образцов.'}
});
const science={
 chem:{title:'Калибровка весов',steps:[
  {id:'tare',name:'Установить пустой лоток',note:'Тара на платформе. Показание пока учитывает её массу.'},
  {id:'zero',name:'Обнулить показания с лотком',note:'Теперь весы не учитывают массу пустой тары.'},
  {id:'standard',name:'Поставить виртуальный эталон',note:'Показание: 100 г. Калибровка сохранена.'}]},
 bio:{title:'Проверка стенда растений',steps:[
  {id:'light',name:'Включить подсветку тестовой камеры',note:'Подсветка в тестовом канале включена.'},
  {id:'baseline',name:'Снять показание без образца',note:'Нулевой замер записан. Это фон прибора, не изменение состава воздуха.'},
  {id:'compare',name:'Сверить два одинаковых датчика',note:'Показания контрольных датчиков совпали. Стенд готов к сравнению растений.'}]}
};
const artifactIds=['Б-01','Б-02','Б-05','Б-08','С-01','С-03','С-08','С-04','С-02','С-05','Б-03','Б-07','Б-10','С-11'];
const colours=['pearl','graphite','red','amber','yellow','olive','cobalt','violet','rose','camo','grey','teal','ivory','frost','ceramic'];
function clean(raw,{starting=0,R=null}={}){
 const completed=Array.isArray(raw?.completed)?Object.keys(science).filter(id=>raw.completed.includes(id)):[];
 const members=Array.isArray(raw?.visited)&&R?R.rooms.filter(q=>raw.visited.includes(q.id)).map(q=>q.id):[];
 const imported=raw?.imported===undefined?whole(starting,99999):whole(raw.imported,99999);
 const protectedBase=raw?.milestones?.defence===true;
 const earned=imported+10+completed.length*4+(protectedBase?8:0);
 const inventory={};let remaining=earned;
 for(const [id,q] of Object.entries(catalogue)){
  const own=Math.min(q.max,whole(raw?.items?.[id],q.max),Math.floor(remaining/q.cost));
  if(own){inventory[id]=own;remaining-=own*q.cost;}
 }
 const cp=raw?.checkpoint;
 const checkpoint=R?(Array.isArray(cp)&&cp.length===2&&R.pass(...cp)?[...cp]:[...R.spawn]):null;
 const color=colours.includes(raw?.color)&&(raw.color!=='ceramic'||inventory.tint)?raw.color:null;
 return {format:1,imported,completed,visited:members,items:inventory,checkpoint,color,credits:remaining,
  milestones:{received:raw?.milestones?.received===true,command:raw?.milestones?.command===true,defence:protectedBase}};
}
function mount(R,initial,options={}){
 let state=clean(initial,{R,starting:options.starting}),tests={chem:0,bio:0},quote=null;
 const snapshot=()=>clean(state,{R}),keep=()=>options.checkpoint?.(snapshot()),emit=(type,fields={})=>options.event?.({type,...fields,state:snapshot()});
 function set(name,p){
  if(!Array.isArray(p)||p.length!==2||!R.pass(...p))return false;
  const target=R.targets[name];
  if(!target||Math.hypot(p[0]-target[0],p[1]-target[1])>2.65)return false;
  state.checkpoint=p.slice();return true;
 }
 function enter(){
  if(state.milestones.received)return false;state.milestones.received=true;keep();emit('arrive',{amount:10});return true;
 }
 function visit(id,p){
  const room=R.area(...p);
  if(!room||room.id!==id||!R.pass(...p)||state.visited.includes(id))return false;
  state.visited.push(id);state.checkpoint=p.slice();keep();emit('visited',{id});return true;
 }
 function test(room,step,p){
  if(!Object.hasOwn(science,room)||!set(room,p))return false;
  if(state.completed.includes(room))return {done:true,repeat:true,note:'Стенд уже откалиброван. Учебная награда получена.'};
  const q=science[room],a=q.steps[tests[room]];
  if(a.id!==step)return {matched:false,note:'Сначала: '+a.name.toLowerCase()+'.'};
  tests[room]++;
  if(tests[room]>=q.steps.length){
   state.completed.push(room);state=clean(state,{R});keep();emit('research',{id:room,amount:4});
  }
  return {matched:true,count:tests[room],done:tests[room]===q.steps.length,note:a.note};
 }
 function obtain(id,p){
  const a=catalogue[id];
  if(!a||!set(a.kind==='shop'?'shop':'kit',p))return false;
  if((state.items[id]??0)>=a.max||state.credits<a.cost)return false;
  quote={id,cost:a.cost,trade:a.kind};return {...quote};
 }
 function approve(id,p){
  const a=catalogue[id];
  if(!quote||quote.id!==id||quote.cost!==a?.cost)return false;
  quote=null;
  if(!set(a.kind==='shop'?'shop':'kit',p)||(state.items[id]??0)>=a.max||state.credits<a.cost)return false;
  state.items[id]=(state.items[id]??0)+1;state=clean(state,{R});keep();emit('purchase',{id,cost:a.cost});return true;
 }
 function color(id,p){
  if(!colours.includes(id)||id==='ceramic'&&!state.items.tint||!set('color',p))return false;
  state.color=id;keep();emit('color',{id});return true;
 }
 function command(p){
  if(!set('command',p))return false;
  if(!state.milestones.command){state.milestones.command=true;keep();emit('command');}return true;
 }
 function defenceReward(){
  if(state.milestones.defence)return false;
  state.milestones.defence=true;state=clean(state,{R});keep();emit('defence',{amount:8});return true;
 }
 return {snapshot,visit,enter,defenceReward,obtain,approve,test,color,command,cancel(){quote=null;},samples:()=>artifactIds.filter(id=>options.artifacts?.includes(id))};
}
function schedule(R,{low=false}={}){
 let time=0;
 const units=R.robots.map((q,i)=>({...q,index:0,t:i*.21,wait:2.4+i*.72,x:q.route[0][0],z:q.route[0][1],yaw:0,walk:0,workNow:true,carried:false,before:-1}));
 function update(dt){
  time+=dt=Math.min(.09,Math.max(0,Number(dt)||0));
  for(const u of units){
   u.walk=0;
   if(u.wait>0){
    u.wait-=dt;u.t+=dt;
    if(u.role==='transport'&&u.workNow&&u.t>1.3)u.carried=u.index%u.route.length===0;
    if(u.wait<=0){u.index=(u.index+1)%u.route.length;u.workNow=false;u.t=0;}
    continue;
   }
   const [x,z]=u.route[u.index],dx=x-u.x,dz=z-u.z,g=Math.hypot(dx,dz);
   if(g<.042){
    u.workNow=u.work.includes(u.index);u.t=0;u.wait=u.workNow?(u.role==='transport'?3.45:3.87):.16;
    continue;
   }
   const theta=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(theta-u.yaw),Math.cos(theta-u.yaw));
   u.yaw+=clamp(turn,-dt*4.9,dt*4.9);
   const v=(u.role==='transport'?1.42:u.role==='guard'?1.96:1.55),delta=Math.min(g,v*dt)/g;
   const xx=u.x+dx*delta,zz=u.z+dz*delta;
   if(R.walk(u.x,u.z,xx,zz,.38)){u.x=xx;u.z=zz;u.walk=v;}
  }
  return units.map(q=>({id:q.id,role:q.role,name:q.name,x:q.x,z:q.z,yaw:q.yaw,speed:q.walk,working:q.workNow,carried:q.carried,time:q.t,clock:time,message:q.message}));
 }
 return {update,roster:()=>update(0)};
}
const api={mount,clean,catalogue,science,colours,schedule,artifactIds};
host.EdenMayakState=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
