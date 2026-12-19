const assert=require('node:assert/strict');
const fs=require('node:fs');
const choreo=require('../dist/pet-choreography.js');
assert.equal(choreo.stage(0),'speech');
assert.equal(choreo.stage(choreo.SPEECH_SECONDS-.01),'speech');
assert.equal(choreo.stage(choreo.SPEECH_SECONDS),'collar');
assert.equal(choreo.stage(choreo.LENGTH),'idle');
for(const filename of ['jordan-sequence','sanasa','gold','fashion-3d','profile','chico-yell']){
 assert(fs.statSync(require.resolve('../dist/pet-sounds/'+filename+'.mp3')).size>5000);
}
assert(!fs.existsSync(require('node:path').join(__dirname,'../dist/pet-sounds/jordan-dance.mp3')));
console.log('PASS original audio manifest and speech-before-collar intervals');
const T=require('../dist/vendor/three.min.js'),nav=require('../dist/player-navigation.js'),state=require('../dist/pet-state.js'),{mount}=require('../dist/pet-companion.js');
global.EdenPetChoreo=choreo;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(), root=new T.Group(),head=new T.Group();
let voiceClock=0,last,events=[];root.add(head);head.position.y=.4;
camera.position.set(0,1.7,30);camera.lookAt(0,1.7,29);
const pet=mount(T,{scene,camera,models:{build:()=>({root,head,tick(_,v){last=v;},dispose(){root.parent?.remove(root);}})},state,nav,pass:()=>true,wallRay:()=>false,key:()=>0,announce(event){
 events.push(event);
 if(event==='jordan-sequence')return {duration:choreo.LENGTH,time:()=>voiceClock};
 return true;
}});
pet.set('jordan');pet.tick(.05,{enabled:true});camera.lookAt(head.getWorldPosition(new T.Vector3()));
for(let i=0;i<235;i++)pet.tick(.05,{enabled:true});
assert.deepEqual(events,['yo-chico','jordan-sequence']);
assert.equal(last.gesture,'jordan-speech');
assert.equal(last.sceneTime,0);
voiceClock=choreo.SPEECH_SECONDS-.02;pet.tick(.05,{enabled:true});
assert.equal(last.gesture,'jordan-speech','no collar animation before the song');
assert.equal(last.sceneTime,voiceClock,'lip sync keeps the original playback clock');
voiceClock=choreo.SPEECH_SECONDS;pet.tick(.05,{enabled:true});
assert.equal(last.gesture,'jordan-collar','the collar animation starts at the music cue');
assert.equal(last.sceneTime,0);
voiceClock=choreo.SPEECH_SECONDS+.36;pet.tick(.05,{enabled:true});
assert.equal(last.gesture,'jordan-collar');assert(Math.abs(last.sceneTime-.36)<1e-8);
assert(Math.abs(last.gestureAge-(choreo.LENGTH-voiceClock))<1e-7,'audio clock, not frame count, owns the remainder');
pet.tick(.05,{enabled:true,eva:true});assert.equal(last.gesture,'');
console.log('PASS original voice first, then collar animation synced to music; EVA cancellation retained');
