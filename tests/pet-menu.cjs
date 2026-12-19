const assert=require('node:assert/strict');
const menu=require('../dist/pet-menu.js');
function element(tag){
 const n={tag,attrs:{},children:[],style:{setProperty(){}},addEventListener(key,fn){this[key]=fn;},append(...nodes){for(const node of nodes)node.parent=this;this.children.push(...nodes);},setAttribute(key,value){this.attrs[key]=value;},remove(){this.parent.children.splice(this.parent.children.indexOf(this),1);}};
 return n;
}
const doc={createElement:element},root=element('main'),out=[],disposals=[];
const ui=menu.mount(root,doc,{selected:'chico',onConfirm:id=>out.push(id),onCancel:()=>out.push('cancel'),preview:(canvas,id)=>()=>disposals.push(id)});
assert.equal(ui.selected,'chico');
assert.equal(root.children.length,1);
ui.next();assert.equal(ui.selected,'rabbit');
ui.next();assert.equal(ui.selected,'cat');
ui.next();assert.equal(ui.selected,'jordan');
ui.prev();assert.equal(ui.selected,'cat');
assert.deepEqual(out,[],'browsing never commits');
ui.cancel();assert.deepEqual(out,['cancel']);
ui.prev();ui.confirm();assert.deepEqual(out,['cancel','rabbit']);
ui.dispose();ui.dispose();ui.confirm();assert.equal(root.children.length,0);
assert.deepEqual(out,['cancel','rabbit']);
assert.deepEqual(disposals,['chico','rabbit','cat','jordan','cat','rabbit']);
console.log('PASS companion carousel: all options, wrapping, preview cleanup, cancel and confirm');
const root2=element('main'),check=menu.mount(root2,doc,{onConfirm(){},onCancel(){}});
const group=root2.children[0].children[1].children.find(n=>n.className.includes('epm-deck'));
assert.equal(group.children.length,4);
for(const [i,card] of group.children.entries()){
 assert(card.children[0].textContent===menu.pets[i].name&&card.children[1].textContent===menu.pets[i].tag);
 assert.match(card.attrs['aria-label'],new RegExp(menu.pets[i].name));
}
check.dispose();
console.log('PASS all four selection cards have visible names, notes and accessible labels');
const root3=element('main'),replies=[],screen=menu.mount(root3,doc,{selected:'chico',onConfirm:(...a)=>replies.push(a),onCancel(){}});
screen.next();
const toggle=root3.children[0].children[2].children.find(n=>n.attrs.role==='switch');toggle.onclick();
screen.confirm();
assert.deepEqual(replies[0],['chico',.7,{enabled:false,profiles:{}}],'temporary disable leaves the prior choice');
screen.dispose();
const root4=element('main'),replies4=[],accessible=menu.mount(root4,doc,{selected:'chico',onConfirm:(...a)=>replies4.push(a),onCancel:()=>replies4.push('back')});
accessible.focusAction(1);accessible.activate();assert.deepEqual(replies4,[],'gamepad switch only changes draft');
accessible.focusAction(-1);accessible.activate();
assert.equal(replies4[0][2].enabled,false,'controller can select the switch and then confirm');
accessible.focusAction(-1);accessible.activate();assert.equal(replies4[1],'back');
accessible.dispose();
console.log('PASS keyboard/gamepad actions can reach the toggle, confirm and back');
