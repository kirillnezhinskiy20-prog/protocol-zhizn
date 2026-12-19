const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('dist/story-mode.js','utf8');
const env=storage=>{const window={localStorage:storage};vm.runInNewContext(source,{window});return window.EdenStoryMode;};
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const mode=env(storage);
assert.equal(mode.mode(),'normal');assert.equal(mode.mode('hard'),'hard');assert.equal(mode.mode('__proto__'),'normal');assert.equal(mode.hurt(18),18);
const field={};mode.bind(field);assert.equal(field.value,'normal');field.value='story';field.onchange();
const resumed=env(storage);
assert.equal(resumed.mode('hard'),'story');assert.equal(resumed.scale(),.55);assert.equal(resumed.hurt(20),11);assert.equal(resumed.hurt(1),1);assert.equal(resumed.hurt(0),0);
resumed.choose('normal');assert.equal(env(storage).mode('hard'),'normal');
const denied=env({getItem(){throw Error()},setItem(){throw Error()}});
denied.choose('story');assert.equal(denied.active(),true);assert.equal(denied.hurt(9),5);
const H=require('../dist/context-help.js'),guide=H.create({guided:()=>true}),normal=H.create();
guide.request('scan');normal.request('scan');
assert.equal(guide.tick({key:'scan',dt:.1}).level,2);assert.equal(normal.tick({key:'scan',dt:.1}).level,1);
const direct=H.create({guided:()=>true});
for(let i=0;i<60;i++)assert.equal(direct.tick({key:'suit',dt:.25,auto:false}),null,'opt-out still holds');
const safe=H.create({guided:()=>true});
for(let i=0;i<60;i++)assert.equal(safe.tick({key:'suit',dt:.25,quiet:false}),null,'never during dialogue');
let result;
for(let i=0;i<53;i++)result=safe.tick({key:'suit',dt:.25});
assert.equal(result.level,2);assert.equal(result.reason,'stalled');
for(const [page,logic] of Object.entries({
 index:'context-help.js',expedition:'expedition.js',engineering:'engineering-encounter.js',
 command:'command-arena.js', 'night-city':'night-city-combat.js','night-square':'night-square-arena.js',
 'mayak-base':'night-square-arena.js',genesis:'genesis-research-arena.js','genesis-archive':'genesis-archive-state.js',
 'echo-arenas':'echo-arenas-state.js','evacuation-finale':'evacuation-finale-state.js'})){
 const html=fs.readFileSync('dist/'+page+'.html','utf8');
 const versionOf=name=>Number(html.match(new RegExp(name.replaceAll('.','\\.')+'\\?v=(\\d+)'))?.[1]);
 assert.ok(versionOf('story-mode.js')>=182&&versionOf(logic)>=182&&html.indexOf('story-mode.js')<html.indexOf(logic),page);
}
console.log('Story setting: reliable persistence, old default, friendlier damage, direct opt-out hints, combat entry coverage OK');
const D=require('../dist/engineering-deck.js'),E=require('../dist/engineering-encounter.js');
function engineeringDamage(playerScale){
 const events=[];
 const sim=E.create(D,{},{playerScale,event:e=>events.push(e)});
 const foe=sim.foes.find(e=>e.id==='p1');
 const player=[[foe.x,foe.z+.97],[foe.x+.97,foe.z],[foe.x-.97,foe.z],[foe.x,foe.z-.97]]
  .find(([x,z])=>D.pass(sim.snapshot(),x,z,.34)&&sim.nav.direct(sim.snapshot(),foe,{x,z},.12));
 assert.ok(player);
 for(let i=0;i<6&&!events.some(e=>e.type==='playerImpact');i++)sim.tick(.04,{x:player[0],z:player[1],y:1.6});
 assert.ok(events.some(e=>e.type==='playerImpact'));
 return sim.snapshot();
}
const hard=engineeringDamage(1),gentle=engineeringDamage(.55);
assert.equal(hard.hp,92);assert.equal(gentle.hp,96);
for(const key of ['phase','kills','battery','energy','credits'])assert.deepEqual(gentle[key],hard[key],key);
console.log('Engineering deck: actual enemy hit deals 4 instead of 8, story state unchanged');
