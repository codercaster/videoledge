"""Eight-second "read the caption" videos, format `caption`.  python3 loop.py test ID  |  python3 loop.py full ID"""
import sys,json,base64,subprocess,threading,http.server,os,numpy as np,soundfile as sf
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));mode,i=sys.argv[1:3];v=next(q for q in json.load(open('library.json')) if q['id']==i);SR=48000;D=8;N=D*SR
def audio(f):
    rng=np.random.default_rng(v['n']);m=np.zeros(N);T=lambda d:np.arange(int(d*SR))/SR
    def put(a,t,g): j=(int(t*SR)+np.arange(len(a)))%N;np.add.at(m,j,a*g)   # wraps round, so the loop has no gap
    q=T(.3);kick=np.sin(2*np.pi*np.cumsum(46+95*np.exp(-q*32))/SR)*np.exp(-q*10);q=T(.06);hat=rng.normal(size=len(q))*np.exp(-q*90)
    for b in range(16):
        put(kick,b*.5,.42);put(hat,b*.5+.25,.05)
        q=T(.42);f0=[55,55,65.4,49][b//4];put(np.sin(2*np.pi*f0*q)*np.exp(-q*5),b*.5+.25,.26)
    for b in range(32):
        q=T(.3);c=[[220,262,330,440],[220,262,330,392],[262,330,392,523],[196,247,294,392]][b//8];put(np.sin(2*np.pi*c[b%4]*q)*np.exp(-q*11),b*.25,.1)
    q=T(.4);ok=(np.sin(2*np.pi*880*q)+np.sin(2*np.pi*1320*q)*(q>.07))*np.exp(-q*10)
    for k in range(len(v['loop']['rows'])): put(ok,1+k,.13)
    q=T(.25);put(np.sin(2*np.pi*np.cumsum(400-900*q)/SR)*np.exp(-q*12),7.55,.2)
    sf.write(f,np.stack([m,m],1)*.6,SR,subtype='FLOAT')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='build',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    g=p.chromium.launch().new_page();g.on('pageerror',lambda e:print('PAGE',e));g.goto(f'http://127.0.0.1:{srv.server_port}/loop.html');g.evaluate('ready');g.evaluate('s=>load(s)',v['loop'])
    if mode=='test':
        import cv2
        im=[cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate('t=>grab(t)',t)),np.uint8),1),(405,720),interpolation=cv2.INTER_AREA) for t in(0,2.5,4.5,6.5)];cv2.imwrite('sheet0.jpg',np.hstack(im))
    else:
        o=f"../videos/{v['n']:02d}-{i}";os.makedirs('vo',exist_ok=True);audio('vo/loop.wav')
        f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i vo/loop.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -t {D} -movflags +faststart {o}.mp4'.split(),stdin=subprocess.PIPE)
        for n in range(D*30):
            b=base64.b64decode(g.evaluate('t=>grab(t)',n/30));f.stdin.write(b)
            if n==0:open(o+'.jpg','wb').write(b)
        f.stdin.close();assert f.wait()==0;print(o)
