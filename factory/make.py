import sys,json,base64,subprocess,threading,http.server,functools,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly
os.chdir(os.path.dirname(os.path.abspath(__file__)))
LIB={f"{v['n']:02d}-{v['id']}":v for v in json.load(open('library.json'))}
CTA=dict(vo='Follow for one fix every day.',l1='ONE FIX',l2='EVERY DAY',btn='FOLLOW')
V={k:dict(pal=v['pal'],s=[dict(a={},b=s.get('a') or {},badge=None)|{q:x for q,x in s.items() if x is not None} for s in v['scenes']],cta=CTA|(v.get('cta') or {}),cut=v.get('ending')=='cut',n=v['n']) for k,v in LIB.items()}
from playwright.sync_api import sync_playwright
SR=48000; mode=sys.argv[1]; want=sys.argv[2].split(',') if len(sys.argv)>2 else None
ids=[i for i in V if want is None or i.split('-',1)[1] in want or i.split('-',1)[0] in want]
assert want is None or len(ids)==len(want),'some ids are not in library.json'
os.makedirs('vo',exist_ok=True);os.makedirs('../videos',exist_ok=True); K=None
VOICE=os.environ.get('VOICE','am_puck')  # one voice for every video
def voice(n,t):
    global K; f=f'vo/{VOICE}-{n}.wav'; tf=f'vo/{VOICE}-{n}.txt'
    if not(os.path.exists(f) and open(tf).read()==t):
        if K is None:
            from kokoro_onnx import Kokoro; K=Kokoro('tts/kokoro.onnx','tts/voices.bin')
        a,s=K.create(t,voice=VOICE,speed=1.12,lang='en-us');i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-200):i[-1]+1500];sf.write(f,a,s);open(tf,'w').write(t)
    a,s=sf.read(f);return resample_poly(a,2,1)
def build(i):
    s=V[i];vs=[voice(f'{i}-{k}',q['vo']) for k,q in enumerate(s['s'])]+([] if s['cut'] else [voice(f'{i}-cta',s['cta']['vo'])])
    t=[0];st=[]
    for k,a in enumerate(vs): st.append(t[-1]+(.1 if k==0 else .16)); t.append(st[-1]+len(a)/SR+(.22 if k<len(vs)-1 else .45 if s['cut'] else .75))
    return dict(pal=s['pal'],s=s['s'],cta=s['cta'],t=t[:-1],end=round(t[-1]*30)/30),vs,st
def mix(i,spec,vs,st):
    N=int(spec['end']*SR);rng=np.random.default_rng(V[i]['n']);T=lambda d:np.arange(int(d*SR))/SR;vo=np.zeros(N);fx=np.zeros(N);mu=np.zeros(N)
    def add(b,a,t,g=1):
        j=int(t*SR);n=min(len(a),N-j)
        if n>0:b[j:j+n]+=a[:n]*g
    for a,t in zip(vs,st): add(vo,a*.16/np.sqrt((a[abs(a)>.02]**2).mean()),t)
    q=T(.12);click=rng.normal(size=len(q))*np.exp(-q*230)*.6+np.sin(2*np.pi*170*q)*np.exp(-q*45)
    q=T(.45);hit=np.sin(2*np.pi*np.cumsum(45+90*np.exp(-q*22))/SR)*np.exp(-q*8);q=T(.5);ding=np.sin(2*np.pi*1318*q)*np.exp(-q*8)
    add(fx,hit,0,.4)
    for k,t in enumerate(spec['t'][1:]): add(fx,click,t+.05,.4); add(fx,ding if k==len(spec['t'])-2 else hit,t+.3,.08 if k==len(spec['t'])-2 else .22)
    p=V[i]['n'];b=60/[118,124,112,128,104][p%5];root=[55,49,58.27,51.91,61.74][p%5];pat=[[1,1,1.189,.891],[1,1.335,1.498,1.335],[1,.891,.794,.891]][p%3];n=0
    while n*b/2<spec['end']-.4:
        t=n*b/2;f=root*pat[(n//8)%4]
        if n%2==0: q=T(.22);add(mu,np.sin(2*np.pi*np.cumsum(48+70*np.exp(-q*40))/SR)*np.exp(-q*16),t,.5)
        else: q=T(.05);add(mu,np.diff(rng.normal(size=len(q))*np.exp(-q*90),prepend=0),t,.13)
        q=T(b*.42);add(mu,(np.sin(2*np.pi*f*q)+.35*np.sin(4*np.pi*f*q))*np.minimum(1,q*200)*np.exp(-q*6),t,.32)
        q=T(.25);add(mu,np.sin(2*np.pi*f*8*[1,1.5,2,1.5,1.189,1.5,2,3][(n*(1+p%3))%8]*q)*np.exp(-q*18),t,.09);n+=1
    env=np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,'same'));m=vo+fx*.8+mu*.26*(1-.5*np.clip(env/.08,0,1));m[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR));sf.write(f'vo/{i}.mix.wav',np.stack([m,m],1)*.7,SR,subtype='FLOAT')
built={i:build(i) for i in ids}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='build',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('PAGE',e));g.goto(f'http://127.0.0.1:{srv.server_port}/engine.html');g.evaluate('ready');sheet=[]
    for i in ids:
        spec,vs,st=built[i];g.evaluate('s=>load(s)',spec)
        if mode=='test':
            import cv2;ts=[0]+[a+(b2-a)*.88 for a,b2 in zip(spec['t'],spec['t'][1:]+[spec['end']])]
            sheet.append(np.hstack([cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate('t=>grab(t)',t)),np.uint8),1),(300,533),interpolation=cv2.INTER_AREA) for t in ts]));print(i,spec['end'])
        else:
            mix(i,spec,vs,st);tmp=f'vo/{i}.mp4'
            f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i vo/{i}.mix.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart {tmp}'.split(),stdin=subprocess.PIPE)
            for n in range(round(spec['end']*30)): f.stdin.write(base64.b64decode(g.evaluate('t=>grab(t)',n/30)))
            f.stdin.close();assert f.wait()==0;os.replace(tmp,f'../videos/{i}.mp4');subprocess.run(['ffmpeg','-y','-v','error','-ss','1.6','-i',f'../videos/{i}.mp4','-frames:v','1','-vf','scale=432:-2','-q:v','4',f'../videos/{i}.jpg'],check=True);print(i,spec['end'],'s ok',flush=True)
    if sheet:
        import cv2
        W=max(x.shape[1] for x in sheet);sheet=[np.pad(x,((0,0),(0,W-x.shape[1]),(0,0))) for x in sheet]
        for n in range(0,len(sheet),5): cv2.imwrite(f'sheet{n//5}.jpg',np.vstack(sheet[n:n+5]))
