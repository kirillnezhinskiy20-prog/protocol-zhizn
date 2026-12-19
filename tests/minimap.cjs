const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const worldSource=fs.readFileSync(require.resolve('../dist/expedition-world.js'),'utf8');
const game=fs.readFileSync(require.resolve('../dist/expedition.js'),'utf8');
const source=game.slice(game.indexOf('function drawMap('),game.indexOf('function showMap('));
const env={world:{},cam:{position:{x:0,z:0}},yaw:0,occluded:false,cityPractice:null,save:{},route:[],miniView:null,objectiveKey:()=>env.active,locked:()=>env.occluded,oxygenArea:id=>id.startsWith('cityOxygen'),cityStoryStation:id=>id.startsWith('cityOxygen')};
env.window=env;
vm.runInNewContext(worldSource+'\n'+source,env);
const calls=[];
const proxy=new Proxy({}, {get(obj,k){return k==='measureText'?()=>({width:29}):k in obj?obj[k]:(...args)=>calls.push([k,...args]);}});
const mini={width:152,height:136,clientWidth:95,getContext:()=>proxy};
const full={width:590,height:590,clientWidth:320,getContext:()=>proxy};
const draw=(canvas,zoom=false)=>{calls.length=0;env.drawMap(canvas,zoom);return calls.slice();};
let cityFill;
for(const name of ['base','city','zero','six']){
 const g=env.world.layout=env.EdenExpeditionWorld.layout(name);
 [env.cam.position.x,env.cam.position.z]=g.spawn;
 env.active=Object.keys(g.targets)[0];
 const first=draw(mini);
 const fills=first.filter(c=>c[0]==='fillRect');
 assert(fills.length>2);
 assert(fills.slice(2).every(([,x,y,w,h])=>x+w>0&&y+h>0&&x<mini.width&&y<mini.height),'only visible wall and fixture rectangles are submitted');
 assert.equal(draw(mini).length,0,'idle map leaves canvas untouched');
 env.yaw+=.1;assert(draw(mini).some(c=>c[0]==='rotate'&&c[1]===-env.yaw),'turning redraws heading');
 env.cam.position.x+=1;assert(draw(mini).length>0,'movement redraws map');
 env.route=[[env.cam.position.x+1,env.cam.position.z]];assert(draw(mini).some(c=>c[0]==='stroke'),'route change redraws dotted route');
 const alternate=Object.keys(g.targets)[1];env.active=alternate;assert(draw(mini).length>0,'new objective refreshes marker');
 env.occluded=!env.occluded;assert(draw(mini).length>0,'gate update redraws map');
 env.save.cityGarden=!env.save.cityGarden;assert(draw(mini).length>0,'new station visibility redraws map');
 mini.width++;assert(draw(mini).length>0,'dimension change redraws canvas');mini.width--;
 for(let n=0;n<2;n++){
  const whole=draw(full,true);
  assert(whole.some(c=>c[0]==='fillText'),'full map keeps labels on narrow screens');
  assert(whole.filter(c=>c[0]==='fillRect').length>=2+g.walls.length+(g.fixtures?.length||0),'full map draws all geometry');
 }
 if(name==='city')cityFill=[2+g.walls.length+g.fixtures.length,fills.length];
}
assert(cityFill[1]<cityFill[0]/2,'city starts with fewer than half as many rectangle draws');
console.log('PASS minimap redraw invalidation, labels and city spawn rectangles:',cityFill.join(' → '));
