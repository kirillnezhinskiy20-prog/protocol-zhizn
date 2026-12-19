const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
const {build}=require('../dist/pet-models.js');
const signatures=[];
for(const id of ['jordan','chico','rabbit','cat']){
 const p=build(T,id);assert(p&&p.head.isGroup);
 let count=0,tri=0;const color=new Set();
 p.root.traverse(o=>{if(o.isMesh){count++;tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;color.add(o.material.color.getHex());}});
 const height=new T.Box3().setFromObject(p.root).getSize(new T.Vector3()).y;
 assert(count>25&&color.size>=7&&tri<56000&&height>.4&&height<.7,id+' is a dimensional bounded-detail mesh');
 p.tick(.05,{movement:1,looking:.8,voice:1});assert(p.head.rotation.y>0);
 p.dispose();signatures.push([count,...color].join(':'));
}
assert.equal(new Set(signatures).size,4);assert.equal(build(T,'unknown'),null);
console.log('PASS four distinct pet meshes, bounds, animation and disposal');
const rabbit=build(T,'rabbit'),left=rabbit.root.getObjectByName('rabbit-ear-left'),right=rabbit.root.getObjectByName('rabbit-ear-right');
const paws=['left','right'].map(s=>rabbit.root.getObjectByName('rabbit-paw-'+s));
for(let i=0;i<60;i++){
 const age=Math.max(0,.72-i*.012);
 rabbit.tick(.012,{gesture:'rabbit-hop',gestureAge:age,movement:.45,travel:.008});
 rabbit.root.updateMatrixWorld(true);
 assert(paws.every(p=>new T.Box3().setFromObject(p,true).min.y>=-.002),'rabbit soles never sink through floor');
 assert(Math.abs(left.rotation.x-right.rotation.x)>.0001||i>0,'different ear response');
}
rabbit.tick(.06,{gesture:'rabbit-hop',gestureAge:.36});
rabbit.root.updateMatrixWorld(true);
assert(new T.Box3().setFromObject(paws[0],true).min.y>.10,'rabbit actually leaves the ground');
rabbit.tick(.016,{still:true,gesture:'rabbit-hop',gestureAge:.36});
rabbit.root.updateMatrixWorld(true);
assert(new T.Box3().setFromObject(paws[0],true).min.y<.03,'reduced motion does not hop');
rabbit.dispose();
console.log('PASS rabbit has independent ears, measured ground clearance, a hop and reduced-motion behavior');
const catPet=build(T,'cat'),catPaws=['left','right'].map(s=>catPet.root.getObjectByName('cat-paw-'+s));
const links=Array.from({length:4},(_,i)=>catPet.root.getObjectByName('cat-tail-link-'+i));
let stretched=false;
for(let i=0;i<750;i++){
 const walking=i<120;
 catPet.tick(.012,{movement:walking?.72:0,travel:walking?.022:0});
 catPet.root.updateMatrixWorld(true);
 assert(catPaws.every(p=>new T.Box3().setFromObject(p,true).min.y>=-.002),'cat paws do not fall through floor');
 assert(links.slice(1).every(link=>link.getWorldPosition(new T.Vector3()).z<-.12),'articulated tail remains behind the body');
 stretched ||= catPet.root.userData.pose.stretch>.9;
}
assert(stretched,'idle cat does a visible stretch');
assert.notEqual(links[0].rotation.y,links[3].rotation.y,'tail segments do not move as a rigid unit');
catPet.tick(.1,{movement:.7,travel:.07});
assert.equal(catPet.root.userData.pose.stretch,0,'walking interrupts idle stretch');
catPet.dispose();
console.log('PASS cat paws, independently phased tail links and interruptible idle stretch');
