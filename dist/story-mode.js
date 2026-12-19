/* Campaign-wide opt-in accessibility preference, independent of checkpoint slots. */
(function(host){
'use strict';
const key='eden-story-mode-v1',lower=.55;
let selected=null,loaded=false;
function read(){
 if(!loaded){
  loaded=true;
  try{const p=host.localStorage?.getItem(key);if(p==='story'||p==='normal')selected=p;}catch{}
 }
 return selected;
}
function choose(s){
 loaded=true;selected=s==='story'?'story':'normal';
 try{host.localStorage?.setItem(key,selected);}catch{}
 return selected;
}
function mode(legacy){
 return read()??(['easy','hard'].includes(legacy)?legacy:'normal');
}
const active=()=>mode()==='story';
const scale=()=>active()?lower:1;
const hurt=n=>active()&&n>0?Math.max(1,Math.round(n*lower)):n;
function bind(el){
 if(!el)return;
 el.value=active()?'story':'normal';
 el.onchange=()=>choose(el.value);
}
const api={key,lower,read,choose,mode,active,scale,hurt,bind};host.EdenStoryMode=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
