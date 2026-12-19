const assert=require('node:assert/strict');
const R=require('../dist/resonance-lab.js'),P=require('../dist/resonance-panel.js');
const fake=()=>({children:[],textContent:'',disabled:false,attrs:{},
 appendChild(o){this.children.push(o)},replaceChildren(...e){this.children=e},
 setAttribute(k,v){this.attrs[k]=v},addEventListener(){},getContext(){
  return new Proxy({},{get:(x,k)=>x[k]??(k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{})});
 }
});
const doc={createElement:fake},body=fake(),run=R.create(),modes=[];
assert(run.take()&&run.mount());run.readLight(1.0);run.readLight(3.0);
let completes=0,commits=0;
const panel=P.mount(doc,body,run,{commit(){commits++},mode3d(x){modes.push(x)},done(){completes++}});
function has(label,tree=body){
 if(tree.textContent===label&&tree.onclick)return tree;
 for(const c of tree.children){const found=has(label,c);if(found)return found;}
}
function press(label){
 const el=has(label);assert(el,label);assert.equal(el.disabled,false,label+' should be enabled');el.onclick();
}
for(const [kind,temp] of [['Соль NaCl','20 °C'],['Соль NaCl','50 °C'],['Сахароза','20 °C'],['Сахароза','50 °C']]){
 press(kind);press(temp);press('Смешать пробу');
 assert(has('Записать замер').disabled);
 for(let i=0;i<30;i++)panel.tick(.075);
 press('Записать замер');
}
press('Структура');press('Отметить структуру NaCl');press('Отметить структуру С-01');
press('Вывод');press('На соль');assert(!completes);press('На сахарозу');
assert(completes===1&&run.data().completed&&commits===7);
assert(modes.includes('reference')&&modes.includes('sample'));
panel.dispose();assert.equal(body.children.length,0);
console.log('PASS resonance panel: changing experimental settings, settling animation, four captures, lattice views, answer and conclusion.');
