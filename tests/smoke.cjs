const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const Three=require('../dist/vendor/three.min.js');class Render{constructor(){this.domElement={};this.shadowMap={}}setPixelRatio(ratio){this.ratio=ratio;}setSize(){}render(){}dispose(){}}
const el=()=>{let html='';return {textContent:'',style:{setProperty(){}},dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},handlers:{},value:'',children:[],focus(){},remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)},append(...elements){for(const node of elements)node.parent=this;this.children.push(...elements)},get innerHTML(){return html},set innerHTML(x){html=x;this.children=[]},getContext(){return new Proxy({},{get:(o,k)=>o[k]??((k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):k==='measureText'?()=>({width:100}):()=>{})})},appendChild(o){o.parent=this;this.children.push(o)},addEventListener(k,f){this.handlers[k]=f},getBoundingClientRect(){return {left:0,top:0,width:116,height:116}},setPointerCapture(){},hasPointerCapture(){return false}}};
let ids={};const inputEvents={};const d={documentElement:{dataset:{}},getElementById(id){return ids[id]??=el()},createElement:el,body:el(),addEventListener(n,f){inputEvents[n]=f},exitPointerLock(){}};
const muted=process.argv.includes('--mute');
let raf,storage=muted?{'eden-sound':'off','eden-controls-and-mix':JSON.stringify({subtitles:false})}:{},sounds=0;
const captionsSeen=[]; const param={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},audioObj=()=>({gain:param,frequency:param,playbackRate:param,connect(){},start(){sounds++;},stop(){}});
class Audio{constructor(){this.sampleRate=44100;this.currentTime=0;this.state='running'}createBuffer(...a){return {getChannelData:()=>new Float32Array(a[1])}}createGain(){return audioObj()}createBiquadFilter(){return audioObj()}createBufferSource(){return audioObj()}createOscillator(){return audioObj()}}
let timeOverride=null;
const ctx={atob,btoa,performance:{now:()=>timeOverride??performance.now()},THREE:{...Three,WebGLRenderer:Render},console,document:d,innerWidth:844,innerHeight:390,devicePixelRatio:2,navigator:{},window:{THREE:Three,AudioContext:Audio,document:d},matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},addEventListener(){},setTimeout(){},clearTimeout(){},requestAnimationFrame:f=>raf=f};
ctx.window.localStorage=ctx.localStorage;
const scriptFile=n=>require('node:path').join(__dirname,'../dist',n);
let voices=[];ctx.window.EdenVoices={lines:Object.fromEntries(['medicalBrain','medicalHeart','medicalAwake','medicalWelcome','medicalOrientation','breachFound','breachUnknown','chapterGear','breachClear','player','wakeup','light','capsuleAlarm','labCold','lightResult','filter','airlock','beacon','shift','signal','ending','crewStatic'].map(x=>[x,{text:x,speaker:'QA'}])),play(x){voices.push(x)},stop(){}};
for(const f of ['protocol-art.js','portal-console-input.js','mission-journal.js','eden-world-state.js','eden-instruments.js','eden-optics.js','eden-casting.js','eden-machining.js','eden-light-02.js','art/eden-r2/pressure-materials.js','tissue-lab.js','breach-cue.js','chapter-one.js','cell-lab.js','medical-set.js','prologue-intro.js','movement-guide.js','context-actions.js','prologue-objectives.js','player-navigation.js','story-mode.js','context-help.js','visual-cues.js','intruder-behavior.js','viewmodel-motion.js','ship-finish.js','checkpoints.js','screen-motion.js','art.js','props.js','journal-tap.js','cinematic.js','realism.js','creatures.js','performance.js','street.js','equipment.js','wake-art.js','lunar-window.js','recovery.js','suit-menu.js','pet-case.js','pet-choreography.js','pet-jordan-motion.js','pet-gait.js','pet-pixel.js','pet-models.js','pet-preview.js','pet-companion.js','player-navigation.js','pet-state.js','pet-audio.js','pet-menu.js','player-motion.js','plant-lab-art.js','eden-transit.js','eden-breach.js','airlock-art.js','courtyard-art.js','annex-art.js'])vm.runInNewContext(fs.readFileSync(scriptFile(f),'utf8'),ctx);
ctx.window.EdenMachining=ctx.EdenMachining;
const html=fs.readFileSync(require('node:path').join(__dirname,'../dist/index.html'),'utf8');
assert(html.includes('2089'));assert(!html.includes('2009'));
const build=html.match(/<meta name="eden-release" content="([1-9]\d*)">/)?.[1];
assert(build&&html.includes('id="menuBuild" hidden')&&html.includes('id="journalBuild" class="journalBuild" hidden'));
d.querySelector=selector=>selector==='meta[name="eden-release"]'?{content:build}:null;
let src=html.split('<script>')[1].split('</script>')[0].replace('})();', 'Object.assign(globalThis,{inspect:()=>({camera,renderer,wake,hasSample,bioDone,analyzed,reactor,enemies,won,credits,clock,move,stage,phase,relay,chargeReady,interactives,yaw,walletClaims,shieldKit,lensChem,lensBio,streetSet,rig,altRig,surfaceGreenhouse,recovery,medicalKit,cellComplete,cellPanel,chapterProtocol,lockerOpened,chapterLocker,crewSnapshot,kitOpen,seenPod,waking,wakeSequence,dressFor,suitWorn,journalTap,portalState,portalCharge,earthArrived,earthRead,legacyEden,transit,breachState,breachEnemy,breachArt,petCompanion,tissueComplete,tissuePanel,breachPanel,breachShake,wakeArt,knifeFound,firstTissue,knifePickup,weapon,lastGameRender,observingFrames}),launchLegacyIntroTest:()=>start(false,true),openLab,applyContext,gameButtons,getAnchor,petAudioDeviceTest:()=>{const storeFx=controlConfig.fx,storeSound=$("sound").checked;try{$("sound").checked=true;controlConfig.fx=0;return [!!getSound(),!!getSound(true)];}finally{$("sound").checked=storeSound;controlConfig.fx=storeFx;}},tapAt,hideTap,contextCandidate,showTap,step,pass,isVisible,turn,activeGoal,drawWaypoint,activeWaypoint,waypointReading,reloadForTest:()=>{paused=false;started=false;start(true);clock.getDelta=()=>.04;},headForTest:()=>{yaw=pitch=0;camera.rotation.set(0,0,0,"YXZ");},legacyEntryForTest:()=>{legacyEden=true;earthArrived=earthRead=false;portalState=portalCharge=0;wake=3;configureTransit();camera.position.set(0,1.7,23);}});})();');
vm.runInNewContext(src,ctx);
assert.equal(ids.menuBuild.textContent,'Сборка №'+build);
assert.equal(ids.menuBuild.hidden,false);
ids.start.onclick();assert.equal(voices.length,0,'dialogue is time-cued, not played before waking');assert.equal(ids.skipWake.hidden,false);ids.skipWake.onclick();assert.equal(ids.skipWake.hidden,true);ids.pauseBtn.onclick();ids.draftVoice.checked=true;ids.draftVoice.oninput();ids.start.onclick();ids.skipWake.onclick();ids.controlsMode.value='touch';ids.controlsMode.onchange();assert.equal(ids.hud.style.display,'block');let st=ctx.inspect();st.clock.getDelta=()=>.04;
function heard(key){
 if(!muted)return voices.includes(key);
 const text=ids.voiceHud.children.at(-1)?.textContent;
 if(ids.voiceHud.style.display==='block'&&text)captionsSeen.push(text);
 return captionsSeen.includes(key);
}
const e=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,preventDefault(){}});
assert.equal(ctx.activeWaypoint()[2],'Стойка костюмов');
assert.match(ids.objectiveText.textContent,/Подойти к стойке костюмов/);
const route010=ctx.waypointReading(ctx.activeWaypoint());
assert(route010.path.length&&route010.meters!==null,'the initial route around the capsule is marked');
let origin010=[st.camera.position.x,st.camera.position.z];
for(const end of route010.path){
 for(let f=.05;f<=1;f+=.05)assert(ctx.pass(origin010[0]+(end[0]-origin010[0])*f,origin010[1]+(end[1]-origin010[1])*f,.34),'marker stays inside walkable geometry');
 origin010=end;
}
assert.equal(ctx.waypointReading([0,24,'Закрытая лаборатория']).meters,null,'closed bulkhead has no through-wall route');
ids.routeGuide.checked=false;ids.routeGuide.onchange();assert(ids.wayArrow.hidden);
ids.routeGuide.checked=true;ids.routeGuide.onchange();

// Run the actual settings handlers using the same game initialization and mock GPU as smoke.
if(process.argv.includes('--graphics-only')){
 ids.quality.value='medium';ids.quality.onchange();
 ids.adaptiveGraphics.checked=false;ids.adaptiveGraphics.onchange();
 const renderer=ctx.inspect().renderer, full=renderer.ratio;
 assert(full>0,'renderer has a physical pixel ratio');
 ids.scenePct.value='65';ids.scenePct.onchange();
 assert(Math.abs(renderer.ratio-full*.65)<1e-8,'3D resolution decreases independently of controls');
 ids.scenePct.value='100';ids.scenePct.onchange();
 assert(Math.abs(renderer.ratio-full)<1e-8,'3D resolution returns to original');
 ids.typePct.value='120';ids.typePct.onchange();
 ids.hudContrast.checked=true;ids.hudContrast.onchange();
 assert.equal(ids.typePctValue.textContent,'120%');
 assert.equal(d.documentElement.dataset.edenContrast,'true');
 ids.contactOnly.checked=true;ids.contactOnly.onchange();
 assert.equal(renderer.shadowMap.enabled,false);
 ids.lessDust.checked=true;ids.lessDust.onchange();
 ids.simpleMirror.checked=true;ids.simpleMirror.onchange();
 assert.match(ids.edenGraphicsDetail.textContent,/Упрощённые отражения/);
 const prefs=JSON.parse(storage['eden-accessibility-v1']);
 for(const k of ['hudContrast','contactOnly','lessDust','simpleMirror'])assert.equal(prefs[k],true,k+' persists');
 assert.equal(prefs.scenePct,100);assert.equal(prefs.typePct,120);
 console.log('PASS graphics resolution, HUD contrast and size, effect limits and persistent settings.');
 process.exit(0);
}

