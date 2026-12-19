'use strict';
const assert=require('node:assert/strict');
const route=require('../dist/night-city-route.js');
const nav=require('../dist/night-city-nav.js').mount(route);
const scenarios=[
 [[3.5,-32],[8.6,-40.3]],
 [[-8.47,-35.92],[-28.04,-37.72]],
 [[-12.40,-73.55],[-7.94,-73.55]],
];
for(const [a,b] of scenarios){
 assert.ok(!nav.segment(a,b),JSON.stringify([a,b]));
 const chain=nav.path(a,b);assert.ok(chain&&chain.length>=3,JSON.stringify([a,b]));
 assert.deepEqual(chain[0],a);assert.deepEqual(chain.at(-1),b);
 chain.slice(1).forEach((q,i)=>assert.ok(nav.segment(chain[i],q)));
}
assert.equal(nav.path(route.spawn,[NaN,0]),null);
assert.equal(nav.path(route.spawn,[200,200]),null);
assert.deepEqual(nav.path([.4,8],[.4,5]),[[.4,8],[.4,5]]);
console.log('PASS city nav: LOS and verified alternate paths around the bus, store partitions and raised ramp edge.');
