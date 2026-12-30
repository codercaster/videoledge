// Orthographic relief built from ellipsoids. Cache depth, material and surface normals.
function portrait(canvas){
 const W=canvas.width,H=canvas.height,N=W*H,scale=H/450
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(W,H),out=image.data
 const depth=new Float32Array(N).fill(-500),mat=new Uint8Array(N)
 const nx=new Float32Array(N),ny=new Float32Array(N),nz=new Float32Array(N)
 const palette=[[0,0,0],[.88,.43,.27],[.055,.035,.064],[.35,.075,.069],[.04,.27,.31],[1,.56,.14],[.94,.83,.68],[.17,.064,.03],[.58,.15,.13],[.1,.05,.083]]
 function oval(x,y,z,a,b,c,m,tilt=0,soft=0){
  let r=Math.abs(Math.sin(tilt)),ca=Math.cos(tilt),sa=Math.sin(tilt)
  const l=Math.max(0,Math.floor(W/2+(x-a-r*b)*scale)),right=Math.min(W,W/2+(x+a+r*b)*scale)
  for(let j=Math.max(0,Math.floor((y-b-r*a)*scale));j<Math.min(H,(y+b+r*a)*scale);j++)
  for(let i=l;i<right;i++){
   let u=(i-W/2)/scale-x,v=j/scale-y
   let f=1-((u*ca+v*sa)/a)**2-((v*ca-u*sa)/b)**2
   if(f<=0)continue
   const p=i+W*j,h=z+c*Math.sqrt(f),d=depth[p]
   if(h>d)mat[p]=m
   depth[p]=Math.max(d,h)+(soft?Math.max(0,soft-Math.abs(h-d))**2/(4*soft):0)
  }
 }
 oval(0,453,-43,215,111,116,4)
 oval(0,368,34,87,33,60,4)
 oval(0,310,4,50,101,64,1)
 oval(0,165,-44,124,141,98,2)
 oval(0,168,0,100,122,98,1)
 oval(0,224,23,82,84,71,1,0,16)
 oval(0,280,29,44,27,46,1,0,11)
 for(let s of [-1,1]){
  oval(s*96,202,-3,19,32,23,1,s*.19)
  oval(s*99,204,16,8,17,5,8,s*.14)
  oval(s*98,238,28,8,8,6,5)
  oval(s*98,258,23,6,14,6,5)
  oval(s*46,211,29,44,41,49,1,-s*.2,13)
  oval(s*40,170,86,24,11,6,6,-s*.11)
  oval(s*43,170,91,9,10,3,7)
  oval(s*43,170,94,5,7,2,2)
  oval(s*40,167,96,2,2,1,6)
  oval(s*40,161,94,22,2,3,2,-s*.11)
  oval(s*43,143,88,24,4,7,2,s*.045)
  oval(s*12,217,90,10,7,12,1,0,4)
  oval(s*10,221,102,4,2,2,7)
  oval(s*12,250,93,17,5,4,8,s*.14)
 }
 oval(0,196,75,15,37,32,1,0,8)
 oval(0,213,92,14,11,22,1,0,6)
 oval(0,258,93,24,6,5,8)
 oval(0,254,99,23,1,1,3)
 oval(-45,84,62,81,39,45,2,-.48)
 oval(72,91,47,63,34,37,2,.81)
 oval(49,54,-7,63,51,60,2)
 oval(0,356,28,64,22,45,4)
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const p=y*W+x
  if(!mat[p])continue
  let a=(depth[p-1]-depth[p+1])*scale*.5,b=(depth[p-W]-depth[p+W])*scale*.5
  const inv=1/Math.hypot(a,b,1)
  nx[p]=a*inv;ny[p]=b*inv;nz[p]=inv
 }
 const rad=Math.PI/180
 return function render(rig){
  const lights=rig.filter(l=>l[2]>0).map(([az,el,power,temp])=>{
   const dx=Math.sin(az*rad)*Math.cos(el*rad),dy=-Math.sin(el*rad),dz=Math.cos(az*rad)*Math.cos(el*rad)
   const warm=(5600-temp)/2400
   const tint=[1+.32*warm,1-.16*Math.abs(warm),1-.64*warm]
   return {dx,dy,dz,rgb:tint.map(v=>v*power/72)}
  })
  for(let p=0;p<N;p++){
   const x=p%W,y=(p/W)|0,m=mat[p],o=p*4
   out[o+3]=255
   if(!m){
    let h=Math.max(0,1-((x-W*.5)/(H*.96))**2-((y-H*.54)/H)**2)
    out[o]=10+53*h;out[o+1]=15+73*h;out[o+2]=25+82*h;continue
   }
   const col=palette[m]
   let R=.026*col[0],G=.039*col[1],B=.072*col[2]
   for(const {dx,dy,dz,rgb} of lights){
    const dot=nx[p]*dx+ny[p]*dy+nz[p]*dz
    let edge=0
    if(dz<0){
     for(let q=2;q<=24;q+=3){
      const xx=Math.round(x+dx*q*scale),yy=Math.round(y+dy*q*scale)
      if(yy<0||xx<0||xx>=W||!mat[yy*W+xx]){edge=(1-q/26)**2*Math.min(1,-dz*3);break}
     }
    }
    if(dot<-.14&&!edge)continue
    let amount=Math.max(0,(dot+.14)/1.14)
    if(dz>0){
     let shade=0
     for(let q=4;q<70;q+=5){
      const X=Math.round(x+dx*q*scale),Y=Math.round(y+dy*q*scale)
      if(X<0||X>=W||Y<0||Y>=H)break
      shade=Math.max(shade,(depth[Y*W+X]-depth[p]-q*dz-1)/(q*.35))
     }
     amount*=1-.76*Math.min(1,shade)
    }
    const spec=edge*.88+(m===5?.72:m===2?.18:.06)*Math.pow(Math.max(0,2*dot*nz[p]-dz),14)
    R+=rgb[0]*(amount*col[0]+spec);G+=rgb[1]*(amount*col[1]+spec);B+=rgb[2]*(amount*col[2]+spec)
   }
   out[o]=236*Math.sqrt(R);out[o+1]=236*Math.sqrt(G);out[o+2]=236*Math.sqrt(B)
  }
  ctx.putImageData(image,0,0)
 }
}
