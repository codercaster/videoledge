import sys,json,base64,subprocess,threading,http.server,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
from playwright.sync_api import sync_playwright
SR=48000;L=json.load(open('vo/len.json'));mode=sys.argv[1]
def V(k): a,_=sf.read(f'vo/{k}.wav');return resample_poly(a,2,1)
C=dict(hook=["You go live|in ten minutes.","And nobody|can hear the host."],split=None)
CAP=dict(hook=["You go live","in ten minutes.","And nobody can","*hear the host."],title=[],split=["In your headphones,","he sounds *perfect.","On the stream,","there is *only music."],meter=["But the meter","is moving!","So the sound is there,","right?"],rule=[],ask=["So you ask him","to say two words."],c1=["Now chase them.","The mixer?"],c2=["Yes.","The stream mix?"],c3=["Yes.","The encoder?"],nothing=["*Nothing."],found=["There it is.","His voice goes into","*input three.","The encoder is listening","to *input one."],choice=["Six minutes left.","Do you *move the cable?","Or *change the setting?"],vote=["Comment *cable","or *setting.","The most votes","write episode two."])
T=0;st=[];sc=[];cap=[];au=[]
def say(k,t):
    au.append((k,t));cs=CAP[k];n=sum(len(c)+4*(c[-1] in '.?!') for c in cs) or 1;q=t
    for c in cs: d=L[k][1]*(len(c)+4*(c[-1] in '.?!'))/n;cap.append([round(q,3),round(q+d,3),c.replace('*',''),1 if '*' in c else 0]);q+=d
    return t+L[k][1]
def scene(w,**m): st.append(round(T,3));sc.append(dict(w=w,**m))
B=L['blue'][1]
scene('hook');T=say('hook',.12)+.25
scene('title');T=say('title',T+.08)+.2
scene('split');T=say('split',T+.08)+.45
scene('meter');T=say('meter',T+.05)+.15
scene('rule');T=say('rule',T+.05)+.25
scene('ask');s0=T;e=say('ask',T+.05);blue=[s0+2.0];T=s0+2.0+B+.3
scene('chase',a=[],b=[]);s0=T;a=[];b=[];q=T+.05
for i,k in enumerate(['c1','c2','c3']):
    e=say(k,q);a.append(round(max(q+L[k][1]*[.55,.35,.35][i]-s0,0),3));b.append(round(e+.12-s0,3))
    if i<2: blue.append(e+.12);q=e+.12+B+.1
    else: q=e+.85
