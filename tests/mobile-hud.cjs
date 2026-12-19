const assert=require('node:assert/strict');
const fs=require('node:fs');
const H=require('../dist/mobile-hud.js');
const mem=new Map();
const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const css=new Map(),d={documentElement:{style:{setProperty:(k,v)=>css.set(k,v)}}},els=new Map();
const $=i=>{if(!els.has(i))els.set(i,{});return els.get(i);};
assert.deepEqual(H.normalize({scale:'bad',opacity:'40'}),{scale:100,opacity:50});
assert.deepEqual(H.normalize({scale:127,opacity:94}),{scale:120,opacity:95});
assert.deepEqual(H.normalize({scale:null,opacity:''}),H.defaults);
assert.deepEqual(H.normalize({scale:103,opacity:'82'}),{scale:105,opacity:80});
let options=H.mount(d,$,storage);
assert.deepEqual(options.get(),{scale:100,opacity:70});assert.equal(mem.size,0);
$('hudScale').value='115';$('hudOpacity').value='50';$('hudOpacity').oninput();
assert.equal(css.get('--mh-scale'),'1.15');assert.equal(css.get('--mh-opacity'),'0.5');
assert.equal($('hudScaleValue').textContent,'115%');
assert.equal(H.mount(d,$,storage).get().scale,115);
$('hudReset').onclick();assert.deepEqual(JSON.parse(mem.get(H.key)),H.defaults);
assert.equal(css.get('--touch-size'),undefined);
assert.equal(H.mount(d,$,null).get().opacity,70);

const main=fs.readFileSync('dist/index.html','utf8'),hanger=fs.readFileSync('dist/expedition.html','utf8'),styles=fs.readFileSync('dist/mobile-hud.css','utf8');
for(const html of [main,hanger]){
 assert.match(html,/mobile-hud.css\?v=184/);
 assert.match(html,/id="hudScale" type="range"/);
 assert.match(html,/id="hudOpacity" type="range"/);
 assert.match(html,/<div class="touch-dock"/);
}
assert.match(main,/<div class="touch-dock"[\s\S]*?<button id="tapTarget"/);
assert.match(main,/\$\('fire'\)\.hidden=!hasHeldEmitter\(\)/);
assert.match(main,/if\(wide!==wideHud\)\{wideHud=wide;resetInput\(\);\}/);
assert.match(styles,/env\(safe-area-inset-left\)/);
assert.match(styles,/env\(safe-area-inset-right\)/);
assert.match(styles,/env\(safe-area-inset-bottom\)/);
assert.match(styles,/env\(safe-area-inset-top\)/);
assert.match(styles,/pointer-events:none/);
assert.match(styles,/min-height:max\(44px/);
assert.match(styles,/#hud:has\(#lab\[style\*="display: block"\]\)/);
console.log('Mobile HUD: independent scale/opacity, reset, persistent settings, compact dock, safe areas and no early combat');
