'use strict';
const assert=require('node:assert/strict');
const route=require('../dist/night-city-route.js'),Nav=require('../dist/night-city-nav.js'),A=require('../dist/night-city-hostile.js');
const nav=Nav.mount(route),events=[],hunter=A.make('hunter',[1,-8],route,nav,{event:(event,p)=>events.push([event,p])});
let high=0;
for(let i=0;i<134;i++){
 const c=hunter.advance(1/60,[1,-3.3]);high=Math.max(c.y,high);assert.ok(route.pass(c.x,c.z,.46));
}
assert.ok(high>.7);
assert.ok(events.some(([i])=>i==='tell'));
assert.ok(events.some(([i])=>i==='damage'));
assert.ok(events.findIndex(([i])=>i==='tell')<events.findIndex(([i])=>i==='damage'));
hunter.hit(100);assert.equal(hunter.view().mode,'dead');assert.equal(hunter.hit(100),false);
const scoutEvents=[],hunterWall=A.make('hunter',[9.18,-31.97],route,nav,{wallRun:[[9.18,-31.97],[10.27,-27.98]],event:id=>scoutEvents.push(id)});
let peak=0;
for(let i=0;i<80;i++){
 const c=hunterWall.advance(1/60,[9.71,-26.91]);
 peak=Math.max(peak,c.y);assert.ok(route.pass(c.x,c.z,.46));
}
assert.ok(scoutEvents.includes('wall')&&peak>1.16);
const titan=A.make('titan',[5.12,-29],route,Nav.mount(route,{radius:.80}));
titan.hit(10,{armoured:true});assert.equal(titan.view().hp,202);
titan.hit(44);assert.equal(titan.view().mode,'stagger');
for(let i=0;i<530;i++){const c=titan.advance(1/60,i<172?[10.9,-35.6]:[10.9,-43]);assert.ok(route.pass(c.x,c.z,.8));}
assert.ok(titan.view().z< -37);
assert.equal(A.make('titan',[6.11,-36.89],route,nav),null);
console.log('PASS city hostiles: Hunter anticipation, leap and damage; Titan armour, recovery and pathing around the bus.');
