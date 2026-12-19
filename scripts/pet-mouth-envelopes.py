#!/usr/bin/env python3
"""Generate compact mouth-openness tracks from shipped media, at 60 frames/s."""
import json, pathlib, subprocess
import numpy as np
from scipy import signal
folder=pathlib.Path(__file__).resolve().parents[1]/'dist'
sample_rate=16000
fps=60
tracks={}
for source in sorted((folder/'pet-sounds').glob('*.mp3')):
    data=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(source),'-vn','-af','highpass=f=180,lowpass=f=3600','-ac','1','-ar',str(sample_rate),'-f','f32le','-']),dtype=np.float32)
    if source.stem=='jordan-sequence':data=data[:int(sample_rate*6.70)]
    width=round(sample_rate*.030)
    rms=[]
    for f in range(int(len(data)*fps/sample_rate)+1):
        p=round(f*sample_rate/fps)
        x=data[max(0,p-width//2):min(len(data),p+width//2)]
        rms.append(float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0)
    # Percentile-based noise gate keeps digital silence/room tone closed on quiet takes.
    quiet=float(np.percentile(rms,16))
    strong=float(np.percentile(rms,91))
    gate=max(.006,min(strong*.30,quiet*2.35),strong*.12)
    high=max(gate*1.6,strong*.56)
    tracks[source.stem]=''.join(
        '0' if source.stem=='gold' and not 2.72<=i/fps<3.18 else
        '2' if x>=high else '1' if x>=gate else '0'
        for i,x in enumerate(rms))
module="""/* Generated at 60 Hz from the authorized audio clips. No media or transcript embedded. */
(function(host){
'use strict';
const tracks=TRACKS;
function mouth(name,seconds){
 const track=tracks[name];
 if(!track||!Number.isFinite(seconds)||seconds<0)return 0;
 // Mouth anticipates phonation by one 60 Hz frame (encoding and draw latency).
 const i=Math.floor((seconds+.017)*60);
 return i<track.length?Number(track[i]):0;
}
host.EdenPetMouth={mouth};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetMouth;
})(typeof window==='undefined'?globalThis:window);
"""
(folder/'pet-mouth.js').write_text(module.replace('TRACKS',json.dumps(tracks,separators=(',',':'))))
