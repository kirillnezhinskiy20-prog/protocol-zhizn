const assert=require('node:assert/strict');
const D=require('../dist/engineering-deck.js'),C=require('../dist/command-deck.js'),N=require('../dist/engineering-encounter.js'),A=require('../dist/command-arena.js');
const deck=C.layout(D);
let events=[],saves=[];
const run=A.create(C,deck,N,{energy:30},{event:e=>events.push(e.type),checkpoint:q=>saves.push(q)});
const P=(x,z,h=1.58)=>({x,z,y:deck.terrain(x,z)+h});
for(const p of A.supplies)assert(deck.pass({},p.x,p.z));
assert.equal(run.use('west',P(-10.6,-21.5)),false);
function use(id){const [x,z]=C.stations[id];assert(run.use(id,P(x,z)));}
use('west');use('east');use('lower');
assert.equal(run.snapshot().phase,'arming');
const player=P(0,-29);for(let i=0;i<45;i++)run.tick(.06,player);
assert.equal(run.snapshot().phase,'fight');
assert.equal(run.roster.length,2);
assert(events.includes('wave'));
const foes=run.roster.filter(e=>e.hp);
for(let f=0;f<800&&run.roster.some(e=>e.hp)&&!run.down;f++){
 const e=foes.find(n=>n.hp);if(!e)break;
 const a=P(e.x, e.z+1.94,.98);
 const d={x:e.x-a.x,y:deck.terrain(e.x,e.z)+.79-a.y,z:e.z-a.z};
 run.fire(a,d);run.tick(.04,a);
}
assert.equal(run.snapshot().phase,'regroup');
assert(events.includes('pulse')&&events.includes('hit')&&events.includes('vanish'));
assert(run.pressure(player)===0);
const re=A.create(C,deck,N,run.snapshot());
assert.equal(re.snapshot().phase,'regroup');
for(let i=0;i<81;i++)re.tick(.06,player);assert.equal(re.snapshot().phase,'fight');
assert.equal(re.roster.length,3);
assert(A.line(deck,{phase:'signal'},P(0,-50),P(0,-52)));
assert(!A.line(deck,{phase:'arrival'},P(0,-50),P(0,-52)));
console.log('PASS command arena: physical terminal use, actual hits and waves, resources and restore, closed and reopened signal gate.');
const full=A.create(C,deck,N,{energy:99,credits:11});
for(const id of ['west','east','lower']){const [x,z]=C.stations[id];assert(full.use(id,P(x,z)));}
for(let wave=0;wave<3;wave++){
 const centre=P(0,-29);for(let n=0;n<75;n++)full.tick(.065,centre);
 assert.equal(full.snapshot().phase,'fight');assert.equal(full.snapshot().wave,wave);
 for(let f=0;f<1450&&full.snapshot().phase==='fight';f++){
  const e=full.roster.find(n=>n.hp);if(!e)break;
  const hitY=deck.terrain(e.x,e.z)+e.tune.h*.53;
  const positions=[[0,2.18],[0,-2.18],[2.18,0],[-2.18,0]].map(([x,z])=>P(e.x+x,e.z+z,1.12));
  const p=positions.find(p=>deck.pass({phase:'fight'},p.x,p.z)&&A.line(deck,{phase:'fight'},p,{x:e.x,y:hitY,z:e.z}));assert(p,e.id+' must be reachable');
  full.fire(p,{x:e.x-p.x,y:hitY-p.y,z:e.z-p.z});full.tick(.04,p);
 }
 assert.equal(full.snapshot().phase,wave<2?'regroup':'signal');
}
assert(full.use('contact',P(0,-54)));assert(full.snapshot().signal&&!full.down);
console.log('PASS command arena full: all three waves defeated by actual gameplay fire and the signal received.');
