import sys,re,subprocess,numpy as np,soundfile as sf,cv2
from scipy.signal import resample_poly,butter,lfilter
from playwright.sync_api import sync_playwright
from kokoro_onnx import Kokoro
SR=48000;rng=np.random.default_rng(3);Tn=lambda s:np.arange(int(s*SR))/SR
D='/home/claude/videoledge/factory/tts/';Kk=Kokoro(D+'kokoro.onnx',D+'voices.bin')
def say(t,s):
    a,_=Kk.create(t,voice='am_puck',speed=s,lang='en-us');i=np.where(abs(a)>.012)[0];a=resample_poly(a[max(0,i[0]-150):i[-1]+1500],2,1);a=a*.16/np.sqrt((a[abs(a)>.02]**2).mean())
    ws=t.split();ph=[len(re.sub(r'[ˈˌ.,?]','',Kk.tokenizer.phonemize(re.sub(r'[.,?]','',w),'en-us')))+.6 for w in ws];c=np.cumsum([0]+ph);d=len(a)/SR-.05
    return a,[float(x/c[-1]*d) for x in c[:-1]]
S=['Ten seconds to midnight.','Everybody is looking up.','Somebody is looking at the meters.','No hum.','No black screen.','No dead mic.','If nobody notices them tonight,','they did it right.','Happy New Year to everyone working tonight.','Send it to them.']
A=[say(s,v) for s,v in zip(S,[1.1,1.12,1.14,1.05,1.12,1.08,1.14,1.0,1.06,1.02])];d=[len(a[0])/SR for a in A]
# "right." lands exactly on midnight, ten seconds in
st8=10-A[7][1][3];free=st8-.12-sum(d[:7]);print('dur',np.round(d,2),'free',round(free,2));wt=np.array([1.1,1.5,1.3,.9,.9,1.3,.5]);gp=free*wt/wt.sum()
st=[.12]
for i in range(6): st.append(st[-1]+d[i]+gp[i])
st+=[st8,10+(d[7]-A[7][1][3])+1.0];st.append(st[-1]+d[8]+.35);W=[[s+x-.03 for x in a[1]] for s,a in zip(st,A)]
Ln=round((st[-1]+d[9]+1.5)*30)/30;N=int(Ln*SR)
T=dict(B=st[1]-.02,C=st[2]-.02,D1=st[3]-.02,D2=st[4]-.02,D3=st[5]-.02,E=st[6]-.02,F=st[8]-.05,S=st[9],up=W[1][3],x1=W[3][1]+.12,x2=W[4][2]+.12,x3=W[5][2]+.12,did=W[7][0]);print({k:round(v,2) for k,v in T.items()},'len',Ln)
vo,fx,mu=np.zeros((3,N))
def add(b,a,t,k=1):
    j=max(0,int(t*SR));n=min(len(a),N-j)
    if n>0:b[j:j+n]+=a[:n]*k
for s,a in zip(st,A): add(vo,a[0],s)
bp=lambda a,lo,hi:lfilter(*butter(2,[lo/(SR/2),hi/(SR/2)],'band'),a)
kick=lambda k=1:(lambda q:np.sin(2*np.pi*(46*q+7*(1-np.exp(-q*28))))*np.exp(-q*8)*k)(Tn(.5))
for s in range(10):
    q=Tn(.05);add(fx,np.sin(2*np.pi*(1900 if s<7 else 2300)*q)*np.exp(-q*110),s,.10+.012*s);add(mu,kick(),s,.34+.02*s)
    if s>=4:add(mu,kick(),s+.5,.18+.02*s)
    if s>=2:
        for h in range(4):e=Tn(.04);add(mu,bp(rng.normal(size=len(e)),7000,15000)*np.exp(-e*120),s+h*.25,.05+.01*(s-2)+(.03 if h%2 else 0))
fq=lambda m:440*2**((m-69)/12)
def pad(ms,t,d,k):
    q=Tn(d);a=sum(np.sin(2*np.pi*fq(m)*q*(1+x))+.35*np.sin(4*np.pi*fq(m)*q*(1+x)) for m in ms for x in(-.0016,.0018));add(mu,a*np.minimum(1,q*3)*np.minimum(1,(d-q)*4),t,k)
