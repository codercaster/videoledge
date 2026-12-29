"""python3 ep.py test 2 A  -> sheet;  python3 ep.py full 2 A out.mp4"""
import sys,json,base64,subprocess,threading,http.server,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
from playwright.sync_api import sync_playwright
from eps import SEASON
from voice import key
SR=48000;LEN=json.load(open('vo/len.json'));mode,ep,var=sys.argv[1],int(sys.argv[2]),sys.argv[3];E=SEASON[ep]
A0=E[var];SC=[A0[0]]+A0[1:]+E['rest']
# title card goes right after the opening picture, so new viewers get the hook first
if len(A0)>1: SC=[A0[0],E['rest'][0]]+A0[1:]+E['rest'][1:]
T=0;st=[];sc=[];cap=[];au=[]
for i,(w,ls,o) in enumerate(SC):
    st.append(round(T,3));m=dict(o);m['w']=w;m['a']=[];m['e']=[];q=T+(.1 if i==0 else .06)
    for l in ls:
        d=LEN[key(l)];h=l.startswith('H:');m['a'].append(round(q-T,3));au.append((l,q,h))
        if not (h or w in('title','rule','count')):
            cs=l.split('|');n=sum(len(c)+4*(c[-1] in '.?!') for c in cs);p=q
            for c in cs: dd=d*(len(c)+4*(c[-1] in '.?!'))/n;cap.append([round(p,3),round(p+dd,3),c.replace('*',''),1 if '*' in c else 0]);p+=dd
        q+=d;m['e'].append(round(q-T,3));q+=o.get('gap',.12)
        if h: q+=(1.25 if o.get('echo') else .1)
    T=q-o.get('gap',.12)+.18+o.get('hold',0);sc.append(m)
end=round(T*30)/30;S1,S2=E['sec'];W1,W2=E['wait']
# the clock: runs evenly to the last value, plus the jumps; in the last episode it reaches zero when the count ends
names=[s['w'] for s in sc];stop=st[names.index('wrong')] if ep==6 else end;live=st[names.index('onair')] if ep==6 else None
jump=sum(s.get('jump',0) for s in sc);rate=(S1-S2-jump)/stop;hud=[];cur=S1;ls=.3
for s,t,n in zip(sc,st,st[1:]+[end]):
    ls=s.get('st',ls);hud.append([t,round(cur,2),round(W1+(W2-W1)*t/end),ls]);cur=max(S2,cur-s.get('jump',0)-rate*(min(n,stop)-min(t,stop)))
