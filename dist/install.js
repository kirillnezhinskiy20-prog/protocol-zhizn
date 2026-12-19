(function(){
const d=document, b=d.getElementById('installGame'), msg=d.getElementById('installHelp');
if(!b||!msg)return;
if(window.Capacitor?.isNativePlatform?.()===true){b.hidden=true;msg.hidden=true;return;}
let deferred=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(standalone)b.hidden=true;
addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferred=event});
addEventListener('appinstalled',()=>{b.hidden=true;msg.hidden=true});
b.addEventListener('click',async()=>{
 if(deferred){const p=deferred;deferred=null;try{await p.prompt();if((await p.userChoice)?.outcome==='accepted'){msg.hidden=true;return}}catch{}}
 msg.hidden=!msg.hidden;
});
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'||location.hostname==='localhost')){
 addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true});
}
})();
