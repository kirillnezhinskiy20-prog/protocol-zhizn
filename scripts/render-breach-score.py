"""Render three original phase-locked combat themes. No recordings or borrowed melodies."""
import math, random, struct, subprocess, tempfile, wave
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'dist'/'ambience'
out.mkdir(parents=True,exist_ok=True)
rate=22050
themes=[
 ('',.44,[41.2,41.2,51.9,46.25,41.2,36.71,46.25,38.89],(0,1,3,7,8,11,13,14)),
 ('-foundry',.39,[36.71,43.65,38.89,36.71,46.25,41.2,38.89,36.71],(0,2,5,6,9,10,12,15)),
 ('-signal',.49,[46.25,41.2,38.89,43.65,46.25,38.89,36.71,41.2],(0,3,4,7,10,11,14,15))
]
for number,(name,beat,basses,rhythm) in enumerate(themes):
 period=beat*4*len(basses)
 rng=random.Random(3107+number*87)
 for mode in ('low','drive'):
  data=bytearray()
  for n in range(round(period*rate)):
   t=n/rate;step=int(t/beat);sub=t%beat;frac=sub/beat
   bass=basses[(step//4)%len(basses)]
   scale=math.sin(math.pi*min(1,t/.038,(period-t)/.038)/2)**2
   if mode=='low':
    x=.17*math.sin(math.tau*bass*t)+.047*math.sin(math.tau*bass*(2+number*.014)*t+.45*math.sin(t*21))
    x*=.70+.30*math.cos(frac*math.tau)
    x+=.075*math.sin(math.tau*bass*(3.02+number*.49)*t)*(.2+.8*math.sin(frac*math.pi)**2)
   else:
    mask=int(t/(beat*.25))%16 in rhythm;p=t%(beat*.25)
    x=.128*(1 if mask else .18)*math.tanh((2.1+number*.31)*math.sin(math.tau*bass*2*t+.71*math.sin(math.tau*bass*t)))*math.exp(-p*(13+2*number))
    kick=(.31 if step%4 in ((0,2) if number!=1 else (0,1,3)) else 0)*math.exp(-sub*24)*math.sin(math.tau*((44-number*3)*sub+5.1*(1-math.exp(-sub*25))))
    grit=(rng.random()*2-1)*(.13 if step%4==3 else .05)*math.exp(-p*62)
    x+=kick+grit
   data.extend(struct.pack('<h',int(32760*max(-1,min(1,x*scale)))))
  with tempfile.TemporaryDirectory() as work:
   source=Path(work)/'score.wav'
   with wave.open(str(source),'wb') as f:f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(data)
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(source),'-ar','44100','-b:a','80k',str(out/f'eden-breach{name}-{mode}.mp3')],check=True)
