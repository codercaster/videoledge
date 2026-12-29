import json,re,os,hashlib,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from eps import SEASON
K=None;out=json.load(open('vo/len.json')) if os.path.exists('vo/len.json') else {}
key=lambda l:hashlib.md5(l.encode()).hexdigest()[:10]
def trim(a): i=np.where(abs(a)>.012)[0];return a[max(0,i[0]-200):i[-1]+1500]
if __name__=='__main__':
    for n,e in SEASON.items():
        for w,ls,o in e['A']+e['B']+e['rest']:
            for l in ls:
                k=key(l)
                if k in out: continue
                K=K or Kokoro('tts/kokoro.onnx','tts/voices.bin')
                h=l.startswith('H:');t=re.sub(r'\s+',' ',l.replace('H:','').replace('|',' ').replace('*',''))
                a,s=K.create(t,voice='am_michael' if h else 'af_heart',speed=1.0 if h else 1.14,lang='en-us');a=trim(a);sf.write(f'vo/{k}.wav',a,s);out[k]=round(len(a)/s,3)
    json.dump(out,open('vo/len.json','w'))
    for n,e in SEASON.items():
        for v in'AB': print(n,v,round(sum(out[key(l)] for w,ls,o in e[v]+e['rest'] for l in ls),1))
