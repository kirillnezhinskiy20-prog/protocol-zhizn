"""Render original voices for Eden's fictional command-radio sequence."""
import argparse, json, re, subprocess, tempfile, wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig
root=Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser()
a.add_argument('--eva',type=Path,required=True)
a.add_argument('--atlas',type=Path,required=True)
o=a.parse_args()
lines={}
for key,entry in re.findall(r'^  "(command\w+)":(\{.*?\}),$',(root/'dist'/'voice.js').read_text(),re.M):
    lines[key]=json.loads(entry)
assert len(lines)==6
eva,atlas=PiperVoice.load(o.eva),PiperVoice.load(o.atlas)
mixes={
 'ЭВА':(eva,1.02,'highpass=f=78,equalizer=f=3150:t=q:w=1.2:g=1.1'),
 'АТЛАС-09':(atlas,1.055,'asetrate=19000,aresample=44100,atempo=1.09,highpass=f=58,lowpass=f=6550,aecho=0.82:0.87:26:0.15'),
 '«Маяк» · радиосвязь':(eva,.98,'asetrate=21250,aresample=44100,atempo=1.026,highpass=f=315,lowpass=f=3190,volume=-1.9dB,aecho=0.8:0.84:64:0.19'),
 'Неизвестный голос':(atlas,1.01,'highpass=f=288,lowpass=f=2770,equalizer=f=960:t=q:w=2:g=4.2,volume=-.6dB,aecho=0.79:0.81:83:0.26')
}
for key,line in lines.items():
    actor,pace,profile=mixes[line['speaker']]
    with tempfile.TemporaryDirectory() as tmp:
        staged=Path(tmp)/'input.wav'
        with wave.open(str(staged),'wb') as out:
            actor.synthesize_wav(line['text'],out,syn_config=SynthesisConfig(length_scale=pace,noise_scale=.55,noise_w_scale=.40))
        target=root/'dist'/'voices'/(key+'.mp3')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(staged),'-af',profile+',acompressor=threshold=-19dB:ratio=2:attack=16:release=100:makeup=2dB,alimiter=limit=.76:level=0','-ar','44100','-ac','1','-codec:a','libmp3lame','-b:a','80k',str(target)],check=True)
        print(key,subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(target)],text=True).strip(),flush=True)