hud.append([end,S2,W2,ls])
spec=dict(s=sc,t=st,end=end,cap=cap,hud=hud,live=live)
def V(k): a,_=sf.read(f'vo/{k}.wav');return resample_poly(a,2,1)
def audio(out):
    N=int(end*SR);rng=np.random.default_rng(7);D=lambda d:np.arange(int(d*SR))/SR;vo=np.zeros(N);fx=np.zeros(N);tn=np.zeros(N);jl=np.zeros(N)
    def add(bf,a,t,g=1):
        j=int(t*SR);n=min(len(a),N-j)
        if n>0 and j>=0:bf[j:j+n]+=a[:n]*g
    lv=lambda a,r=.16:a*r/np.sqrt((a[abs(a)>.02]**2).mean())
    bp=lambda a,lo,hi:sosfilt(butter(4,[lo,hi],'band',fs=SR,output='sos'),a)
    ek={s['w'] for s in sc if s.get('echo')}
    for l,t,h in au:
        a=lv(V(key(l)),.17 if h else .16);add(vo,a,t)
        k=max(i for i in range(len(st)) if st[i]<=t+1e-6)
        if h and sc[k].get('echo'):add(vo,bp(a,250,4500),t+.62,.6);add(vo,bp(a,350,3000),t+1.24,.33)
    q=D(.12);click=rng.normal(size=len(q))*np.exp(-q*230)*.6+np.sin(2*np.pi*170*q)*np.exp(-q*45)
    q=D(.5);hit=np.sin(2*np.pi*np.cumsum(42+95*np.exp(-q*20))/SR)*np.exp(-q*7);q=D(.45);ok=(np.sin(2*np.pi*880*q)+np.sin(2*np.pi*1320*q)*(q>.08))*np.exp(-q*9);bad=np.sign(np.sin(2*np.pi*98*q))*np.exp(-q*6)*.5
    q=D(1.2);boom=np.sin(2*np.pi*np.cumsum(34+60*np.exp(-q*9))/SR)*np.exp(-q*3.2)
    q=D(.7);bang=np.clip(rng.normal(size=len(q))*np.exp(-q*26)*1.4+np.sin(2*np.pi*np.cumsum(50+260*np.exp(-q*30))/SR)*np.exp(-q*7)*1.3,-1,1)
    q=D(.4);ding=(np.sin(2*np.pi*1175*q)+.6*np.sin(2*np.pi*1568*q)*(q>.1))*np.exp(-q*10)
    q=D(.5);beep=np.sin(2*np.pi*1000*q)*(q<.18)
    add(fx,hit,0,.6)
    F=dict(ok=(ok,.08),bad=(bad,.13),boom=(boom,.75),bang=(bang,.5),ding=(ding,.13),beep=(beep,.16),click=(click,.5))
    P=dict(bang=lambda m:[('bang',m['a'][1]),('click',m['a'][2])],setting=lambda m:[('click',.9),('ok',m['a'][1])],echo=lambda m:[],mutes=lambda m:[('bad',m['a'][1]),('bad',m['a'][2]),('ok',m['a'][3])],
      loop=lambda m:[('click',m['a'][2]+.35),('ok',m['a'][2]+.5)],black=lambda m:[('boom',m['cut'])],restart=lambda m:[('bad',m['a'][1]),('boom',m['a'][1]+.9)],swap=lambda m:[('click',.9),('click',2.0),('bad',m['a'][1]+.25),('ok',m['a'][1]+.95)],
      dead=lambda m:[('ok',m['a'][1]+.4),('bad',m['a'][1]+1.05),('ok',m['a'][2]+.15)],freeze=lambda m:[('bad',m['cut'])],soup=lambda m:[('ok',.4),('bad',m['a'][1])],stats=lambda m:[('bad',m['a'][1])],pipe=lambda m:[('ok',.55),('ok',m['a'][0]+1.6),('boom',m['a'][1]+.3)],
      upload=lambda m:[('click',.05),('bad',m['a'][1])],flow=lambda m:[('click',.6),('ok',m['a'][1]+.1)],popup=lambda m:[('ding',m['cut'])],opened=lambda m:[('click',m['a'][1]-.05)]+[('ding',m['a'][1]+.12+i*.16) for i in range(5)],safe=lambda m:[('click',.05),('ok',m['a'][1])],
      share=lambda m:[('bad',m['a'][0]+(m['e'][0]-m['a'][0])*.62),('ok',m['a'][1]+.1)],dnd=lambda m:[('click',.65),('ok',.75)],update=lambda m:[('ding',m['cut'])],bar=lambda m:[('boom',.05),('ok',m['a'][2]+.2)],later=lambda m:[('click',.5),('ok',m['a'][1])],
      checks=lambda m:[('ok',m['a'][1]+.7),('ok',(m['a'][2]+m['e'][2])/2+.1),('ok',(m['a'][3]+m['e'][3])/2+.1)],count=lambda m:[('beep',a) for a in m['a']],wrong=lambda m:[('click',.8),('boom',m['a'][1]),('bad',m['a'][2]+.2),('ok',m['a'][2]+1)],onair=lambda m:[('bang',0),('ok',.1)],six=lambda m:[('click',.08+i*.13) for i in range(6)],
      choice=lambda m:[('click',m['a'][0]+.25),('click',m['a'][1]+.1)],vote=lambda m:[('click',.35),('click',.8)],rule=lambda m:[('click',.5),('click',.75),('click',1.0)],title=lambda m:[('boom',0)])
    for m,t in zip(sc,st):
        if t:add(fx,click,t,.4);add(fx,hit,t+.02,.25)
        for k,u in P[m['w']](m):add(fx,F[k][0],t+u,F[k][1])
    cs=st[names.index('choice')] if 'choice' in names else st[names.index('count')];le=live if live is not None else end;t=0
    while t<min(end-.3,le):
        q=D(.03);add(tn,np.sin(2*np.pi*2300*q)*np.exp(-q*160),t,.1);bt=.5 if t<cs else .25;q=D(.4)
        if bt==.5 or int(round(t/bt))%2==0:add(tn,np.sin(2*np.pi*55*[1,1,1.189,.944][int(t/4)%4]*q)*np.minimum(1,q*150)*np.exp(-q*5),t,.3)
        t+=bt
    q=D(end);pad=sum(np.sin(2*np.pi*f*q+i) for i,f in enumerate([110,130.8,164.8,220.6]))*.018*(1+.4*np.sin(2*np.pi*.25*q));pad[int(le*SR):]=0;tn+=pad
    if live is not None:
        n=0;bt=60/124/2;mel=[523,659,784,1047,988,784,880,1047]
        while live+n*bt<end:
            t=live+n*bt;q=D(.22);add(jl,(np.sin(2*np.pi*mel[n%8]*q)+.3*np.sin(4*np.pi*mel[n%8]*q))*np.exp(-q*13),t,.11)
            if n%2==0:q=D(.18);add(jl,np.sin(2*np.pi*np.cumsum(50+80*np.exp(-q*40))/SR)*np.exp(-q*15),t,.3)
            n+=1
        i=names.index('wrong');h=np.ones(N);h[int((st[i]+sc[i]['a'][1])*SR):int((st[i]+sc[i]['a'][2])*SR)]=0;tn*=np.convolve(h,np.ones(1200)/1200,'same')
    env=np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(env/.08,0,1)
    m=vo+fx*.8+(tn*.8+jl*.75)*dk;m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR));sf.write(out,np.stack([m,m],1)*.7,SR,subtype='FLOAT')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='build',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
print(ep,var,end,list(zip(names,st)))
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();g.on('pageerror',lambda e:print('PAGE',e));g.goto(f'http://127.0.0.1:{srv.server_port}/ep.html');g.evaluate('ready');g.evaluate('s=>load(s)',spec)
    if mode=='test':
        import cv2
        ts=[0]
        for i,t in enumerate(st):
            d=(st+[end])[i+1]-t;m=sc[i];ts+=[t+d*.93] if m['w'] in('title','rule','vote') else [t+a+(e-a)*.8 for a,e in zip(m['a'],m['e'])]
        im=[cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate('t=>grab(t)',t)),np.uint8),1),(300,533),interpolation=cv2.INTER_AREA) for t in ts]
        for n in range(0,len(im),18):
            r=im[n:n+18];r+=[np.zeros_like(im[0])]*(18-len(r));cv2.imwrite(f'sheet{ep}{var}{n//18}.jpg',np.vstack([np.hstack(r[i:i+6]) for i in(0,6,12)]))
        print(len(im))
    else:
        o=sys.argv[4];audio(f'vo/mix{ep}{var}.wav');f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i vo/mix{ep}{var}.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 19 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart {o}.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for n in range(round(end*30)):f.stdin.write(base64.b64decode(g.evaluate('t=>grab(t)',n/30)))
        f.stdin.close();assert f.wait()==0;os.replace(o+'.tmp.mp4',o);print('ok')
