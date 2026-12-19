const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),D=require('../dist/engineering-deck.js'),C=require('../dist/command-deck.js'),O=require('../dist/command-orbit.js'),
 A=require('../dist/command-art.js');
const w=A.build(T,C.layout(D),O,null,{low:true});
assert(w.counts.packs>40&&w.counts.packs<180);assert.equal(w.counts.lamps,3);
w.tick({phase:'arrival',terminals:[]},.016,{x:0,z:3},.3);
assert(!w.orbit.root.visible&&!w.projector.visible);
const near=w.scene.children.filter(n=>n.visible&&n.isInstancedMesh).length;
assert(near>15&&near<w.counts.packs);
w.tick({phase:'signal',terminals:['west','east','lower']},.016,{x:0,z:-42.0},1);
assert(w.orbit.root.visible&&w.projector.visible);
w.dispose();
console.log('PASS command art: orbit-facing architecture, three-light low preset, lobby culling, animated panorama and hologram.');
