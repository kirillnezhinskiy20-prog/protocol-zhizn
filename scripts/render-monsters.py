"""Original procedural monster effects; no source recordings. Reproduce with scipy, numpy and FFmpeg."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
import subprocess,tempfile
SR=44100
rng=np.random.default_rng(8142089)
ROOT=Path(__file__).resolve().parents[1]/"dist"/"monster-audio"
ROOT.mkdir(parents=True,exist_ok=True)
def norm(x): return x / max(1e-8, np.sqrt(np.mean(x*x)))
def band(x, lo, hi):
    return signal.sosfilt(signal.butter(2,[lo,hi],fs=SR,btype="bandpass",output="sos"),x)
def lp(x, hi): return signal.sosfilt(signal.butter(2,hi,fs=SR,output="sos"),x)
def env(t, xs, ys):
    return np.interp(t,xs,ys)
def body(t, start,end, jitter, rough):
    freq=np.linspace(start,end,len(t))+jitter*np.sin(2*np.pi*(6.5*t+1.6*t*t))+2.7*norm(lp(rng.normal(size=len(t)),23))
    p=np.cumsum(2*np.pi*freq/SR)
    vibrator=.85+.15*np.sin(2*np.pi*(14*t+8*t*t))
    x=np.tanh(2*(np.sin(p)+rough*np.sin(2*p+.9)+.25*np.sin(3*p+1.55)))
    return x*vibrator*(1+.19*np.sin(.51*p))
def knocks(t, starts, spec):
    out=np.zeros(len(t))
    for k,s in enumerate(starts):
        idx=(t>=s)&(t<s+.12); y=t[idx]-s
        r=rng.normal(size=len(y))
        f=spec*(1+.12*(-1)**k)
        out[idx]+=np.minimum(1,y/.005)*np.exp(-y*(30+6*k))*(.55*np.sin(2*np.pi*(f*y-390*y*y))+.45*norm(band(r,430,1900)))
    return out
def render(kind, tell):
    d={'scuttler':(.94,.38),'husk':(1.43,.57),'sentinel':(1.55,.65)}[kind][tell]
    t=np.arange(round(SR*d))/SR
    u=t/d; n=rng.normal(size=len(t))
    if kind=='scuttler':
        drive=body(t, 154 if tell else 126, 201 if tell else 82, 15, .55)
        chitter=.49+.51*(.5+.5*np.sin(2*np.pi*(17*t+8*t*t)))**2
        breath=norm(band(n,590,2250))
        grit=.50*norm(band(drive,210,900)) + chitter*(.24*breath + .14*norm(band(drive,900,1750)))
        grit+=.32*knocks(t,[.025,.100,.176] if tell else [.071,.21,.42,.49,.59],500)
        e=env(u,[0,.04,.16,.34,.51,.71,.87,1],[0,.5,.92,.61,.92,.77,.30,0] if tell else [0,.17,.60,.83,.26,.93,.21,0])
    elif kind=='husk':
        drive=body(t, 84 if tell else 78, 111 if tell else 57, 8, .57)
        grunt=.61*norm(band(drive,59,460))+.33*norm(band(drive,455,1080))
        breath=.24*norm(band(n,155,810))+.15*norm(band(n,791,1820))
        grit=grunt*(.78+.22*np.sin(2*np.pi*(10*t+2.7*t*t)))+breath
        e=env(u,[0,.06,.24,.43,.65,.82,1],[0,.21,.80,1,.69,.32,0] if tell else [0,.23,.72,.44,.93,.39,0])
    else:
        drive=body(t, 65 if tell else 72, 95 if tell else 55, 3.3, .26)
        y=np.cumsum(2*np.pi*(np.linspace(227,328,len(t)) if tell else np.linspace(153,108,len(t)))/SR)
        cyclic=.60*np.sin(y+1.8*np.sin(1.92*y))+.40*np.sin(y*.51+np.sin(2*np.pi*11*t))
        grit=.42*norm(band(drive,55,430))+.33*norm(band(cyclic,139,980))+.15*norm(band(n,180,960))
        grit+=.29*knocks(t,[.051,.219,.406] if tell else [.23,.64,.99],279)
        e=env(u,[0,.055,.20,.47,.70,.84,1],[0,.50,.60,.89,1,.52,0] if tell else [0,.24,.62,.48,.87,.44,0])
    dry=lp(np.tanh(.86*grit)*e,2750 if kind=='scuttler' else 2170)
    # A quiet, short reflection leaves the source itself suitable for spatial attenuation.
    for delay,vol in ((17,.075),(47,.045),(73,.024)):
        j=int(delay*SR/1000); dry[j:]+=vol*dry[:-j].copy()
    dry*=np.minimum(1,(d-t)/.023)*np.minimum(1,t/.005)
    peak=np.max(np.abs(dry))
    goal=.108 if tell else .090
    dry*=min(.67/peak,goal/np.sqrt(np.mean(dry*dry)))
    name=kind+('-tell' if tell else '-idle')
    with tempfile.TemporaryDirectory() as td:
        w=Path(td)/'source.wav'
        write(w,SR,np.round(dry*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(w),'-map_metadata','-1','-c:a','libmp3lame','-b:a','96k',str(ROOT/(name+'.mp3'))],check=True)
if __name__=='__main__':
    for kind in ['scuttler','husk','sentinel']:
        for tell in (False,True): render(kind,tell)
