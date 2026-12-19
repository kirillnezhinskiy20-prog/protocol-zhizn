const assert=require('node:assert/strict');
const {sequence,end}=require('../dist/prologue-intro.js');
const t=sequence(),seen=[];
assert.equal(t.blink(),1);assert.equal(t.act(),null);
for(let f=0;f<Math.ceil((end+.06)*24);f++){
 const prev=t.elapsed;t.tick(1/24);
 seen.push(...t.events(prev).filter(e=>e.voice).map(e=>e.id));
 assert.equal(t.damageAge,-1);
 assert(['waking','exit','done'].includes(t.stage));
}
assert.deepEqual(seen,['medicalBrain','medicalHeart','medicalAwake','medicalWelcome']);
assert.equal(t.stage,'done');assert.equal(t.blink(),0);
console.log('PASS intact capsule scene, timed original-EVA cues, no alarm or glass damage');
