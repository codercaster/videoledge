import sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,lfilter
from playwright.sync_api import sync_playwright
END=20.2;SR=48000;N=int(END*SR);rng=np.random.default_rng(3);T=lambda x:np.arange(int(x*SR))/SR;vo,fx,mu=np.zeros((3,N))
def add(b,a,t,g=1):
    j=int(t*SR);n=min(len(a),N-j);b[j:j+n]+=a[:n]*g
from kokoro_onnx import Kokoro
D='/home/claude/videoledge/factory/tts/';Kk=Kokoro(D+'kokoro.onnx',D+'voices.bin');last=0
for t,x,v,s in [(.12,'The meter is moving.','am_puck',1.12),(1.8,'But nobody can hear you.','am_puck',1.12),(4.15,'So, follow the signal.','am_puck',1.12),(6.6,'Muted!','am_puck',1.05),(7.6,'Now they hear you.','am_puck',1.12),(9.55,'Loose cable? Tape it down.','am_puck',1.15),(14.62,'And the full guide is right here!','am_michael',1.1),(17.6,'Your live repair crew.','am_puck',1.08)]:
    a,_=Kk.create(x,voice=v,speed=s,lang='en-us');i=np.where(abs(a)>.012)[0];a=resample_poly(a[max(0,i[0]-200):i[-1]+1500],2,1);assert t>=last-.02,(x,last);last=t+len(a)/SR;print(f'{t:5.2f}-{last:5.2f} {x}');add(vo,a*.16/np.sqrt((a[abs(a)>.02]**2).mean()),t)
hop=SR//30;env=[float(np.sqrt((vo[i*hop:(i+1)*hop]**2).mean())) for i in range(int(END*30))];env=[min(1,e/.2) for e in env]
nz=lambda x,lo,hi:lfilter(*butter(2,[lo/(SR/2),hi/(SR/2)],'band'),rng.normal(size=int(x*SR)))
sweep=lambda x,a,b,d:np.sin(2*np.pi*np.cumsum(a*(b/a)**(T(x)/x))/SR)*np.exp(-T(x)*d)
pop=sweep(.09,300,900,18);boing=sweep(.35,170,520,7)*(1+.4*np.sin(2*np.pi*22*T(.35)));q=T(.3);land=np.sin(2*np.pi*np.cumsum(50+120*np.exp(-q*24))/SR)*np.exp(-q*13);whoo=nz(.32,500,3500)*np.sin(np.pi*T(.32)/.32)**2;click=nz(.05,1500,8000)*np.exp(-T(.05)*90)
q=T(.5);ding=(np.sin(2*np.pi*988*q)+np.sin(2*np.pi*1319*q)*(q>.08))*np.exp(-q*8);tape=nz(.22,1800,9000)*(1+np.sign(np.sin(2*np.pi*85*T(.22))))*.8;zap=nz(.1,2500,9000)*np.exp(-T(.1)*25)*(np.sin(2*np.pi*100*T(.1))>0)
for t,a,g in [(1.66,pop,.4),(1.75,pop,.2),(4.1,pop,.25),(5.95,whoo,.3),(6.5,click,.7),(6.52,land,.7),(6.64,ding,.13),(6.95,boing,.22),(7.37,land,.45),(7.42,boing,.15),(7.76,land,.35),(8.45,pop,.2),(9.2,whoo,.35),(9.5,land,.3),(9.8,land,.35),(9.95,pop,.3),(10.95,boing,.3),(11.32,land,.9),(11.3,tape,.35),(11.4,ding,.12),(11.65,boing,.16),(12.03,land,.4),(12.6,pop,.2),(13.2,whoo,.3),(14.55,land,.4),(14.8,pop,.4),(16.9,whoo,.4),(17.24,land,.6),(17.4,land,.6),(17.56,land,.7),(18.2,boing,.14),(18.6,land,.3),(18.76,land,.3),(18.9,land,.3)]: add(fx,a,t,g)
for i in range(6): add(fx,sweep(.12,880,640,6)*.6+sweep(.12,440,320,6)*.5,2.55+i*.24,.13)
for t in (9.35,9.6,10.0,10.3,10.62,10.9): add(fx,zap,t,.25)
for i in range(4): add(fx,land,13.35+i*.333,.25)
b=60/118;n=0
while n*b/2<END-.5:
    t=n*b/2;f0=55*[1,1.189,1.335,.891][(n//8)%4];quiet=.35 if 2.5<t<6.6 else 1
    if n%2==0:q=T(.22);add(mu,np.sin(2*np.pi*np.cumsum(48+70*np.exp(-q*40))/SR)*np.exp(-q*16),t,.5*quiet)
    else:add(mu,nz(.05,6000,14000)*np.exp(-T(.05)*80),t,.16)
    q=T(b*.42);add(mu,(np.sin(2*np.pi*f0*q)+.35*np.sin(4*np.pi*f0*q))*np.minimum(1,q*200)*np.exp(-q*6),t,.32*quiet);q=T(.25);add(mu,np.sin(2*np.pi*f0*8*[1,1.5,2,1.5,1.189,1.5,2,3][n%8]*q)*np.exp(-q*18),t,.09*quiet);n+=1
e=np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,'same'));m=vo+fx*.8+mu*.25*(1-.5*np.clip(e/.08,0,1));m[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR));sf.write('a.wav',np.stack([m,m],1)*.7,SR,subtype='FLOAT')
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page(viewport=dict(width=1080,height=1920));g.on('pageerror',lambda e:print('ERR',e));g.goto('file:///home/claude/rig/s.html');g.evaluate("document.fonts.load('40px B')");g.evaluate("(async()=>{window.L=new Image;L.src='logo.png';await L.decode()})()");g.evaluate('e=>init(e)',env)
    test=sys.argv[1]=='t'
    if test:
        import cv2;im=[];pick={round(float(x)*30) for x in sys.argv[2].split(',')}
    else: f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i a.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-2:LRA=9,alimiter=limit=0.79:level=false -ar 48000 -c:a aac -b:a 192k -t {END} -movflags +faststart v.mp4'.split(),stdin=subprocess.PIPE)
    for n in range(int(END*30)):
        g.evaluate('t=>frame(t)',n/30)
        if not test: f.stdin.write(g.screenshot(type='jpeg',quality=92))
        elif n in pick: im.append(cv2.resize(cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=92),np.uint8),1)[340:1580],(400,459),interpolation=3))
    if test: im+=[im[0]*0]*(-len(im)%5);cv2.imwrite('t.jpg',np.vstack([np.hstack(im[i:i+5]) for i in range(0,len(im),5)]))
    else: f.stdin.close();f.wait()