if(process.argv.includes('--crouch')){
 const camera=ctx.inspect().camera,startHeight=camera.position.y;
 let time=2000;
 ids.crouchBtn.onclick();
 for(let i=0;i<20;i++)raf(time+=40);
 assert.equal(ids.crouchBtn.attrs['aria-pressed'],'true','touch toggles crouch');
 assert(camera.position.y<startHeight-.4&&camera.position.y>1.10,'viewpoint lowers smoothly');
 assert(!ids.jumpBtn.onclick(),'jump does not start while crouched');
 inputEvents.keydown({code:'KeyC',repeat:false});
 for(let i=0;i<20;i++)raf(time+=40);
 assert.equal(ids.crouchBtn.attrs['aria-pressed'],'false','keyboard toggles standing');
 assert(Math.abs(camera.position.y-1.7)<.03,'viewpoint returns to standing height');
 if(process.argv.includes('--crouch-only')){console.log('PASS mobile crouch, keyboard recovery, height and jump gating');process.exit(0);}
}
if(process.argv.includes('--pet-case')){
 assert.deepEqual(Array.from(ctx.petAudioDeviceTest()),[false,true],'pet sound remains available at zero effects volume');
 const {TITLE,POSE}=ctx.window.EdenPetCase;
 const fixture=st.interactives.find(o=>o.name===TITLE);
 assert(fixture,'the case is registered as a real world interaction');
 assert.equal(fixture.mesh.parent.isScene,true);
 assert.equal(fixture.mesh.position.x,POSE.x);
 assert.equal(ctx.pass(POSE.x,POSE.z),false,'the case has a physical footprint');
 assert(ctx.pass(POSE.x-.61,POSE.z-.95),'corridor in front of the case stays walkable');
 assert(ctx.pass(POSE.x-.61,POSE.z-1.6),'there is space between the case and the next aisle');
 assert(ctx.pass(POSE.x-.38,POSE.z-2.4),'the aisle connects back toward the suit');
 const previous=st.camera.position.clone(),previousRotation=st.camera.quaternion.clone();
 st.camera.position.set(POSE.x-.61,1.7,POSE.z-1.55);
 st.camera.lookAt(ctx.getAnchor(fixture));
 assert(ctx.isVisible(fixture),'the case can be seen from the adjacent aisle');
 assert.equal(ctx.contextCandidate()?.o,fixture,'looking at the case selects it over neighbouring objects');
 assert(ctx.applyContext(fixture),'the ordinary interaction starts opening the case');
 assert(ctx.inspect().journalTap.active,'the reach precedes the menu');
 inputEvents.keydown({code:'Escape',repeat:false});
 assert(!ctx.inspect().journalTap.active,'escape cancels the reach, leaving the game playable');
 assert(st.camera.position.distanceTo(new Three.Vector3(POSE.x-.61,1.7,POSE.z-1.55))<.001);
 assert(ctx.applyContext(fixture),'can interact again after cancellation');
 for(let i=0;i<9;i++)raf();
 assert(fixture.mesh.getObjectByName('eden-pr01-pet-case-lid').rotation.x===0,'lid waits before hand contact');
 for(let i=0;i<16;i++)raf();
 assert.match(ids.labtitle.textContent,/ПИТОМЦЫ/);
 assert(fixture.mesh.getObjectByName('eden-pr01-pet-case-lid').rotation.x<-.8,'lid opens in world');
 const panels=ids.labbody.children;const panel=panels.find(n=>n.className==='esm epm');assert(panel,'pet case opens a full selection menu');
 assert.equal(panel.children[0].children[1].dataset.preview,'rendered','real model preview enters render pipeline');
 const button=i=>({buttons:Array.from({length:17},(_,n)=>({pressed:n===i}))});
 ctx.gameButtons(button(15));ctx.gameButtons(button(-1));
 ctx.gameButtons(button(1));ctx.gameButtons(button(-1));
 assert.equal(storage['eden-pet-choice-1'],undefined,'gamepad cancel leaves choice intact');
 assert(ctx.applyContext(fixture));
 for(let i=0;i<26;i++)raf();
 ctx.gameButtons(button(15));ctx.gameButtons(button(-1));ctx.gameButtons(button(0));ctx.gameButtons(button(-1));
 assert.equal(JSON.parse(storage['eden-pet-choice-1']).selected,'chico','gamepad confirms the next choice');
 for(let i=0;i<14;i++)raf();
 assert.equal(ctx.inspect().petCompanion.root.name,'companion-chico');
 assert(fixture.mesh.getObjectByName('eden-pr01-pet-case-lid').rotation.x>-.02,'lid closes when backing out');
 const unaffected=()=>Object.fromEntries(Object.entries(storage).filter(([k])=>k!=='eden-pet-choice-1'));
 const beforeChange=unaffected(),chico=ctx.inspect().petCompanion.root;
 assert(ctx.applyContext(fixture));for(let i=0;i<26;i++)raf();
 ctx.gameButtons(button(15));ctx.gameButtons(button(-1));
 ctx.gameButtons(button(0));ctx.gameButtons(button(-1));
 for(let i=0;i<14;i++)raf();
 assert.equal(ctx.inspect().petCompanion.root.name,'companion-rabbit','reopening lets the player switch again');
 assert.equal(chico.parent,null,'old companion removed from world');
 assert.deepEqual(unaffected(),beforeChange,'switch does not change inventory, checkpoints or settings');
 st.camera.position.copy(previous);st.camera.quaternion.copy(previousRotation);
 ctx.inspect().petCompanion.dispose();delete storage['eden-pet-choice-1'];
 console.log('PASS Eden case, rendered preview pipeline, gamepad cancel/confirm and spawning the chosen companion');
 if(process.argv.includes('--pet-case-only'))process.exit(0);
}
const tutorialStart=st.camera.position.clone(), introLight=st.recovery.root.getObjectByName('eden-calm-rack-lamp');
raf(); assert(introLight.intensity>0&&!introLight.castShadow);
const [rackX,rackZ]=st.recovery.position;
st.camera.position.set(rackX,1.7,rackZ-1.6);raf();st.camera.position.copy(tutorialStart);
assert.equal(ctx.activeWaypoint()[2],'Бортовой журнал');
assert.match(ids.objectiveText.textContent,/Прочитать бортовой журнал/);
assert(Number.isFinite(ctx.waypointReading(ctx.activeWaypoint()).angle));assert.notEqual(ctx.waypointReading(ctx.activeWaypoint()).meters,null,'reachable terminal shows a measured route');const before=st.camera.position.clone(),t=ids.stick.handlers,l=ids.look.handlers;
ids.controlsMode.value='desktop';ids.controlsMode.onchange();const desktopBefore=st.camera.position.clone(),oldYaw=ctx.inspect().yaw;
d.pointerLockElement=st.renderer.domElement;inputEvents.pointerlockchange();inputEvents.keydown({code:'KeyW'});
inputEvents.mousemove({movementX:110,movementY:8});raf();
assert(st.camera.position.distanceTo(desktopBefore)>.04&&ctx.inspect().yaw!==oldYaw,'keyboard and captured mouse move simultaneously');
d.pointerLockElement=null;inputEvents.pointerlockchange();
const released=st.camera.position.clone();raf();
assert(Math.hypot(released.x-st.camera.position.x,released.z-st.camera.position.z)<1e-8,'losing mouse capture clears held movement');
st.camera.position.copy(desktopBefore);ctx.headForTest();ids.controlsMode.value='touch';ids.controlsMode.onchange();
const pad={connected:true,index:0,id:'XR Test',axes:[.5,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
ctx.navigator.getGamepads=()=>[pad];let padOrigin=st.camera.position.clone();raf();assert(st.camera.position.x>padOrigin.x,'controller moves player');
ids.padLayout.value='lefty';ids.padLayout.onchange();padOrigin=st.camera.position.clone();raf();assert(Math.hypot(st.camera.position.x-padOrigin.x,st.camera.position.z-padOrigin.z)<.0001,'lefty scheme swaps stick roles');
ids.padLayout.value='standard';ids.padLayout.onchange();ctx.navigator.getGamepads=()=>[];st.camera.position.copy(before);ctx.turn(ctx.inspect().yaw,0);

t.pointerdown(e(1,58,18));raf();const walking=before.z-st.camera.position.z;assert(walking>0);ids.sprintBtn.onclick();const runStart=st.camera.position.z;raf();assert(runStart-st.camera.position.z>walking*1.35);ids.sprintBtn.onclick();
l.pointerdown(e(2,400,80));l.pointermove(e(2,400-9-Math.PI/2/.006,80));const turned=st.camera.position.clone();raf();assert(st.camera.position.x<turned.x);assert(Math.abs(st.camera.position.z-turned.z)<.001);t.pointermove(e(1,100,58));let pos=st.camera.position.clone();raf();assert(st.camera.position.z<pos.z);
for(let f=0;f<11;f++)raf();assert(muted?sounds===0:sounds>0,'footstep respects the sound setting');
t.lostpointercapture(e(1,100,58));l.pointercancel(e(2,100,80));pos=st.camera.position.clone();raf();assert(Math.hypot(st.camera.position.x-pos.x,st.camera.position.z-pos.z)<.001);
function go(x,z,title){
 const it=ctx.inspect().interactives.find(o=>Math.abs(o.mesh.position.x-x)<.001&&Math.abs(o.mesh.position.z-z)<.001);
 const c=ctx.inspect().camera.position, a=[Math.round(c.x*2),Math.round(c.z*2)],q=[a],seen=new Set([a.join(',')]);let at;
 for(let i=0;i<q.length;i++){const [gx,gz]=q[i];if(Math.hypot(gx/2-x,gz/2-z)<(z>12?1.62:1.02)){c.set(gx/2,1.7,gz/2);if(!it||ctx.isVisible(it)){at=[gx,gz];break}}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const pt=[gx+dx,gz+dz],key=pt.join(',');if(!seen.has(key)&&ctx.pass(pt[0]/2,pt[1]/2,.34)){seen.add(key);q.push(pt)}}}
 assert(at,'Route unavailable: '+title+' from '+a);
 c.set(at[0]/2,1.7,at[1]/2);if(it)ctx.inspect().camera.lookAt(ctx.getAnchor(it));ids.visorBoot.hidden=true;ids.use.onclick();if(ctx.inspect().journalTap?.active){ctx.inspect().clock.getDelta=()=>.04;for(let i=0;i<21;i++)raf();}assert(ids.labtitle.textContent.includes(title),ids.labtitle.textContent+' instead of '+title)
}
function labControls189(){return ids.labbody.children.flatMap(b=>b.className==='benchActions'?b.children:[b]);}
function choose(text){const b=labControls189().find(b=>b.textContent?.includes(text));assert(b,text);if(b.onclick)b.onclick();else b.handlers.click({detail:0});}
const close=()=>ids.closeLab.onclick();
// Replay from settings, use existing touch controls, skip and resume without resetting progress.
ids.pauseBtn.onclick();ids.replayMoveCoach.onclick();ids.resume.onclick();
assert(!ids.moveCoach.hidden&&ids.hud.dataset.touchCoach==='move');
const startCoach=ctx.inspect().camera.position.clone();ctx.headForTest();
t.pointerdown(e(700,20,58));for(let i=0;i<6;i++)raf();t.pointerup(e(700,20,58));
assert.equal(ids.hud.dataset.touchCoach,'look','movement, not just joystick press, advances the lesson');
l.pointerdown(e(701,400,80));l.pointermove(e(701,350,80));l.pointerup(e(701,350,80));
assert.equal(ids.hud.dataset.touchCoach,'run');ctx.headForTest();ctx.inspect().camera.position.set(-2.2,1.7,32.2);
ids.sprintBtn.onclick();raf();assert.equal(ids.hud.dataset.touchCoach,'run','sprint toggle alone does not count');
t.pointerdown(e(702,58,18));for(let i=0;i<8;i++)raf();t.pointerup(e(702,58,18));
assert.equal(ids.hud.dataset.touchCoach,'jump');
ids.jumpBtn.onclick();assert(ids.moveCoach.hidden);assert.equal(storage['eden-movement-guide-v1'],'complete');
ids.pauseBtn.onclick();ids.replayMoveCoach.onclick();ids.resume.onclick();
assert(!ids.moveCoach.hidden);ids.skipMoveCoach.onclick();assert(ids.moveCoach.hidden);assert.equal(storage['eden-movement-guide-v1'],'skipped');
ids.sprintBtn.onclick();ctx.inspect().camera.position.copy(startCoach);ctx.headForTest();
// A framed, visible target has a verb, one marker, and no sound before activation.
{
 const q=ctx.inspect(),cam=q.camera,beforeContext=cam.quaternion.clone();
 const journal=q.interactives.find(o=>o.name==='БОРТОВОЙ ЖУРНАЛ');
 cam.lookAt(ctx.getAnchor(journal));const pre=sounds;ctx.showTap();
 assert.equal(ctx.contextCandidate().o,journal);assert.equal(ids.tapTarget.textContent,'Открыть бортовой журнал');
 assert(!ids.interactFocus.hidden&&q.camera.parent.getObjectByName('eden-context-object-light').intensity>0);
 assert.equal(sounds,pre,'focusing an object never plays confirmation');
 cam.rotateY(Math.PI);assert.equal(ctx.contextCandidate(),null);ids.tapTarget.onclick();
 assert.equal(sounds,pre,'stale target does not activate');assert(ids.interactFocus.hidden);
 cam.quaternion.copy(beforeContext);
}
// EVA help can be opened manually, waits for subtitles, and escalates only on request.
ids.evaHelpAuto.checked=false;ids.evaHelpAuto.onchange();
ids.chapterCard.style.display='none';ids.voiceHud.style.display='block';
ids.evaHelpAsk.onclick();for(let i=0;i<7;i++)raf();
assert(ids.evaHelpPanel.hidden,'EVA never competes with an active story line');
ids.voiceHud.style.display='none';for(let i=0;i<6;i++)raf();
assert(!ids.evaHelpPanel.hidden&&!ids.evaHelpMore.hidden);
assert.match(ids.evaHelpText.textContent,/Подсказать/);
ids.evaHelpMore.onclick();for(let i=0;i<6;i++)raf();
assert.match(ids.evaHelpText.textContent,/Бортовой журнал/);
assert(ids.evaHelpMore.hidden,'precise help replaces the brief card');
ids.evaHelpClose.onclick();for(let i=0;i<6;i++)raf();
assert(ids.evaHelpPanel.hidden);
ids.evaHelpAuto.checked=true;ids.evaHelpAuto.onchange();
assert(!ctx.pass(0,25));
assert(!voices.includes('player'),'manual skip does not play an unrelated hero line');
const o=ctx.inspect().interactives.find(o=>o.name==='БОРТОВОЙ ЖУРНАЛ'), cam0=ctx.inspect().camera;cam0.position.set(0,1.7,32);cam0.rotation.set(0,0,0);cam0.updateMatrixWorld(true);
const anchor=ctx.getAnchor(o).project(cam0), px=(anchor.x+1)*844/2, py=(1-anchor.y)*390/2;
assert.equal(ctx.tapAt(6,6),false);
const oldY=ctx.inspect().yaw;
l.pointerdown(e(31,px,py));l.pointermove(e(31,px+2,py+1));l.pointerup(e(31,px+2,py+1));
assert.equal(ctx.inspect().yaw,oldY,'Small tap jitter should not rotate');
assert(ctx.inspect().journalTap.active,'touch on the 3D journal starts the same reach prelude');
const viewBeforeArm=cam0.position.clone();
const feedback=o.mesh.getObjectByName('eden-journal-contact-feedback');
const opticalCover=o.mesh.getObjectByName('eden-journal-optical-cover');
assert(opticalCover&&opticalCover.material.transparent&&!opticalCover.material.depthWrite);
assert.equal(opticalCover.position.z,.072,'coating stays in front of panel and behind contact feedback');
const scanner=o.mesh.getObjectByName('eden-journal-scanner');
const journalWave=o.mesh.getObjectByName('eden-journal-waveform');
assert(journalWave.geometry.parameters.width>.9,'diagnostic movement reaches most of the terminal face');
assert.equal(journalWave.material.uniforms.angle,scanner.material.uniforms.angle,'diagnostic strip and scanner use one clock');
assert.equal(journalWave.material.uniforms.tap,scanner.material.uniforms.tap,'both respond to physical contact');
o.mesh.userData.journalFX.tick(1000,cam0,false);const firstAngle=scanner.material.uniforms.angle.value;
o.mesh.userData.journalFX.tick(2000,cam0,false);assert.notEqual(firstAngle,scanner.material.uniforms.angle.value);
o.mesh.userData.journalFX.tick(3000,cam0,true);assert.equal(scanner.material.uniforms.angle.value,.43);

for(let i=0;i<11;i++)raf();
assert(feedback.visible&&feedback.material.opacity>0&&ctx.inspect().journalTap.active);
assert(scanner.material.uniforms.tap.value>0,'touch changes the physical scanner tint');
assert(!voices.includes('wakeup'),'modal and voice wait until contact is visible');
for(let i=0;i<11;i++)raf();
assert(!feedback.visible&&!ctx.inspect().journalTap.active);
assert(cam0.position.distanceTo(viewBeforeArm)<.00001,'camera returns without moving the saved player position');

assert(ids.labtitle.textContent.includes('БОРТОВОЙ'));assert(heard('wakeup'));
assert.equal(ids.journalBuild.hidden,false);assert.equal(ids.journalBuild.textContent,ids.menuBuild.textContent);
assert.equal(ctx.activeGoal().id,'power');
choose('Включить питание');assert.equal(ctx.inspect().wake,1);
assert.match(ids.objectiveText.textContent,/Пройти медосмотр/);
assert(ctx.waypointReading([0,24,'Открытая лаборатория']).path.length,'open bulkhead routes through the real entrance');
assert.equal(ctx.activeWaypoint()[2],'Медицинский анализатор');
ctx.openLab('suit');assert.match(ids.labtitle.textContent,/ДОПУСК К КОСТЮМУ/);assert.equal(ids.journalBuild.hidden,true);close();
go(2.72,34.15,'ДИАГНОСТИКА');assert(ctx.inspect().cellPanel&&!ctx.inspect().cellComplete);
for(const structure of ['membrane','cytoplasm','nucleus','mitochondria'])assert(ctx.inspect().cellPanel.pick(structure));
assert(ctx.inspect().cellComplete);close();
// Walk into each berth and worktable from its actual open approach.
for(const [x,z,fromX,fromZ] of [[-5.35,30.4,-3.7,30.4],[5.10,31.8,3.35,31.8],
 [-5.35,33.02,-3.7,33.02],[5.1,34.46,3.45,34.46],
 [-4.9,21.9,-4.9,23.2],[4.9,21.9,4.9,24],[-5.4,20,-3.2,20],
 [-7.23,23.76,-6.12,23.76],[7.23,23.82,6.12,23.82]]){
 assert(ctx.pass(fromX,fromZ,.34),'open approach '+x+','+z);
 const p={x:fromX,z:fromZ,y:2.4};
 for(let i=0;i<35;i++)ctx.step(p,Math.sign(x-fromX)*.12,Math.sign(z-fromZ)*.12,.34);
 assert(Math.hypot(p.x-x,p.z-z)>.67,'fixture blocks movement at jump height '+x+','+z);
 assert(!ctx.pass(x,z,.34),'fixture footprint '+x+','+z);
}
assert([27,26,25,24,23,22,21,20,19.5].every(z=>ctx.pass(0,z,.34))&&!ctx.pass(0,17,.34),'orbital route runs through the two rooms only');
go(-5.05,24.60,'03:16 · ЭВА');close();

const shippedPlantRoom=ctx.inspect().camera.parent.getObjectByName('eden-room02-lab');
const part110=n=>shippedPlantRoom.getObjectByName('lab02-'+n);
assert.equal(ctx.activeWaypoint()[2],'Стойка с костюмом');
go(-4.9,21.9,'ДОСТУП ЗАКРЫТ');assert(heard('labCold'));assert.equal(ctx.inspect().wake,1);
assert.equal(ids.labbody.children.length,0,'cold entry has no start controls and does not change progress');close();
const earlyRack=ctx.inspect().interactives.find(s=>s.name==='СТОЙКА С КОСТЮМОМ');
go(earlyRack.mesh.position.x,earlyRack.mesh.position.z,'КОСТЮМ');
const earlyWear=ids.labbody.children.flatMap(function children(o){return [o,...o.children.flatMap(children)];}).find(o=>o.className==='esm-wear');
earlyWear.onclick();
for(let i=0;i<Math.ceil((ctx.window.EdenRecovery.dressingSeconds+.10)/.04);i++)raf();
assert(ctx.inspect().suitWorn&&JSON.parse(storage['eden-checkpoint-2089']).suitWorn);

const blades110=part110('leaf-blades');
assert(blades110.isInstancedMesh&&blades110.count>36&&blades110.geometry.index.count>60&&blades110.material.map);
assert(part110('trial-glass').position.z>21.9&&!part110('trial-glass').material.depthWrite,'the transparent test samples sit on the interactive bench');
const frames=n=>{for(let i=0;i<n;i++)raf();};
go(-4.9,21.9,'РАСТЕНИЯ');
const darkLever=part110('lamp-switch-1'),dayLever=part110('lamp-switch-0');
assert.equal(labControls189().find(b=>b.textContent.includes('Включить лампу')).parent.dataset.side,'left');
assert.equal(labControls189().find(b=>b.textContent.includes('Выключить лампу')).parent.dataset.side,'right');
const darkWas=darkLever.rotation.x;choose('Выключить лампу');frames(10);
assert(part110('grip-glove').visible&&darkLever.rotation.x===darkWas,'hand reaches for the physical lamp rocker before toggling');
frames(22);assert.notEqual(darkLever.rotation.x,darkWas);
choose('Сделать замер в темноте');frames(12);assert(part110('oxygen-sweep').visible);
frames(25);assert.equal(part110('oxygen-screen').userData.samples.dark,7.8);
const onWas=dayLever.rotation.x;choose('Включить лампу');frames(32);
assert.notEqual(dayLever.rotation.x,onWas);assert(part110('grow-diffuser').visible);assert.equal(part110('oxygen-screen').userData.samples.light,null);
choose('Сделать замер на свету');frames(36);choose('На свету · записать');
frames(28);assert(part110('field-notebook').visible&&part110('pen-stroke').geometry.drawRange.count>0);
assert(part110('suit-bracer').visible&&part110('suit-elbow').visible,'writing uses the same armored forearm');
assert.equal(ctx.inspect().wake,1,'nothing is written until the pen stroke is complete');
frames(30);assert(heard('lightResult')&&!part110('field-notebook').visible);
raf();assert.equal(part110('oxygen-screen').userData.reading,'8,9   /   7,8');
go(4.9,21.9,'СМЕСИ');const benchCam=ctx.inspect().camera.position.clone();
assert(ids.labbody.innerHTML.includes('Перелейте воду в смесь.'),'taking the flask directly advances the lab action');
assert.match(ids.objectiveText.textContent,/Перелить воду/);
assert.deepEqual(labControls189().map(b=>b.textContent),['Перелить в смесь','Наклонить без перелива','Поставить колбу']);
frames(21);assert(part110('water-flask').position.y>1.45);
// The old generic dialog budget rendered only every fourth 60 Hz frame.
const fakeStart=performance.now();
timeOverride=fakeStart;
raf();const idleDraws=new Set();
for(let i=0;i<8;i++){timeOverride+=16;raf();idleDraws.add(ctx.inspect().lastGameRender);}
assert(idleDraws.size<=3&&!ctx.inspect().observingFrames,'idle panel is throttled and does not skew the adaptive monitor');
choose('Перелить в смесь');
for(let i=0;i<8;i++){
 timeOverride+=16;raf();
 assert.equal(ctx.inspect().lastGameRender,timeOverride,'each active pour frame renders');
 assert(ctx.inspect().observingFrames,'adaptive graphics samples the active pour');
}
timeOverride=null;frames(24);
assert(part110('pour-jet-1').visible&&part110('water-flask').rotation.z>1&&part110('unfiltered-mixture').children[0].scale.y>.176);
assert(part110('pour-jet-1').scale.x>0&&part110('pour-jet-3').scale.x<part110('pour-jet-0').scale.x,'stream narrows smoothly between source and destination');
assert(part110('filter-vessel').position.y<1.10,'during dilution the receiving vessel stays on the bench');
assert(part110('grip-glove').visible,'the reaching hand tracks the flask');
const bracer134=part110('suit-bracer'),arm134=part110('suit-forearm'),elbow134=part110('suit-upper-arm');
assert(bracer134.visible&&arm134.visible&&elbow134.visible,'both sleeves and armored bracer reach the flask');
assert(arm134.geometry.type==='LatheGeometry','forearm has a tapered pressure-suit shape');
assert(bracer134.userData.palette&&arm134.position.distanceTo(elbow134.position)>.18);
assert.equal(part110('suit-forearm-plate').material.color.getHex(),ctx.inspect().recovery.appearance.color.getHex(),'visible armor follows the selected suit');

const water112=part110('gravity-water');
assert(water112.visible&&water112.parent===part110('water-flask'),'the fluid follows the moving glass');
const wet112=water112.userData.surface;
assert(wet112.angle>1&&wet112.vertices>wet112.sideCount);
const wetBuf=water112.geometry.attributes.position,waterAngle=wet112.angle;
for(let i=wet112.sideCount;i<wet112.vertices;i++){
 const y=wetBuf.getX(i)*Math.sin(waterAngle)+wetBuf.getY(i)*Math.cos(waterAngle);
 assert(Math.abs(y-wet112.level)<2e-6,'liquid top aligns with simulated gravity rather than the tilted vessel');
}
assert.equal(part110('filter-screen').userData.reading,'ПЕРЕЛИВ');
frames(48);
assert(!part110('pour-jet-1').visible&&part110('diluted-level').visible&&!part110('water-flask').visible);
choose('через фильтр');frames(44);assert(part110('pour-jet-1').visible&&part110('filtered-water').visible);
assert.equal(part110('mixture-graduations').parent,part110('filter-vessel'),'marks actually tilt with the source beaker');
assert.equal(part110('receiver-graduations').parent.name,'eden-room02-lab','receiver marks stay with the stationary beaker');
assert.equal(part110('chemistry-pip-1').material.color.getHex(),ctx.window.EdenPlantLab.indicatorProfile(ids.quality.value,'active')[0],'filtration lamp signals real progress');
assert(part110('filter-vessel').position.y>1.7);assert(part110('gravity-mixture').visible&&part110('gravity-mixture').userData.surface.angle<-.9);
frames(46);choose('Только вода');assert.equal(ctx.inspect().wake,2);assert(ids.labbody.children.some(b=>b.className==='labHint'));choose('Есть соль · записать');frames(28);assert(part110('field-notebook').visible);frames(29);
assert(benchCam.distanceTo(ctx.inspect().camera.position)<.001,'bench view does not teleport the player');
raf();assert(part110('filtered-water').visible&&part110('filter-residue').visible);ids.studyBtn.onclick();assert(ids.labtitle.textContent.includes('ПОЛЕВОЙ'));assert(ids.labbody.innerHTML.includes('Записей из миссий: 2 из 10'));close();
{
 const slotBefore=storage['eden-checkpoint-2089'],prevBackup=storage['eden-checkpoint-2089.previous'];
 ids.storyMode.value='story';ids.storyMode.onchange();assert.equal(storage['eden-story-mode-v1'],'story');
 assert.equal(ctx.window.EdenStoryMode.hurt(9),5);
 go(-4.9,21.9,'БИОЛОГИЯ');
 choose('Повторить опыт');assert.match(ids.labtitle.textContent,/ПОВТОР/);assert.match(ids.labbody.innerHTML,/Свет —/);
 choose('Включить лампу');frames(32);choose('Сделать замер на свету');frames(32);
 choose('Выключить лампу');frames(32);choose('Сделать замер в темноте');frames(32);
 choose('На свету · записать');frames(57);
 assert.match(ids.labbody.innerHTML,/Сохранение не изменилось/);assert.equal(ctx.inspect().wake,3);
 close();
 go(4.9,21.9,'ХИМИЯ');choose('Повторить опыт');assert.match(ids.labtitle.textContent,/ПОВТОР/);
 choose('Взять колбу');choose('Перелить в смесь');frames(83);choose('через фильтр');frames(93);
 choose('Только вода');assert(!ids.labbody.innerHTML.includes('Сохранение не изменилось'));
 choose('Есть соль · записать');frames(57);assert.match(ids.labbody.innerHTML,/Сохранение не изменилось/);close();
 go(4.9,21.9,'ХИМИЯ');choose('Повторить опыт');choose('Взять колбу');choose('Перелить в смесь');frames(25);close();frames(70);
 assert.equal(storage['eden-checkpoint-2089'],slotBefore,'replay never writes a checkpoint');
 assert.equal(storage['eden-checkpoint-2089.previous'],prevBackup,'replay never replaces previous backup');
 assert.equal(ctx.inspect().wake,3);assert.equal(ctx.activeWaypoint()[2],'Аварийный шкаф');
 console.log('PASS Story option, genuine biology/chemistry replay, exit mid-pour, byte-identical slot and next mission');
}
const pickup111=ctx.inspect().interactives.find(o=>o.name==='СТАРТОВЫЙ ИЗЛУЧАТЕЛЬ').mesh;
const emitter111=pickup111.getObjectByName('eden-prologue-fictional-emitter');
assert(emitter111&&emitter111.getObjectByName('eden-active-plasma-lens'),'pickup uses the same detailed optical housing as the handheld model');
assert(!ctx.window.EdenProps.create('ИМПУЛЬСНЫЙ ИЗЛУЧАТЕЛЬ',Three).getObjectByName(emitter111.name),'later emitter stays unchanged');
const route=ctx.window.EdenTransit;
assert.equal(ctx.activeWaypoint()[2],'Аварийный шкаф');
const scene144=ctx.inspect();
assert(scene144.medicalKit.section.pod.getObjectByName('eden-object06-empty-glazing'));
assert(scene144.medicalKit.section.micro.getObjectByName('eden-medical-optical-microscope'));
go(-5.4,20,'ЛИЧНЫЙ ТЕРМИНАЛ');assert.match(ids.labbody.innerHTML,/01[.]10[.]2089/);assert.match(ids.labbody.innerHTML,/47 дней/);
choose('Сохранить в журнал');assert(ctx.inspect().crewSnapshot);close();
go(5.10,31.80,'ОБЪЕКТ №06');choose('Считать техническую отметку');assert(ctx.inspect().seenPod);close();
const cabinet144=scene144.interactives.find(o=>o.name==='ШКАФ ДЕЖУРНОЙ СМЕНЫ');
const cp144=scene144.camera.position,cluePos144=[3.55,1.70,34.07];cp144.set(...cluePos144);
assert(ctx.pass(cp144.x,cp144.z,.34)&&ctx.isVisible(cabinet144),'cabinet reachable from passage');
scene144.camera.lookAt(ctx.getAnchor(cabinet144));ctx.showTap();
assert.equal(ids.tapTarget.textContent,'Открыть шкаф смены');
const beforeCabinetSound=sounds;ids.tapTarget.onclick();
assert(muted?sounds===beforeCabinetSound:sounds>beforeCabinetSound,'confirmation does not play in mute');
frames(22);assert(ctx.inspect().kitOpen&&scene144.medicalKit.door.rotation.y< -1.32);
ctx.showTap();assert.equal(ids.tapTarget.textContent,'Закрыть шкаф смены');ids.tapTarget.onclick();
frames(21);assert(!ctx.inspect().kitOpen&&scene144.medicalKit.door.rotation.y>-.11);
ids.studyBtn.onclick();assert.match(ids.labbody.innerHTML,/Последнее сообщение смены/);close();
go(2.72,34.15,'ДИАГНОСТИКА');
assert(ctx.inspect().cellPanel&&ctx.inspect().cellComplete);
const liveCell145=ctx.inspect().cellPanel;
assert(!liveCell145.pick('nucleus'));assert.equal(liveCell145.run.count,0);
for(const structure of ['membrane','cytoplasm','nucleus','mitochondria'])assert(liveCell145.pick(structure));
assert(ctx.inspect().cellComplete&&JSON.parse(storage['eden-checkpoint-2089']).cellComplete);close();
ids.studyBtn.onclick();assert.match(ids.labbody.innerHTML,/Б-02/);close();


assert(!ctx.pass(-4.3,15.2,.34),'old third room is blocked in the new route');
assert(ctx.pass(5.4,20,.34),'removed rear chemistry cabinet leaves its passage free');
const print117=part110('crew-print');
assert(print117.visible&&print117.userData.fixedDecoration&&ctx.pass(6.46,22.72,.34),'wall art is visible without an action from a walkable side');
assert(!ctx.inspect().interactives.some(o=>o.mesh===print117),'passive display has no prompt or quest');
const lab140=ctx.inspect().camera.parent.getObjectByName('eden-room02-lab');
const contact140=lab140.getObjectByName('eden-room-baked-contact');
assert(contact140?.isInstancedMesh&&contact140.count===24,'one draw for supports, benches and the three flask contacts');
scene144.camera.position.set(0,1.7,22.95);ids.quality.value='low';raf();const finished140=lab140.children.find(o=>o.isInstancedMesh&&o.material?.userData.finish==='steel');
assert(finished140&&!finished140.material.roughnessMap&&!finished140.material.bumpMap);
ids.quality.value='high';raf();
assert(finished140.material.roughnessMap&&finished140.material.metalnessMap&&finished140.material.normalMap);
ids.quality.value='medium';raf();


assert.equal(pickup111.position.z,19.03,'starter display has moved into the second room');
assert(!ctx.inspect().interactives.find(s=>s.name==='ШЛЮЗ КОРАБЛЯ').mesh.visible,'old airlock console not offered');
assert(!ctx.inspect().breachArt.root.visible&&!ctx.inspect().breachEnemy,'no breach or monster while running experiments');
assert(!emitter111.visible&&ctx.inspect().chapterLocker.group.visible,'the equipment starts inside a physically closed cabinet');
go(5.87,19.03,'АВАРИЙНЫЙ ШКАФ');choose('Открыть шкаф');frames(18);
assert(ctx.inspect().lockerOpened&&emitter111.visible,'opening the front reveals the equipment');
assert(JSON.parse(storage['eden-checkpoint-2089']).lockerOpened,'the open cabinet survives resume');
go(5.87,19.03,'СНАРЯЖЕНИЕ');choose('Взять первый излучатель');raf();
assert(!ctx.inspect().breachEnemy.mesh.visible,'creature is not instantaneously placed in the lab');
const scene137=ctx.inspect();
assert(scene137.breachPanel.visible&&scene137.wakeArt.intactReturn.visible&&!scene137.breachArt.root.visible,'bulkhead and left bed are intact when taking the emitter');
const quiet137=sounds;frames(42);assert(scene137.breachPanel.visible);frames(16);
assert(ctx.inspect().breachShake>0&&(muted?sounds===quiet137:sounds>=quiet137+3),'impact starts the camera impulse and multiple destruction sound layers');
assert.equal(ids.visualCueTitle.textContent,'ПРОЛОМ');assert.equal(ids.visualCue.hidden,false);
assert(!scene137.breachPanel.visible&&!scene137.wakeArt.intactReturn.visible&&scene137.breachArt.opening.getObjectByName('eden-cut-through-wall').geometry.parameters.shapes.holes.length===1,'destroyed bulkhead contains a meshed aperture');
frames(42);
assert(scene137.wakeArt.leftBerth.rotation.z< -1.5&&ctx.inspect().breachShake===0,'left berth settles overturned; camera shake ends');
function realMeshBounds(group){
 const bounds=new Three.Box3(),local=new Three.Matrix4(),world=new Three.Matrix4(),vec=new Three.Vector3();
 group.updateWorldMatrix(true,true);
 for(const child of group.children){
  const v=child.geometry?.attributes.position;if(!v)continue;
  for(let i=0;i<(child.isInstancedMesh?child.count:1);i++){
   if(child.isInstancedMesh){child.getMatrixAt(i,local);world.multiplyMatrices(child.matrixWorld,local);}
   else world.copy(child.matrixWorld);
   for(let j=0;j<v.count;j++)bounds.expandByPoint(vec.fromBufferAttribute(v,j).applyMatrix4(world));
  }
 }
 return bounds;
}
const floor138=realMeshBounds(scene137.wakeArt.leftBerth),console138=realMeshBounds(scene137.wakeArt.rackFall);
assert(Math.abs(floor138.min.y)<.012&&Math.abs(console138.min.y)<.012,'both damaged props make actual contact with the floor');
assert(console138.max.y<1.38,'fallen diagnostic rack no longer hides the aperture');
assert(floor138.max.z<32.15&&floor138.min.z>28.28,'bed settles clear of nearby cabinets');

assert(ctx.inspect().rig.visible&&ids.ammo.textContent===24&&!ids.fire.hidden&&!ids.aimBtn.hidden,'both mobile controls appear immediately after pickup');
ids.aimBtn.onclick();frames(18);
assert(ctx.inspect().camera.fov<60,'the aim button actually zooms in laboratory practice');
ids.aimBtn.onclick();frames(20);
const practiceHealth=ids.hp.textContent,practiceCredits=ids.credits.textContent;
const practiceButton=ids.fire.handlers;
ids.touchSize.value='120';ids.touchSize.oninput();ids.touchAlpha.value='55';ids.touchAlpha.oninput();
assert.equal(JSON.parse(storage['eden-controls-and-mix']).touchSize,1.20);
assert.equal(JSON.parse(storage['eden-controls-and-mix']).touchAlpha,.55);
const inputCam=ctx.inspect().camera,startInputPos=inputCam.position.clone(),startInputYaw=ctx.inspect().yaw;
t.pointerdown(e(201,58,18));l.pointerdown(e(202,480,100));
practiceButton.pointerdown(e(178,780,300));l.pointermove(e(202,519,103));raf();
assert(ctx.inspect().yaw!==startInputYaw&&inputCam.position.distanceTo(startInputPos)>.04,'three touches can move, turn and pulse in one frame');
practiceButton.pointerup(e(178,780,300));t.pointerup(e(201,58,18));l.pointerup(e(202,519,103));
inputCam.position.copy(startInputPos);ctx.headForTest();

assert(ctx.inspect().camera.parent.getObjectByName('eden-blue-plasma-effects').children.some(o=>o.visible),'test impulse leaves the emitter on the new route');
assert.equal(ids.ammo.textContent,23,'the isolated encounter spends charge on repeat use');
assert(!ids.reloadBtn.hidden);ids.reloadBtn.onclick();frames(27);assert.equal(ids.ammo.textContent,24,'orbit recharge refills without changing campaign ammo');
assert.equal(ids.hp.textContent,practiceHealth);
assert.equal(ids.credits.textContent,practiceCredits);
assert.equal(ctx.inspect().wake,4,'test impulse does not add combat or progress');


assert(!emitter111.visible,'pickup clears the display model');
assert.equal(ctx.inspect().breachState,1);
go(route.control.x,route.control.z,'ПОРТАЛ');
assert(!ids.labbody.children.some(b=>b.textContent.includes('Запустить портал')),'active encounter locks the portal');
close();
const intruder=ctx.inspect().breachEnemy.mesh;
const initialZ=ctx.window.EdenBreach.spawn[1];
frames(210);
if(!muted)assert(voices.includes('breachFound')&&voices.includes('breachUnknown'));
else{assert(heard('breachUnknown'));assert.equal(ids.voiceHud.children[0].textContent,'QA');}
assert(intruder.visible&&intruder.position.z<26.2&&intruder.position.z<initialZ,'creature navigates from the first room into the second');
const loot136=ctx.inspect().interactives.find(s=>s.name==='АВАРИЙНЫЙ НОЖ');
assert(!loot136.mesh.visible,'loot is locked until the intruder is down');
const cam136=ctx.inspect().camera;
const z136=intruder.position.z,x136=intruder.position.x;
const possible=[[x136,z136+1.55],[x136,z136-1.55],[x136+1.55,z136],[x136-1.55,z136]].find(([x,z])=>ctx.pass(x,z,.34));
assert(possible,'reachable facing position for encounter test');
cam136.position.set(possible[0],1.70,possible[1]);cam136.lookAt(x136,.96,z136);
for(let shot=0;shot<3;shot++){practiceButton.pointerdown(e(178,780,300));practiceButton.pointerup(e(178,780,300));}
assert.equal(ctx.inspect().breachState,2,'three plasma hits resolve the creature encounter');
assert(loot136.mesh.visible);
assert(intruder.getObjectByName('eden-intruder-amber-head')&&intruder.getObjectByName('eden-intruder-ember-eye'),'the encounter has its own amber creature model');
assert(ctx.pass(-2.39,28.28,.34)&&ctx.pass(-2.54,27.97,.34),'breach side has reachable walk space');
const lootCam=ctx.inspect().camera;lootCam.position.set(-2.39,1.70,28.28);lootCam.lookAt(-2.54,.27,27.97);lootCam.updateMatrixWorld(true);
assert(ctx.isVisible(loot136),'loot is visible in the walkable medbay');
assert(ctx.tapAt(422,195),'loot is accessible via screen tap');frames(6);assert(ctx.inspect().knifePickup>0&&!ctx.inspect().knifeFound);frames(16);assert(ctx.inspect().knifeFound&&!ids.switchWeapon.hidden);
ids.switchWeapon.onclick();raf();assert.equal(ctx.inspect().weapon,3);assert(ctx.inspect().breachArt.knife.visible&&ids.aimBtn.hidden);
ids.switchWeapon.onclick();raf();assert.equal(ctx.inspect().weapon,1);
frames(24);assert(intruder.visible&&ctx.inspect().breachEnemy.landed&&JSON.parse(storage['eden-checkpoint-2089']).knifeFound,'creature visibly falls before the portal traversal');
assert(heard('breachClear'));assert.equal(ctx.activeWaypoint()[2],'Образец Б-01');
const specimen148=ctx.inspect().interactives.find(s=>s.name==='КОНТЕЙНЕР · Б-01'),view148=ctx.inspect().camera;
view148.position.set(-2.20,1.70,29.24);view148.lookAt(-2.34,.29,28.77);view148.updateMatrixWorld(true);
assert(ctx.pass(-2.20,29.24,.34)&&ctx.isVisible(specimen148),'specimen reachable in medbay');
assert(ctx.tapAt(422,195));assert(ctx.inspect().firstTissue&&!specimen148.mesh.visible);
assert(JSON.parse(storage['eden-checkpoint-2089']).firstTissue);
ids.studyBtn.onclick();choose('Научные находки');assert.match(ids.labbody.innerHTML,/Б-01/);close();
assert.equal(ctx.activeWaypoint()[2],'Микроскоп Б-01');
go(-6.015,20.049,'МИКРОСКОПИЯ');
const tissue149=ctx.inspect().tissuePanel;
assert(!tissue149.run.ready);tissue149.run.mount();
assert(!tissue149.run.advanced(1));assert(!tissue149.run.detect('control'));
for(const [kind,f] of [['control',48],['specimen',56]]){tissue149.run.moved(kind,f);assert(tissue149.run.detect(kind));}
assert(tissue149.run.advanced(1));
for(const kind of ['control','specimen'])assert(tissue149.run.detect(kind));
tissue149.redraw();ids.labbody.children.flatMap(o=>o.children).find(b=>b.textContent.includes('Разрыв уменьшился')).onclick();choose('Сохранить вывод');
assert(ctx.inspect().tissueComplete&&JSON.parse(storage['eden-checkpoint-2089']).tissueComplete);close();
ids.studyBtn.onclick();assert.match(ids.labbody.innerHTML,/вымысел/);assert.equal(ids.journalBuild.hidden,false);assert.equal(ids.journalBuild.textContent,ids.menuBuild.textContent);close();


go(route.control.x,route.control.z,'СЛУЖЕБНЫЙ ШЛЮЗ');
assert.match(ids.labbody.innerHTML,/техническую палубу/i);
choose('Запустить портал');
let orbital=ctx.inspect();
assert.equal(orbital.portalState,1);
assert(!ctx.pass(0,route.ring.z-.10,.34),'no crossing a charging field');
const shipPortal=orbital.transit.ship,header115=shipPortal.getObjectByName('eden-transfer-room-sign'),
 emitters115=shipPortal.getObjectByName('eden-transfer-emitter-pairs'),arcs115=shipPortal.getObjectByName('eden-transfer-flux-arcs'),
 field115=shipPortal.getObjectByName('eden-transit-field');
frames(12);
assert.equal(header115.userData.phase,1,'charge state is shown in the actual room');
assert(emitters115.material.uniforms.amount.value>0&&!arcs115.visible&&!field115.visible,'emitters charge before any optical opening');
assert.match(header115.material.customProgramCacheKey(),/eden-display-edge/);
assert.match(shipPortal.getObjectByName('eden-transfer-readout').material.customProgramCacheKey(),/eden-display-edge/);
const waterGlow131=shipPortal.getObjectByName('eden-transit-floor-light');
const projectionTime131=waterGlow131.material.uniforms.time.value;
const risingRing=shipPortal.getObjectByName('eden-transit-rising-ring'),lowerRim=risingRing.scale.y;
assert(lowerRim<.3&&field115.parent===risingRing,'field and mounts share the hoist');
frames(31);
assert(shipPortal.visible&&field115.visible&&arcs115.visible);
assert(risingRing.scale.y>lowerRim&&risingRing.scale.y<1);
assert(waterGlow131.material.uniforms.time.value>projectionTime131,'light around the portal animates with the field');
assert.equal(header115.userData.phase,2,'opening is shown on the header');
assert(ctx.inspect().portalCharge>.47&&ctx.inspect().portalCharge<.59);
frames(54);
assert.equal(ctx.inspect().portalState,2);
assert.equal(risingRing.scale.y,1);assert.equal(risingRing.position.y,0);
assert.equal(header115.userData.phase,3);assert.equal(emitters115.material.uniforms.ready.value,1);
assert(!ctx.inspect().earthArrived,'activation never auto-transports the player');
assert(ctx.waypointReading(ctx.activeWaypoint()).path.at(-1)?.[1]<route.ring.z,'portal navigation crosses the opening');
assert(ctx.pass(0,route.ring.z-.10,.34)&&!ctx.pass(1.05,route.ring.z-.10,.34),'only the clear opening is traversable');
orbital.camera.position.set(0,1.7,route.ring.z+.8);ctx.headForTest();
// A 20 Hz touch session keeps normal movement speed and still crosses the exact field.
orbital.clock.getDelta=()=>.05;
orbital.move.y=-1;frames(5);orbital.move.y=0;orbital.clock.getDelta=()=>.04;
orbital=ctx.inspect();
assert(orbital.earthArrived&&orbital.transit.ground.visible&&!orbital.transit.ship.visible);
const earthArt120=orbital.transit.ground,landscape120=earthArt120.getObjectByName('earth-window-outside'),district120=earthArt120.getObjectByName('earth-window-district'),pane120=earthArt120.getObjectByName('earth-window-condensation');
assert(landscape120.position.z<district120.position.z&&district120.position.z<pane120.position.z,'distant mountains, town and rain plane remain at distinct world depths');
assert.equal(landscape120.position.x,0,'landscape holds world coordinates instead of following the glass');
assert(pane120.visible);

assert.equal(ctx.activeWaypoint()[2],'Пульт связи');
assert(orbital.camera.position.z>58&&ctx.pass(0,59,.34)&&!ctx.pass(0,50,.34)&&!ctx.pass(6,57,.34),'arrive in the bounded ground room');
go(route.beacon.x,route.beacon.z,'ПРИЁМНАЯ 07');choose('Сохранить сообщение');
assert(ctx.inspect().earthRead&&ctx.activeWaypoint());assert.match(ids.objectiveText.textContent,/Вернуться на «Эдем»/);
const landCheckpoint=JSON.parse(storage['eden-checkpoint-2089']);
assert(landCheckpoint.earthArrived&&landCheckpoint.earthRead&&!landCheckpoint.edenRoute.includes('legacy'));
ids.pauseBtn.onclick();ctx.reloadForTest();assert(ctx.inspect().earthArrived&&ctx.inspect().earthRead&&ctx.inspect().camera.position.z>58,'restore at the same Earth room');
raf();
assert(ctx.inspect().transit.ground.visible&&!ctx.inspect().transit.ship.visible);
assert(ctx.inspect().rig.visible,'the equipment remains visible after Earth checkpoint restore');
console.log('PASS new orbital route: actual suit and experiments, warm-up, bounded walk-through, Earth note and checkpoint restore.');
// Also exercise the live router at the real charged portal and the migration path
// from a saved 07 reception room. The old save itself must retain its phase.
vm.runInNewContext(fs.readFileSync(scriptFile('scene-registry.js'),'utf8'),ctx);
vm.runInNewContext(fs.readFileSync(scriptFile('campaign-route.js'),'utf8'),ctx);
ctx.window.location={href:''};
ctx.openLab('earthRelay');choose('Настроиться на ангар');frames(18);
assert.equal(ctx.window.location.href,'expedition.html?route=hangar0317');
assert(JSON.parse(storage['eden-checkpoint-2089']).earthRead);
delete storage['eden-campaign-route-01'];
storage['eden-checkpoint-2089']=JSON.stringify({...landCheckpoint,earthArrived:false,earthRead:false});
close();ids.pauseBtn.onclick();ctx.reloadForTest();
orbital=ctx.inspect();orbital.camera.position.set(0,1.7,route.ring.z+.8);ctx.headForTest();
ctx.window.location.href='';
const saveWithWrite=ctx.localStorage.setItem;
ctx.localStorage.setItem=(k,v)=>{if(k==='eden-campaign-route-01')throw new Error('test denied write');return saveWithWrite(k,v);};
orbital.move.y=-1;frames(25);
assert.equal(ctx.window.location.href,'');assert(!ctx.inspect().earthArrived&&orbital.camera.position.z>route.ring.z);
assert.equal(storage['eden-campaign-route-01'],undefined);
ctx.localStorage.setItem=saveWithWrite;
ctx.inspect().move.y=-1;frames(24);ctx.inspect().move.y=0;
assert.equal(ctx.window.location.href,'expedition.html?route=hangar0317');
assert.equal(JSON.parse(storage['eden-campaign-route-01']).data.phase,'hangar');
assert(!ctx.inspect().earthArrived,'canonical travel never enters the old reception room');
delete ctx.window.EdenCampaignRoute;
const historical={...landCheckpoint,wake:5};for(const k of ['edenRoute','portalReady','earthArrived','earthRead','suitWorn'])delete historical[k];
storage['eden-checkpoint-2089']=JSON.stringify(historical);ids.pauseBtn.onclick();ctx.reloadForTest();raf();
assert(ctx.inspect().legacyEden&&!ctx.inspect().earthArrived&&ctx.inspect().camera.position.z<12,'older saves already on Earth stay on their original campaign route');
ctx.legacyEntryForTest();
const oldEmitter=ctx.inspect().interactives.find(s=>s.name==='СТАРТОВЫЙ ИЗЛУЧАТЕЛЬ').mesh.getObjectByName('eden-prologue-fictional-emitter');
assert(ctx.pass(-4.3,15.2,.34),'old orange bar left no invisible obstacle even in legacy recovery');
go(-3.1,14.4,'СНАРЯЖЕНИЕ');choose('Взять первый');raf();
assert(!oldEmitter.visible,'the display clears after actual pickup');
go(0,13.8,'СВЯЗИ');choose('Снять блокировку');assert.equal(ctx.inspect().wake,5);
assert.equal(ctx.activeWaypoint()[2],'Биологический образец');
ids.aimBtn.onclick();for(let j=0;j<20;j++)raf();assert(ctx.inspect().camera.fov<60,'aim zooms camera');assert.equal(ctx.inspect().rig.name,'Аварийный излучатель');assert(Math.abs(ctx.inspect().rig.position.x)<.035,'aim centers the equipment');ids.aimBtn.onclick();for(let j=0;j<22;j++)raf();assert(ctx.inspect().camera.fov>75,'releasing aim restores view');const f=ids.fire.handlers,startAmmo=Number(ids.ammo.textContent);f.pointerdown(e(41,780,300));assert.equal(Number(ids.ammo.textContent),startAmmo-1);
const pulse133=ctx.inspect().camera.parent.getObjectByName('eden-blue-plasma-effects');
assert(pulse133.children.some(o=>o.visible),'ordinary firing produces a visible blue pulse');

const oldAim=ctx.inspect().yaw;f.pointermove(e(41,802,300));assert.notEqual(ctx.inspect().yaw,oldAim);
for(let n=0;n<8;n++)raf();assert.equal(Number(ids.ammo.textContent),startAmmo-2);f.pointercancel(e(41,802,300));ids.fire.onclick({detail:1});
for(let n=0;n<10;n++)raf();assert.equal(Number(ids.ammo.textContent),startAmmo-2,'release cancels fire and pointer click is not doubled');

go(-14,-1,'БИОЛОГИЧЕСКИЙ');choose('Забрать');
go(14,-1,'ЛАБОРАТОРИЯ');choose('Почкование');choose('NaHCO');
go(16,2.5,'СНАБЖЕНИЕ');choose('Защитная накладка');assert(ctx.inspect().shieldKit);
go(0,-10,'ЭНЕРГОУЗЕЛ');choose('Включить');assert(ctx.pass(0,-12));{const v=ctx.inspect();v.streetSet.tick(v.camera,false);assert.equal(v.streetSet.root.visible,false);v.camera.position.z=-15;v.streetSet.tick(v.camera,true);assert.equal(v.streetSet.root.visible,true);assert.equal(v.streetSet.root.getObjectByName('Quarantine night sky').visible,true);assert(v.streetSet.root.children.filter(x=>x.isInstancedMesh).length<=9);v.camera.position.z=-10;}
function clearFight(){
 const cam=ctx.inspect().camera;
 for(const target of ctx.inspect().enemies.filter(x=>x.alive)){
 cam.position.set(target.mesh.position.x,1.45,target.mesh.position.z+2.8);
 cam.rotation.set(target.boss?0:-.16,0,0);
 for(let i=0;i<13&&target.alive;i++){target.shield=0;ids.fire.onclick()}assert(!target.alive,'fight target');
 }
}
go(-4.3,-16.2,'ТАЙНИК');const previous=ctx.inspect().credits;choose('Забрать 25');assert.equal(ctx.inspect().credits,previous+25);go(-4.3,-16.2,'ТАЙНИК');assert(!ids.labbody.children.some(b=>b.textContent.includes('Забрать')));close();
clearFight();go(0,-36,'МАЯК');choose('Принять координаты');
assert(!ctx.inspect().surfaceGreenhouse.visible,'greenhouse drawing hidden outside its range');
go(-5,-48,'ТЕПЛИЦА');choose('Фотосинтез');raf();assert(ctx.inspect().surfaceGreenhouse.visible,'art visible on entering greenhouse');
assert(ctx.inspect().surfaceGreenhouse.children.every(mesh=>mesh.isInstancedMesh),'greenhouse service set is drawn in batched meshes');
assert(ctx.inspect().surfaceGreenhouse.children.length<=7,'greenhouse draw call budget');
assert(ctx.pass(0,-45)&&ctx.pass(-5,-48)&&ctx.pass(5,-52),'main aisle and both lab consoles remain accessible');
go(8,-54.4,'СНАРЯЖЕНИЕ');choose('Подобрать импульсный');assert(ctx.inspect().chargeReady);assert.equal(ctx.inspect().altRig.name,'Импульсный излучатель');
go(5,-52,'ХИМИЯ');choose('pH 3');
const protectedBoss=ctx.inspect().enemies.find(x=>x.boss);assert.equal(protectedBoss.mesh.name,'EDEN sentinel');assert.equal(protectedBoss.limbs.length,4);const finalCam=ctx.inspect().camera;
finalCam.position.set(0,1.7,-62); finalCam.rotation.set(0,0,0);ids.fire.onclick();assert.equal(protectedBoss.hp,12,'shield must block shots');
go(-4.18,-59.05,'ЩИТ СТРАЖА');choose('Вычесть три');assert(!ctx.inspect().lensChem);choose('исправным датчиком');assert(ctx.inspect().lensChem);
go(4.18,-59.05,'ЩИТ СТРАЖА');choose('точно не происходил');assert(!ctx.inspect().lensBio);choose('Баланс отрицательный');assert(ctx.inspect().lensBio);
clearFight();
go(0,-70,'ЦЕНТР');choose('Открыть доступ');
const array58=ctx.inspect().camera.parent.getObjectByName('annex-service-and-array');
raf();assert(array58.visible,'annex art visible after entering the annex');
const ring58=array58.getObjectByName('array-status-ring');
assert.equal(ring58.material.color.getHex(),0xcea075,'array remains amber until phase test succeeds');
assert(ctx.pass(-7,-81.6)&&ctx.pass(7,-87.5),'all annex consoles stay accessible');
go(-7,-81.6,'ПОДЗЕМНЫЙ');choose('пробы A');choose('пробы B');choose('Фильтр задержал');
go(7,-87.5,'ДАТЧИК');choose('без зеркала');choose('с включённым');choose('Голос слышен только');
raf();assert(ctx.pass(0,-101.1),'return console accessible after unlocking');assert.equal(ring58.material.color.getHex(),0x76ecdb,'array becomes cyan after successful phase test');
clearFight();go(0,-101.1,'ПОСЛЕДНЯЯ');choose('Ответить');assert(ctx.inspect().won);
raf();assert.equal(ring58.material.color.getHex(),0xd7faff,'transmission confirms completion visually');assert.equal(ctx.activeWaypoint(),null);ids.studyBtn.onclick();assert(ids.labbody.innerHTML.includes('Записей из миссий: 9 из 9'));close();
ids.pauseBtn.onclick();ids.resume.onclick();assert(ctx.inspect().won);if(!muted)assert(voices.includes('signal')&&voices.includes('ending'));
console.log('PASS: 2089; real props and tap-to-open journal; 2-finger camera/movement; voices; store and cache; full route and ending; pause/resume.');
assert.equal(ids.endHandoff.hidden,false,'chapter handoff visible immediately and after resume');
assert.match(html,/<a id="endHandoff" hidden href="expedition.html">/);
assert(ctx.inspect().camera.parent.getObjectByName('EDEN-Medbay-03'),'medical set is present in first room');
const jamb126=ctx.inspect().camera.parent.getObjectByName('EDEN-Medbay-03').children.filter(o=>o.name==='eden-fixed-jamb-status');
assert.equal(jamb126.length,4,'fixed jamb indicators face both rooms');
assert(jamb126.every(o=>o.userData.open===true&&Math.abs(o.position.x)>=3.50),'open state is shown without putting signs in walking space');
assert.equal(ids.baseEntryTag.textContent,'ПРОДОЛЖИТЬ ПОСЛЕ ПРОЛОГА');
assert.match(ids.baseEntry.className,/primary/);
assert.equal(JSON.parse(storage['eden-checkpoint-2089']).relay,4);
console.log('PASS rebuilt entry, on-site chapter handoff, and compatibility with the completed prologue checkpoint.');
const room46=ctx.inspect().camera.parent.getObjectByName('wake-art-bay');
const moon=ctx.inspect().camera.parent.getObjectByName('eden-lunar-window');
assert(moon&&moon.rotation.y===Math.PI&&moon.position.z>36,'lunar artwork sits beyond its window frame');
const lunarProof=new Three.Scene(),view=new Three.PerspectiveCamera();
const sky=ctx.window.EdenLunarWindow.build(Three,lunarProof,d);
view.position.z=30;
for(let frame=0;frame<390;frame++)sky.tick(frame*16,view);
assert(sky.mesh.material.uniforms.moonCenter.value.isVector3&&sky.mesh.material.uniforms.moonRadius.value>0);
const center=sky.mesh.material.uniforms.moonCenter.value;
const dirFrom=(x,z)=>center.clone().sub(new Three.Vector3(x,1.7,z)).normalize();
const aMoon=dirFrom(-4,30),bMoon=dirFrom(4,30);
assert(aMoon.distanceTo(bMoon)<1e-6,'translation across eight metres barely shifts a celestial Moon');
assert(center.length()>1e8&&sky.mesh.material.uniforms.moonRadius.value/center.length()<.10,'distant Moon stays a bounded angular silhouette');
const horizonIntercept=(x,dir)=>x+5.98*dir.x/dir.z;
assert(Math.abs(horizonIntercept(-4,aMoon)-horizonIntercept(4,bMoon))>7.9,'the frame, not the Moon, shifts across the line of sight');
assert.match(sky.mesh.material.fragmentShader,/aperture\s*-\s*cameraPosition/);
assert(sky.mesh.visible&&sky.mesh.material.uniforms.phase.value>=0,'meteor travels through the opening at a finite interval');
view.position.z=20;sky.tick(6400,view);
assert(!sky.mesh.visible&&sky.mesh.material.uniforms.phase.value===-1,'window and meteor are hidden beyond the medbay');
sky.dispose();
const calmMoon=ctx.window.EdenLunarWindow.build(Three,lunarProof,d,{still:true});
view.position.z=30;
for(let frame=0;frame<800;frame++)calmMoon.tick(frame*16,view);
assert(calmMoon.mesh.visible&&calmMoon.mesh.material.uniforms.phase.value===-1,'reduced motion keeps the star field still');
calmMoon.dispose();assert.equal(lunarProof.children.length,0);
for(const name of ['wake-mattress-piping','wake-pillow-piping']){
 let edges=0;room46.traverse(seam=>{if(seam.name===name){assert(seam.isInstancedMesh&&seam.geometry.type==='TubeGeometry');edges+=seam.count;}});
 assert.equal(edges,3,'each existing bed gets a sewn edge');
}
let bedTags=0;room46.traverse(o=>bedTags+=+(o.name==='wake-berth-service-tag'));assert.equal(bedTags,3);
assert.equal(room46.getObjectByName('wake-supply-canisters').count,6,'both trolleys carry molded canisters');
assert.equal(room46.children.filter(o=>o.name==='wake-supply-tag').length,2);
assert.equal(room46.getObjectByName('wake-supply-wheels-and-rings').count,20);
const deckBatches=room46.children.filter(o=>o.name==='wake-clean-deck');
assert.equal(deckBatches.length,3,'scanned plates and service hatches have three draw batches');
assert(deckBatches.every(o=>o.isInstancedMesh));
assert.equal(deckBatches.reduce((n,mesh)=>n+mesh.count,0),80);
assert.equal(room46.getObjectByName('wake-light-on-floor'),undefined,'requested removal: no floor mirror');
assert(deckBatches.every(o=>o.material.map&&o.material.roughness<.55),'all plates use the textured wet finish');
const groundedFixtures=room46.getObjectByName('wake-contact-shadows');
assert(groundedFixtures.isInstancedMesh&&groundedFixtures.material.transparent&&!groundedFixtures.material.depthWrite);
assert.equal(groundedFixtures.count,29,'three berth bases, twelve feet, thirteen storage bases and telemetry');
assert.equal(groundedFixtures.renderOrder,2,'contact shadows sit above the satin light pass');
const softLight=room46.getObjectByName('wake-deck-soft-light');
const scanScene108=new Three.Scene(), rig108=ctx.window.EdenWakeArt.build(Three,scanScene108,d,{still:false});
const optics108=rig108.root.getObjectByName('wake-scanner-optics'),lamp108=rig108.root.getObjectByName('wake-scanner-status');
const viewer108={position:{z:33.15}};
assert(optics108.position.y>2.65&&optics108.position.z>26.38,'scanner does not obstruct beds or walking');
assert(rig108.root.getObjectByName('wake-scanner-id').material.map);
rig108.tick(1000,'medium',viewer108,0);const phase108=optics108.material.uniforms.phase.value;
assert.equal(lamp108.material.color.getHex(),0xceeaff);
rig108.tick(2300,'medium',viewer108,1);
assert.notEqual(optics108.material.uniforms.phase.value,phase108);
assert.equal(optics108.material.uniforms.ready.value,1);
assert.equal(lamp108.material.color.getHex(),0x8eedf0);
rig108.tick(3300,'low',viewer108,1);assert.equal(optics108.material.uniforms.phase.value,.44);
rig108.tick(4000,'medium',{position:{z:14}},3);assert(!rig108.root.visible);
rig108.dispose();assert.equal(scanScene108.children.length,0);
const calm108=ctx.window.EdenWakeArt.build(Three,scanScene108,d,{still:true});
calm108.tick(2200,'high',viewer108,1);
assert.equal(calm108.root.getObjectByName('wake-scanner-optics').material.uniforms.phase.value,.44);
calm108.dispose();

assert.equal(softLight.material.uniforms.sources.value.length,6,'soft scatter uses the actual ceiling emitter centers');
const roof=room46.children.filter(o=>o.name==='wake-pressure-ceiling');
assert.equal(roof.length,2,'two instanced ceiling banks');
assert(roof.every(o=>o.count===3&&o.material.map===o.material.emissiveMap));
assert.notEqual(roof[0].material.map,roof[1].material.map,'warm and cold baked fill do not share the same tint');
const ceilingXform=new Three.Matrix4(),ceilingP=new Three.Vector3(),ceilingS=new Three.Vector3();
for(const batch of roof)for(let i=0;i<batch.count;i++){
 batch.getMatrixAt(i,ceilingXform);ceilingP.setFromMatrixPosition(ceilingXform);ceilingS.setFromMatrixScale(ceilingXform);
 assert(ceilingP.y-ceilingS.y*.5>3.18&&ceilingP.z-ceilingS.z*.5>26.4,'new panels clear heads and remain inside medbay');
}
const practicalLenses=room46.children.filter(o=>o.name==='wake-practical-lenses');
assert.equal(practicalLenses.length,2,'warm/cold lenses add only two batched draws');
assert(practicalLenses.every(o=>o.isInstancedMesh&&o.count===18&&o.material.map));
for(const [i,src] of softLight.material.uniforms.sources.value.entries()){
 const m=new Three.Matrix4(),p=new Three.Vector3();practicalLenses[i%2].getMatrixAt(Math.floor(i/2)*6,m);p.setFromMatrixPosition(m);
 assert(Math.abs(p.y-src.y)<1e-5&&Math.abs(p.z-src.z)<1e-5,'floor sources match real fixture lenses');
}
assert.match(softLight.material.fragmentShader,/bounce/);
assert.match(softLight.material.fragmentShader,/halfway/);
assert.match(softLight.material.fragmentShader,/reflect\(-eye/);
const lensSpans=softLight.material.uniforms.lens.value;
for(let i=0;i<2;i++){
 const a=new Three.Matrix4(),b=new Three.Matrix4(),pa=new Three.Vector3(),pb=new Three.Vector3(),dims=new Three.Vector3();
 practicalLenses[i].getMatrixAt(0,a);practicalLenses[i].getMatrixAt(1,b);
 pa.setFromMatrixPosition(a);pb.setFromMatrixPosition(b);dims.setFromMatrixScale(a);
 assert(Math.abs(dims.x-lensSpans.y)<1e-5&&Math.abs(dims.y-lensSpans.z)<1e-5&&Math.abs(pb.x-pa.x-lensSpans.x)<1e-5);
}
assert(room46.getObjectByName('wake-cabinet-sticker'),'cabinet side has a real picture surface');
const sticker=room46.getObjectByName('wake-cabinet-sticker'), targetCabinet=ctx.window.EdenWakeArt.storage.find(k=>k.x>0&&k.type==='tall'&&k.index===0);
assert.equal(sticker.userData.cabinet.x,targetCabinet.x);
assert(sticker.position.z<targetCabinet.z-targetCabinet.d/2&&sticker.position.z>targetCabinet.z-targetCabinet.d/2-.08,'picture lies flat on the end closest to the bulkhead');
assert.match(fs.readFileSync(scriptFile('art/crew-sticker.webp')).subarray(0,12).toString('ascii'),/^RIFF....WEBP$/s);
assert.equal(ctx.window.EdenWakeArt.berths.length,3);
assert(!ctx.pass(0,34.62,.34),'wake bed is solid, like the side beds');
assert(ctx.pass(0,32,.34),'standing position is outside the wake bed');
// Walk both routes from the bed to the bulkhead without teleporting.
for(const side of [-1,1]){
 const p={x:0,z:32};
 const walk=(x,z)=>{for(let i=0;i<150&&Math.hypot(x-p.x,z-p.z)>.008;i++){
  const dx=x-p.x,dz=z-p.z,m=Math.min(1,.08/Math.hypot(dx,dz));ctx.step(p,dx*m,dz*m,.34);
 }assert(Math.hypot(x-p.x,z-p.z)<.02,'side route is clear '+x+','+z);};
 walk(side*2.18,32);walk(side*2.18,27.55);walk(side*2.18,25.32);
 const sideAisle={x:side*6.92,z:33};
 for(let i=0;i<44;i++)ctx.step(sideAisle,0,-.08,.34);
 assert(sideAisle.z<29.55,'clear aisle between beds and wall cabinets');
 assert(!ctx.pass(side*3.92,27.58,.34),'bulkhead posts cannot be walked through');
}
assert(!ctx.pass(.35,29.42,.34),'central pedestal remains solid');
const medicalStorage=ctx.window.EdenWakeArt.storage;
assert.equal(medicalStorage.length,13);
assert.equal(medicalStorage.filter(k=>k.type==='tall').length,8);
assert.equal(medicalStorage.filter(k=>k.type==='drawers').length,3);
assert.equal(medicalStorage.filter(k=>k.type==='stock').length,2);
for(const k of medicalStorage){
 assert(!ctx.pass(k.x,k.z,.34),'all medical storage is solid '+k.type+' '+k.x+','+k.z);
 const near=k.x+k.side*(k.w*.5+.52);
 assert(ctx.pass(near,k.z,.34),'medical storage has a clear approach '+k.type+' '+k.x+','+k.z);
 const p={x:near,y:2.4,z:k.z};
 for(let i=0;i<14;i++) ctx.step(p,-k.side*.08,0,.34);
 assert(Math.abs(p.x-k.x)>=k.w*.5+.28,'jump cannot tunnel through medical storage');
}

const wallDress=room46.children.filter(o=>o.name==='wake-cladding');
assert(wallDress.length>=6&&wallDress.length<=15&&wallDress.every(o=>o.isInstancedMesh),'medbay cladding batches keep a bounded render cost');
assert(wallDress.reduce((sum,o)=>sum+o.count,0)>90,'real wall plates and recessed fixtures');
assert(!ctx.pass(8.28,27.0,.34)&&!ctx.pass(-8.28,27.0,.34),'first-person view cannot clip into either fitted wall');
assert(!ctx.pass(3.28,35.88,.34),'rear trim stays outside walkable space');
assert(ctx.pass(7.01,27.18,.34)&&ctx.pass(-7.01,27.18,.34),'wall cladding leaves side access clear');
assert.equal(room46.children.filter(o=>o.name==='wake-baked-contact').length,1,'contact shadows are precombined');
const dust46=room46.getObjectByName('wake-lit-dust');
assert.equal(dust46.geometry.getAttribute('position').count,69);
assert.equal(room46.children.filter(o=>o.name==='wake-ventilation-dials').length,2);
const medicalRack=ctx.window.EdenWakeArt.telemetry;
const medicalPulse=room46.getObjectByName('wake-diagnostic-live'),medicalLink=room46.getObjectByName('wake-crew-telemetry');
assert(medicalPulse.userData.rack&&medicalLink.userData.rack);
assert(!ctx.pass(medicalRack.x,medicalRack.z,.34),'medical rack is physically solid');
for(const [x,z] of [[medicalRack.x+.22,29.43],[-1.59,28.28],[1.75,28.28]])assert(ctx.pass(x,z,.34),'monitor footprint leaves a real continuous aisle');
assert.equal(medicalPulse.position.x,medicalLink.position.x);
assert(medicalLink.position.y>medicalPulse.position.y);

const paint46=room46.children.find(o=>o.material?.userData.finish==='steel').material;
const fx46=room46.children.filter(o=>o.name==='wake-haze');
let test46=ctx.inspect().camera;test46.position.set(0,1.7,30);
ids.quality.value='low';raf();assert(!paint46.normalMap&&!dust46.visible&&fx46.every(m=>!m.visible));
ids.quality.value='high';raf();assert(paint46.normalMap&&dust46.visible&&fx46.every(m=>m.visible));
test46.position.set(0,1.7,20);raf();assert(!room46.visible);
const isolated46=new Three.Scene(), calm46=ctx.window.EdenWakeArt.build(Three,isolated46,d,{still:true});
const wakeHeader=calm46.root.getObjectByName('wake-recovery-bulkhead'),wakeCrew=calm46.root.getObjectByName('wake-crew-telemetry');
assert.equal(wakeHeader.userData.online,false);assert.equal(wakeCrew.userData.online,false);
const unloaded=wakeHeader.material.map.version;
calm46.tick(5400,'high',null,1);
assert(wakeHeader.userData.online&&wakeCrew.userData.online,'wakeup opens the door visually on both station screens');
assert(wakeHeader.material.map.version>unloaded);
const version=wakeHeader.material.map.version;
calm46.tick(9000,'low',null,1);assert.equal(wakeHeader.material.map.version,version,'static status is not uploaded per frame');
calm46.tick(9100,'high',null,0);assert(!wakeHeader.userData.online,'an independent new game resets the bulkhead');
assert(calm46.root.children.filter(o=>o.name==='wake-haze').every(o=>!o.visible));
assert(!calm46.root.getObjectByName('wake-lit-dust').visible);
const partition=[];calm46.root.traverse(o=>{if(o.name==='wake-observation-pane')partition.push(o);});
assert.equal(partition.length,2,'two bulkhead observation panes');
assert(partition.every(p=>Math.abs(p.position.x)-p.scale.x/2>=3.65&&!p.material.transparent),'panes stay on the physical walls and use no transparent layer');
assert(partition.every(p=>!p.userData.online));
calm46.tick(9200,'medium',null,1);assert(partition.every(p=>p.userData.online));
const paneVersion=partition[0].material.map.version;
calm46.tick(9600,'high',null,1);assert.equal(partition[0].material.map.version,paneVersion,'no recurring bulkhead texture uploads');
const quietBay=ctx.window.EdenWakeArt.build(Three,isolated46,d);
const wave=quietBay.root.getObjectByName('wake-diagnostic-live').material.map;
quietBay.tick(100,'low',null,0);const prevWave=wave.version;
quietBay.tick(1000,'low',null,0);assert.equal(wave.version,prevWave,'low profile holds a static medical waveform');
quietBay.tick(1100,'low',null,1);assert(wave.version>prevWave,'new power state still refreshes in low mode');
quietBay.dispose();
calm46.dispose();assert.equal(isolated46.children.length,0);
console.log('PASS wake-zone textures, moving diagnostic, quality tiers, room clipping and reduced motion.');
const rockerArt=ctx.window.EdenPlantLab.build(Three,new Three.Scene(),d);
const lever132=rockerArt.root.getObjectByName('lab02-lamp-switch-0');
const lamp132=rockerArt.root.getObjectByName('lab02-grow-diffuser');
const ca={position:{z:22}};
rockerArt.tick(100,'low',ca,false,false,false,false,1,false,{kind:'lightOn',phase:.49,lit:false});
assert(lever132.rotation.x<.22&&lever132.rotation.x>-.22&&!lamp132.visible,'the lever travels before the light comes up');
rockerArt.tick(210,'low',ca,false,false,false,false,1,false,{kind:'lightOn',phase:.65,lit:true});
assert(lamp132.visible&&lamp132.material.opacity>.01&&lamp132.material.opacity<.19,'lamp fades in instead of popping on');
rockerArt.tick(300,'low',ca,true,false,false,false,1,false,{});
assert(Math.abs(lever132.rotation.x+.22)<1e-8&&Math.abs(lamp132.material.opacity-.20)<1e-8);
rockerArt.dispose();
const y0=ctx.inspect().camera.position.y;
ids.jumpBtn.handlers.pointerdown({pointerType:'touch',preventDefault(){}});
raf();assert(ctx.inspect().camera.position.y>y0+.1);
for(let f=0;f<18;f++)raf();assert(Math.abs(ctx.inspect().camera.position.y-1.7)<.012);
console.log('PASS prologue jump button and return to normal eye height.');
const room50=ctx.inspect().camera.parent.getObjectByName('eden-room02-lab');
assert(room50&&room50.children.filter(x=>x.name==='lab02-glass-cabinet').length===3);
assert.equal(room50.getObjectByName('lab02-grip-deck').count,48,'48 outer panels leave 12 tiles for the separate polished center lane');
const sheen111=room50.getObjectByName('lab02-deck-satin-sheen'), sources111=sheen111.material.uniforms.sources.value;
const growGlass=room50.children.filter(x=>x.name==='lab02-glass-cabinet');
assert(growGlass.every(x=>x.material===growGlass[0].material&&x.material.transparent&&!x.material.depthWrite));
assert.deepEqual(Array.from(growGlass[0].material.uniforms.lamps.value),Array.from(sources111.filter(x=>x.x<0)),
 'cabinet glare samples the same three grow-side sources as the floor');
assert.equal(room50.getObjectByName('lab02-irrigation-trays').count,3);
for(const side of ['grow','stock']){
 const doors=room50.getObjectByName('lab02-service-door-'+side);
 assert(doors.isInstancedMesh&&doors.geometry.type==='ExtrudeGeometry');
 assert.equal(doors.count,9,'three cabinet banks with three beveled doors per bank');
}
assert.equal(sources111.length,6);
assert(sources111.every(o=>Math.abs(o.x)===3.13&&o.y===3.182&&o.z>17.18&&o.z<25.81),'reflections align with six real fixture centers');
assert.equal(room50.children.filter(x=>x.name==='lab02-stock-card').length,3);
assert(room50.getObjectByName('lab02-deck-gaskets'));

const optics=room50.getObjectByName('lab02-ceiling-optics'), ceiling=room50.getObjectByName('lab02-insulated-panels');
assert.equal(optics.count,69,'all side lamps and central strips render in one draw');
const spine118=sheen111.material.uniforms.spine.value, center118=[];
assert.equal(spine118.length,3);
let ceilingBays=0;
const roofMatrix=new Three.Matrix4(), roofPosition=new Three.Vector3(), roofScale=new Three.Vector3(),roofTint=new Three.Color();
for(const [mesh,half] of [[optics, .23],[ceiling,1.385]])for(let i=0;i<mesh.count;i++){
 mesh.getMatrixAt(i,roofMatrix);roofPosition.setFromMatrixPosition(roofMatrix);roofScale.setFromMatrixScale(roofMatrix);
 if(mesh===ceiling){if(roofPosition.y<3.6)continue;ceilingBays++;}
 assert(roofPosition.z-half>17.18&&roofPosition.z+half<25.81,'new fixtures cannot cross bulkheads');
 assert(roofPosition.y>3.16,'kept overhead, no route changes');
 if(mesh===optics){
  optics.getColorAt(i,roofTint);
  assert(roofTint.b>roofTint.r,'both lamp banks use the new cool palette');
  if(roofPosition.x===0)center118.push(roofPosition.clone());
 }
}
assert.equal(ceilingBays,3,'three enclosed ceiling bays');
assert.equal(center118.length,33,'eleven glowing strips in each spine bay');
for(const c of spine118)assert(center118.some(p=>p.distanceTo(c)<1e-4),'central reflections are aligned to actual ceiling strips');
assert(!room50.children.some(o=>o.isLight),'decor does not spawn lights outside the shared light pool');
assert(room50.getObjectByName('lab02-status-screen'));
test46.position.set(0,1.7,22);ids.quality.value='high';raf();
assert(room50.visible&&room50.getObjectByName('lab02-grow-haze').visible&&room50.getObjectByName('lab02-bench-haze').visible);
ids.quality.value='low';raf();assert(!room50.getObjectByName('lab02-grow-haze').visible);assert(sheen111.visible&&sheen111.material.uniforms.low.value===1,'satin reflections have a mobile fallback');
test46.position.set(0,1.7,32);raf();assert(!room50.visible,'plant-lab effects stay outside wake room');
test46.position.set(0,1.7,13);raf();assert(!room50.visible,'plant-lab effects stay outside the airlock');
const iso50=new Three.Scene(), calm50=ctx.window.EdenPlantLab.build(Three,iso50,d,{still:true});
calm50.tick(1800,'high',null,true);
assert(!calm50.root.getObjectByName('lab02-grow-haze').visible);
assert(calm50.root.getObjectByName('lab02-grow-diffuser').visible);
calm50.tick(1801,'high',null,false);
assert(!calm50.root.getObjectByName('lab02-grow-diffuser').visible);
calm50.tick(1802,'high',null,true);
const byName50=name=>calm50.root.getObjectByName('lab02-'+name), oxygen50=byName50('oxygen-screen'), filter50=byName50('filter-screen');
assert.match(oxygen50.userData.reading,/^8,9.*—$/);
calm50.tick(2000,'high',null,true,true);
assert.match(oxygen50.userData.reading,/^8,9.*7,8$/);
assert.equal(filter50.userData.reading,'ПОДГОТОВКА');
calm50.tick(2100,'low',null,true,true,true,false,2);
assert.equal(filter50.userData.reading,'РАЗБАВЛЕНО');
assert(byName50('diluted-level').visible&&!byName50('filtered-water').visible);
calm50.tick(2200,'low',null,true,true,true,true,3);
assert.equal(filter50.userData.reading,'В ЖУРНАЛЕ');
assert(!byName50('diluted-level').visible&&byName50('filtered-water').visible&&byName50('filter-residue').visible);
const settledVersion=filter50.material.map.version;
calm50.tick(3200,'low',null,true,true,true,true,4);
assert.equal(filter50.material.map.version,settledVersion,'static readings only redraw on a relevant state change');
assert(!byName50('oxygen-sweep').visible,'reduce motion disables the oxygen sweep');
calm50.dispose();assert.equal(iso50.children.length,0);
const bioscene=new Three.Scene(),bios=ctx.window.EdenPlantLab.build(Three,bioscene,d),bioscam={position:{z:24}};
const graph=bios.root.getObjectByName('lab02-oxygen-screen'),sweep=bios.root.getObjectByName('lab02-oxygen-sweep');
bios.tick(1000,'low',bioscam,false,false);
assert.equal(graph.userData.samples.start,8);assert.equal(graph.userData.samples.light,null);assert.equal(graph.userData.samples.dark,null);
bios.tick(1100,'low',bioscam,false,true,false,false,1,true);
assert.equal(graph.userData.samples.dark,7.8);assert.equal(graph.userData.samples.light,null);assert(!sweep.visible);
bios.tick(5000,'low',bioscam,false,true,false,false,1);
assert(sweep.visible);assert.equal(sweep.material.uniforms.phase.value,0);
const stillImage=graph.material.map.version;
bios.tick(5800,'low',bioscam,false,true,false,false,1);
assert.equal(sweep.material.uniforms.phase.value,.5);assert.equal(graph.material.map.version,stillImage);
bios.tick(6600,'low',bioscam,false,true,false,false,1);assert(!sweep.visible);
bios.tick(6700,'low',bioscam,true,true,false,false,2);assert.equal(graph.userData.samples.light,8.9);
const finished=graph.material.map.version;
bios.tick(9000,'low',bioscam,true,true,true,true,3);assert.equal(graph.material.map.version,finished,'filter does not reupload the oxygen graph');
bios.dispose();
const restored=ctx.window.EdenPlantLab.build(Three,bioscene,d);
restored.tick(15000,'medium',bioscam,true,true,false,false,2);assert(!restored.root.getObjectByName('lab02-oxygen-sweep').visible,'old saves show results without replaying the sweep');
restored.dispose();
const filterScene109=new Three.Scene(), rig109=ctx.window.EdenPlantLab.build(Three,filterScene109,d);
const mix109=n=>rig109.root.getObjectByName('lab02-'+n), viewer109={position:{z:23.7}};
assert(mix109('filter-legend').position.z>22&&mix109('filter-screen').position.z>21.6,'the model is on the interactive table');
assert(mix109('filter-paper').material.side===Three.DoubleSide);
rig109.tick(1000,'low',viewer109,true,true,false,false,2);assert(mix109('unfiltered-mixture').visible);
rig109.tick(1100,'low',viewer109,true,true,true,false,2,true);
assert(mix109('diluted-level').visible&&!mix109('filtered-water').visible);
assert(mix109('diluted-level').children[0].scale.y>mix109('unfiltered-mixture').children[0].scale.y);
rig109.tick(1200,'low',viewer109,true,true,true,true,2,true);
assert(mix109('filter-residue').visible&&mix109('filtered-water').visible&&!mix109('filter-flow').visible);
assert(mix109('filtered-water').position.x>mix109('filter-residue').position.x);
rig109.tick(10000,'low',viewer109,true,true,true,true,3);
assert(mix109('filter-flow').visible,'show the flow when the player can see it');
rig109.tick(12300,'low',viewer109,true,true,true,true,3);
assert(!mix109('filter-flow').visible&&mix109('filter-residue').visible,'stop the flow but keep the residue');
rig109.dispose();

console.log('PASS second-room plant cabinets, textured deck, quality, and no leakage into wake room or airlock.');
const outside51=ctx.inspect().camera.parent.getObjectByName('closed-bulkhead-outside');
assert(outside51.children.length>50,'offstage meshes grouped');
ids.pauseBtn.onclick();ids.start.onclick();ids.skipWake.onclick();raf();
assert.equal(ctx.inspect().camera.parent.getObjectByName('closed-bulkhead-outside').visible,false);
go(1.05,29.74,'БОРТОВОЙ');choose('Включить питание');raf();
assert.equal(ctx.inspect().camera.parent.getObjectByName('closed-bulkhead-outside').visible,true);
console.log('PASS meshes beyond the sealed bulkhead do not render before opening, then reappear.');
const scene52=new Three.Scene(), art52=ctx.window.EdenAirlockArt.build(Three,scene52,d);
const grade52=art52.root.getObjectByName('airlock-gauge-pointer'),
ambient52=art52.root.getObjectByName('airlock-floor-vapor'),day52=art52.root.getObjectByName('airlock-outside-light');
assert(grade52&&ambient52&&day52);
assert.equal(art52.root.children.filter(x=>x.name==='airlock-grip-panel').length,12);
art52.tick(1000,'low',{position:{z:14}},3);const before52=grade52.rotation.z;
assert(!ambient52.visible&&day52.material.uniforms.enable.value===0);
art52.tick(1000,'high',{position:{z:14}},4);assert(grade52.rotation.z<before52&&ambient52.visible&&day52.material.uniforms.enable.value===0);
art52.tick(1000,'high',{position:{z:14}},5);assert(grade52.rotation.z<0&&day52.material.uniforms.enable.value===1);
art52.tick(1000,'high',{position:{z:32}},5);assert(!art52.root.visible);
art52.dispose();assert.equal(scene52.children.length,0);
const quiet52=ctx.window.EdenAirlockArt.build(Three,scene52,d,{still:true});quiet52.tick(3100,'high',null,5);assert(!quiet52.root.getObjectByName('airlock-floor-vapor').visible);quiet52.dispose();
console.log('PASS local airlock artwork, locked/ready/open readings, adaptive haze and no spill outside scene.');
const zone53=new Three.Scene(), art53=ctx.window.EdenCourtyardArt.build(Three,zone53,d,{still:true});
assert(art53.root&&!art53.root.visible);
const slabs53=art53.root.children.filter(x=>x.name==='court-cracked-slab');
assert.equal(slabs53.length,25);
assert.equal(art53.root.children.filter(x=>x.name==='court-wayfinding').length,3);
const puddles53=art53.root.children.filter(x=>x.name==='court-wet-patch');
art53.tick(1000,'low',{position:{z:3}});assert(art53.root.visible&&puddles53.filter(o=>o.visible).length===2);assert.equal(slabs53[0].material.bumpMap,null);
art53.tick(1000,'high',{position:{z:3}});assert(slabs53[0].material.bumpMap&&puddles53.every(o=>o.visible));
assert.equal(puddles53[0].material.uniforms.clock.value,0,'reduced-motion stops rain ripples');
art53.tick(1000,'high',{position:{z:-24}});assert(!art53.root.visible,'new courtyard art does not stretch to city');
art53.dispose();assert.equal(zone53.children.length,0);
console.log('PASS courtyard scope, labelled entrances, wet pavement graphics tiers, cleanup and accessible animation.');
const street54=ctx.inspect().streetSet,cam54=ctx.inspect().camera;
cam54.position.set(0,1.7,-23);
street54.tick(cam54,true,'high',800);
const rain54=street54.root.children.filter(o=>o.name==='street-reflected-signal');
assert.equal(rain54.length,5);assert(rain54.every(o=>o.visible));assert(rain54[0].material.uniforms.clock.value>.7);
street54.tick(cam54,true,'low',1200);assert.equal(rain54.filter(o=>o.visible).length,3);assert.equal(rain54[0].material.uniforms.clock.value,0);
cam54.position.set(0,1.7,-61);street54.tick(cam54,true,'high',1500);assert(!street54.root.visible);
assert(street54.root.children.filter(x=>x.isInstancedMesh).length<=9,'street batching remains unchanged');
const isolated54=new Three.Scene(),calm54=ctx.window.EdenStreet.build(Three,isolated54,{still:true});
cam54.position.set(0,1.7,-23);calm54.tick(cam54,true,'high',2000);
assert.equal(calm54.root.getObjectByName('street-reflected-signal').material.uniforms.clock.value,0);
calm54.dispose();assert.equal(isolated54.children.length,0);
console.log('PASS street-local reflections, reduced motion, low/high cost, and fixed draw batching.');

const testAnnex=new Three.Scene(), calmAnnex=ctx.window.EdenAnnexArt.build(Three,testAnnex,d,{still:true});
calmAnnex.tick(0,'high',{position:{z:-50}},0,false);assert.equal(calmAnnex.root.visible,false);
calmAnnex.tick(0,'high',{position:{z:-99}},0,false);assert(calmAnnex.root.visible);
const testRing=calmAnnex.root.getObjectByName('array-status-ring').material;
const fixed=testRing.emissiveIntensity;calmAnnex.tick(1777,'high',{position:{z:-99}},0,false);assert.equal(fixed,testRing.emissiveIntensity);
assert(calmAnnex.root.children.length<=14,'annex art stays in batched draw budget');
calmAnnex.dispose();assert.equal(testAnnex.children.length,0);
console.log('PASS annex receiver story states, route access, draw budget, reduced motion and cleanup.');

// The primary route is a complete calm intro; legacy capsule animation remains separately testable.
ids.pauseBtn.onclick();ids.start.onclick();ctx.inspect().clock.getDelta=()=>.04;
assert(ctx.inspect().wakeSequence.calm);
assert(!ids.wakeFilm.hidden&&!ids.wakeDim.hidden);
assert(Number(ids.wakeDim.style.opacity)>.9,'a separate fading shade covers the view beneath the moving eyelids');
const calmCap=ctx.inspect().recovery.root;
frames(41);if(muted)assert(heard('medicalBrain'));assert(calmCap.getObjectByName('eden-capsule-health-glass').visible);
frames(210);assert.equal(ids.visualCueTitle.textContent,'КАПСУЛА');if(muted)assert(heard('medicalWelcome'));assert(calmCap.getObjectByName('eden-capsule-pressure-vapor').visible);
assert(!ctx.inspect().recovery.shattered&&!ctx.inspect().breachEnemy);
frames(195);assert(!ctx.inspect().waking&&!ctx.inspect().recovery.shattered);
assert(calmCap.getObjectByName('eden-capsule-canopy').visible&&JSON.parse(storage['eden-checkpoint-2089']).calmIntroSeen,'intact lid stays raised and the event is saved');
if(!muted)for(const key of ['medicalBrain','medicalHeart','medicalAwake','medicalWelcome','medicalOrientation'])assert(voices.includes(key),'timed EVA cue: '+key);
assert.equal(ctx.activeWaypoint()[2],'Стойка костюмов');
assert.equal(ids.voiceHud.children.at(-1).textContent,'medicalOrientation');
const beforeRestore=voices.filter(k=>k==='medicalOrientation').length;
ids.pauseBtn.onclick();ctx.reloadForTest();
assert.equal(ctx.activeWaypoint()[2],'Бортовой журнал','returning to a checkpoint resumes the original journal goal');
assert.equal(voices.filter(k=>k==='medicalOrientation').length,beforeRestore,'no repeated introduction from a saved game');
ids.pauseBtn.onclick();ctx.launchLegacyIntroTest();

ctx.inspect().clock.getDelta=()=>.04;
assert(ctx.inspect().waking&&!ids.recoveryHud.hidden);
const startArt=ctx.inspect().recovery.root;
const canopy=startArt.getObjectByName('eden-capsule-canopy'),glazing=startArt.getObjectByName('eden-capsule-glazing');
assert(canopy.visible&&glazing.visible);
const curvedGlass=startArt.getObjectByName('eden-capsule-curved-glass');
curvedGlass.geometry.computeBoundingBox();
assert(curvedGlass.geometry.boundingBox.max.y-curvedGlass.geometry.boundingBox.min.y>.085);
const originalPivot=canopy.localToWorld(new ctx.window.THREE.Vector3(0,1.589,1.31));

const checkGrips=['eden-capsule-pull-left','eden-capsule-pull-right'];
assert(checkGrips.every(name=>startArt.getObjectByName(name)),'gloves have distinct physical grips');
let sawSleeves=false;
let maxLook=0,minLook=0;
for(let f=0;f<256;f++){
 raf();const {rotation}=ctx.inspect().camera;
 if(ctx.inspect().wakeSequence.stage==='waking'){maxLook=Math.max(maxLook,rotation.y);minLook=Math.min(minLook,rotation.y);}
 if(ctx.inspect().wakeSequence.stage==='opening'&&ctx.inspect().wakeSequence.age>1.1){
  const sleeves=[];ctx.inspect().camera.traverse(o=>{if(o.name==='eden-capsule-sleeve')sleeves.push(o)});
  sawSleeves ||= sleeves.length===2&&sleeves.every(o=>o.visible&&o.scale.y>.39);
 }
}
assert(sawSleeves,'both arms extend continuously into frame');
assert(maxLook>.33&&minLook<-.33,'the opening actually looks to both sides');
assert(ctx.inspect().wakeSequence.elapsed>=10,'longer undisturbed recovery before alarm');
assert.equal(ctx.inspect().wakeSequence.stage,'alarm');assert(heard('capsuleAlarm'));assert(!ids.recoveryAction.hidden);assert.match(ids.recoveryLine.textContent,/повторный сон/i);
ids.recoveryAction.onclick();assert.equal(ctx.inspect().wakeSequence.stage,'hit');
assert(ids.recoveryReadout.hidden&&ids.recoveryAction.hidden,'the impact stays clear of overlays');
const glassOne=startArt.getObjectByName('eden-capsule-glass-local-1'),glassTwo=startArt.getObjectByName('eden-capsule-glass-local-2');
const [beatA,beatB]=ctx.window.EdenRecovery.contacts;
const holeAt=(mesh,beat)=>{
 startArt.updateMatrixWorld(true);
 return new Three.Raycaster(new Three.Vector3(beat.x,2.4,34.71+beat.z),new Three.Vector3(0,-1,0)).intersectObject(mesh).length===0;
};
frames(15);
assert(startArt.getObjectByName('eden-capsule-first-crack-0').visible&&curvedGlass.visible,'first collision starts local cracks');
frames(7);
assert(glassOne.visible&&!glassTwo.visible&&!curvedGlass.visible&&glazing.visible,'first hole does not remove the pane');
assert(holeAt(glassOne,beatA)&&!holeAt(glassOne,beatB),'geometry contains one actual opening');
frames(20);
assert(glassTwo.visible&&glazing.visible&&canopy.rotation.x===0,'second hole does not lift the lid');
assert(holeAt(glassTwo,beatA)&&holeAt(glassTwo,beatB)&&!holeAt(glassTwo,{x:.61,z:.78}),'the rest of glazing stays physically intact');
assert(startArt.getObjectByName('eden-capsule-fragments').visible);
frames(20);
assert.equal(ctx.inspect().wakeSequence.stage,'unlatch');
frames(117);
assert.equal(ctx.inspect().wakeSequence.stage,'unlatch','opening waits for the player, with no auto-lift');
assert(!ids.recoveryAction.hidden&&ids.recoveryAction.textContent.includes('Открыть капсулу'));
assert.equal(canopy.rotation.x,0);
ids.recoveryAction.onclick();assert.equal(ctx.inspect().wakeSequence.stage,'exit');
frames(19);assert(canopy.rotation.x<.03,'hands take the handles before raising the cover');
frames(41);assert(canopy.rotation.x>1.17,'the frame lifts on its hinge');
assert(originalPivot.distanceTo(canopy.localToWorld(new ctx.window.THREE.Vector3(0,1.589,1.31)))<1e-5,'rear hinge stays planted');
assert(ctx.inspect().camera.position.y<1.46,'player is not instantly standing when the lid reaches its stop');
frames(104);
assert(!ctx.inspect().waking&&ids.recoveryHud.hidden);assert.equal(ctx.inspect().camera.position.z,32);
assert(canopy.visible&&glassTwo.visible&&canopy.rotation.x>1.17,'opened frame retains the actual broken pane');
assert(!startArt.getObjectByName('eden-capsule-fragments').visible,'no airborne fragments remain after exit');
const debris=startArt.getObjectByName('eden-capsule-ground-glass');
assert(debris.visible&&ctx.inspect().recovery.shattered);
assert.equal(debris.children.reduce((sum,o)=>sum+o.count,0),27,'visible pieces land and stay after exit');
const matrix=new Three.Matrix4(),groundPoint=new Three.Vector3();
for(const batch of debris.children)for(let i=0;i<batch.count;i++){
 batch.getMatrixAt(i,matrix);groundPoint.setFromMatrixPosition(matrix);
 assert(groundPoint.y>.009&&groundPoint.y<.05&&ctx.pass(groundPoint.x,groundPoint.z,.015),'each fragment sits on walkable floor');
}
ctx.inspect().recovery.reset();assert(debris.visible,'resting debris survives normal interaction resets');

const fallback=ctx.window.EdenRecovery.sequence();
for(let i=0;i<280;i++)fallback.tick(.10);
assert.equal(fallback.stage,'unlatch','alarm fallback never leaves the player stuck without an action');
assert.equal(fallback.act(),'exit');
for(let i=0;i<67;i++)fallback.tick(.10);
assert.equal(fallback.stage,'done');
const rack=ctx.inspect().interactives.find(s=>s.name==='СТОЙКА С КОСТЮМОМ');
assert(rack&&ctx.inspect().recovery.root.getObjectByName('eden-eva-gear'));
assert(!ctx.pass(rack.mesh.position.x,rack.mesh.position.z,.34));
go(rack.mesh.position.x,rack.mesh.position.z,'КОСТЮМ');
const walkNodes=o=>[o,...o.children.flatMap(walkNodes)];
const nodes=walkNodes(ids.labbody);
assert.equal(nodes.filter(o=>o.className==='esm-card').length,14);
const newRig=ctx.inspect().recovery.root.getObjectByName('eden-eva-gear');
const wornPreview=ctx.inspect().recovery.portrait();
const chest=newRig.getObjectByName('eden-eva-main-chest');
const frontPlates=newRig.getObjectByName('eden-thorax-plates');
assert.equal(frontPlates.count,2);
assert.equal(frontPlates.material.map.name,'eden-eva-edge-wear');
assert.equal(wornPreview.getObjectByName('eden-thorax-plates').material,frontPlates.material);
assert.equal(wornPreview.getObjectByName('eden-eva-main-chest').material,chest.material);
ctx.inspect().recovery.configure({wear:false});assert.equal(frontPlates.material.map.name,'eden-eva-paint');
ctx.inspect().recovery.configure({wear:true});
const track=[[0,0],[.4,1],[1,1.6]],poseEps=1e-5, poseAt=t=>ctx.window.EdenRecovery.posePath(t,track)[0];
const beforeKnot=(poseAt(.4)-poseAt(.4-poseEps))/poseEps,afterKnot=(poseAt(.4+poseEps)-poseAt(.4))/poseEps;
assert(beforeKnot>.25&&Math.abs(beforeKnot-afterKnot)<.002,'monotone hand path flows through marks without an artificial pause');
const outerGlass=newRig.getObjectByName('eden-curved-visor');
assert(outerGlass.material.isMeshPhysicalMaterial&&outerGlass.material.envMap);
assert(outerGlass.geometry.attributes.position.count>200,'visor is curved mesh rather than a flat face');
assert(newRig.getObjectByName('eden-contoured-undersuit').geometry.attributes.normal.count>100);
assert.equal(outerGlass.geometry,wornPreview.getObjectByName('eden-curved-visor').geometry);
for(const name of ['eden-visor-gasket','eden-helmet-intake-cover','eden-eva-temple--1','eden-eva-chest-yoke','eden-eva-shoulder-isolators','eden-eva-service-id']){
 const rackPart=newRig.getObjectByName(name),previewPart=wornPreview.getObjectByName(name);
 assert(rackPart?.isMesh&&previewPart?.isMesh,'rack and preview share '+name);
 assert.equal(rackPart.material,previewPart.material);
}
assert(eyePreviewModelSharesFinish());
function eyePreviewModelSharesFinish(){
 const held=ctx.inspect().camera.getObjectByName('eden-lifted-helmet');
 return held.getObjectByName('eden-visor-gasket')?.geometry===newRig.getObjectByName('eden-visor-gasket').geometry&&
  held.getObjectByName('eden-curved-visor').material===outerGlass.material;
}

assert(nodes.some(o=>o.className==='esm-preview'));
nodes.find(o=>o.className==='esm-color'&&o.attrs['aria-label']==='Красный').onclick();
const confirmTone=nodes.find(o=>o.className==='esm-confirm');
assert.equal(confirmTone.disabled,false,'a preview waits for the player to save');
confirmTone.onclick();
assert.equal(ctx.inspect().recovery.selected,'red');
assert.equal(storage['eden-suit-color-1'],'red');
const lightSwitch=nodes.filter(o=>o.attrs.role==='switch')[1];
lightSwitch.onclick();assert.equal(lightSwitch.attrs['aria-checked'],'false');
assert.equal(JSON.parse(storage['eden-suit-options-1']).lights,false);
const tinyLeds=newRig.getObjectByName('eden-helmet-assembly').children.filter(o=>o.isMesh&&o.material.isMeshBasicMaterial);
assert(tinyLeds.length===2&&tinyLeds.every(o=>!o.visible),'lights option also hides the nested helmet LEDs');
const emblemSwitch=nodes.filter(o=>o.attrs.role==='switch')[0];
emblemSwitch.onclick();assert(!ctx.inspect().recovery.root.getObjectByName('eden-protocol-emblem').visible);
nodes.find(o=>o.className==='esm-wear').onclick();
assert.equal(ctx.inspect().dressFor,0);assert(!html.includes('id="dressStatus"'));
const dressSeconds=ctx.window.EdenRecovery.dressingSeconds;
const eyeRig=ctx.inspect().camera.children.find(g=>g.getObjectByName('eden-dress-anatomical'));
const dressRoot=eyeRig.getObjectByName('eden-dress-anatomical');
const leftHand=dressRoot.getObjectByName('eden-dress-left'),rightHand=dressRoot.getObjectByName('eden-dress-right');
assert(leftHand.getObjectByName('eden-dress-thumb').position.x>0&&rightHand.getObjectByName('eden-dress-thumb').position.x<0,'dorsal-view thumbs point to the center on their own hands');
while(ctx.inspect().dressFor<dressSeconds*.208)raf();
assert(leftHand.userData.gloveCoverage>.1&&leftHand.userData.gloveCoverage<.9);
assert.equal(rightHand.userData.gloveCoverage,0,'only the receiving hand changes on the first fitting');
const singleGlove=leftHand.children[0].material;
assert.equal(singleGlove.customProgramCacheKey(),'eden-slide-glove-121');
while(ctx.inspect().dressFor<dressSeconds*.46)raf();
assert.equal(leftHand.userData.glove,'red');
assert(rightHand.userData.gloveCoverage>.1&&rightHand.userData.gloveCoverage<.9,'right glove rolls on separately');
assert.equal(leftHand.children[0].material,singleGlove,'coverage animates on the same hand surface');
while(ctx.inspect().dressFor<dressSeconds*.76)raf();
assert.equal(rightHand.userData.glove,'red');
const physicalHelmet=eyeRig.getObjectByName('eden-lifted-helmet');
assert(physicalHelmet.visible&&physicalHelmet.position.z<-.4,'the carried helmet is visibly lifted in front of the camera');
assert(ids.visorBoot.hidden&&ids.helmetShade.hidden,'screen does not black out until the helmet is near the head');
while(ctx.inspect().dressFor<dressSeconds*.855)raf();
assert(!physicalHelmet.visible&&Number(ids.helmetShade.style.opacity)>.97&&ids.visorBoot.hidden,'no near-plane intersection; goes dark before system starts');
while(ctx.inspect().dressFor<dressSeconds*.88)raf();
assert.equal(ids.visorBoot.dataset.phase,'seal');
const opticalDark=Number(ids.helmetShade.style.opacity);
while(ctx.inspect().dressFor<dressSeconds*.91)raf();
assert.equal(ids.visorBoot.dataset.phase,'seal');
assert(!physicalHelmet.visible&&Number(ids.helmetShade.style.opacity)<opticalDark);
const flexStart=leftHand.children.slice(-5).map(o=>o.rotation.x);
while(ctx.inspect().dressFor<dressSeconds*.94)raf();
assert(leftHand.children.slice(-5).some((o,i)=>Math.abs(o.rotation.x-flexStart[i])>.06),'the model flexes articulated fingers after sealing the helmet');
while(ctx.inspect().dressFor<dressSeconds*.96)raf();
assert.equal(ids.visorBoot.dataset.phase,'scan');
while(ctx.inspect().dressFor!==null)raf();
assert.equal(ids.visorBoot.dataset.phase,'ready');assert.equal(ids.visorMeter.style.width,'100%');
for(const id of ['visorOxygen','visorHeat','visorAir']){assert.equal(ids[id].dataset.ready,'true');assert.equal(ids[id+'Bar'].style.width,'100%');}
assert.equal(ctx.inspect().dressFor,null);assert(ctx.inspect().suitWorn&&!ids.suitWear.hidden&&ids.helmetShade.hidden);
assert.equal(ids.suitTone.textContent,'Красный');assert.equal(storage['eden-suit-equipped-1'],'1');
console.log('PASS capsule: wake, jam/alarm, touch strike, glass, skip and timeout; walk around suit rack, select and dress in a persistent color.');

const doorScene=new Three.Scene(),baseDoor=new Three.Mesh(new Three.BoxGeometry(7.1,3.3,.24),new Three.MeshBasicMaterial());
baseDoor.position.set(0,1.65,26.1);doorScene.add(baseDoor);
const rebuildDoor=ctx.window.EdenCinematic.build(Three,doorScene,null,{shipDoor:baseDoor});
const newDoor=doorScene.getObjectByName('medbay-sliding-door');
const leafFaces=[];newDoor.traverse(o=>{if(o.name==='medbay-door-face')leafFaces.push(o)});
assert.deepEqual(leafFaces.map(face=>face.scale.x),[-1,1]);
assert(newDoor.visible,'medbay facade shields the locked door');
const closedXs=newDoor.children.map(o=>o.position.x);
rebuildDoor.tick(0,'low');baseDoor.visible=false;
for(let step=1;step<31;step++)rebuildDoor.tick(step*50,'low');
assert(!newDoor.visible&&newDoor.children.every((o,i)=>Math.abs(o.position.x)>Math.abs(closedXs[i])),'new face tracks the original door clear of the doorway');
baseDoor.visible=true;
for(let step=31;step<61;step++)rebuildDoor.tick(step*50,'low');
assert(newDoor.visible&&newDoor.children.every((o,i)=>o.position.x===closedXs[i]),'medbay facade closes again on a fresh game');
rebuildDoor.dispose();
console.log('PASS asymmetric medbay face follows the original airlock state.');

if(muted){assert.equal(voices.length,0);assert.equal(sounds,0);console.log('PASS entire prologue, original puzzle and portal without a played cue or voice');}
