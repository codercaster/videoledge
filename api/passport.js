const {randomInt,randomBytes,createCipheriv,createDecipheriv}=require('node:crypto')
// One scenario per discipline. Shuffle choices before sending the paper.
const bank=[
 [
 ['At f/8 the shot is two stops dark. Keep shutter and ISO fixed.','f/4','f/5.6','f/11'],
 ['From 1/100 s, which shutter halves motion blur at constant speed?','1/200 s','1/50 s','1/100 s'],
 ['At ISO 400 the shot is one stop dark. Keep the lens and shutter fixed.','ISO 800','ISO 200','ISO 1600']
 ],
 [
 ['The shadow side of a portrait is too dark. Keep the key fixed.','Raise the fill','Lower the fill','Dim the background'],
 ['Dark hair blends into a black backdrop. Add separation along the hairline.','Add a rim light','Dim the key','Remove the backlight'],
 ['The face looks flat with equal key and fill. Increase contrast without moving the key.','Reduce fill','Raise fill','Move both lights to camera axis']
 ],
 [
 ['The preamp clips before the fader. Which control protects the recording?','Reduce input gain','Lower the monitor','Lower the output fader'],
 ['Peaks hit −18 dBFS. Reach −12 dBFS with a linear trim.','+6 dB','−6 dB','+12 dB'],
 ['A narrow 50 Hz hum contaminates speech. Target the fundamental.','Notch at 50 Hz','Boost at 50 Hz','Low-pass at 50 Hz']
 ],
 [
 ['A remote guest hears a delayed echo of their voice. They need the host.','Send a mix minus the guest','Send full programme','Mute the return'],
 ['A host mic is audible in headphones but missing from the broadcast. Check first.','Programme bus assignment','Monitor volume','Camera shutter'],
 ['At 25 fps the audio leads by two frames. Match the picture.','Delay audio 80 ms','Delay video 80 ms','Delay audio 40 ms']
 ],
 [
 ['Upload capacity is 9 Mb/s. Reserve 2 Mb/s. Pick the highest video rate within budget.','7 Mb/s','8 Mb/s','5 Mb/s'],
 ['Both encoders share a failed uplink. What restores delivery?','Use an independent working link','Raise bitrate','Switch encoders on that link'],
 ['The receiver accepts 720p50 only. Which profile matches?','1280 × 720 progressive at 50 fps','1920 × 1080 progressive at 50 fps','1280 × 720 progressive at 25 fps']
 ],
 [
 ['Picture is present. Which ST 2110 stream carries PCM audio?','ST 2110-30','ST 2110-20','ST 2110-40'],
 ['A lacks packets 2 and 3. B lacks 3 and 4. All other copies arrive on time. What is lost after merging?','Packet 3','Packets 2 and 4','Nothing'],
 ['The house PTP clock is on domain 24. A receiver listens on 0. What should change first?','Set the receiver to 24','Raise the video bitrate','Increase audio trim']
 ],
 [
 ['The camera return is clean. Its cable reaches input 8 but the switcher selects empty input 3.','Route input 8','Raise ISO','Reboot the camera'],
 ['The graphic fill is visible with a black rectangle behind it. Check the transparency signal.','Key source','Audio return','Replay speed'],
 ['A clap is three frames early at 50 fps. What corrects the fault?','Delay audio 60 ms','Delay video 60 ms','Delay audio 150 ms']
 ],
 [
 ['Five seconds to air. The close-up is black. A verified wide shot and host audio are ready.','Take the wide shot and diagnose off air','Take the black feed','Restart the switcher'],
 ['Results in bank A are stale. Bank B is approved and previewed. The director calls for current results.','Take bank B','Take bank A','Air both banks'],
 ['The primary stream fails. A tested standby uses a separate healthy link. What comes first?','Take standby and verify output','Restart both paths','Increase primary bitrate']
 ]
]
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function seal(key,type,data){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv)
 c.setAAD(Buffer.from(type))
 return Buffer.concat([iv,c.update(JSON.stringify(data)),c.final(),c.getAuthTag()]).toString('base64url')
}
function open(key,type,token){
 if(typeof token!=='string'||!/^[\w-]{40,480}$/.test(token))throw Error()
 const buf=Buffer.from(token,'base64url')
 if(buf.toString('base64url')!==token)throw Error()
 const c=createDecipheriv('aes-256-gcm',key,buf.subarray(0,12))
 c.setAAD(Buffer.from(type));c.setAuthTag(buf.subarray(-16))
 return JSON.parse(Buffer.concat([c.update(buf.subarray(12,-16)),c.final()]))
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const fail=(status,error)=>res.status(status).json({error})
 if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||req.headers['sec-fetch-site']==='cross-site')return fail(403,'Use the passport page.')
 if(!/^[a-f0-9]{64}$/.test(process.env.PASSPORT_KEY||''))return fail(503,'Assessment temporarily unavailable.')
 const key=Buffer.from(process.env.PASSPORT_KEY,'hex')
 try{
  const {action,token,answers,alias=''}=req.body
  if(action==='verify'){
   const [issued,score,name]=open(key,'vl-pass-1',token)
   return res.json({issued,score,name})
  }
  if(action!=='start'&&action!=='grade')throw Error()
  const {member}=require('../lib/member')
  const student=await member(req,res)
  if(!student)return fail(401,'Sign in to Academy Pro to take the assessment.')
  if(action==='start'){
   const expected=[]
   const questions=shuffle(bank.slice()).map(group=>{
    const [prompt,...options]=group[randomInt(group.length)]
    const answer=options[0];shuffle(options);expected.push(options.indexOf(answer))
    return {prompt,options}
   })
   return res.json({questions,token:seal(key,'vl-test-1',[Date.now(),expected,student.id])})
  }
  if(action!=='grade'||!Array.isArray(answers)||answers.length!==8||!answers.every(x=>[0,1,2].includes(x)))throw Error()
  if(typeof alias!=='string'||alias.length>32||!/^[\p{L}\p{M} .’'-]*$/u.test(alias))return fail(400,'Use up to 32 letters, spaces, dots, apostrophes or hyphens.')
  const [start,expected,id]=open(key,'vl-test-1',token)
  if(id!==student.id)throw Error()
  if(Date.now()-start>1800000)return fail(410,'Your paper expired. Start a new assessment.')
  const score=expected.filter((v,i)=>answers[i]===v).length
  if(score<7)return res.json({score})
  return res.json({score,certificate:seal(key,'vl-pass-1',[new Date().toISOString().slice(0,10),score,alias.trim()])})
 }catch{return fail(400,'Invalid assessment or certificate.')}
}
