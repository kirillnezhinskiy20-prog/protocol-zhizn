/* One player for campaign and archive. Timeline units are seconds. */
(function(host){
'use strict';
const cuts={
 wake:['Пробуждение',25,[[.8,'medicalBrain'],[3.8,'medicalHeart'],[7,'medicalAwake'],[11,'medicalWelcome'],[16,'medicalRest']],28],
 log:['Нет ответа',14,[[.8,'player'],[6.4,'chapterGear']],22],
 archive:['Приоритет',21.5,[[.98,'archiveGeneOne'],[4.63,'archiveGeneTwo'],[8.44,'archiveGeneDenied'],[10.81,'archiveGeneAuth'],[13.6,'archiveGenePriority'],[17.1,'archiveGeneProtocol']],46],
 beyond:['По ту сторону',17,[[1.5,'otherWorldCoordinates'],[5.3,'otherWorldAtmosphere'],[10.4,'otherWorldSuit']],27],
 protocol:['Тридцать капсул',23,[[.9,'mayakEndWelcome'],[9,'mayakEndAtlas'],[16,'mayakEndIris']],52],
 signal:['Южный полюс',26,[[1.4,'mayakEndSignal'],[9,'mayakEndVectorSignal'],[18,'mayakEndComplete']],32]
};
let active=null;
function dispose(scene){
 const all=new Set();
 scene.traverse(o=>{
  if(o.skeleton)all.add(o.skeleton);
  if(o.shadow?.map)all.add(o.shadow.map);
  if(o.isInstancedMesh)all.add(o);
  if(o.geometry)all.add(o.geometry);
  for(const m of [].concat(o.material||[])){
   all.add(m);
   for(const v of Object.values(m))if(v?.isTexture&&!v.name?.startsWith('Lumen/'))all.add(v);
  }
 });
 for(const obj of all)obj.dispose?.();
}
function score(ctx,pref,id){
 if(!ctx?.createPanner)return;
 const master=ctx.createGain(),echo=ctx.createDelay(),send=ctx.createGain();
 master.gain.value=.56;master.connect(ctx.destination);
 echo.delayTime.value=id==='beyond'?.31:.173;send.gain.value=.27;
 master.connect(echo);echo.connect(send);send.connect(ctx.destination);send.connect(echo);
 const nodes=new Set();
 function note(freq,end,duration,volume,x,type='sine',attack=.015){
  const tone=ctx.createOscillator(),gain=ctx.createGain(),p=ctx.createPanner(),t=ctx.currentTime;
  tone.type=type;tone.frequency.setValueAtTime(freq,t);tone.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.00002,volume),t+attack);gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
  p.panningModel='HRTF';p.refDistance=2;p.setPosition(x,1,-2);tone.connect(gain);gain.connect(p);p.connect(master);
  nodes.add(tone);tone.onended=()=>{nodes.delete(tone);tone.disconnect();p.disconnect();gain.disconnect()};
  tone.start();tone.stop(t+duration+.01);
 }
 let beat=-1;
 const scale=['signal','beyond'].includes(id)?61.735:55;
 return {tick(t){
  const b=Math.floor(t/.69);if(b===beat)return;beat=b;
  const bass=scale*2**([0,-5,3,-2,0,7][Math.floor(b/8)%6]/12),m=pref.music??.62,f=pref.fx??.8;
  if(b%4===0){
   note(bass,bass*.987,4.9,.13*m,0,'triangle',.48);
   note(1.502*bass,1.496*bass,4.7,.079*m,-2,'sine',.72);
  }
  if(b%2===0){const a=bass*[4,6,8,9,6,8,12,9][b/2%8];note(a,a*.999,2.4,.039*m,Math.sin(b*.33)*2.7,'sine',.093)}
  if(b%8===1||b%8===2)note(111,38,.44,.16*f,0);
  if(b%8===5){const x=3*Math.cos(.4*b);for(const n of [1,2.36,3.8])note(n*138,n*121,1.87,.048*f/n,x)}
 },stop(){master.disconnect();echo.disconnect();send.disconnect();for(const n of nodes)n.stop()}};
}
function play(id,{renderer:r,owner=null,ctx,pref={},sound=true,low=false,calm=false,source,done=()=>{}}={}){
 const doc=host.document,T=host.THREE,spec=cuts[id];
 if(active||!r||!spec||!host.StoryArt||!doc?.body?.append||!r.domElement?.style)return false;
 const [title,end,lines,span]=spec,canvas=r.domElement;
 let comfort={};
 try{comfort=JSON.parse(host.localStorage.getItem('eden-accessibility-v1')||'{}')||{}}catch{}
 const external=source||host.EdenVideoTracks?.[id];
 const relay=!external&&id==='signal'&&low&&!calm;
 const state={tone:r.toneMapping,exposure:r.toneMappingExposure,shadow:r.shadowMap.enabled,auto:r.shadowMap.autoUpdate,encoding:r.outputEncoding,style:canvas.getAttribute('style')};
 const box=doc.createElement('section');box.className='eden-cut';box.setAttribute('aria-label',title);
 const create=(tag,cls)=>{let o=doc.createElement(tag);o.className=cls;box.append(o);return o};
 const veil=create('div','cut-veil'),label=create('div','cut-line'),skip=create('button','cut-skip');
 skip.type='button';skip.textContent='Пропустить  ›';label.setAttribute('aria-live','polite');
 const hidden=[...doc.querySelectorAll('#hud,#heads,#veil,#menu[open],#cityLog[open],#film[open],#voiceHud')].map(o=>[o,o.style.visibility]);
 let stage,run,cam,post,music,video,cancel=0,time=0,stamp=0,frame=0,index=0,expiry=0,closed=false,waiting=false,timer,held=true;
 const events=['keydown','keyup','click','pointerdown','pointermove','pointerup','mousedown','mouseup','touchstart','touchend','wheel'];
 function block(e){
  if(e.target===skip&&!e.type.startsWith('key'))return;
  if(e.type==='keydown'&&!e.repeat&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();finish(true);return}
  e.stopImmediatePropagation();
 }
 function visibility(){
  stamp=0;
  if(doc.hidden){host.EdenVoices?.stop();video?.pause();music?.stop();music=null}
  else if(video&&!waiting)video.play().catch(fallback);
 }
 function finish(skipped){
  if(closed)return;closed=true;active=null;clearTimeout(timer);host.cancelAnimationFrame(cancel);
  for(const type of events)host.removeEventListener(type,block,true);
  doc.removeEventListener('visibilitychange',visibility);
  host.EdenVoices?.stop();music?.stop();
  if(video){video.onerror=null;video.pause();video.removeAttribute('src');video.load()}
  box.remove();for(const [o,v] of hidden)o.style.visibility=v;
  if(state.style==null)canvas.removeAttribute('style');else canvas.setAttribute('style',state.style);
  r.toneMapping=state.tone;r.toneMappingExposure=state.exposure;r.shadowMap.enabled=state.shadow;r.shadowMap.autoUpdate=state.auto;r.outputEncoding=state.encoding;
  r.setRenderTarget(null);post?.dispose();run?.dispose?.();if(stage)dispose(stage);
  done(skipped);
 }
 function fallback(){
  if(closed||stage)return;
  if(video){video.onerror=video.onended=video.onplaying=null;video.pause();video.remove();video=null}
  clearTimeout(timer);waiting=false;stamp=0;time=0;index=0;veil.style.opacity='1';label.hidden=true;
  stage=new T.Scene();cam=new T.PerspectiveCamera(54,1,.045,460);
  try{
   run=host.StoryArt.stage(T,stage,cam,id,{low,calm,owner,comfort});
   post=host.Lumen.pipeline(T,r,low);
  }catch(e){console.error(e);finish(true)}
 }
 function draw(now){
  if(closed)return;
  cancel=host.requestAnimationFrame(draw);
  if(doc.hidden||waiting){stamp=0;return}
  try{
   const dt=stamp?Math.max(0,Math.min(.24,(now-stamp)*.001)):0;stamp=now;
   const pressed=Array.from(host.navigator?.getGamepads?.()||[]).some(p=>p?.buttons?.[0]?.pressed||p?.buttons?.[9]?.pressed);
   if(pressed&&!held){finish(true);return}held=pressed;
   time=video?video.currentTime:time+dt;
   if(!video&&time>=end){finish(false);return}
   if(!video){
    cam.aspect=host.innerWidth/Math.max(1,host.innerHeight);
    run(time*span/end);
    if(run.reflection&&(frame++%2===0))run.reflection.draw(r,stage,cam);
    post.draw(stage,cam,dt);
   }
   if((!video||relay)&&sound&&ctx?.state==='running'){music??=score(ctx,pref,id);music?.tick(time)}
   veil.style.opacity=String(Math.max(0,1-time/.64,1-((video?.duration||end)-time)/.59));
   if(time>=expiry)label.hidden=true;
   if(index<lines.length&&time>=lines[index][0]){
    const [,key]=lines[index++],line=host.EdenVoices?.lines[key];if(!line)return;
    const voice=(!video||relay)&&sound&&pref.draft!==false&&pref.voice!==0;
    label.textContent=line.speaker+'  ·  '+line.text;label.hidden=pref.subtitles===false&&(voice||!!video&&!video.muted);
    expiry=Math.min(lines[index]?.[0]??end,time+Math.max(3,line.text.length*.082+.8));
    if(voice)host.EdenVoices.play(key,pref.voice??.74).then(ok=>{if(!ok&&!closed&&lines[index-1][1]===key)label.hidden=false});
   }
  }catch(e){console.error(e);finish(true)}
 }
 active={finish};skip.onclick=()=>finish(true);doc.exitPointerLock?.();host.EdenVoices?.stop();
 for(const [o] of hidden)o.style.visibility='hidden';
 doc.body.append(box);for(const type of events)host.addEventListener(type,block,true);
 doc.addEventListener('visibilitychange',visibility);
 canvas.style.cssText+=';position:fixed;inset:0;width:100%;height:100%;z-index:2147483600;opacity:1;display:block;pointer-events:none;filter:none';
 r.shadowMap.enabled=!low&&!comfort.contactOnly;r.shadowMap.autoUpdate=true;r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.74;
 const file=external||(relay?'films/relay.mp4':'');
 if(file&&/\.(mp4|webm)(\?.*)?$/i.test(file)){
  waiting=true;video=create('video','cut-movie');video.playsInline=true;video.muted=relay||!sound;video.volume=pref.voice??.74;
  video.onended=()=>finish(false);video.onerror=fallback;video.onplaying=()=>{waiting=false;clearTimeout(timer)};
  timer=setTimeout(fallback,4500);video.src=file;video.play().catch(fallback);
 }else fallback();
 if(!closed)cancel=host.requestAnimationFrame(draw);
 return true;
}
host.EdenReel={play,cuts,get active(){return !!active},skip(){active?.finish(true)}};
})(typeof window==='undefined'?globalThis:window);
