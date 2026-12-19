const assert=require('node:assert/strict');
const D=require('../dist/engineering-deck.js'),F=require('../dist/descent-route.js'),L=F.layout(D);
for(const world of Object.values(L)){
 assert(world.pass(...world.spawn));
 for(const a of Object.values(world.anchors))assert(world.pass(...a.slice(0,2)),a[2]);
 for(const [a,b,axis,v,lo,hi] of world.edges){const mid=(lo+hi)*.5,p=axis==='z'?[mid,v]:[v,mid];assert(world.pass(...p),a+' -> '+b);}
}
const events=[],saves=[],f=F.create({}, {event:q=>events.push(q.type==='cue'?q.id:q.type),checkpoint:q=>saves.push(q)});
assert(!f.skip()&&!f.log()&&!f.launch());assert(f.atlas()&&!f.atlas()&&f.check());
assert(f.board()&&f.leave()&&!f.launch());assert(f.board()&&f.launch());
assert.equal(F.create(f.save()).stage(),'seated');
for(let i=0;i<1300;i++)f.tick(.03);
assert.equal(f.stage(),'landed');
assert(events.includes('descentDepart')&&events.includes('descentCity')&&events.includes('descentDoubt')&&events.includes('descentTouch'));
assert(f.log()&&!f.log()&&f.save().logged);
const skip=F.create({phase:'seated',checked:true});assert(skip.launch()&&skip.skip()&&skip.save().landed);
assert.equal(F.frame(13,true).heat,0);assert(F.frame(13,false).heat>.32);
assert.equal(F.frame(29).phase,7);assert.equal(F.frame(3).night,0);
console.log('PASS descent route: hangar/landing collisions, exact timeline cues, safe skip, return from flight checkpoint and final state.');
