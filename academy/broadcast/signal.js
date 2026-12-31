// Mono offline processing at 24 kHz. A hard ceiling models the two converter stages.
const rate=24000
const lin=d=>10**(d/20),db=x=>20*Math.log10(Math.max(1e-6,x))
function prepare(samples,hum=false,bright=false){
 const x=samples.slice()
 let peak=0
 for(const y of x)peak=Math.max(peak,Math.abs(y))
 if(peak<1e-6)throw Error('No signal')
 for(let i=0;i<x.length;i++){
 const fade=Math.min(1,i/240,(x.length-i-1)/240)
 x[i]=fade*(x[i]*lin(-6)/peak+(hum?.08*Math.sin(2*Math.PI*120*i/rate):0))
 }
 if(bright)bell(x,3500,1,9)
 return x
}
function bell(x,f,q,g){
 if(!g)return
 const w=2*Math.PI*f/rate,A=10**(g/40),alpha=Math.sin(w)/(2*q)
 const a0=1+alpha/A,b0=(1+alpha*A)/a0,b1=-2*Math.cos(w)/a0,b2=(1-alpha*A)/a0,a2=(1-alpha/A)/a0
 let s=0,t=0
 for(let i=0;i<x.length;i++){
 const v=x[i],y=b0*v+s
 s=b1*(v-y)+t;t=b2*v-a2*y;x[i]=y
 }
}
function mix(src,[trim,bass,high,threshold,ratio,output]){
 const x=src.slice(),a=lin(trim),b=lin(output),limit=lin(threshold),release=Math.exp(-1/(.12*rate))
 let clipped=0,peak=0,env=0,maxEnv=0,over=0
 for(let i=0;i<x.length;i++){
 const v=x[i]*a
 if(Math.abs(v)>1)clipped++
 x[i]=Math.max(-1,Math.min(1,v))
 }
 bell(x,120,5,bass);bell(x,3500,1,high)
 for(let i=0;i<x.length;i++){
 env=Math.max(Math.abs(x[i]),env*release);maxEnv=Math.max(maxEnv,env)
 const gain=env>limit&&ratio>1?(limit/env)**(1-1/ratio):1
 const y=x[i]*gain*b
 if(Math.abs(y)>1)over++
 x[i]=Math.max(-1,Math.min(1,y));peak=Math.max(peak,Math.abs(x[i]))
 }
 return {x,peak:db(peak),gr:Math.max(0,db(maxEnv)-threshold)*(1-1/ratio),clipped,over}
}
