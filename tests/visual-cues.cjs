const assert=require('node:assert/strict');
const fs=require('node:fs');
const cues=require('../dist/visual-cues.js');
const els=new Map();
const $=key=>{if(!els.has(key))els.set(key,{hidden:true,dataset:{},textContent:''});return els.get(key);};
let t=0;
const actor=cues.mount($,()=>t),status=$('visualCue');
assert.equal(actor.show('seal'),true);assert.equal(status.hidden,false);
assert.match($('visualCueText').textContent,/крышка/i);
assert.equal(actor.show('seal'),false,'repeat cues do not flood messages');
t+=300;assert.equal(actor.show('breach'),true);
assert.equal(status.dataset.alert,'warning');
assert.match($('visualCueText').textContent,/стена медотсека/);
assert.equal(actor.show('seal'),false,'urgent state wins');
t+=4700;actor.tick();assert.equal(status.hidden,true);
assert(actor.show('portal'));assert.match($('visualCueText').textContent,/пройди|войди/i);
actor.hide();assert.equal(status.hidden,true);

const main=fs.readFileSync('dist/index.html','utf8'),hangar=fs.readFileSync('dist/expedition.js','utf8');
assert.match(main,/controlConfig\.subtitles\|\|!\$\('sound'\)\.checked/);
assert.match(main,/function radio[\s\S]*?title\.textContent=[^\n]*line\.speaker/);
assert.match(main,/aria-label="Расшифровка сигналов"/);
assert.match(hangar,/\(tell\|\|captions\.checked\)/);
assert.match(hangar,/now>=cue\.until\|\|!cue\.tell&&!captions\.checked/);
assert.match(hangar,/\$\('speaker'\)\.textContent=row\[0\];\$\('words'\)\.textContent=row\[1\]/);
for(const [scene,sound] of Object.entries({
 engineering:'audioEnabled',habitation:'audioOn',command:'sound',descent:'sound','mayak-base':'sound',
 'night-square':'sound','east-hospital':'sound',genesis:'sound','genesis-archive':'sound',
 'other-world':'sound','orion-expedition':'sound','echo-arenas':'sound','capsule-complex':'sound',
 'evacuation-finale':'sound','mayak-epilogue':'sound'})){
 const src=fs.readFileSync('dist/'+scene+'.js','utf8');
 assert.ok(src.includes('pref.subtitles===false&&'+sound+'&&pref.voice!==0&&pref.draft!==false'),scene);
 assert.ok(fs.readFileSync('dist/'+scene+'.html','utf8').includes(scene+'.js?v=183'),scene);
}
console.log('Named subtitle fallback, essential cue priority, durations, duplicate throttling and no audio dependency OK');
