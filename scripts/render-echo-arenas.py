"""Render original Echo arena dialogue dialogue with synthetic voices."""
import argparse, json, re, subprocess, tempfile, wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig
root=Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser()
a.add_argument('--eva',type=Path,required=True)
a.add_argument('--atlas',type=Path,required=True)
o=a.parse_args()
lines={}
for key,entry in re.findall(r'^  "(echoArena\w+)":(\{.*?\}),$',(root/'dist'/'voice.js').read_text(),re.M):
    lines[key]=json.loads(entry)
assert len(lines)==9
eva,atlas=PiperVoice.load(o.eva),PiperVoice.load(o.atlas)
for key,line in lines.items():
    sp=line['speaker']
    voice=eva if sp in ['ЭВА','Учёный 02','Система архива'] else atlas
    mechanic=sp in ['Доктор Вектор','АТЛАС-09','Отряд ОРИОНА','Неизвестный голос']
    if sp in ['АТЛАС-09','Отряд ОРИОНА']: chain='asetrate=19000,aresample=44100,atempo=1.09,highpass=f=58,lowpass=f=6550,aecho=0.82:0.87:26:0.15'
    elif sp=='Доктор Вектор': chain='asetrate=21350,aresample=44100,atempo=0.985,highpass=f=67,lowpass=f=8350,equalizer=f=1850:t=q:w=1.2:g=1.2,aecho=0.82:0.84:22:0.082'
    elif sp in ['Неизвестный голос','Система архива']: chain='asetrate=20300,aresample=44100,atempo=0.98,highpass=f=200,lowpass=f=4700,aecho=0.75:0.82:31:0.09'
    elif sp.startswith('Учёный'): chain='highpass=f=270,lowpass=f=4400,equalizer=f=2000:t=q:w=1.1:g=2'
    else: chain='highpass=f=78,equalizer=f=3150:t=q:w=1.2:g=1.1'
    with tempfile.TemporaryDirectory() as tmp:
        staged=Path(tmp)/'input.wav'
        with wave.open(str(staged),'wb') as out:
            voice.synthesize_wav(line['text'],out,syn_config=SynthesisConfig(length_scale=1.055 if mechanic else 1.025,noise_scale=.52,noise_w_scale=.40))
        target=root/'dist'/'voices'/(key+'.mp3')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(staged),'-af',chain+',acompressor=threshold=-19dB:ratio=2:attack=16:release=100:makeup=2dB,alimiter=limit=.76:level=0','-ar','44100','-ac','1','-codec:a','libmp3lame','-b:a','80k',str(target)],check=True)
        print(key,subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(target)],text=True).strip(),flush=True)
