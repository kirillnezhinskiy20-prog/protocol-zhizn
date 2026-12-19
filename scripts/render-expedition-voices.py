"""Render Russian synthetic dialogue offline; the model weights are not part of the site."""
import argparse, json, re, subprocess, tempfile, wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig

root=Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser()
a.add_argument('--hero',type=Path,required=True);a.add_argument('--hero-config',type=Path)
a.add_argument('--eva',type=Path,required=True);a.add_argument('--eva-config',type=Path)
a.add_argument('--output',type=Path,default=root/'dist'/'expedition-voices')
opts=a.parse_args()
opts.output.mkdir(parents=True,exist_ok=True)
lines=json.loads(subprocess.check_output(['node','-e',"require('./dist/expedition.js'); console.log(JSON.stringify(EdenExpedition.lines))"],cwd=root))
models={'hero':PiperVoice.load(opts.hero,opts.hero_config),'eva':PiperVoice.load(opts.eva,opts.eva_config)}
profiles={
 'hero': ('hero',1.045,'asetrate=20850,aresample=44100,atempo=1.057,highpass=f=58,equalizer=f=143:t=q:w=1:g=2.2'),
 'eva': ('eva',1.015,'highpass=f=80,equalizer=f=3250:t=q:w=1.1:g=1.2'),
 'lera': ('eva',.952,'asetrate=22720,aresample=44100,atempo=.971,highpass=f=245,lowpass=f=3550,equalizer=f=1450:t=q:w=.85:g=1.3')
}
cast={'ЭВА':'eva','ГЕРОЙ':'hero','ЛЕРА':'lera'}
counts={key:0 for key in profiles}; manifest={}
parts={
 '03:17':'три семнадцать',
 'ЭВА':'Эва',
 'семеро':'се́меро',
}
for key,(name,line) in lines.items():
 role=cast[name]; model,speed,fx=profiles[role]
 counts[role]+=1; asset=f'{role}-{counts[role]:02d}.mp3'
 phrase=line
 for original, spoken in parts.items(): phrase=phrase.replace(original,spoken)
 # Keep source punctuation and literary text; render numbers as words for more natural phrasing.
 phrase=re.sub(r'(?<!\d)17-е', 'семнадцатое', phrase)
 conf=SynthesisConfig(length_scale=speed,noise_scale=.55,noise_w_scale=.40,sentence_silence=.21)
 with tempfile.TemporaryDirectory() as tmp:
  wav=Path(tmp)/'dry.wav'
  with wave.open(str(wav),'wb') as out: models[model].synthesize_wav(phrase,out,syn_config=conf)
  chain=fx+',acompressor=threshold=-19dB:ratio=2:attack=16:release=100:makeup=2dB,alimiter=limit=.76:level=0,apad=pad_dur=0.08'
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af',chain,'-ar','44100','-ac','1','-codec:a','libmp3lame','-b:a','80k',str(opts.output/asset)],check=True)
 manifest[key]=asset
 print(f'{key}: {asset}',flush=True)
script='// Synthetic game dialogue; no performer recording. See expedition-voices/credits.txt.\nwindow.EdenLiveVoice=Object.freeze({synthetic:true,clips:Object.freeze('+json.dumps(manifest,indent=2,ensure_ascii=False)+')});\n'
(opts.output.parent/'live-voice.js').write_text(script)
