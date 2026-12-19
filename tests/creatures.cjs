const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
global.window=global;require('../dist/creatures.js');
const kinds=['scuttler','husk','sentinel'],counts=[];
for(const kind of kinds){
 const a=EdenCreatures.create(kind,T),b=EdenCreatures.create(kind,T);
 assert(a.mesh!==b.mesh);
 assert.equal(a.limbs.length,4);
 assert.equal(!!a.ring,kind==='sentinel');
 const mat=Object.create(null);let parts=0,triangles=0;
 a.mesh.traverse(o=>{if(!o.isMesh)return;parts++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 for(const v of ['position','normal'])assert(o.geometry.attributes[v].count>0);mat[o.material.uuid]=o.material;});
 assert(parts<23,'keeps material draw calls batched');
 assert(triangles<24000,'geometry stays within shared-model triangle budget');
 counts.push(triangles);
 assert.equal(a.mesh.children[0].geometry,b.mesh.children[0].geometry,'geometry shared across enemies');
 const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>'};
 const painted=Object.values(mat).find(m=>m.customProgramCacheKey()==='eden-mottled-shell-v1');
 assert(painted);painted.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/edenPatina = position/);
 assert.match(shader.fragmentShader,/fwidth\(ep\)/);
}
assert.equal(new Set(counts).size,3);
console.log('PASS three distinct shared creature meshes, mobile geometry budget and local material patterns:',counts);
