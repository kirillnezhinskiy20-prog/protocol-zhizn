const assert=require('node:assert/strict');
const {fitDistance,create}=require('../dist/pet-preview.js');
const Three=require('../dist/vendor/three.min.js');let rot=0,rendered=[];
class Renderer{constructor(){this.domElement={}}setPixelRatio(){}setSize(){}render(s,c){rendered=[s,c];}dispose(){}}
const T={...Three,WebGLRenderer:Renderer};
assert(fitDistance(.76,.7,.5,35)>fitDistance(.76,.7,1.1,35),'narrow aspect pulls camera back');
const p=create(T,{build(){return {pixel:true,root:new T.Group(),tick(_,o){rot=o.facing},dispose(){this.root.parent?.remove(this.root)}}}});
const canvas={width:320,height:420,dataset:{},getContext:()=>({clearRect(){},drawImage(){}})};
p.select(canvas,'jordan');assert.equal(canvas.dataset.preview,'rendered');assert(rendered[0].children.filter(x=>x.isMesh).length>=3);
p.rotate(Math.PI);assert(Math.abs(rot)>2.8,'manual carousel rotation reaches the rear sprite');
p.dispose();
console.log('PASS framed neutral stage, full-angle sprite preview, manual rotation and disposal');
