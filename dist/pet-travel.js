/* Canonical travel scenes read the same pet selection without advancing campaign saves. */
(function(host){
'use strict';
const subtitles=Object.freeze({
 'yo-chico':'Yo, Chico!','yo-jordan':'Yo, Jordan!','sanasa':'Sanasa!',
 'gold':'What’s your favorite color? Gold!','fashion-3d':'Hello, Fashion TV in 3D!','profile':'Profile I like. I like my profile.'
});
function mount(T,{scene,camera,storage,pass,wallRay,ground,bounds,key,bodies,sound,context,caption,armed}){
 const prefs=host.EdenPetState.open(storage),chosen=prefs.read();
 let audio=null,used=null,captionFor=0;
 const distance=()=>companion.root?.position.distanceTo(camera.position)??1.2;
 function prime(){
  const ctx=sound()?context():null;
  if(ctx&&ctx!==used){used=ctx;audio=host.EdenPetAudio.player(ctx);audio.prime();}
 }
 const companion=host.EdenPetCompanion.mount(T,{scene,camera,models:host.EdenPetModels,state:host.EdenPetState,
  nav:host.EdenPlayerNavigation,pass,wallRay,ground,bounds,bodies,key,armed,
  announce(event,id){
   const {volume,profiles}=prefs.read();let voice=null;
   if(sound()&&volume>0){
    prime();
    if(event==='meow')host.EdenPetAudio.meow(used,volume*host.EdenPetAudio.spatial(distance()));
    else if(event!=='rabbit-hop'&&audio){
     if(!audio.available(event))return false;
     voice=audio.play(event,volume,distance());if(!voice)return false;
    }
   }
   if(subtitles[event]){caption?.((profiles[id]?.name|| (id==='jordan'?'Jordan':'Chico'))+': '+subtitles[event]);captionFor=Math.max(2.6,voice?.duration??0);}
   return voice||true;
  }
 });
 const enabled=chosen.enabled&&host.EdenPetState.valid(chosen.selected);
 if(enabled)companion.set(chosen.selected,{signal:chosen.profiles[chosen.selected]?.signal});
 function tick(dt,options){
  if(!enabled)return;
  if(options.busy||!sound())audio?.stop();
  else if(options.eva||options.quiet===false)audio?.yieldSpeech();
  if(options.busy||options.eva||(captionFor-=dt)<=0){caption?.('');captionFor=0;}
  companion.tick(dt,{enabled:true,...options});audio?.distance(distance());
 }
 function interrupt(){audio?.stop();caption?.('');captionFor=0;companion.interrupt();}
 return {tick,prime,interrupt,support:(...args)=>companion.support(...args),reserved:(x,z,r)=>companion.reserved(x,z,r),get root(){return companion.root;},
  dispose(){interrupt();companion.dispose();}};
}
function caption(doc,parent){
 const p=doc.createElement('p');p.hidden=true;p.className='travel-pet-caption';p.setAttribute('role','status');
 p.style.cssText='position:absolute;z-index:6;left:50%;bottom:20%;transform:translateX(-50%);max-width:65vw;padding:.45em .75em;background:#071723ec;color:#dcf4ff;border:1px solid #6f9fae;font:600 14px/1.35 system-ui;pointer-events:none;';
 parent.append(p);
 return text=>{if(p.textContent!==text)p.textContent=text;p.hidden=!text;};
}
host.EdenPetTravel={mount,caption};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetTravel;
})(typeof window==='undefined'?globalThis:window);
