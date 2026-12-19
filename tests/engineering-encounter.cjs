const assert=require('node:assert/strict');
const D=require('../dist/engineering-deck.js'),E=require('../dist/engineering-encounter.js');
const events=[],saves=[],e=E.create(D,{},{event:x=>events.push(x),checkpoint:x=>saves.push(x)});
for(const x of [...E.templates,...E.pickups])assert(D.pass({phase:'repaired'},x.x,x.z,.34),x.id);
const p=(x,z,y=1.35)=>({x,z,y});
assert.equal(e.interact('relay',p(5.1,-31)),false);
assert(events.some(x=>x.type==='relayBlocked'));
assert.equal(e.interact('battery',p(0,0)),false);
assert(e.interact('battery',p(-12.2,-25)));
assert(e.snapshot().battery);
assert.equal(e.interact('p1cell',p(1.7,-8)),true);
assert.equal(e.interact('p1cell',p(1.7,-8)),false);
assert.equal(e.snapshot().energy,40);
const f=e.foes.find(x=>x.id==='d1');const path=e.nav.path(e.snapshot(),p(-5.3,-25),p(5.25,-25));assert(path.length>3);
assert(e.fire(p(-5.5,-21.5),0,-1,false,-.1));assert.equal(f.hp,3);
assert(!e.fire(p(-5.5,-21.5),0,-1,false,-.1));
e.restore({phase:'arrival',kills:['d1','d2'],energy:42,credits:12,battery:true});
assert(e.interact('relay',p(5.1,-31)));
assert.equal(e.snapshot().phase,'relay');
let switches=0;
for(let i=0;i<1300;i++){
 e.tick(1/40,p(0,-54));
 if(e.snapshot().phase==='identified'){switches++;break;}
}
assert.equal(switches,1);
assert(events.some(x=>x.type==='atlasPulse'));
assert(events.some(x=>x.type==='defeat'&&x.by==='atlas'));
assert.equal(e.interact('exit',p(0,-68.5)),false);
e.restore({phase:'identified',kills:['a1','a2','w1','w2','w3','w4'],battery:true});
e.tick(.016,p(0,-54));assert.equal(e.snapshot().phase,'cleared');
assert(e.interact('atlas',p(0,-58.1)));
assert.equal(e.snapshot().phase,'repaired');
assert(e.interact('exit',p(0,-68)));
assert.equal(e.snapshot().phase,'departed');
assert(saves.some(x=>x.phase==='repaired'));
console.log('PASS engineering encounter: player pulse, blocked relay, A* routing, autonomous ally defeats, checkpointed gates and pickups');
