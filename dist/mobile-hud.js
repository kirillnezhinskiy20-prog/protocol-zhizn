/* Independent HUD preferences: dimensions of readouts, never pointer or joystick sensitivity. */
(function(host){
'use strict';
const key='eden-mobile-hud-v1';
const defaults=Object.freeze({scale:100,opacity:70});
function value(raw,low,high,fallback){
 if((typeof raw!=='number'&&typeof raw!=='string')||!String(raw).trim()||!Number.isFinite(Number(raw)))return fallback;
 return Math.min(high,Math.max(low,Math.round(Number(raw)/5)*5));
}
function normalize(o){
 return {scale:value(o?.scale,85,120,defaults.scale),opacity:value(o?.opacity,50,95,defaults.opacity)};
}
function mount(doc,$,storage){
 const scale=$('hudScale'),opacity=$('hudOpacity'),clear=$('hudReset');
 if(!scale||!opacity||!clear)return null;
 let state=defaults;
 try{state=normalize(JSON.parse(storage?.getItem(key)??'null'));}catch{}
 const update=(raw,persist)=>{
  state=normalize(raw);
  scale.value=String(state.scale);opacity.value=String(state.opacity);
  $('hudScaleValue').textContent=state.scale+'%';$('hudOpacityValue').textContent=state.opacity+'%';
  const style=doc.documentElement?.style;
  style?.setProperty?.('--mh-scale',String(state.scale/100));
  style?.setProperty?.('--mh-opacity',String(state.opacity/100));
  if(persist)try{storage?.setItem(key,JSON.stringify(state));}catch{}
  return state;
 };
 const input=()=>update({scale:scale.value,opacity:opacity.value},true);
 scale.oninput=scale.onchange=opacity.oninput=opacity.onchange=input;
 clear.onclick=()=>update(defaults,true);
 update(state,false);
 // On the Eden page the objective can gain lines as a mission changes or a suit appears.
 // Dock the laboratory tablet below the actual information stack, not a guessed height.
 const info=doc.getElementById?.('top');
 if(info&&typeof host.ResizeObserver==='function'){
  const observer=new host.ResizeObserver(entries=>{
   const height=entries[0]?.target?.getBoundingClientRect?.().height??0;
   const hud=doc.getElementById?.('hud');
   if(height>0)hud?.style?.setProperty?.('--mh-info-height',Math.ceil(height)+'px');
  });
  observer.observe(info);
 }
 return {get:()=>({...state})};
}
host.EdenMobileHud={key,defaults,normalize,mount};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMobileHud;
})(typeof window==='undefined'?globalThis:window);
