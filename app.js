import {setupMusic} from './music.js'
import {wishes,greeting} from './wishes.js'
import {makeScene,wrap,angles} from './tree.js'
import {lineup,portrait} from './portraits.js'
import {interpreter,camera} from './hand.js'
const $=id=>document.getElementById(id)
const scene=makeScene($('world'),$('art')),seen=new Set()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let positions=[],active=0,hover=-1,angle=0,goal=0,spread=0,scattered=false
let modal=null,introTimer,messageTimer,drag=null,prior=null,idle=0
const presets=[3,1,6,0,4,7,2,5]
const buttons=lineup.map(([sport],i)=>{
 const btn=document.createElement('button')
 btn.setAttribute('aria-label','Open '+sport+' gift'+(i===1?' in green':i===5?' in pink':''))
 btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=i})
 btn.addEventListener('pointerleave',()=>hover=-1)
 btn.onclick=e=>{if(e.detail===0)openGift(i)}
 btn.dataset.index=i;$('targets').append(btn);return btn
})

function notice(text){
 clearTimeout(messageTimer);$('notice').textContent=text;$('notice').hidden=false
 messageTimer=setTimeout(()=>$('notice').hidden=true,3900)
}
setupMusic(notice)
function setModal(which){
 clearTimeout(introTimer)
 pressedReveal=false;const prev=modal;modal=which
 if(prev==null)prior=document.activeElement
 $('reveal').hidden=false
 $('reveal').classList.toggle('final',which==='wish')
 for(const el of document.querySelectorAll('header,nav,#targets'))el.inert=true
 $('return').focus({preventScroll:true,focusVisible:false})
}
function close(){
 if(modal===null)return
 clearTimeout(introTimer)
 modal=null;$('reveal').hidden=true;$('portrait').replaceChildren()
 for(const el of document.querySelectorAll('header,nav,#targets'))el.inert=false
 prior?.focus?.({preventScroll:true})
 idle=performance.now()
}
function openGift(i,intro=false){
 if($('instructions').open)return
 active=i;hover=-1
 setModal(i)
 $('kicker').textContent=intro?'First on the tree':'Under the Christmas Tree'
 $('sport').textContent=lineup[i][0]
 $('message').textContent=wishes[i]
 $('portrait').replaceChildren(portrait(i,$('art')))
 if(!intro){
 seen.add(i);$('count').textContent=seen.size+' / 8'
 buttons[i].setAttribute('aria-label','Reopen '+lineup[i][0]+' gift')
 }
 const [box,lid]=wrap(i)
 for(const piece of [box,lid]){
 $('portrait').append(piece)
 if(piece===box){
 piece.className='base'
 continue
 }
 if(!reduced){
 const lift='translate(90%,-86%) rotate(68deg)'
 piece.animate([{transform:'translateY(9%)',opacity:1},{transform:'translateY(9%)',offset:.33,opacity:1},{transform:lift,opacity:0}],{duration:760,easing:'ease-in-out',fill:'both'})
 }else piece.hidden=true
 }
 if(!reduced) {
 const pos=positions[i]
 const panel=$('portrait')
 if(pos&&!intro){
 const rect=panel.getBoundingClientRect()
 const dx=pos.px-rect.left-rect.width*.5,dy=pos.py-rect.top-rect.height*.74
 panel.animate([{translate:dx+'px '+dy+'px',scale:.2},{translate:'0 0',scale:1}],{duration:410,easing:'cubic-bezier(.22,.75,.28,1)'})
 }
 // A short fountain of gold and snow, with gravity easing every flake back down.
 for(let j=0;j<56;j++){
 const flake=document.createElement('i')
 flake.className='spark'
 const r=(1+Math.random()*4),vx=(Math.random()-.5)*180,vy=-20-Math.random()*64
 flake.style.width=flake.style.height=r+'px'
 panel.append(flake)
 const frames=Array.from({length:13},(_,k)=>{
 const u=k/12
 return {left:50+vx*u+'%',top:72+vy*u*2+104*u*u+'%',opacity:(Math.abs(vx*u)<21&&72+vy*u*2+104*u*u<39)?0:Math.min(1,(1-u)*2)}
 })
 flake.animate(frames,{delay:250+Math.random()*150,duration:1150+Math.random()*640,fill:'forwards'}).onfinish=()=>flake.remove()
 }
 }
 if(intro)introTimer=setTimeout(close,reduced?5400:4400)
}
function greet(){
 setModal('wish')
 $('message').textContent=greeting
 $('kicker').textContent='To our team'
 $('sport').textContent='Have a DILL-lightful Christmas!'
}
// Mobile browsers may retarget the synthesized click to the newly opened dialog.
let pressedReveal=false
$('reveal').onpointerdown=()=>pressedReveal=true
$('reveal').onclick=e=>{if(pressedReveal||!e.detail)close();pressedReveal=false}
function scatter(to){
 scattered=to
 $('scatter').querySelector('span').textContent=to?'Reassemble':'Scatter'
 $('scatter').setAttribute('aria-pressed',to)
}
function select(step){
 const i=presets.indexOf(active)
 active=presets[(i+step+8)%8]
 if(!scattered){
 const change=-angles[active]-goal
 goal+=Math.atan2(Math.sin(change),Math.cos(change))
 }else goal+=step*.3
 idle=performance.now()
}
let travel=0
function rotate(delta){
 if(modal!=null||$('instructions').open)return
 idle=performance.now()
 if(scattered){travel+=delta;if(Math.abs(travel)>.075){select(travel>0?1:-1);travel=0}return}
 goal+=delta*5
 travel+=delta; if(Math.abs(travel)>.085){const step=travel>0?-1:1;active=presets[(presets.indexOf(active)+step+8)%8];travel=0}
}
$('prev').onclick=()=>select(-1);$('next').onclick=()=>select(1)
$('scatter').onclick=()=>scatter(!scattered)
$('wish').onclick=greet
$('guide').onclick=()=>$('instructions').showModal()
$('instructions').onclick=e=>{if(e.target===$('instructions') && !e.target.matches(':hover'))e.target.close()}
const panel=document.querySelector('main')
function hit(x,y){
 const ordered=positions.map(p=>({...p,d:Math.hypot(p.px-x,p.py-y)})).sort((a,b)=>a.d-b.d)
 return ordered.find(p=>p.d<Math.max(23,p.w*.51))?.i
}
panel.addEventListener('pointerdown',e=>{
 if(modal!==null || $('instructions').open || e.button!==0 || !e.isPrimary ||
 !(e.target===$('world')||e.target.parentNode===$('targets')))return
 drag={x:e.clientX,y:e.clientY,last:e.clientX,id:e.pointerId,gift:hit(e.clientX-panel.getBoundingClientRect().left,e.clientY-panel.getBoundingClientRect().top),moved:false}
 e.target.setPointerCapture(e.pointerId)
})
panel.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true
 if(drag.moved){rotate((e.clientX-drag.last)/Math.min(innerWidth,innerHeight));drag.last=e.clientX}
})
panel.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.moved && drag.gift!==undefined)openGift(drag.gift)
 drag=null
})
panel.addEventListener('pointercancel',()=>drag=null)
window.addEventListener('keydown',e=>{
 if($('instructions').open)return
 if(modal!==null){
 if(e.key==='Escape')close()
 if(e.key==='Tab'){
   e.preventDefault()
   const controls=[...$('reveal').querySelectorAll('button')]
   const next=controls.indexOf(document.activeElement)+(e.shiftKey?-1:1)
   controls[(next+controls.length)%controls.length].focus()
 }
 return
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){select(e.key==='ArrowRight'?1:-1);e.preventDefault();buttons[active].focus()}
 if(e.key==='Enter'&&document.activeElement===document.body)openGift(active)
})
function gesture(p){
 if($('instructions').open)return
 if(p==='pinch'){modal===null?openGift(active):close();return}
 if(modal!==null)return
 if(p==='heart')greet()
 if(p==='palm'||p==='fist')scatter(p==='palm')
}
function report(label){if($('status').textContent!==label)$('status').textContent=label}
let interpret=interpreter(gesture,rotate,report)
const cam=camera($('feed'),(hands,t)=>interpret(hands,t),state=>{
 const live=['on','waiting','loading'].includes(state)
 $('camera').setAttribute('aria-pressed',live)
 $('camera').setAttribute('aria-label',live?'Stop hand gestures':'Start hand gestures')
 $('camLabel').textContent=live?'Stop camera':'Hand gestures'
 $('tracking').hidden=!live
 if(state==='on')interpret=interpreter(gesture,rotate,report)
 report(({waiting:'Waiting for camera',loading:'Loading gestures',on:'Show your hand'})[state]||'')
 if(state==='denied'||state==='failed')notice('Camera unavailable. Drag to rotate and tap any present to open it.')
})
$('camera').onclick=cam.start
let last=-100
function anim(now){
 requestAnimationFrame(anim)
 if(document.hidden||now-last<(modal!==null?70:24))return
 const dt=Math.min(.08,(now-last)/1000);last=now
 const follow=reduced?1:1-Math.exp(-dt*11)
 angle+=(goal-angle)*follow;spread+=(+scattered-spread)*(reduced?1:1-Math.exp(-dt*5))
 if(Math.abs(spread-Number(scattered))<.001)spread=Number(scattered)
 const t=reduced?0:now/1000
 positions=scene.draw(t,angle+(reduced||drag?0:Math.sin(t*.49)*.054*Math.min(1,(now-idle)/1600)),spread,active,seen,hover,reduced)
 for(const p of positions){
 const s=buttons[p.i].style
 s.left=p.px+'px';s.top=p.py+'px';s.width=s.height=Math.max(40,p.w*.89)+'px'
 }
}
async function startTree(){
 const art=$('art')
 try{
   await art.decode()
 }catch{
   if(!art.complete || !art.naturalWidth){
     $('notice').textContent='The portraits could not load. Reload the page to try again.'
     $('notice').hidden=false
     return
   }
 }
 document.querySelector('main').inert=false
 requestAnimationFrame(anim)
 openGift(0,true)
}
document.querySelector('main').inert=true
await startTree()

