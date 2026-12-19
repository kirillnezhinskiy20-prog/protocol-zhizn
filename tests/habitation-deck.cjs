const assert=require('node:assert/strict');
const D=require('../dist/engineering-deck.js'),H=require('../dist/habitation-deck.js');
const d=H.form(D);
assert.equal(Object.keys(d.zones).length,9);
assert(d.pass(...d.spawn));
for(const [a,b,axis,k,lo,hi] of d.edges){
 const mid=(lo+hi)/2,p=axis==='x'?[k,mid]:[mid,k];
 assert.equal(d.pass(...p),b!=='archive',a+' to '+b);
}
for(const p of Object.values(d.stations))assert(d.pass(p.x,p.z,.31),p.label);
assert(!d.pass(-12.85,-10.7));
assert.equal(H.frame(H.clip.cut-1).clock,'03:16:59');
assert.equal(H.frame(H.clip.cut).clock,'03:17:00');
assert.equal(H.frame(H.clip.cut).image,'interference');
assert(!H.frame(H.clip.safeAfter).crew);
const film=H.measure({});
assert(!film.archive());film.seek(H.clip.safeAfter);assert(!film.archive());film.seek(0);
assert(film.archive());assert.deepEqual(film.data().items,['film']);
assert(film.remember('family'));assert(!film.remember('family'));assert(!film.remember('unknown'));
assert(film.once('atlasTime'));assert(!film.once('atlasTime'));
const restored=H.measure(JSON.parse(JSON.stringify(film.data())));
assert(!restored.once('atlasTime'));assert.equal(restored.data().items.length,2);
restored.play();for(let i=0;i<800;i++)restored.tick(.025);
assert(!restored.running);assert(restored.evidence.prior&&restored.evidence.later);
console.log('PASS habitation: physical room boundaries, timeline clock and blackout, interactive review and durable clues.');
