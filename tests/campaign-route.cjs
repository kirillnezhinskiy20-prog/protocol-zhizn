const assert=require('node:assert/strict');
const R=require('../dist/campaign-route.js');
const make=()=>{
 const values=new Map();
 return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
};
const st=make();st.values.set('eden-descent-01','unaltered-old-route');st.values.set('eden-mayak-base-01','unaltered-mayak');
const g=R.open(st);
assert.equal(g.resume(),null);
assert.equal(g.unlocked('eden'),true);
for(const node of ['hangar','mayak','earth','base07'])assert.equal(g.unlocked(node),false);
assert.equal(g.step('mayak-earth').reason,'locked');
assert.equal(g.step('toString').reason,'unknown');
assert.equal(g.step('eden-portal').href,'expedition.html?route=hangar0317');
assert.equal(R.open(st).resume().title,'Ангар 03:17');
assert.equal(g.step('hangar-beacon').href,'mayak-base.html');
assert.equal(g.step('mayak-earth').href,'night-city.html');
assert.equal(g.step('eden-portal').phase,'earth','old revisits never rewind story');
for(const node of ['hangar','mayak','earth'])assert.equal(g.unlocked(node),true);
assert.equal(g.unlocked('base07'),false);
assert.equal(R.nodes.base07.href,null,'unfinished branch has no destination');
assert.equal(st.values.get('eden-descent-01'),'unaltered-old-route');
assert.equal(st.values.get('eden-mayak-base-01'),'unaltered-mayak');
const st2=make();st2.values.set(R.key,'{"format":1,"data":{"phase":"hangar","extra":"keep"},"top":"keep"}');
assert.equal(R.open(st2).step('hangar-beacon').ok,true);
assert.deepEqual(JSON.parse(st2.values.get(R.key)),{format:1,data:{phase:'mayak',extra:'keep'},top:'keep'});
for(const raw of ['{','{"format":2,"data":{"phase":"eden"}}','{"format":1,"data":{"phase":"bad"}}']){
 const bad=make();bad.values.set(R.key,raw);
 assert.equal(R.open(bad).step('eden-portal').reason,'protected');assert.equal(bad.values.get(R.key),raw);
}
const unwriteable={getItem:()=>null,setItem:()=>{}};
assert.equal(R.open(unwriteable).step('eden-portal').reason,'unavailable');
assert.equal(R.open({getItem(){throw Error('disabled');}}).step('eden-portal').reason,'unavailable');
console.log('PASS №004.1: canonical edge order, reloads, revisits, locked incomplete branch, failed storage and old key preservation.');
