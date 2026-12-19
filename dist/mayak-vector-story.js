/* Original campaign introduction and persistent modular conversations with Dr Vector. */
(function(host){
'use strict';
const start=[4.81,-52.84],route=[[4.81,-52.84],[4.92,-50.21],[5.82,-48.33],[6.02,-47.47]];
const intro=[
 {key:'vectorFinally',time:1.04},
 {key:'vectorStrange',time:3.58},
 {key:'vectorPresent',time:10.45},
 {key:'vectorSelf',time:12.61}
];
const topics={
 project:{title:'Что исследовал «Генезис»?',voice:['vectorIntent','vectorOrgans','vectorBeyond'],requires:[],
  text:'Начинали с восстановления тканей. Затем материал начал вести себя не так, как ожидалось. Вектор пока не рассказывает о последнем опыте.'},
 city:{title:'Почему город продолжает работать?',voice:['vectorCity'],requires:[],
  text:'Автоматические сети продолжают отчитываться о работе. Но их сообщения ничего не говорят о том, где люди.'},
 atlas:{title:'Как вы нашли мой сигнал?',voice:['vectorAtlas'],requires:['city'],
  text:'Вектор получил два сигнала: от тяжёлого модуля АТЛАСА и от костюма героя. Он не сообщает, почему ожидал именно второй сигнал.'},
 material:{title:'Что известно о странном материале?',voice:['vectorMaterial','vectorMeasure'],requires:['project'],
  text:'Материал впервые заметили по реакции на живые структуры. Вектор предлагает изучить кристалл на работающем стенде, а не угадывать по одному наблюдению.'},
 records:{title:'Есть ли запись последнего опыта?',voice:['vectorRecords'],requires:['project','city'],
  text:'Часть архива повреждена, а некоторые разделы Вектор не согласен открывать без проверки. Неизвестно, что именно он удерживает.'}
};
const end=[...route.at(-1)];
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t)),flat=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function clean(raw){
 const met=raw?.met===true,briefed=met&&raw?.briefed===true;
 const known=[];
 if(met&&Array.isArray(raw?.known))for(const [id,t] of Object.entries(topics)){
  if(raw.known.includes(id)&&t.requires.every(k=>known.includes(k)))known.push(id);
 }
 return {met,briefed,known,lab:briefed&&known.includes('material')};
}
function mount(R,initial={},options={}){
 let s=clean(initial),elapsed=0,phase=s.met?'idle':'waiting',x=s.met?end[0]:start[0],z=s.met?end[1]:start[1],idx=1,yaw=s.met?.41:-2.18;
 let speed=0,activeUntil=0,activeTopic='',age=0;
 const snapshot=()=>clean(s),save=()=>options.checkpoint?.(snapshot()),emit=(type,q={})=>options.event?.({type,...q});
 function facing(tx,tz,dt){
  const turn=Math.atan2(tx-x,tz-z),delta=Math.atan2(Math.sin(turn-yaw),Math.cos(turn-yaw));
  yaw+=clamp(delta,-dt*2.7,dt*2.7);
 }
 function tick(dt,player,inRoom){
  if(!(dt>0)||!player||!Number.isFinite(player.x)||!Number.isFinite(player.z))return view();
  dt=Math.min(.09,dt);age+=dt;speed=0;
  if(phase==='waiting'){
   if(inRoom&&flat([player.x,player.z],start)<12.4){phase='introducing';elapsed=0;emit('start');}
   else return view();
  }
  if(phase==='introducing'){
   const old=elapsed;elapsed+=dt;
   for(const cue of intro)if(old<cue.time&&elapsed>=cue.time)emit('voice',{id:cue.key});
   if(elapsed>1.92&&idx<route.length){
    const t=route[idx],gap=flat([x,z],t);
    if(gap<.04)idx++;
    else{
     const step=Math.min(gap,dt*1.25)/gap,next=[x+(t[0]-x)*step,z+(t[1]-z)*step];
     if(R.pass(...next,.47)){speed=1.25;x=next[0];z=next[1];}
     facing(t[0],t[1],dt);
    }
   }else facing(player.x,player.z,dt);
   if(elapsed>=16.4&&idx>=route.length){phase='idle';s.met=true;save();emit('met');}
  }else if(inRoom&&flat([player.x,player.z],[x,z])<9.5)facing(player.x,player.z,dt);
  return view();
 }
 function near(player,r=2.42){
  return !!player&&flat([player.x,player.z],[x,z])<=r&&phase==='idle';
 }
 function list(){return Object.entries(topics).map(([id,t])=>({id,title:t.title,available:s.met&&t.requires.every(k=>s.known.includes(k)),known:s.known.includes(id)}));}
 function talk(id,player){
  const t=topics[id];
  if(!s.met||!near(player)||!t||!t.requires.every(k=>s.known.includes(k)))return false;
  const fresh=!s.known.includes(id);if(fresh){s.known.push(id);if(id==='project')s.briefed=true;save();}
  activeUntil=age+Math.min(14,3.8*t.voice.length);activeTopic=id;
  emit('topic',{id,voice:t.voice,fresh});return {...t,id,fresh};
 }
 function view(){
  return {x,z,yaw,speed,phase,gesture:phase==='introducing'?elapsed>4.4&&elapsed<14.5?1:.27:activeUntil>age?(activeTopic==='project'?1:.63):0,
   turn:phase==='introducing'?Math.min(1,elapsed/2.7):phase==='waiting'?0:1,clock:age};
 }
 return {tick,view,snapshot,list,near,talk};
}
const api={start,route,end,intro,topics,clean,mount};
host.EdenMayakVectorStory=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
