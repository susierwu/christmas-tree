import {faces} from './portraits.js'
 // Camera-space projection of a tiered particle tree and revolving gift orbits.
const pi=Math.PI,tau=2*pi,{sin,cos,min,max,pow}=Math
let seed=816
const random=()=> (seed=seed*16807%2147483647)/2147483647
const sprite=(size,paint)=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d',{willReadFrequently:true});c.scale(size/100,size/100);paint(c);return canvas}
function gradient(c,x,y,a,b,...colors){const g=c.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function shape(c,points,fill){
 c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
function bloom(c,x,y,r,colors){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
const glow=sprite(128,c=>bloom(c,50,50,50,['#ffffd4','#ffc73b77','#ff891532','#ff901211','#ff910000']))
const star=sprite(256,c=>{
 let p=Array.from({length:10},(_,i)=>[50+sin(i*pi/5)*(i%2?21:48),51-cos(i*pi/5)*(i%2?21:48)])
 for(let i=0;i<10;i++)shape(c,[[50,51],p[i],p[(i+1)%10]],gradient(c,50,51,...p[i-i%2],...(i%2?['#ffe4a1','#ee9317','#fff1a5']:['#fff9c0','#fff','#ffed93'])))
})
const colors=[['#fb5666','#ae082c','#620924'],['#61dec4','#0e987f','#055055'],['#ff9b93','#dc4653','#861a2d'],['#af94ff','#7353ad','#3b295f'],['#94e6fb','#2277ae','#133e73'],['#f17ba2','#c32965','#781745'],['#77d3cd','#128283','#04434b'],['#ff6c45','#cd2532','#7e0d22']]
function makeGift(palette,part='both'){
 return sprite(256,c=>{
 const [hi,mid,dark]=palette
 const gold=(x,a)=>gradient(c,x,0,a,0,'#bf690e','#fff5a9','#f8b740','#ffe8a0','#b66110')
 c.lineJoin='round'
 if(part==='open'){
 const g=gradient(c,8,52,92,88,hi,mid,dark)
 shape(c,[[6,54],[94,54],[91,91],[9,91]],g)
 c.fillStyle='#ffe8ac8f'
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){let x=14+i*7.8,y=64+j*10+i%2*3;c.beginPath();c.arc(x,y,.58,0,tau);c.fill()}
 c.fillStyle=gold(43,57);c.fillRect(43,54,14,37)
 c.fillStyle=gradient(c,5,48,93,56,mid,hi,mid,dark);c.fillRect(4,52,92,7)
 c.fillStyle=gold(42,58);c.fillRect(42,52,16,7)
 c.fillStyle='#ffedbd';c.fillRect(4,52,92,.8)
 c.fillStyle='#a16829';c.fillRect(9,90,82,1)
 return
 }
 if(part!=='lid'){
 shape(c,[[13,44],[68,49],[68,95],[13,85]],gradient(c,16,44,59,93,hi,mid,dark))
 shape(c,[[68,49],[88,40],[88,82],[68,95]],gradient(c,69,50,89,82,dark,mid,dark))
 c.fillStyle='#ffeda270'
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){let x=17+i*9,y=53+j*10+i*1.2;c.fillRect(x,y,1.4,1.4)}
 shape(c,[[34,45],[46,46],[46,91],[34,89]],gold(34,46))
 shape(c,[[75,46],[81,44],[81,87],[75,91]],'#eea438')
 shape(c,[[13,48],[68,52],[88,45],[88,51],[68,60],[13,56]],'#30031255')
 }
 if(part!=='box'){
 shape(c,[[9,35],[33,27],[92,32],[68,42]],gradient(c,35,26,41,47,hi,mid))
 shape(c,[[9,35],[68,42],[68,56],[9,48]],gradient(c,8,42,68,46,mid,hi,mid))
 shape(c,[[68,42],[92,32],[92,45],[68,56]],dark)
 shape(c,[[32,38],[46,39],[46,53],[32,51]],gold(32,46))
 shape(c,[[76,39],[83,36],[83,50],[76,53]],'#ffbe49')
 shape(c,[[32,38],[59,29],[69,30],[46,39]],'#ffed96')
 shape(c,[[18,32],[30,29],[83,36],[76,39]],'#ffc54d')
 c.fillStyle='#7d3909'
 for(const path of ['M50 31 C36 -7 5 15 26 27 Q32 30 50 31','M50 31 C63 -5 91 12 74 25 Q66 30 50 31']){
 const p=new Path2D(path);c.fill(p);c.lineWidth=6;c.strokeStyle=gradient(c,30,8,30,33,'#fff9b4','#ffbe41','#c87209','#ffe38b');c.stroke(p)
 }
 c.fillStyle=gold(42,56);c.beginPath();c.roundRect(42,23,15,12,4);c.fill()
 }
 })
}
const gifts=colors.map(p=>makeGift(p))
export function wrap(i){return [makeGift(colors[i],'open'),makeGift(colors[i],'lid')]}
const ornaments=['#d92132','#ffd476','#33afa3','#f25148'].map(v=>sprite(80,c=>{
 const g=c.createRadialGradient(34,25,0,48,48,48)
 ;['#fffce7',v,v,'#4b1814',v].forEach((k,i)=>g.addColorStop([0,.25,.5,.91,1][i],k))
 c.fillStyle=g;c.beginPath();c.arc(50,50,48,0,tau);c.fill()
}))
const particles=[]
function add(y,r,a,type,size,col){
 let h=random()*2-1,az=random()*tau,rad=(.28+.56*random())*Math.sqrt(1-h*h)
 particles.push({y,r,a,type,size,col,scY:h*.5+.46,scA:az,scR:rad,phase:random()*tau})
}
const forest=['#047165','#005649','#14775b','#074536','#062f30','#17875f','#48ba88','#67db9d','#9fe6aa','#f8db7b']
for(let layer=0;layer<17;layer++){
 const f=(layer+1)/17, n=9+Math.floor(f*22)
 for(let k=0;k<n;k++){
 const a=tau*(k+random()*.23)/n+layer*2.4, R=(.021+.44*f**.83)*(.86+random()*.14)
 for(let j=0;j<27;j++){
 let l=random()**.61, y=f*.9-.072*(1-l)+random()*.032-.018+(l*l)*.042
 const idx=Math.floor(random()**1.7*7.8 + l*2)
 add(y,R*l,a+(random()-.5)*.22,0,1+random()*2.5,forest[idx])
 }
 }
}
for(let j=0;j<635;j++){
 const y=random()*.934,r=(.028+.447*y**.86)*(.6+random()*.42)
 add(y,r,random()*tau,1,1+random()*2.1,'#fff0a5')
}
for(let i=0;i<1300;i++){
 let u=i/1300,a=u*tau*5.35,y=.045+.87*u+.018*cos(a*2)
 add(y,.05+.47*y**.85,a,2,i%10===0?3:1.1,'#ffdb85')
}
for(let i=0;i<85;i++){
 const y=.14+.734*(i/85)
 add(y,.035+.44*y**.85,i*2.4,3,5.5+random()*5,i%4)
}
const snow=Array.from({length:170},()=>[random(),random(),.25+random(),random()*6])
// Each tier has a different radius and starting angle. Tilt separates gifts at the back.
const orbits=[[.20,.134,0],[.415,.24,-.75],[.412,.24,.85],[.65,.35,-1.16],[.566,.327,.09],[.62,.35,1.35],[.804,.428,-.42],[.81,.455,.56]]
export const angles=orbits.map(o=>o[2])
export function makeScene(canvas,art){
 const c=canvas.getContext('2d'),bins=Array.from({length:54},()=>[])
 let W,H,S,top,cx,tilt,stretch
 function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight
 const scale=min(2,window.devicePixelRatio||1)
 canvas.width=W*scale;canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0)
 const tall=H>=W,low=H<=580
 let start=low?67:tall?159:Math.max(105,H*.148)
 let end=low?49:Math.max(112,H*.155)
 S=min((H-start-end)*.989,W*.91)
 stretch=max(1,min(1.38,(H-start-end)/S));cx=W*.5;top=start+(H-start-end-S*stretch)*.47;tilt=.165
 }
 resize();window.addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas)
 function draw(t,angle,spread,active,opened,focus,reduce){
 let u=1-spread
 c.clearRect(0,0,W,H)
 for(const [x,y,v,p] of snow){
 const X=x*W+sin(t*.6+p)*v*19,Y=(y*H+t*v*29)%H
 c.globalAlpha=.46*v; c.fillStyle='#f7fbff';c.beginPath();c.arc(X,Y,v*1.45,0,tau);c.fill()
 }
 c.globalAlpha=1
 c.save();c.translate(cx,top);c.scale(S/600,S/600*stretch)
 c.save();c.translate(0,570);c.scale(1,.14);bloom(c,0,0,330,['#020e1df5','#051422a0','#09233c00']);c.restore()
 c.globalAlpha=u
 bloom(c,0,342,320,['#017656a6','#02504950','#00232900'])
 c.globalAlpha=1
 // Quantized depth buckets avoid sorting thousands of points per frame.
 const ss=sin(angle),cc=cos(angle)
 for(const b of bins)b.length=0
 for(const v of particles){
 const a=v.a,r=v.r,az=v.scA+angle+t*.076
 let x=v.x0??(v.x0=r*sin(a)),z=v.z0??(v.z0=r*cos(a))
 const Z=(z*cc-x*ss)*u+spread*v.scR*cos(az)
 v.dep=Z;v.x=((x*cc+z*ss)*u+spread*v.scR*sin(az))*600
 v.sy=(v.y*u+v.scY*spread+Z*tilt*(1-.65*spread))*600
 bins[Math.min(53,Math.max(0,Math.floor(27+Z*40)))].push(v)
 }
 for(const bin of bins){
 for(const p of bin){
 const {x,sy:y,dep:z}=p
 if(u>.98 && z<-.03 && p.type && Math.abs(x)<y*.41)continue
 const bright=.66+.34*sin(t*2.5+p.phase),d=p.size*(.9+z*.44),alpha=.8+z*.4
 if(p.type===0){
 c.globalAlpha=alpha*(.85-.4*spread)
 c.fillStyle=p.col;c.fillRect(x-d/2,y-d/2,d,d)
 }else if(p.type===3 && spread<.55){
 c.globalAlpha=alpha;c.drawImage(ornaments[p.col],x-d,y-d,2*d,2*d)
 }else{
 const bulb=p.type===1||d>1.8
 c.globalAlpha=min(1,alpha*bright+(bulb?.22:.1))
 if(bulb){const b=(p.type===2?7:6)*d*(1-.52*spread);c.drawImage(glow,x-b,y-b,2*b,2*b)}
 c.fillStyle=bulb?'#fff8cc':p.col
 c.beginPath();c.arc(x,y,d*(bulb?.93:1.1),0,tau);c.fill()
 if(bright>.95 && bulb){
 c.fillStyle='#fffbe0ae';c.fillRect(x-.5,y-3*d,1,d*6);c.fillRect(x-2*d,y-.5,d*4,1)
 }
 }
 }
 }
 c.globalAlpha=1
 const halo=88+sin(t*2)*6
 c.drawImage(glow,-halo,-halo,halo*2,halo*2)
 c.drawImage(star,-40,-42/stretch,80,80/stretch)
 let points=orbits.map(([y,r,a],i)=>{
 let z=cos(a+angle)*r
 let x=sin(a+angle)*r*600,Y=600*(y+z*tilt)+sin(t*1.7+i)*3
 let size=(93+y*17)*(1+z*.24)
 let az=(i-2)*tau/8+angle
 x=x*u+spread*sin(az)*min(277,W/S*242)
 Y=Y*u+spread*(281+cos(az)*217)
 size=size*u+spread*96
 return {i,x,y:Y,size,z:z*u,px:cx+x*S/600,py:top+Y*S/600,w:size*S/600}
 })
 // Keep tappable silhouettes apart when orbits intersect in projection.
 for(let k=0;k<4;k++)for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
 const a=points[i],b=points[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||.01
 const gap=(a.size+b.size)*.51-dist
 if(gap>0){
 const vx=dx*gap/dist*.5,vy=dy*gap/dist*.5
 a.x-=vx;b.x+=vx;a.y-=vy;b.y+=vy
 }
 }
 for(const point of [...points].sort((a,b)=>a.z-b.z)){
 let {x,y,size:s,i,z}=point
 x=point.x=max(-W/S*300+s/2,min(W/S*300-s/2,x));point.px=cx+x*S/600;point.py=top+y*S/600*stretch
 c.save();c.translate(x,y);c.scale(1,1/stretch)
 if(i===active||i===focus){
 c.globalAlpha=.78;c.drawImage(glow,-s,-s,s*2,s*2);c.globalAlpha=.9
 c.strokeStyle='#ffdf8e';c.lineWidth=2;c.beginPath();c.arc(0,0,s*.578,0,tau);c.stroke()
 }
 c.globalAlpha=1;c.strokeStyle='#efc359';c.lineWidth=1.4;c.beginPath();c.moveTo(0,-s*.58);c.lineTo(0,-s*.22);c.stroke()
 c.rotate(.09*sin(t*1.3+i*2))
 c.shadowColor='#051122ba';c.shadowBlur=9;c.shadowOffsetY=5
 // Each gift has a gold-rimmed portrait and a miniature matching present.
 const radius=s*.465
 c.fillStyle=gradient(c,-radius,-radius,radius,radius,'#ffdc7a','#fff3bf','#b57820','#ffe4a1')
 c.beginPath();c.arc(0,0,radius,0,tau);c.fill();c.shadowColor='transparent'
 c.save()
 c.beginPath();c.arc(0,0,radius-.034*s,0,tau);c.clip()
 const [fx,fy,fw]=faces[i]
 c.drawImage(art,fx,fy,fw,fw,-radius,-radius,2*radius,2*radius)
 c.restore()
 c.drawImage(gifts[i],-.54*s,.115*s,s*.47,s*.47)
 if(opened.has(i)){
 c.fillStyle='#fff1c2';c.beginPath();c.arc(.36*s,.32*s,10,0,tau);c.fill()
 c.strokeStyle='#184843';c.lineWidth=2.7;c.beginPath();c.moveTo(.35*s-5,.31*s);c.lineTo(.35*s-1,.31*s+4);c.lineTo(.35*s+5,.31*s-4);c.stroke()
 }
 c.restore()
 }
 c.restore()
 return points
 }
 return {draw}
}
