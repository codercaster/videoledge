import sys,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,lfilter
from playwright.sync_api import sync_playwright
SR=48000;rng=np.random.default_rng(5);Tn=lambda s:np.arange(int(s*SR))/SR
from kokoro_onnx import Kokoro
D='/home/claude/videoledge/factory/tts/';Kk=Kokoro(D+'kokoro.onnx',D+'voices.bin')
def say(t,s=1.07):
    a,_=Kk.create(t,voice='bm_george',speed=s,lang='en-gb');i=np.where(abs(a)>.012)[0];a=resample_poly(a[max(0,i[0]-200):i[-1]+1800],2,1);return a*.16/np.sqrt((a[abs(a)>.02]**2).mean())
G=[dict(n=1.5,chip='SAME POWER, OR AN ISOLATION BOX',l=[('Mmm. Fifty hertz.','Mmm.|Fifty hertz.',1,.3),('Full bodied. With notes of... hotel ballroom.','Notes of...|hotel ballroom.',1,.28),('Ground loop.','Ground loop.',0,.22,'rev'),('Same power for everything. Or an isolation box.','Same power,|or isolate it.',0,.3,'fix')]),
 dict(n=1.35,chip='MIC CLOSER, THEN LESS GAIN',l=[('Ah. Very dry.','Ah.|Very dry.',1,.25),('This microphone has never met the speaker.','This mic has never|met the speaker.',1,.28),('Hiss.','Hiss.',0,.2,'rev'),('Bring the mic closer. Then turn the gain down.','Mic closer.|Gain down.',0,.3,'fix')]),
 dict(n=1.5,chip='CUT IT. BIN IT.',l=[('Oh. Now this is old.','Oh. Now this|is old.',1,.25),('Aged ten years, in the bottom of a flight case.','Aged ten years|in a flight case.',1,.3),('A dead cable.','A dead cable.',0,.3,'rev'),('Throw it away.','Throw it away.',0,.45,'fix'),('No. Not back in the case.','No. Not back|in the case.',0,.5)])]
t=0;subs=[];V=[];g=[]
for q in G:
    r=dict(t0=t,chip=q['chip']);t+=q['n'];r['say']=t
    for l in q['l']:
        a=say(l[0]);d=len(a)/SR;l=(*l[:3],l[3]*.8,*l[4:])
        if len(l)>4: r[l[4]]=t
        subs.append(dict(t=t,e=t+d+l[3],s=l[1],i=l[2],g=1));V.append((t,a));t+=d+l[3]
    t+=.15;g.append(r)
end=t;a=say("So. What's in your cellar?");subs.append(dict(t=t+.1,e=t+9,s="What's in|your cellar?",i=0,g=1));V.append((t+.1,a));t+=len(a)/SR+1.5;L=round(t*30)/30;N=int(L*SR);print('length',L,[ {k:round(v,2) for k,v in r.items() if k!='chip'} for r in g])
vo,fx,mu=np.zeros((3,N))
def add(b,a,t,k=1):
    j=int(t*SR);n=min(len(a),N-j)
    if n>0:b[j:j+n]+=a[:n]*k
for s,a in V: add(vo,a,s)
bp=lambda a,lo,hi:lfilter(*butter(2,[lo/(SR/2),hi/(SR/2)],'band'),a)
quiet=np.ones(N)
for i,r in enumerate(g):
    d=r['fix']-r['t0'];q=Tn(d)
    if i==0:a=sum(np.sin(2*np.pi*50*h*q+h)*w for h,w in((1,.5),(2,.7),(3,.55),(4,.3),(5,.3),(7,.22),(9,.14),(13,.08)));a=np.tanh(a*1.3)*.3
    if i==1:a=bp(rng.normal(size=len(q)),1200,14000)*.17
    if i==2:
        a=np.zeros(len(q));u=0
        while u<d-.05:
            m=int(rng.uniform(.002,.03)*SR);j=int(u*SR);a[j:j+m]+=(rng.normal(size=m)*np.exp(-np.arange(m)/m*3)*rng.uniform(.2,.8))[:len(a)-j];u+=rng.exponential(.045)+(rng.uniform(.1,.25) if rng.random()<.15 else 0)
        a=np.tanh(bp(a,200,9000)*1.4)*.6
    e=np.where(q<r['say']-r['t0'],1,.2);e=np.convolve(np.pad(e,(2400,2400),'edge'),np.ones(4801)/4801,'valid')[:len(q)];e=np.pad(e,(0,max(0,len(q)-len(e))),'edge');e*=np.minimum(1,q*60);add(fx,a*e,r['t0'],.62)
    j,k=int(r['t0']*SR),int(r['fix']*SR);quiet[j:k]=.0
    c=Tn(.06);add(fx,(rng.normal(size=len(c))*np.exp(-c*160)*.5+np.sin(2*np.pi*210*c)*np.exp(-c*60)),r['fix']-.03,.6)
    b=Tn(1.6);add(fx,sum(np.sin(2*np.pi*f*b)*np.exp(-b*k)*w for f,k,w in((2093,3,.5),(4310,5,.3),(6520,7,.2))),r['rev'],.11);sw=Tn(.4);add(fx,bp(rng.normal(size=len(sw)),600,3500)*np.sin(np.pi*sw/.4)**2,r['rev'],.25)
