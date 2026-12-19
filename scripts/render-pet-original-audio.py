#!/usr/bin/env python3
"""Extract authorized takes from the owner's actual supplied clips. No voice cloning."""
import pathlib, subprocess, sys
root=pathlib.Path(__file__).resolve().parents[1]
src=pathlib.Path(sys.argv[1])
out=root/'dist'/'pet-sounds'
out.mkdir(parents=True,exist_ok=True)
events=[
 ('jordan-sequence','v1c044g50000d9sabanog65ljeo9dtu0.mp4',0,19.70),
 ('sanasa','*7-03-16*.mp4',2.08,3.63),
 # Greeting audio omitted until two exact phrase excerpts are confirmed.
 ('gold','v26044gc0000d9pofafog65nujc3frog.mp4',0,3.19),
 ('fashion-3d','*7-10-20*.mp4',0,3.04),
 ('profile','*7-29-08*.mp4',0,2.36),
 ('chico-yell','*7-12-31*.mp4',2.61,4.69),
]
for cue,pattern,start,stop in events:
    refs=list(src.glob(pattern))
    if len(refs)!=1: raise SystemExit(f'Expected exactly one source: {pattern}')
    fade=[] if cue not in ('sanasa','yo-jordan','yo-chico') else ['-af',f'afade=t=in:d=0.012,afade=t=out:st={stop-start-.026:.3f}:d=0.026']
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(start),'-i',str(refs[0]),'-t',str(stop-start),'-vn','-map','0:a:0',*fade,'-ac','2' if cue=='jordan-sequence' else '1','-ar','44100','-b:a','112k' if cue=='jordan-sequence' else '80k',str(out/(cue+'.mp3'))],check=True)