sc[-1].update(a=a,b=b);hush=e+.12;T=q
scene('nothing');T=say('nothing',T+.12)+.45;hend=T
scene('found');T=say('found',T+.05)+.3
scene('choice');T=say('choice',T+.05)+.55
scene('vote');T=say('vote',T+.05)+.9
end=round(T*30)/30
ix={s['w']:t for s,t in zip(sc,st)}
hud=[[0,600,4312,.08],[ix['split'],560,4705,.18],[ix['rule'],505,5230,.32],[ix['chase'],455,5810,.42],[ix['nothing'],400,6390,.6],[ix['choice'],362,6904,.74],[end,342,7255,.92]]
spec=dict(s=sc,t=st,end=end,cap=cap,hud=hud)
def audio():
    N=int(end*SR);rng=np.random.default_rng(7);D=lambda d:np.arange(int(d*SR))/SR;vo=np.zeros(N);fx=np.zeros(N);mu=np.zeros(N);jl=np.zeros(N);tn=np.zeros(N)
    def add(bf,a,t,g=1):
        j=int(t*SR);n=min(len(a),N-j)
        if n>0 and j>=0:bf[j:j+n]+=a[:n]*g
    lv=lambda a,r=.16:a*r/np.sqrt((a[abs(a)>.02]**2).mean())
    for k,t in au:add(vo,lv(V(k)),t)
    bl=V('blue');bp=lambda a,lo,hi:sosfilt(butter(4,[lo,hi],'band',fs=SR,output='sos'),a)
    for t,(lo,hi) in zip(blue,[(120,9000),(200,5500),(380,3000)]):add(vo,lv(bp(bl,lo,hi),.17),t)
    q=D(.12);click=rng.normal(size=len(q))*np.exp(-q*230)*.6+np.sin(2*np.pi*170*q)*np.exp(-q*45)
    q=D(.5);hit=np.sin(2*np.pi*np.cumsum(42+95*np.exp(-q*20))/SR)*np.exp(-q*7);q=D(.45);ok=(np.sin(2*np.pi*880*q)+np.sin(2*np.pi*1320*q)*(q>.08))*np.exp(-q*9);bad=np.sign(np.sin(2*np.pi*98*q))*np.exp(-q*6)*.5
    q=D(1.2);boom=np.sin(2*np.pi*np.cumsum(34+60*np.exp(-q*9))/SR)*np.exp(-q*3.2)
    add(fx,hit,0,.6)
    for t in st[1:]:add(fx,click,t,.4);add(fx,hit,t+.02,.25)
    add(fx,boom,ix['title'],.7);add(fx,boom,ix['nothing'],.8);c0=ix['chase'];add(fx,ok,c0+b[0],.07);add(fx,ok,c0+b[1],.07);add(fx,bad,c0+b[2],.13)
    for i in range(3):add(fx,click,c0+a[i],.5)
    for w,ts in dict(split=[2.37,2.7,3.03],found=[.1,1.0,2.9],choice=[1.15,2.1],vote=[.35,.8],rule=[.55,.77,.99]).items():
        for u in ts:add(fx,click,ix[w]+u,.45)
    # clock ticks speed up with the stress; a low pulse under it
    t=0
    while t<end-.3:
        q=D(.03);add(tn,np.sin(2*np.pi*2300*q)*np.exp(-q*160),t,.1);bt=.5 if t<ix['choice'] else .25;q=D(.4);
        if bt==.5 or int(round(t/bt))%2==0:add(tn,np.sin(2*np.pi*55*[1,1,1.189,.944][int(t/4)%4]*q)*np.minimum(1,q*150)*np.exp(-q*5),t,.3)
        t+=bt
    q=D(end);pad=sum(np.sin(2*np.pi*f*q+i) for i,f in enumerate([110,130.8,164.8,220.6]))*.018*(1+.4*np.sin(2*np.pi*.25*q));tn+=pad
    # the cheerful stream music: only where the stream or the meter is on screen
    n=0;bt=60/124/2;mel=[523,659,784,659,587,698,880,698]
    while n*bt<end:
        t=n*bt;q=D(.22);add(jl,(np.sin(2*np.pi*mel[n%8]*q)+.3*np.sin(4*np.pi*mel[n%8]*q))*np.exp(-q*13),t,.12)
        if n%2==0:q=D(.18);add(jl,np.sin(2*np.pi*np.cumsum(50+80*np.exp(-q*40))/SR)*np.exp(-q*15),t,.3)
        n+=1
    g=np.zeros(N)
    for u,v in[(ix['split']+1.95,ix['ask']),(hush,ix['nothing']),(ix['found']+2.95,ix['choice'])]:g[int(u*SR):int(v*SR)]=1
    g=np.convolve(g,np.ones(2400)/2400,'same');h=np.ones(N);h[int(hush*SR):int((ix['nothing'])*SR)]=.15;h[int(ix['nothing']*SR):int(hend*SR)]=0;h=np.convolve(h,np.ones(1200)/1200,'same')
    env=np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(env/.08,0,1)
    m=vo+fx*.8+(tn*.8*h*(1-.6*g)+jl*.75*g)*dk;m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR));sf.write('vo/mix.wav',np.stack([m,m],1)*.7,SR,subtype='FLOAT')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='build',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
print(end,dict(zip([s['w'] for s in sc],st)))
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();g.on('pageerror',lambda e:print('PAGE',e));g.goto(f'http://127.0.0.1:{srv.server_port}/ep.html');g.evaluate('ready');g.evaluate('s=>load(s)',spec)
    import cv2
    if mode=='test':
        ts=[];
        for i,t in enumerate(st):
            e=(st+[end])[i+1];d=e-t;ts+=[t+d*.45,t+d*.9] if d>1.2 else [t+d*.6]
        ts[0]=0;ts.insert(1,2.4)
        im=[cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate('t=>grab(t)',t)),np.uint8),1),(360,640),interpolation=cv2.INTER_AREA) for t in ts]
        for n in range(0,len(im),8):
            r=im[n:n+8];r+=[np.zeros_like(im[0])]*(8-len(r));cv2.imwrite(f'sheet{n//8}.jpg',np.vstack([np.hstack(r[:4]),np.hstack(r[4:])]))
        print(len(im))
    else:
        audio();f=subprocess.Popen('ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i vo/mix.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart tmp.mp4'.split(),stdin=subprocess.PIPE)
        for n in range(round(end*30)):f.stdin.write(base64.b64decode(g.evaluate('t=>grab(t)',n/30)))
        f.stdin.close();assert f.wait()==0;os.replace('tmp.mp4',sys.argv[2]);print('ok')
