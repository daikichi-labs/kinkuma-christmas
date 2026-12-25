// MOTION ENGINE 12.3 — shared sprite library, scheduling and quadrupedal gait.
// Art is the original paws/tales/life sheets and the original companion frames.
const Motion13=(()=>{
 const cycles={groom:[2,'3212321010123',175],sniff:[0,'012323210',150],seed:[1,'0011223332',115],wash:[2,'012121223',170],hide:[3,'0123333',110],read:[4,'001221233',180],make:[5,'01212123',140],talk:[6,'00121233',130],win:[7,'00122233',110],peek:[3,'332210',125],listen:[6,'3011003',190],pick:[0,'011223',120],oops:[3,'001233',145]}
 const poses={
 stretch:[11,1,1,1,15],up:[0],gap:[1],dig:[2,3,2,3,2,3],gnaw:[4],push:[5],pull:[6],ear:[7,15,7],
 scratch:[8],yawn:[9],curl:[11,10],sleep:[10],wake:[10,11,11,8,15],
 pat:[12],pout:[13],shock:[14,15],look:[15,7,15],jump:[15,14,15],
 calm:[15,12,15],happy:[15,14,15,14,15],sad:[15,7],scared:[14,7],shy:[8,12],relax:[11,12],
 pocket:[2,15,13],trip:[2,1,15],sneeze:[0,2,7],drop:[13,2,15],spin:[15,1,15,1,15],roll:[10,15],stare:[15]
 }
 const moves={
 stretch:['none','translateY(3%) rotate(3deg)','translateX(5%) rotate(2deg)','none'],up:['translateY(4%)','translateY(-7%)','none'],gap:['none','translateX(12%) rotate(8deg)','translateX(9%) rotate(-6deg)','none'],
 dig:['none','translateY(4%)','none'],gnaw:['none','translateY(3%) rotate(3deg)','none'],
 push:['none','translateX(9%) rotate(6deg)','translateX(6%)','none'],pull:['none','translateX(-13%) rotate(-6deg)','none'],
 ear:['rotate(-9deg)','none','rotate(10deg)'],scratch:['none','rotate(5deg)','none'],
 yawn:['none','translateY(-4%)','none'],wake:['translateY(5%)','none','rotate(-5deg)','none'],
 pat:['none','translateY(4%)','none'],pout:['none','translateY(-4%) rotate(-4deg)','none','translateY(-3%) rotate(4deg)','none'],
 shock:['none','translateY(-8%) rotate(-5deg)','none'],jump:['none','translateY(-12%)','translateY(3%)','none'],
 happy:['none','translateY(-7%)','none'],sad:['none','rotate(-12deg) translateY(6%)'],
 scared:['translateX(-3%)','translateX(3%)','translateX(-3%)'],shy:['none','rotate(8deg)','none'],
 relax:['none','translateY(5%)'],trip:['none','rotate(12deg)','none'],sneeze:['none','rotate(14deg)','none'],
 spin:['none','rotate(-6deg)','none'],roll:['rotate(-5deg)','rotate(4deg)','none'],look:['rotate(6deg)','rotate(-6deg)','none']
 }
 const sheets=['paws.webp','tales.webp','life.webp'].map(src=>art[src]);
 const repetitions={dig:3,gnaw:6,scratch:5,scared:6,happy:2,spin:2,pat:2};
 const profiles={
  nana:{gap:16,speed:.061,delay:155,stride:3.7,roam:7900,rest:35000,breath:3.7},
  roku:{gap:19,speed:.073,delay:290,stride:3.4,roam:3600,rest:39000,breath:3.1},
  nine:{gap:19,speed:.054,delay:450,stride:3.1,roam:5400,rest:43000,breath:4.2}
 };
 const idleDelays=[3,5,8,12,15,20,30,45,60];
 const idleActions=['sniff','look','scratch','wash','groom','yawn','curl','doze','sleep'];
 const gait={normal:3.6,full:2.95,wet:3.05};
 const active=new WeakMap();
 const profile=id=>profiles[id]||profiles.nana;
 const position=i=>(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%';
 function describe(key,{kind='life',ms,explore=''}={}){
  if(kind==='classic'){
   const [row,seq,speed]=cycles[key]||cycles.sniff;
   const duration=Number.isFinite(ms)?Math.max(1,ms):seq.length*speed;
   return {sheet:sheets[row>>2],duration,positions:[...seq].map(n=>position(row%4*4+Number(n))),transforms:null,repetitions:1};
  }
  let seq=poses[key]||poses.look;
  if(key==='pocket'||key==='carry'){
   const first=poses[explore]||[2];
   const last=key==='carry'?7:13;
   seq=[...first.slice(0,3),2,15,15,last,last];
  }
  return {sheet:sheets[2],duration:Number.isFinite(ms)?Math.max(1,ms):950,positions:seq.map(position),transforms:moves[key]||null,repetitions:repetitions[key]||1};
 }
 function cancel(el){
  const list=active.get(el);
  if(list){for(const a of list)a.cancel();active.delete(el)}
 }
 function render(el,key,options={}){
  const spec=describe(key,options);
  cancel(el);
  el.style.backgroundImage='url('+spec.sheet+')';
  el.style.backgroundPosition=spec.positions.at(-1);
  if(options.reduced||typeof el.animate!=='function')return spec.duration;
  const frames=spec.positions.map(backgroundPosition=>({backgroundPosition,easing:'steps(1,end)'}));
  const list=[el.animate([...frames,frames.at(-1)],{duration:spec.duration,fill:'both'})];
  if(spec.transforms)list.push(el.animate({transform:spec.transforms},{duration:spec.duration/spec.repetitions,iterations:spec.repetitions,easing:'ease-in-out',fill:'forwards'}));
  active.set(el,list);
  return spec.duration;
 }
 function walkFrame(distance,{full=false,material='wood',reduced=false,stride}={}){
  if(reduced)return 0;
  return Math.floor(Math.max(0,distance)/(stride||gait[full?'full':material==='wet'?'wet':'normal']))%4;
 }
 function idleChoice(stage,random=Math.random()){
  if(stage>0&&stage<5&&random<.23)return ['ear','look','wash','scratch'][stage-1];
  return idleActions[stage]||'sleep';
 }
 function touch({taps=1,head=false,rear=false,random=Math.random()}={}){
  if(taps>=3)return ['pout','！'];
  if(taps===2)return ['jump','✦'];
  if(head)return [random<.2?'calm':'pat','♥'];
  if(rear)return ['shock','！'];
  return [random<.28?'ear':'look','♪'];
 }
 function companionPose({id,index=0,moving=false,distance=0,idle=0,alarm=false,order=false,assigned,rest=false,roam=false,watch=0,reduced=false}){
  const p=profile(id),phase=idle%15000;
  if(moving)return walkFrame(distance,{stride:p.stride,reduced});
  if(assigned!==undefined)return assigned;
  if(alarm)return 6;
  if(order)return idle>p.rest?7:idle>7000&&idle<13500?(index?7:5):idle>2800&&idle<5300?6:4;
  if(rest||idle>31000+index*2500)return index===0&&idle<40000?5:7;
  if(roam)return [5,4,6][index]??4;
  if((watch===4||watch===6)&&idle<2900)return 6;
  if(!order){
   if(phase>11800&&phase<14200)return index?7:5;
   if(idle>7000&&idle<13500)return index?7:5;
   if(idle>2800&&idle<5300)return 6;
   // Each animal occasionally looks back, rather than synchronising every idle pose.
   const offset=[6400,9300,5100][index]??6400;
   if(phase>offset&&phase<offset+1000)return 5;
  }
  return 4;
 }
 function touchCompanion(img,id,reduced){
  if(reduced||typeof img.animate!=='function')return;
  const d=id==='nine'?1:2;
  const old=active.get(img);if(old)cancel(img);
  active.set(img,[img.animate({translate:['0 0','0 '+(-d)+'px','0 0']},{duration:240,easing:'ease-in-out'})]);
 }
 function preload(ImageClass=Image){
  return sheets.map(src=>{const img=new ImageClass;img.src=src;return img});
 }
 return Object.freeze({describe,cancel,render,walkFrame,idleChoice,touch,companionPose,touchCompanion,profile,preload,idleDelays:Object.freeze(idleDelays),keys:Object.freeze([...new Set([...Object.keys(cycles),...Object.keys(poses),'carry'])])});
})();

const url=f=>art[f+'.webp']
const classic=Motion13.keys.slice(0,13)
const companions=['sniff','look-back','alert','rest']
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// Measured opaque lower edges, in percent of each source cell.
// Keep intentional airborne poses (jump, spin, shock) above the contact plane.
const tuning={
 kin:{speed:.048,stride:.141,breath:3600,rest:.18,delay:0,lift:.42},
 nana:{speed:.061,stride:.137,breath:3700,rest:.27,delay:155,lift:.32},
 roku:{speed:.073,stride:.13,breath:3100,rest:.12,delay:90,lift:.56},
 nine:{speed:.054,stride:.145,breath:4200,rest:.36,delay:210,lift:.22}
}
const feet={
 life:[96.9,93,88.7,89.1,95.7,93,93,94.5,90.2,93,99.6,83.2,95.7,95.3,80.9,95.7],
 paws:[89.8,89.1,89.5,89.8,89.8,88.3,89.1,90.6,94.1,94.1,94.5,94.1,90.2,89.1,89.1,89.1],
 tales:[95.7,95.7,95.7,95.7,85.5,85.5,85.5,85.5,95.7,95.7,95.7,95.7,94.1,94.1,78.9,94.1],
 kin:[83.3,83,83.3,83.6],nana:[76.9,76.2,76.2,75.6,81.2,85,80.6,83.8],
 roku:[78.8,78.1,79.4,79.4,83.8,83.8,83.8,87.5],nine:[82,82,82,82,82,82.2,82.2,81.8]
}
const pacing={
 sniff:[0,.14,.22,.29,.39,.56,.65,.79,.88],
 wash:[0,.13,.23,.3,.45,.55,.68,.76,.88],
 groom:[0,.12,.19,.26,.31,.43,.5,.57,.68,.76,.82,.88,.93],
 seed:[0,.06,.18,.28,.39,.46,.58,.66,.84,.92],
 dig:[0,.21,.32,.55,.66,.89],ear:[0,.33,.55],look:[0,.4,.62],
 wake:[0,.16,.26,.49,.76],shock:[0,.36],curl:[0,.39]
}
function motion(key,speed=1){
 speed=Number.isFinite(speed)?clamp(speed,.25,3):1
 const kind=classic.includes(key)?'classic':'life'
 const spec=Motion13.describe(key,{kind}), cells=spec.positions.map(pos=>{
  const [x,y]=pos.split(' ').map(v=>Math.round(parseFloat(v)*.03))
  return x+y*4
 })
 const edges=spec.sheet===art['paws.webp']?feet.paws:spec.sheet===art['life.webp']?feet.life:feet.tales
 const frames=cells.map((i,j)=>({
  backgroundPosition:spec.positions[j],offset:pacing[key]?.[j]??j/cells.length,easing:'steps(1,end)',
  translate:'0 '+(i===14&&edges!==feet.paws?0:89-edges[i])+'%'
 }))
 return {...spec,frames:[...frames,{...frames.at(-1),offset:1}],duration:(kind==='classic'?spec.duration:1150)/speed}
}
function approach(t){
 // Constant cruise between two short acceleration ramps.
 const ramp=.2
 return (t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2)/(1-ramp)
}
function profile(id,overrides={}){
 const p={...tuning[id]}
 for(const [key,min,max] of [['stride',.06,.35],['speed',.005,.18],['breath',1200,12000],['delay',0,800],['rest',0,1],['lift',0,1]]){
  if(Number.isFinite(overrides?.[key]))p[key]=clamp(overrides[key],min,max)
 }
 return p
}
export const Ham={
 version:'1.2',motion,profile,approach, keys:Motion13.keys,
 create({stage,skin='kin',x=35,y=85,size=26,speed=1,onAction=()=>{},onTouch=()=>{},name=skin,auto=true,tune={}}){
 const gold=skin==='kin', keys=gold?Motion13.keys:companions
 if(!gold&&!['nana','roku','nine'].includes(skin))throw Error('未登録のキャラクター')
 const p=profile(skin,tune)
 x=Number.isFinite(x)?x:35;y=Number.isFinite(y)?y:85
 size=Number.isFinite(size)?clamp(size,1,90):26
 speed=Number.isFinite(speed)?clamp(speed,.25,3):1
 const b=document.createElement('button'),sprite=document.createElement('span'),shadow=document.createElement('span')
 b.type='button';b.ariaLabel=name
 b.style.cssText='position:absolute;padding:0;background:none;border:0;aspect-ratio:1;transform:translate(-50%,-89%);cursor:pointer;touch-action:manipulation'
 shadow.style.cssText='position:absolute;bottom:5%;left:9%;width:82%;height:12%;background:radial-gradient(ellipse,#281409ab,transparent 70%)'
 sprite.style.cssText='display:block;position:absolute;bottom:0;background-repeat:no-repeat;pointer-events:none'
 b.append(shadow,sprite);stage.append(b)
 sprite.style.transformOrigin='50% 89%'
 let tracks=[]
 function animate(frames,options){
  if(!reduced&&sprite.animate)tracks.push(sprite.animate(frames,options))
 }
 function reset(){
  for(const a of tracks)a.cancel()
  tracks=[];sprite.style.translate='';sprite.style.transform='';sprite.style.rotate=''
 }
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const imgs=(gold?['walk','life','tales','paws']:companions.map(k=>skin+'-'+k)).map(f=>{let i=new Image();i.src=url(f);return i})
 let action='sniff',direction=1,timer,frame,finish,idle=0,taps=0,last=-Infinity,dead=false
 function place(){b.style.width=size+'%';x=clamp(x,size/2,100-size/2);y=clamp(y,size,98);b.style.left=x+'%';b.style.top=y+'%';b.style.zIndex=Math.round(y)}
 function stop(){reset();clearTimeout(timer);cancelAnimationFrame(frame);Motion13.cancel(sprite);if(finish)finish(false);finish=null}
 function schedule(){if(auto&&!dead&&!reduced)timer=setTimeout(()=>{
 if(document.hidden){schedule();return}
 let k=gold?Motion13.idleChoice(Math.min(idle++,8)):Math.random()<p.rest?'rest':Math.random()<.55?'sniff':'look-back'
 play(k==='doze'?'curl':k,true)
 },2600+Math.random()*1500)}
 let prevWidth
 function style(w,h){if(prevWidth===w)return;prevWidth=w;Object.assign(sprite.style,{width:w+'%',height:h+'%',left:(100-w)/2+'%',backgroundSize:gold?(w===100?'400% 400%':'200% 200%'):'100% 100%'})}
 function play(key,isIdle=false){
 if(dead||!keys.includes(key))return Promise.resolve(false)
 walkingFrame=-1
 stop();if(!isIdle)idle=0; sprite.style.scale=direction+' 1'
 let ms=1150/speed
 if(gold){
  style(100,100)
  const spec=motion(key,speed)
  ms=spec.duration
  sprite.style.backgroundImage='url('+spec.sheet+')'
  const last=spec.frames.at(-1)
  sprite.style.backgroundPosition=last.backgroundPosition;sprite.style.translate=last.translate
  animate(spec.frames,{duration:ms,fill:'both'})
  const moves={
   push:['none','translateX(-2%) rotate(-2deg)','translateX(7%) rotate(4deg)','translateX(5%)','none'],
   ear:['none','rotate(-3deg)','rotate(2deg)','none'],dig:['none','rotate(2deg)','none'],
   shock:['none','translateY(-4%) rotate(-3deg)','none'],
   look:['none','rotate(-3deg)','rotate(2deg)','none'],
   sleep:['none'],pat:['none','scaleY(.97)','none']
  }
  const transforms=moves[key]||spec.transforms
  if(transforms)animate({transform:transforms},{duration:ms/spec.repetitions,iterations:spec.repetitions,easing:'ease-in-out',fill:'both'})
 }else{
  style(skin==='nine'?94.14:138,85)
  sprite.style.backgroundImage='url('+url(skin+'-'+key)+')'
  sprite.style.translate='0 '+(100-11/.85-feet[skin][4+companions.indexOf(key)])+'%'
  const angle=skin==='nine'?1.4:skin==='roku'?3:2
  if(key!=='rest')animate({rotate:['0deg',-angle+'deg',angle*.5+'deg','0deg']},{duration:460/speed,delay:p.delay/speed,easing:'ease-out'})
 }
 if(['sleep','rest','curl','stare','sniff','calm'].includes(key))
  animate({transform:['scaleY(1)','scaleY('+(key==='sleep'?1.022:1.012)+')','scaleY(1)']},{composite:'add',duration:p.breath/speed,iterations:Infinity,easing:'ease-in-out'})
 action=key;onAction(key)
 return new Promise(resolve=>{finish=resolve;timer=setTimeout(()=>{finish=null;resolve(true);schedule()},ms)})
 }
 let walkingFrame=-1
 function step(distance,progress,dir=direction,turn=false){
  if(dead||![distance,progress,dir].every(Number.isFinite))return
  const h=gold?82:85
  style(gold?123:skin==='nine'?94.14:138,h)
  const k=Motion13.walkFrame(distance,{stride:size*p.stride,reduced})
  const sway=reduced?0:Math.sin(progress*Math.PI)
  const weight=Math.sin(distance/(size*p.stride)*Math.PI)*p.lift*sway
  sprite.style.scale=dir+' 1'
  sprite.style.translate='0 '+(100-1100/h-feet[skin][k]-weight)+'%'
  sprite.style.rotate=(reduced?0:dir*((turn?2:1)*Math.sin(2*Math.PI*progress)+weight))+'deg'
  if(k===walkingFrame)return
  walkingFrame=k
  if(gold){
   sprite.style.backgroundImage='url('+url('walk')+')'
   sprite.style.backgroundPosition=k%2*100+'% '+Math.floor(k/2)*100+'%'
  }else sprite.style.backgroundImage='url('+url(skin+'-walk-'+k)+')'
 }
 function walkTo(tx,ty){
  if(dead||![tx,ty].every(Number.isFinite))return Promise.resolve(false)
  stop();idle=0
  const a=x,d=y,dx=clamp(tx,size/2,100-size/2)-a,dy=clamp(ty,size,98)-d
  const len=Math.hypot(dx,dy*stage.clientHeight/(stage.clientWidth||1)),start=performance.now()
  const ms=reduced?0:len/(speed*p.speed),prev=direction
  direction=dx===0?prev:Math.sign(dx)
  const turn=prev!==direction&&ms>120
  action='walk';onAction('walk')
  return new Promise(resolve=>{finish=resolve
   function tick(t){
    const q=ms?clamp((t-start)/ms,0,1):1,u=approach(q)
    x=a+dx*u;y=d+dy*u;place()
    step(len*u,q,turn&&q<.065?prev:direction,turn)
    if(q<1)frame=requestAnimationFrame(tick)
    else{finish=null;resolve(true);play(gold?'look':'sniff')}
   }
   tick(start)
  })
 }
 b.onclick=e=>{e.stopPropagation();onTouch();const now=performance.now();taps=now-last<800?taps+1:1;last=now
 const rect=b.getBoundingClientRect(),head=(e.clientX-rect.left>rect.width/2)===(sprite.style.scale!=='-1 1')
 const reply={nana:['look-back','alert','sniff'],roku:['sniff','look-back','alert'],nine:['look-back','sniff','rest']}
 play(gold?Motion13.touch({head,rear:!head,taps})[0]:reply[skin][(taps-1)%3])}
 place();play('sniff')
 return {play,walkTo,step,face(v){direction=v<0?-1:1;sprite.style.scale=direction+' 1'},get state(){return {skin,x,y,size,speed,auto,direction,action}},keys,element:b,ready:Promise.allSettled(imgs.map(i=>i.decode())),setSpeed(v){if(Number.isFinite(v))speed=clamp(v,.25,3)},setSize(v){if(!Number.isFinite(v))return;size=clamp(v,15,38);place()},setAuto(v){auto=v;if(!finish){clearTimeout(timer);schedule()}},get position(){return{x,y}},destroy(){if(dead)return;dead=true;b.onclick=null;stop();b.remove()}}
 }}

