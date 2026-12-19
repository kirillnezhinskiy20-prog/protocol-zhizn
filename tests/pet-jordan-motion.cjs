const assert=require('node:assert/strict');
const motion=require('../dist/pet-jordan-motion.js');
const pose=require('../dist/pet-choreography.js');
const mouth=require('../dist/pet-mouth.js');
const effect=[];
const c={fillRect(...v){effect.push(['ink',this.fillStyle,...v]);},drawImage(...v){effect.push(['image',...v]);},save(){},restore(){},translate(){},rotate(){},clearRect(){}};
const img={width:1536,naturalWidth:1536};
effect.length=0;motion.gold(c,img,1.42,2);
assert(!effect.some(x=>x[0]==='ink'&&x[1]==='#442c26'),'interviewer speaks, Jordan mouth closed');
assert.deepEqual(effect[0],['image',img,0,0,192,208,0,0,192,208]);
effect.length=0;motion.gold(c,img,2.90,2);
assert(effect.some(x=>x[0]==='ink'&&x[1]==='#442c26'),'Jordan mouth opens at answer');
assert.deepEqual(effect[0],['image',img,0,0,192,208,0,0,192,208]);
assert(Array.from({length:162},(_,i)=>mouth.mouth('gold',i/60)).every(x=>x===0),'voice envelope gates all of the interviewer’s question');
console.log('PASS fixed scale, closed mouth during question and full-size answer pose');
const poses=Array.from({length:48},(_,i)=>motion.collarPose(1+i/24));
assert(poses.some(p=>p.turn>.7)&&poses.some(p=>p.turn<-.7),'alternates visibly in both directions');
assert(poses.every(p=>JSON.stringify(p.hands)==='[[83,108],[109,108]]'),'both hands stay latched while the head moves');
assert(poses.some(p=>p.flutter>.8)&&poses.some(p=>p.flutter<-.8),'hair has its own alternating drag');
assert.equal(motion.collarPose(0).grip,0);
assert.equal(motion.collarPose(pose.LENGTH-pose.SPEECH_SECONDS).grip,0);
effect.length=0;motion.collar(c,img,1.5,2);
assert.deepEqual(effect[0],['image',img,0,0,192,208,0,0,192,208]);
assert(effect.filter(x=>x[0]==='image'&&x[4]===108&&x[8]===108).length===4,'four native-scale hair/head strips');
assert(effect.filter(x=>x[0]==='ink'&&x[1]==='#f5d4a9').length===2,'two visible gripping hands');
console.log('PASS collar grab, planted body, alternating head turns and independent hair drag');
for(let t=2.15;t<=3.35;t+=.024){
 effect.length=0;motion.gold(c,img,t,2);
 for(const mark of effect.filter(x=>x[0]==='ink'&&x[1]==='#727e87')){
  assert(mark[2]>=(mark[3]<83?126:mark[3]<92?121:116),'hammer face stays outside the cheek outline');
 }
}
effect.length=0;motion.gold(c,img,2.92,2,true);
assert(!effect.some(x=>x[0]==='ink'&&x[1]==='#727e87'),'reduced-motion mode does not raise the toy');
assert(effect.some(x=>x[0]==='ink'&&x[1]==='#442c26'),'reduced motion still articulates the answer');
assert.equal(motion.goldTap(2.917),1);
assert.equal(motion.goldTap(3.04),0);
effect.length=0;motion.gold(c,img,2.917,2);
assert(effect.some(x=>x[0]==='ink'&&x[1]==='#53575a'&&x[2]===122&&x[3]>=82),'foam pad visibly touches the outer cheek at the beat');
