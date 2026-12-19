/* Original synthesis for the cat: no recording, no third-party audio. */
(function(host){
'use strict';
function meow(audio,volume){
 if(!audio?.createOscillator||!audio?.createBiquadFilter||!audio?.createGain||!(volume>0))return false;
 const start=audio.currentTime+.025,end=start+.59;
 const carrier=audio.createOscillator(),formant=audio.createBiquadFilter(),gain=audio.createGain(),vibrato=audio.createOscillator(),depth=audio.createGain();
 carrier.type='triangle';carrier.frequency.setValueAtTime(520,start);
 carrier.frequency.exponentialRampToValueAtTime(778,start+.13);carrier.frequency.exponentialRampToValueAtTime(575,start+.34);carrier.frequency.exponentialRampToValueAtTime(386,end);
 vibrato.type='sine';vibrato.frequency.value=8.5;depth.gain.value=14;vibrato.connect(depth);depth.connect(carrier.frequency);
 formant.type='bandpass';formant.Q.value=.65;formant.frequency.setValueAtTime(1270,start);formant.frequency.exponentialRampToValueAtTime(780,end);
 const level=Math.min(1,volume)*.14;
 gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(level,start+.095);gain.gain.exponentialRampToValueAtTime(level*.54,start+.27);gain.gain.exponentialRampToValueAtTime(.0001,end);
 carrier.connect(formant);formant.connect(gain);gain.connect(audio.destination);
 carrier.onended=()=>{carrier.disconnect();formant.disconnect();gain.disconnect();depth.disconnect();vibrato.disconnect();};
 carrier.start(start);vibrato.start(start);carrier.stop(end+.01);vibrato.stop(end+.01);
 return true;
}
const clips=['yo-chico','yo-jordan','sanasa','gold','fashion-3d','profile','chico-yell','jordan-sequence'];
const revision='audio10';
function gainFor(name,volume){
 const gain=Math.max(0,Math.min(1,Number(volume)||0));
 return gain*(name==='chico-yell'?.54:name==='jordan-sequence'?.85:.86);
}
function spatial(distance){
 const d=Math.max(0,(Number.isFinite(distance)?distance:1.2)-1.2);
 return 1/(1+.24*d+.16*d*d);
}
function player(audio){
 let live=null;const bank=new Map(),loading=new Map(),retriedAt=new Map(),fading=new Set();
 function load(name){
  if(!bank.has(name)&&!loading.has(name)&&typeof fetch==='function'&&audio?.decodeAudioData&&(retriedAt.get(name)??0)<=Date.now()){
   const task=fetch('pet-sounds/'+name+'.mp3?rev='+revision,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer();}).then(bytes=>new Promise((yes,no)=>audio.decodeAudioData(bytes,yes,no))).then(clip=>bank.set(name,clip)).catch(()=>{retriedAt.set(name,Date.now()+4000);}).finally(()=>loading.delete(name));
   loading.set(name,task);
  }
  return loading.get(name);
 }
 function stop(){
  if(live){try{live.source.stop();}catch{}live=null;}
  for(const source of fading){try{source.stop();}catch{}}
  fading.clear();
 }
 function yieldSpeech(){
  if(!live)return;
  const {source,gain}=live;
  live=null;
  fading.add(source);
  try{
   const now=audio.currentTime;
   gain.gain.cancelScheduledValues(now);
   gain.gain.setValueAtTime(gain.gain.value,now);
   gain.gain.linearRampToValueAtTime(0,now+.055);
   source.stop(now+.058);
  }catch{try{source.stop();}catch{}}
 }
 function distance(value){
  if(!live||!live.gain.gain.setTargetAtTime)return;
  const next=spatial(value);
  if(Math.abs(live.space-next)<.012)return;
  live.space=next;live.gain.gain.setTargetAtTime(live.level*next,audio.currentTime,.075);
 }
 function play(name,volume,distanceMetres){
  const buffer=bank.get(name);
  if(audio?.state==='suspended'||audio?.state==='interrupted'){audio.resume?.()?.catch?.(()=>{});return false;}
  if(!buffer||!(volume>0)||!audio?.createBufferSource||!audio.createGain)return false;
  stop();const source=audio.createBufferSource(),gain=audio.createGain();
  const level=gainFor(name,volume),space=spatial(distanceMetres);
  source.buffer=buffer;gain.gain.value=level*space;
  source.connect(gain);gain.connect(audio.destination);live={source,gain,level,space};
  source.onended=()=>{fading.delete(source);source.disconnect?.();gain.disconnect?.();if(live?.source===source)live=null;};
  const started=audio.currentTime;source.start();return {duration:buffer.duration,time:()=>audio.currentTime-started};
 }
 return {prime:()=>Promise.all(clips.map(load)),available(name){if(!bank.has(name))load(name);return bank.has(name);},play,stop,yieldSpeech,distance};
}
host.EdenPetAudio={meow,player,gainFor,spatial};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetAudio;
})(typeof window==='undefined'?globalThis:window);
