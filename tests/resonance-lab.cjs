const assert=require('node:assert/strict');
const R=require('../dist/resonance-lab.js'),v=R.create();
assert.equal(v.mount(),false);assert.equal(v.start({}),null);assert(v.take()&&v.mount());assert(!v.take());
assert(v.scan('reference')&&v.scan('fiction'));
assert.equal(v.readLight(1.95).sample,null);assert(!v.status().optical);
assert.equal(v.readLight(3).intensity,18);assert.equal(v.readLight(.85).intensity,84);
assert(!v.finish('sugar-more'));
const rows=[['salt',20,1.8],['salt',50,1.85],['sugar',20,10.2],['sugar',50,13]];
for(const [species,temperature,expected] of rows){
 const t=v.start({species,temperature,water:5,input:15});
 assert(t&&t.dissolved===expected);assert(Math.abs(t.dissolved+t.remaining-t.input)<.001);
 assert(!v.capture());const a=v.tick(.82);assert(a.grains>t.remaining&&a.grains<t.input);v.tick(1.1);assert(v.capture());
}
assert(v.status().steady.matched);assert.equal(v.status().steady.contrast.sugar,2.8);
assert(!v.finish('salt-more'));assert(v.finish('sugar-more'));assert(v.data().completed);
const exported=JSON.parse(JSON.stringify(v.data()));
assert(R.create(exported).status().complete);assert(!R.clean({...exported,trials:[]}).completed);
const noEq=rows.map(([species,temperature])=>({species,temperature,water:5,input:2}));
assert(!R.comparison(noEq).matched);
assert(!R.comparison(rows.map(([species,temperature],i)=>({species,temperature,water:i>1?6:5,input:21}))).matched);
assert.equal(R.trial({species:'salt',temperature:50,water:10,input:1}).remaining,0);
console.log('PASS resonance analysis: mass balance, identical control settings, staged dissolution, fictional threshold and persistent C-01 conclusion.');
