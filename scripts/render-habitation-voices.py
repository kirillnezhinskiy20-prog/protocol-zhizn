"""Render original archive and crew dialogue, with no voice weights in the published site."""
import argparse, json, re, subprocess, tempfile, wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig
root=Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser()
a.add_argument('--eva',type=Path,required=True)
a.add_argument('--atlas',type=Path,required=True)
a.add_argument('--resonance',action='store_true')
o=a.parse_args()
keys='evaResonance|atlasResonance' if o.resonance else 'atlasTime|evaUnknown|evaFilm|cctvCoffee|cctvWindow'
lines={}
for key,entry in re.findall(r'^  "('+keys+r')":(\{.*?\}),$',(root/'dist'/'voice.js').read_text(),re.M):
    lines[key]=json.loads(entry)
assert len(lines)==(2 if o.resonance else 5)
eva,atlas=PiperVoice.load(o.eva),PiperVoice.load(o.atlas)
for key,line in lines.items():
    cctv=key.startswith('cctv')
    actor=atlas if key in ['atlasTime','atlasResonance','cctvWindow'] else eva
    profile='asetrate=19000,aresample=44100,atempo=1.09,highpass=f=58,lowpass=f=6550,equalizer=f=143:t=q:w=1:g=2.2,aecho=0.82:0.87:26:0.15' if key.startswith('atlas') else 'highpass=f=78,equalizer=f=3150:t=q:w=1.2:g=1.1'
    if cctv:profile+=',highpass=f=255,lowpass=f=3250,aecho=0.82:0.81:47:0.16,volume=-3dB'
    pace=.91 if key=='cctvCoffee' else .94 if cctv else 1.055 if key.startswith('atlas') else 1.02
    with tempfile.TemporaryDirectory() as tmp:
        staged=Path(tmp)/'input.wav'
        with wave.open(str(staged),'wb') as out:
            actor.synthesize_wav(line['text'],out,syn_config=SynthesisConfig(length_scale=pace,noise_scale=.52,noise_w_scale=.40))
        target=root/'dist'/'voices'/(key+'.mp3')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(staged),'-af',profile+',acompressor=threshold=-19dB:ratio=2:attack=16:release=100:makeup=2dB,alimiter=limit=.76:level=0','-ar','44100','-ac','1','-codec:a','libmp3lame','-b:a','80k',str(target)],check=True)
        print(key,subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(target)],text=True).strip(),flush=True)
