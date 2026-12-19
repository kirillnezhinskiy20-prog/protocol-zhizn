from piper_tts import PiperVoice,SynthesisConfig
import argparse, tempfile
import wave,subprocess
from pathlib import Path
lines={
 'tissueRate':'Скорость восстановления клеток значительно превышает известные показатели.',
 'tissueShield':'Это может объяснить устойчивость организма к повреждениям.',
 'breachClear':'Угроза устранена. Обнаруженный организм не соответствует ни одной зарегистрированной земной форме жизни.',
 'breachFound':'Внимание. Обнаружен неизвестный биологический организм.',
 'breachUnknown':'Система не может определить его происхождение.',
 'chapterGear':'Основные системы корабля функционируют. Человеческая активность не обнаружена. Рекомендую получить средства защиты. Это стандартная процедура безопасности.',
 'cellDeviation':'Любопытно. Некоторые показатели не соответствуют медицинским данным.',
 'cellError':'Вероятно, ошибка оборудования.',
 'medicalBrain':'Обнаружена мозговая активность.',
 'medicalHeart':'Сердечный ритм стабилизируется.',
 'medicalAwake':'Пробуждение объекта номер семь завершено.',
 'medicalWelcome':'Добро пожаловать на борт научно-исследовательского корабля Эдем.',
 'medicalOrientation':'Вы на борту Эдема. Проверьте управление и подойдите к стойке костюмов.',
 'medicalRest':'Пожалуйста, не совершайте резких движений. Ваш организм находился в состоянии искусственного сна продолжительное время.',
}
parser=argparse.ArgumentParser(description='Offline synthetic EVA dialogue; model is not bundled.')
parser.add_argument('model',type=Path)
parser.add_argument('--config',type=Path)
parser.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[1]/'dist'/'voices')
parser.add_argument('--line',choices=tuple(lines),help='Render one clip without overwriting the others.')
opts=parser.parse_args()
opts.output.mkdir(parents=True,exist_ok=True)
temp=tempfile.TemporaryDirectory()
root=Path(temp.name)
voice=PiperVoice.load(opts.model,opts.config)
for key,line in lines.items():
 if opts.line and key != opts.line: continue
 wav=root/(key+'.wav')
 with wave.open(str(wav),'wb') as out:
  voice.synthesize_wav(line,out,syn_config=SynthesisConfig(length_scale=1.02,noise_scale=.55,noise_w_scale=.40))
 output=opts.output/(key+'.mp3')
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af','highpass=f=78,equalizer=f=3150:t=q:w=1.2:g=1.1,acompressor=threshold=-19dB:ratio=2:attack=16:release=100:makeup=2dB,alimiter=limit=.76:level=0','-ar','44100','-ac','1','-codec:a','libmp3lame','-b:a','80k',str(output)],check=True)
 print(key,subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(output)],text=True).strip(),flush=True)
