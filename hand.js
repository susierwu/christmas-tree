// Normalizing distances by palm size keeps pinch detection independent of camera distance.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const size=h=>Math.max(.025,distance(h[0],h[9]),distance(h[5],h[17]))
export function pose(hands){
 if(!hands.length)return 'absent'
 const h=hands[0],s=size(h)
 if(hands.length===2){
 const b=hands[1],u=(s+size(b))/2
 if(distance(h[8],b[8])<u*.57 && distance(h[4],b[4])<u*.57 &&
    distance(h[4],h[8])>u*.43 && distance(h[0],b[0])>u*.9 &&
    h[8].y<h[4].y && b[8].y<b[4].y)return 'heart'
 return 'two'
 }
 let fingers=[8,12,16,20].map(i=>distance(h[0],h[i])/Math.max(.001,distance(h[0],h[i-2])))
 if(fingers.every(r=>r<1.04))return 'fist'
 if(distance(h[4],h[8])<s*.30)return 'pinch'
 if(fingers.every(r=>r>1.13) && distance(h[4],h[5])>s*.46)return 'palm'
 return 'rest'
}
export function interpreter(act,rotate,report){
 let previous=null,started=0,latched='',lastX=null,movingUntil=0,priorTime=0,lastAction=-2000
 const labels={palm:'Open palm',fist:'Fist',pinch:'Pinch',rest:'Hand detected',absent:'Show your hand',two:'Make a heart',heart:'Heart'}
 return function update(hands,now){
 const p=pose(hands),x=hands.length===1?1-hands[0][9].x:null
 if(p!==previous){previous=p;started=now}
 if(now-priorTime>360)lastX=null
 priorTime=now
 if(x!=null&&lastX!=null&&p!=='pinch'&&p!=='fist'){
 const delta=x-lastX
 if(Math.abs(delta)>.014){
 rotate(delta);movingUntil=now+260;started=now
 if(p==='palm')latched='palm'
 lastX=x
 }
 }else lastX=x
 if(p==='absent'){lastX=null;if(now-started>240)latched=''}
 if(latched && p!==latched && now-started>135)latched=''
 if(now<movingUntil){report('Turning');return}
 report(labels[p])
 const hold={palm:680,fist:470,pinch:125,heart:400}[p]
 if(hold && now-started>=hold && latched!==p && now-lastAction>520){
 latched=p;lastAction=now;act(p)
 }
 }
}
let vision
async function recognizer(){
 const {FilesetResolver,HandLandmarker}=await import('./assets/vision_bundle.mjs')
 const wasm=await FilesetResolver.forVisionTasks(new URL('./assets/wasm',import.meta.url).href)
 return HandLandmarker.createFromOptions(wasm,{
 baseOptions:{modelAssetPath:new URL('./assets/hand_landmarker.task',import.meta.url).href,delegate:'CPU'},
 runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.53,minTrackingConfidence:.5
 })
}
export async function prepare(){
 if(!vision)vision=recognizer().catch(e=>{vision=null;throw e})
 return vision
}
export function camera(video,update,show){
 let epoch=0,stream,running=false
 function stop(){
 epoch++;running=false
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
 show('off')
 }
 async function start(){
 if(running)return stop()
 const id=++epoch;running=true
 show('waiting')
 try{
 if(!navigator.mediaDevices?.getUserMedia)throw Error('unavailable')
 const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false})
 if(id!==epoch){media.getTracks().forEach(t=>t.stop());return}
 stream=media;video.srcObject=stream
 stream.getVideoTracks()[0].onended=()=>{if(id===epoch){stop();show('failed')}}
 show('loading')
 const [model]=await Promise.all([prepare(),video.play()])
 if(id!==epoch)return
 show('on')
 let last=-100,lastFrame=-1
 function frame(t){
 if(epoch!==id)return
 if(t-last>56 && video.readyState>=2 && video.currentTime!==lastFrame){
 last=t;lastFrame=video.currentTime
 try{update(model.detectForVideo(video,t).landmarks,t)}
 catch(e){console.warn(e);stop();show('failed');return}
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 }catch(e){
 if(id===epoch){stop();show(e.name==='NotAllowedError'?'denied':'failed')}
 }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop()})
 window.addEventListener('pagehide',stop)
 return {start,stop}
}
