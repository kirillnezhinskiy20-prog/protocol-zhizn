const assert=require('node:assert/strict');
const {mouth}=require('../dist/pet-mouth.js');
for(const cue of ['fashion-3d','profile','chico-yell','gold','sanasa','yo-chico','yo-jordan']){
 const points=Array.from({length:260},(_,i)=>mouth(cue,i/60));
 assert(points.includes(0)&&points.includes(1)&&points.includes(2),cue);
 assert.equal(mouth(cue,-.1),0);
 assert.equal(mouth(cue,16),0);
}
assert.equal(mouth('jordan-sequence',6.9),0,'Jordan has no talking mouth in the music section');
assert.equal(mouth('not-a-cue',1),0);
assert.equal(mouth('yo-chico',10),0);assert.equal(mouth('yo-jordan',10),0);
console.log('PASS lip sync samples original recordings, stays closed outside speech and throughout music');
