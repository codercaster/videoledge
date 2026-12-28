import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
K=Kokoro('tts/kokoro.onnx','tts/voices.bin')
L=[("hook","You go live in ten minutes. And nobody can hear the host."),
("title","Ten minutes to air. Episode one."),
("split","In your headphones, he sounds perfect. On the stream, there is only music."),
("meter","But the meter is moving! So the sound is there, right?"),
("rule","Rule one. Never trust a moving meter. It could be just the music."),
("ask","So you ask him to say two words."),
("c1","Now chase them. The mixer?"),("c2","Yes. The stream mix?"),("c3","Yes. The encoder?"),
("nothing","Nothing."),
("found","There it is. His voice goes into input three. The encoder is listening to input one."),
("choice","Six minutes left. Do you move the cable? Or change the setting?"),
("vote","Comment cable, or setting. The most votes write episode two.")]
out={}
def trim(a): i=np.where(abs(a)>.012)[0];return a[max(0,i[0]-200):i[-1]+1500]
for k,t in L:
    a,s=K.create(t,voice='af_heart',speed=1.14,lang='en-us');a=trim(a);sf.write(f'vo/{k}.wav',a,s);out[k]=[t,round(len(a)/s,3)]
a,s=K.create("Blue seven.",voice='am_michael',speed=1.0,lang='en-us');a=trim(a);sf.write('vo/blue.wav',a,s);out['blue']=['Blue seven.',round(len(a)/s,3)]
json.dump(out,open('vo/len.json','w'));print(out,sum(v[1] for v in out.values()))
