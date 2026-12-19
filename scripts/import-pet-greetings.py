#!/usr/bin/env python3
"""Import the two already-trimmed, owner-supplied original greeting clips."""
from pathlib import Path
import argparse
import subprocess
ap=argparse.ArgumentParser()
ap.add_argument('--yo-chico',type=Path,required=True,help='Jordan saying Yo, Chico')
ap.add_argument('--yo-jordan',type=Path,required=True,help='Chico saying Yo, Jordan')
args=ap.parse_args()
out=Path(__file__).resolve().parents[1]/'dist'/'pet-sounds'
out.mkdir(parents=True,exist_ok=True)
for name,source in [('yo-chico',args.yo_chico),('yo-jordan',args.yo_jordan)]:
    if not source.is_file():
        raise SystemExit(f'Missing source for {name}')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(source),
        '-map','0:a:0','-vn','-af','volume=0.70','-ac','1','-ar','44100','-b:a','96k',
        str(out/(name+'.mp3'))],check=True)
