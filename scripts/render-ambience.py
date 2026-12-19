"""Generate original non-speech expedition ambience and transmitter sounds."""
from pathlib import Path
import sys
import subprocess
import numpy as np

RATE, DUR = 32000, 12
COUNT = RATE * DUR
t = np.arange(COUNT) / RATE
f = np.fft.rfftfreq(COUNT, 1/RATE)
rng = np.random.default_rng(208917)
out = Path(__file__).resolve().parents[1] / 'dist' / 'ambience'
out.mkdir(parents=True, exist_ok=True)

def wave(hz, phase=0):
    return np.sin(2*np.pi*hz*t+phase)

def noise(low, high):
    raw = np.fft.rfft(rng.standard_normal(COUNT))
    band = 1/(1+(f/high)**5)
    band *= 1-1/(1+(f/low)**4)
    signal = np.fft.irfft(raw*band, n=COUNT)
    return signal / np.std(signal)

def taps(times, fade, freq):
    signal = np.zeros(COUNT)
    for i, start in enumerate(times):
        d = (t-start)%DUR
        envelope = (1-np.exp(-d/.008))*np.exp(-d/fade)
        signal += envelope * np.sin(2*np.pi*(freq*(1+i%3*.15)*d+(2+i%4)*np.log1p(8*d)))/(1+.42*(i%3))
    return signal

ice = noise(85,1400)
fan = noise(48,420)
sub = noise(34,170)
base = .22*fan*(.74+.26*wave(1/4)) + .15*wave(59) + .08*wave(118,.65) + .16*sub
raid = .20*sub*(.70+.30*wave(1/3)) + .16*fan + .052*wave(68,.27)
metal = .105*taps([.9,3.8,7.53,7.9,10.95],.28,172)
dome = .10*sub + .13*noise(155,760)*(.61+.39*wave(1/6)) + .09*ice*(.81+.19*wave(1/3))
water = .14*taps([.65,2.4,2.75,4.0,6.27,8.17,8.77,10.2,11.31],.13,740) + .045*noise(470,3200)

def render(name, center, edges, peak=.36):
    dst = np.stack((center+edges,center+np.roll(edges,266)),axis=1)
    dst -= np.mean(dst,axis=0)
    dst *= peak/np.max(np.abs(dst))
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(RATE),
                    '-ac','2','-i','-', '-c:a','libmp3lame','-b:a','56k',str(out/(name+'.mp3'))],
                   input=dst.astype('<f4').tobytes(),check=True)

beds = [('base',base,.045*noise(170,580)), ('raid',raid,metal), ('dome',dome,water)]
if '--only-relay' not in sys.argv:
    for name,center,edges in beds:
        render(name,center,edges)

# An uneven pair of cooling motors with short relay clacks, no speech.
beat = .63 + .37*wave(1/4,.7)
relay = .16*sub+.14*noise(104,580)*beat+.085*wave(87)*beat+.045*wave(173,1.1)
relays = .075*taps([.73,2.77,2.93,6.32,9.33,9.50,11.02],.09,245)+.028*ice
render('relay',relay,relays)
# 'Link acquired' cue: first a short click, then a soft pair of settling tones.
x = t[:int(RATE*1.04)]
click = ice[:len(x)] * (1-np.exp(-x/.002))*np.exp(-x/.020)
def tone(at,hz,fade):
    d=np.maximum(x-at,0)
    return (1-np.exp(-d/.028))*np.exp(-d/fade)*np.sin(2*np.pi*hz*d)
tail=np.minimum(1,np.maximum(0,(x[-1]-x)/.09))
render('relay-locked',tail*(.30*tone(.13,294,.15)+.25*tone(.39,445,.21)),click*.07*tail,peak=.48)
