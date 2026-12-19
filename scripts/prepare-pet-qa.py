#!/usr/bin/env python3
"""Prepare a distinct owner-private test Site; never change the source game."""
import argparse
import pathlib
import re
import subprocess

parser=argparse.ArgumentParser()
parser.add_argument('checkout',type=pathlib.Path)
parser.add_argument('destination',type=pathlib.Path)
a=parser.parse_args()
root=a.checkout.resolve()
out=a.destination.resolve()
if out==root or root in out.parents or out in root.parents:
    raise SystemExit('Use an independent sibling test checkout')
out.mkdir(parents=True,exist_ok=False)
outdist=out/'dist'
outdist.mkdir()
archive=subprocess.Popen(['git','-C',str(root),'archive','HEAD','dist'],stdout=subprocess.PIPE)
subprocess.run(['tar','-xf','-','-C',str(out)],stdin=archive.stdout,check=True)
archive.stdout.close()
if archive.wait()!=0: raise SystemExit('Could not export test tree')
source=(outdist/'index.html').read_text()
baseline=subprocess.check_output(['git','-C',str(root),'show','451fb0daee1912f527586e670bdbeca5aa466209:dist/index.html'],text=True)
hook=r'''
// This hook is present only in the owner-private QA checkout and not in the live game.
document.title='Питомцы Эдема · техническая проверка';
const demoBanner=document.createElement('div');
demoBanner.textContent='ТЕСТОВЫЙ ЭДЕМ · ОТДЕЛЬНЫЕ СОХРАНЕНИЯ';
demoBanner.style.cssText='pointer-events:none;position:fixed;z-index:100;top:2px;left:50%;transform:translateX(-50%);font:600 10px system-ui;padding:4px 9px;color:#daf8fa;background:#10262de8;border:1px solid #68929a;white-space:nowrap';
document.body.append(demoBanner);
const launchPetCheck=()=>{
 if(started)return;
 start(false);if(!started)return;
 if(waking)endWake(true);
 const spot={x:-3.23,z:35.66};
 camera.position.set(spot.x-.61,1.7,spot.z-1.55);
 camera.lookAt(spot.x,.52,spot.z-.176);
 camera.rotation.order='YXZ';
 const facing=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');
 yaw=facing.y;pitch=facing.x;
 camera.rotation.set(pitch,yaw,0,'YXZ');
 $('menu').style.display='none';
 const demoId=location.hash==='#jordan'?'jordan':location.hash==='#chico'?'chico':null;
 if(demoId&&typeof petCompanion!=='undefined'&&petCompanion){
  // Clear floor in the medbay; both player and pet stay inside normal collision.
  const px=-2.12,pz=30.80,tx=-2.14,tz=32.55;
  camera.position.set(px,1.7,pz);
  camera.lookAt(tx,.41,tz);
  const orient=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');
  yaw=orient.y;pitch=orient.x;camera.rotation.set(pitch,yaw,0,'YXZ');
  petCompanion.set(demoId,{reset:true});
  petCompanion.tick(.016,{enabled:true,busy:false,eva:false,still});
  if(petCompanion.root&&pass(tx,tz,.155))petCompanion.root.position.set(tx,0,tz);
  log('Держи прицел на '+(demoId==='jordan'?'Jordan':'Chico')+' 10 секунд.');
 }else if(window.EdenPetMenu&&location.hash==='#menu')openLab('petCase');
 else showTap();
};
$('start').textContent='Войти в тестовую комнату';
$('start').onclick=launchPetCheck;
$('resume').hidden=true;
'''
def insert(source):
    pat=re.compile(r'\}\)\(\);\s*</script>')
    m=list(pat.finditer(source))[-1]
    return source[:m.start()]+hook+source[m.start():]
(outdist/'index.html').write_text(insert(source))
(outdist/'before.html').write_text(insert(baseline))
print('Prepared two matched camera views; host on an origin distinct from production.')
