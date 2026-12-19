/* Synchronized fiction-only medbay disturbance. Clamped motion and one soft dip, never a strobe. */
(function(host){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const hit=2.30,reach=2.50,climb=3.63;
function cues(age,previous){
 return [[.88,'warning'],[hit,'rupture'],[hit+.35,'fall'],[hit+.71,'glass'],[reach,'identify'],[6.58,'unknown']]
  .filter(([t])=>age>=t&&previous<t).map(([,id])=>id);
}
function light(age,reduced=false){
 if(reduced)return 1;
 const t=age-hit;
 return 1-.39*ease((t+.04)/.21)*(1-ease((t-.18)/.77));
}
// Position audio at the visible source rather than at the creature's future floor position.
function impactEnvelope(age,bulkhead,{reduced=false}={}){
 const elapsed=age-hit;
 return {elapsed,origin:{x:bulkhead.aperture+.29,z:bulkhead.z+.14},
  shake:reduced||elapsed<0?0:Math.max(0,.68-elapsed)};
}
function fixtureNotice(state,age,reduced=false,hidden=false){
 if(hidden||state!==1||!Number.isFinite(age))return 0;
 if(reduced)return age>=hit?.52:0;
 // One rise at the actual hull break, then a steady emergency indication.
 return .86*ease((age-hit+.03)/.34);
}
function body(age){
 const t=clamp((age-reach)/(climb-reach));
 return {t,slide:ease((t-.22)/.78),claw:ease(t/.30)*(1-ease((t-.64)/.36))};
}
function emergence(age,wall,spawn,reduced=false){
 const t=body(age).t;
 const forward=ease(t/.61),step=ease((t-.52)/.48),plant=ease((t-.40)/.55);
 const lift=-.47+.77*ease(t/.58)-.30*ease((t-.62)/.38);
 return {t,x:wall.aperture+(spawn[0]-wall.aperture)*step,
  z:wall.z-.61+(spawn[1]-wall.z+.61)*forward,y:lift,
  yaw:.16+.83*step,claw:reduced?0:body(age).claw,plant,scan:reduced?0:.19*Math.sin(Math.PI*ease((t-.60)/.40))};
}
// The first source position follows the creature's real animated head.
function entranceVoice(clock,position,wall,heard=false){
 if(heard||clock<reach||!position||position.z<wall.z+.055)return null;
 return {x:position.x,y:position.y+1.27,z:position.z};
}
function audibleRoar(blocked,distance){
 if(!Number.isFinite(distance)||distance>17)return {volume:0,cutoff:370};
 return blocked?{volume:.31,cutoff:415}:{volume:1,cutoff:870};
}
function coach({state=0,mode='',hits=0,charge=24,device='keyboard',visible=false,handoff=false}={}){
 if(state!==1)return '';
 if(handoff)return 'Излучатель получен. '+(device==='touch'?'Прицел справа.':device==='pad'?'Обзор правым стиком.':'Обзор мышью.');
 if(!visible)return '';
 if(mode==='prepare'||mode==='lunge')return 'Существо замерло перед рывком. Сместись в игре в сторону.';
 if(!charge)return device==='touch'?'Нажми «Заряд» в углу экрана.':device==='pad'?'Перезаряди излучатель через подсказку геймпада.':'Нажми R для перезарядки.';
 if(hits===0)return device==='touch'?'Левым стиком двигайся, правой частью экрана наведи прицел. Нажми кнопку выстрела.':device==='pad'?'Левым стиком двигайся, правым наведи прицел. Используй игровую кнопку огня.':'Двигайся WASD, наведи мышью и нажми левую кнопку.';
 return hits===1?'Первое попадание. Индикатор подтверждает, что импульс достиг существа.':'';
}
function scoring({age=-1,active=false,distance=14,amount=1,muted=false}={}){
 const before=active&&age>=.88&&age<hit&&!muted;
 const clash=active&&age>=hit&&!muted;
 const pressure=clash?Math.max(.18,1-distance/14):0;
 return {enabled:before||clash,pressure,amount:clash?clamp(amount):before?.31*clamp(amount):0,muted};
}
function soundtrack(makeAudio,theme=0,persistent=false){
 let a=null,b=null,running=false,fade=0,pressureNow=0,volumeNow=0,lastAmount=0;const variant=['','-foundry','-signal'][theme]||'';
 function arm(){
  if(!a){try{a=makeAudio('ambience/eden-breach'+variant+'-low.mp3');b=makeAudio('ambience/eden-breach'+variant+'-drive.mp3');for(const audio of [a,b]){audio.loop=true;audio.volume=0;audio.preload='auto';}}catch{return;}}
  if(!a||!b||running)return;running=true;fade=pressureNow=volumeNow=lastAmount=0;
  a.play()?.catch?.(()=>{});b.play()?.catch?.(()=>{});
 }
 function tick(dt,pressure,amount,enabled,muted=false){
  if(!a||!b||!running)return;
  if(muted){fade=pressureNow=volumeNow=lastAmount=0;a.volume=b.volume=0;if(!enabled&&!persistent)stop();return;}
  dt=Math.max(0,Math.min(.15,dt||0));
  const live=enabled&&amount>0;
  if(live){lastAmount=clamp(amount);pressureNow+=(clamp(pressure)-pressureNow)*(1-Math.exp(-dt*2.7));}
  fade=clamp(fade+dt*(live?1/1.45:-1/2.75));
  const gain=ease(fade)*(enabled?clamp(amount):lastAmount)*.38;
  volumeNow+=(gain-volumeNow)*(1-Math.exp(-dt*9));
  a.volume=clamp(volumeNow*(1-.38*pressureNow));
  b.volume=clamp(volumeNow*pressureNow*.81);
  if(!persistent&&!enabled&&fade===0&&volumeNow<.001)stop();
 }
 function stop(){
  running=false;fade=pressureNow=volumeNow=lastAmount=0;
  for(const audio of [a,b])if(audio){audio.volume=0;audio.pause();audio.currentTime=0;}
 }
 return {arm,tick,stop,variant};
}
host.EdenBreachCue={hit,reach,climb,cues,light,impactEnvelope,fixtureNotice,body,emergence,entranceVoice,audibleRoar,coach,scoring,soundtrack};
if(typeof module==='object'&&module.exports)module.exports=host.EdenBreachCue;
})(typeof window==='undefined'?globalThis:window);