pad([33,45,52,57],0,5,.030);pad([29,41,53,57],4.8,3,.032);pad([31,43,55,59,62],7.6,2.35,.036)
for t0,ms in((10,[36,48,55,60,64,67]),(13.2,[41,48,57,60,65,69])):pad(ms,t0,3.5 if t0<12 else max(1,Ln-t0),.034)
q=Tn(2.6);r=bp(rng.normal(size=len(q)),400,9000)*(q/2.6)**3;add(fx,r,7.38,.32)
for k in('B','C','D1','D2','D3','E','F'):q=Tn(.5);add(fx,bp(rng.normal(size=len(q)),300,5200)*np.sin(np.pi*(q/.5)**.8)**3,T[k]-.3,.30)
for i,(t0,k) in enumerate([(T['up'],.35),(T['up']+.22,.22),(10,1),(10.18,.5),(10.34,.4),(11.0,.3),(11.7,.25)]):
    q=Tn(1.6);add(fx,(bp(rng.normal(size=len(q)),50,900)*np.exp(-q*5)*1.6+np.sin(2*np.pi*48*q)*np.exp(-q*6)),t0,.34*k);cr=(rng.random(len(q))<.0011)*rng.normal(size=len(q))*np.exp(-q*2.2);add(fx,bp(cr,1800,9000),t0+.12,1.6*k)
hq=Tn(T['x1']-T['D1']+.1);hum=np.tanh(sum(np.sin(2*np.pi*50*h*hq+h)*w for h,w in((1,.5),(2,.7),(3,.5),(5,.3),(9,.12))))*np.minimum(1,hq*20)*np.minimum(1,(hq[-1]-hq)*60);add(fx,hum,T['D1'],.13)
duck=np.ones(N);j,k=int(T['D2']*SR),int(T['x2']*SR)
for s,a in zip(st,A):duck[int(s*SR):int(s*SR)+len(a[0])]=.62
duck=np.convolve(duck,np.ones(4800)/4800,'same');m=vo+(fx+mu*.8)*duck;m[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR));m=np.tanh(m*.9)
sf.write('a.wav',np.stack([m,m],1)*.8,SR,subtype='FLOAT')
ed=np.geomspace(60,9000,9);hop=SR//30;M=[]
for i in range(8):
    b=np.sqrt(np.convolve(bp(m,ed[i],ed[i+1])**2,np.ones(hop)/hop,'same'))[::hop];b=20*np.log10(b+1e-5);M.append(np.clip((b-np.percentile(b,99.5)+34)/33,0,1))
M=np.array(M).T
for i in range(1,len(M)):M[i]=np.maximum(M[i],M[i-1]-.07)
v=A[2][0][::24];w=(v/abs(v).max()).tolist()
data=dict(T=T,W=W,m=M.tolist(),w=w)
with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page(viewport=dict(width=1080,height=1920));pg.on('pageerror',lambda e:print('ERR',e));pg.goto('file:///home/claude/kin/k.html');pg.evaluate("Promise.all([document.fonts.load('700 40px SG'),document.fonts.load('600 40px SG')]).then(()=>logo.decode())");pg.evaluate('d=>set(d)',data)
    if sys.argv[1]=='t':
        im=[];Q=[0,1.3,T['B']-.05,T['up']+.35,T['C']-.06,T['C']+.7,W[2][5]+.4,T['D1']+.2,T['x1']+.25,T['x2']-.05,T['x2']+.2,T['x3']+.25,T['did']-.1,9.97,10.12,10.6,T['F']-.05,T['F']+.8,st[9]-.05,Ln-.7]
        for q in Q:pg.evaluate('t=>frame(t)',q);im.append(cv2.resize(cv2.imdecode(np.frombuffer(pg.screenshot(),np.uint8),1),(300,533),interpolation=3))
        cv2.imwrite('t.jpg',np.vstack([np.hstack(im[i:i+7]) for i in(0,7)]+[np.hstack(im[14:]+[im[0]*0]*(21-len(im)))]))
    else:
        f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -c:v mjpeg -framerate 30 -i - -i a.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-2:LRA=9,alimiter=limit=0.79:level=false -ar 48000 -c:a aac -b:a 192k -t {Ln} -movflags +faststart v.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for n in range(round(Ln*30)):pg.evaluate('t=>frame(t)',n/30);f.stdin.write(pg.screenshot(type='jpeg',quality=93))
        f.stdin.close();print('rc',f.wait())