b=Tn(1.8)
for o,f in((0,1760),(.09,2217),(.18,2637)): add(fx,sum(np.sin(2*np.pi*f*m*b)*np.exp(-b*k)*w for m,k,w in((1,3,.5),(2.06,5,.3))),end+o,.1)
quiet=np.convolve(quiet,np.ones(9600)/9600,'same')
# small late-night trio: upright bass, brushes, electric piano
bt=60/104;ch=[(38,[60,64,65,69]),(43,[59,64,65,69]),(36,[59,62,64,67]),(33,[60,61,64,67])];fq=lambda m:440*2**((m-69)/12);n=0
while n*bt<L:
    s=n*bt;root,cs=ch[(n//4)%4];nr=ch[(n//4+1)%4][0];m=[root,root+7 if n%8<4 else root+4,root+10 if root!=36 else root+9,nr+1][n%4];q=Tn(bt*1.05);add(mu,(np.sin(2*np.pi*fq(m)*q)+.4*np.sin(4*np.pi*fq(m)*q)*np.exp(-q*5)+.1*np.sin(6*np.pi*fq(m)*q)*np.exp(-q*12))*np.exp(-q*3.2)*np.minimum(1,q*150),s,.5)
    h=Tn(.3);add(mu,bp(rng.normal(size=len(h)),3500,11000)*np.sin(np.pi*h/.3)**1.5,s,.055)
    if n%2:h=Tn(.09);add(mu,bp(rng.normal(size=len(h)),6000,14000)*np.exp(-h*45),s,.16);add(mu,bp(rng.normal(size=len(h)),6000,14000)*np.exp(-h*60),s+bt*.66,.08)
    if n%4 in(0,2):
        q=Tn(bt*1.5)
        for c in cs:add(mu,(np.sin(2*np.pi*fq(c)*q+.8*np.sin(2*np.pi*fq(c)*q)*np.exp(-q*6)))*np.exp(-q*2.6)*np.minimum(1,q*200),s+(bt*.66 if n%4==2 else 0),.065)
    n+=1
m=vo+fx*.9+mu*quiet*.42;m[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR));sf.write('a.wav',np.stack([m,m],1)*.7,SR,subtype='FLOAT')
with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page(viewport=dict(width=1080,height=1920));pg.on('pageerror',lambda e:print('ERR',e));pg.goto('file:///home/claude/wine/w.html');pg.evaluate("Promise.all(['900 40px PF','700 40px PF','italic 500 40px PF','40px B'].map(f=>document.fonts.load(f))).then(()=>logo.decode())");pg.evaluate('d=>set(d)',dict(g=g,subs=subs,end=end))
    if sys.argv[1]=='t':
        import cv2;im=[]
        for q in [0,1,g[0]['say']+.6,g[0]['say']+2.6,g[0]['rev']+.55,g[0]['rev']+.95,g[0]['fix']+1,g[1]['t0']+.2,g[1]['t0']+.9,g[1]['say']+.5,g[1]['fix']+.8,g[2]['t0']+1,g[2]['say']+2.5,g[2]['fix']+1.6,end+1.6]:
            pg.evaluate('t=>frame(t)',q);im.append(cv2.resize(cv2.imdecode(np.frombuffer(pg.screenshot(),np.uint8),1),(400,711),interpolation=3))
        cv2.imwrite('t.jpg',np.vstack([np.hstack(im[i:i+5]) for i in(0,5,10)]))
    else:
        f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i a.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-2:LRA=9,alimiter=limit=0.79:level=false -ar 48000 -c:a aac -b:a 192k -t {L} -movflags +faststart v.mp4'.split(),stdin=subprocess.PIPE)
        for n in range(round(L*30)):pg.evaluate('t=>frame(t)',n/30);f.stdin.write(pg.screenshot(type='jpeg',quality=93))
        f.stdin.close();print('rc',f.wait())
