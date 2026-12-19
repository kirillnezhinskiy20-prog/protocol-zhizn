const assert=require('node:assert/strict');
const {gainFor}=require('../dist/pet-audio.js');
assert.equal(gainFor('chico-yell',1),.54);
assert(gainFor('chico-yell',.7)<gainFor('profile',.7));
assert.equal(gainFor('chico-yell',0),0);
assert.equal(gainFor('yo-jordan',1),.86,'ordinary voices retain prior balance');
console.log('PASS the original isolated yell uses a quieter per-event gain');
