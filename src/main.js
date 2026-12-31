import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const HOOP=V(0,3.05,-6), G=9.8, THREE_R=5.8;
const STAGES=[['PG_3','المبتدئ',3.0,.30,.20],['SF_23','الصقر',3.5,.40,.35],['PF_34','الجدار',3.9,.48,.50],['C_55','العملاق',4.3,.57,.65],['SG_11','الملك',4.8,.68,.85]]; // model,name,speed,accuracy,steal

const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2b1c66);scene.fog=new THREE.Fog(0x2b1c66,28,60);
const cam=new THREE.PerspectiveCamera(60,1,.1,100);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;
 cam.fov=Math.min(88,Math.max(52,2*Math.atan(Math.tan(.42)/cam.aspect)*180/Math.PI));cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xfff1e0,0x403070,1.8));
const sun=new THREE.DirectionalLight(0xffffff,1.8);sun.position.set(6,14,6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});scene.add(sun);

function add(geo,color,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.7}));m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m}
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}

// court: 16 x 15 m, 64 px per metre
const floor=add(new THREE.PlaneGeometry(16,15),0xffffff,0,0,0);floor.rotation.x=-Math.PI/2;
floor.material.map=texture(1024,960,c=>{
 for(let i=0;i<32;i++){c.fillStyle=i%2?'#d89a55':'#cf8f4a';c.fillRect(i*32,0,32,960)}
 const X=x=>512+x*64,Z=z=>480+z*64;
 c.fillStyle='#c8324f';c.fillRect(X(-2.4),Z(-7.2),4.8*64,5.6*64);
 c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(X(-7.3),Z(-7.2),14.6*64,14*64);c.strokeRect(X(-2.4),Z(-7.2),4.8*64,5.6*64);
 c.beginPath();c.arc(X(0),Z(-1.6),1.8*64,0,7);c.stroke();
 c.beginPath();c.arc(X(0),Z(-6),THREE_R*64,0,Math.PI);c.stroke()});
add(new THREE.PlaneGeometry(60,60),0x35267a,0,-.02,0).rotation.x=-Math.PI/2;
// hoop
add(new THREE.CylinderGeometry(.14,.14,3.4),0x222244,0,1.7,-7.2);
add(new THREE.BoxGeometry(.2,.2,.7),0x222244,0,3.3,-6.85);
add(new THREE.BoxGeometry(1.8,1.1,.08),0xffffff,0,3.5,-6.45);
add(new THREE.BoxGeometry(.65,.45,.02),0xe8364f,0,3.3,-6.4);
add(new THREE.BoxGeometry(.55,.35,.02),0xffffff,0,3.3,-6.385);
add(new THREE.TorusGeometry(.3,.028,8,32),0xff5a1f,0,3.05,-6).rotation.x=Math.PI/2;
const net=add(new THREE.CylinderGeometry(.29,.18,.45,12,4,true),0xffffff,0,2.82,-6);net.material.wireframe=true;
// stands and crowd
const crowd=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.22,.35),new THREE.MeshStandardMaterial(),360),seat=new THREE.Object3D(),seats=[];
for(let i=0;i<360;i++){const side=i%3,row=Math.floor(i/3)%5,k=Math.floor(i/15)/23-.5;
 const p=side==0?V(k*18,.8+row*.6,-10-row):V((side==1?-1:1)*(9.5+row),.8+row*.6,k*17);seats.push(p);
 crowd.setColorAt(i,new THREE.Color().setHSL(Math.random(),.7,.55))}
for(let r=0;r<5;r++){add(new THREE.BoxGeometry(19,.5+r*.6,1),0x1d1450,0,(.5+r*.6)/2,-10-r);for(const s of[-1,1])add(new THREE.BoxGeometry(1,.5+r*.6,17),0x1d1450,s*(9.5+r),(.5+r*.6)/2,0)}
scene.add(crowd);
let cheer=0;
function animCrowd(t){seats.forEach((p,i)=>{seat.position.copy(p);seat.position.y+=Math.max(0,Math.sin(t*9+i))*(cheer>0?.3:.03);seat.updateMatrix();crowd.setMatrixAt(i,seat.matrix)});crowd.instanceMatrix.needsUpdate=true}
// ball
const ball=add(new THREE.SphereGeometry(.17,24,16),0xffffff);ball.castShadow=true;
ball.material.map=texture(256,128,c=>{c.fillStyle='#e8701a';c.fillRect(0,0,256,128);c.fillStyle='#221';for(const x of[0,64,128,192])c.fillRect(x,0,4,128);c.fillRect(0,62,256,4)});

// sound
let ac;
function tone(f,d,type='sine',v=.2,end=f){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
function roar(){if(!ac)return;const n=ac.sampleRate*1.4,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=900;g.gain.value=.5;s.connect(f).connect(g).connect(ac.destination);s.start()}

// players
const loader=new GLTFLoader();
async function makePlayer(model,ring){
 const root=new THREE.Group(),p={root,pos:root.position,vy:0,busy:0,actions:{},cur:null,speed:4.6};
 const mark=add(new THREE.RingGeometry(.4,.52,32),ring,0,.02,0,root);mark.rotation.x=-Math.PI/2;scene.add(root);
 try{const g=await loader.loadAsync(`assets/models/players/${model}.glb`);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});root.add(g.scene);
  p.mixer=new THREE.AnimationMixer(g.scene);for(const c of g.animations)p.actions[c.name]=p.mixer.clipAction(c)}
 catch(e){add(new THREE.CapsuleGeometry(.3,1.2),ring,0,.9,0,root);console.error(e)}
 return p}
function play(p,n){if(p.cur===n||!p.actions[n])return;p.actions[p.cur]?.fadeOut(.15);p.actions[n].reset().fadeIn(.15).play();p.cur=n}

let me,foe,owner=null,shot=null,vel=V(),stage=0,time=90,s=[0,0],running=false,charge=-1,loose=0,think=0,msgT=0,clock=0,dribble=0;
const say=t=>{$('msg').textContent=t;msgT=1.3};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const other=p=>p===me?foe:me;
function give(p){owner=p;shot=null;charge=-1;think=0;$('meter').style.display='none';$('a').textContent=p===me?'سدّد':'اخطف'}
function reset(p){me.pos.set(0,0,2);foe.pos.set(0,0,-1);if(p===foe){foe.pos.z=1.5;me.pos.z=-1.5}give(p)}

function shoot(p,quality){
 const d=dist(p.pos,HOOP),def=other(p),press=dist(p.pos,def.pos)<1.4?(def.pos.y>.2?.45:.2):0;
 const dunk=d<1.6;
 let chance=dunk?.95:quality*(1.05-Math.max(0,d-2)*.07);chance-=press;
 const made=Math.random()<chance,target=HOOP.clone();
 if(!made){const a=Math.random()*7;target.x+=Math.cos(a)*.33;target.z+=Math.sin(a)*.33}
 shot={t:0,T:dunk?.4:.7+d*.07,from:ball.position.clone(),to:target,h:dunk?.5:1.2+d*.15,made,pts:d>THREE_R?3:2,by:p,dunk};
 owner=null;p.busy=.6;p.vy=dunk?5.5:3.5;play(p,'Shoot');tone(300,.15,'triangle',.15,600)}

function jump(p){if(p.pos.y===0){p.vy=4.2;
 if(shot&&shot.by!==p&&shot.t<.25&&dist(p.pos,shot.by.pos)<1.3&&Math.random()<.5){vel.set((Math.random()-.5)*5,2,3);shot=null;loose=.3;say('صدّة!');tone(120,.2,'square')}}}
function steal(p,odds){const o=other(p);p.busy=.3;if(owner===o&&dist(p.pos,o.pos)<1.2&&Math.random()<odds){give(p);say('خطف!');tone(500,.1,'square')}}

function move(p,x,z,dt){
 const l=Math.hypot(x,z),moving=l>.15;
 if(moving){const k=p.speed*Math.min(1,l)/l*dt;p.pos.x=THREE.MathUtils.clamp(p.pos.x+x*k,-7,7);p.pos.z=THREE.MathUtils.clamp(p.pos.z+z*k,-6.3,6.6);p.root.rotation.y=Math.atan2(x,z)}
 p.vy-=G*1.4*dt;p.pos.y=Math.max(0,p.pos.y+p.vy*dt);if(!p.pos.y)p.vy=0;
 if((p.busy-=dt)<=0)play(p,moving?(owner===p?'Dribble':'Run'):(owner===p?'Dribble':'Idle'));
 p.mixer?.update(dt)}

function ai(dt){
 const [, ,,acc,st]=STAGES[stage];think+=dt;let tx,tz;
 if(owner===foe){
  const side=Math.sin(Math.floor(clock/1.6)*2.7)*3.5,drive=think>1.2;
  tx=drive?side*.4:side;tz=drive?-4.2:-1;
  const d=dist(foe.pos,HOOP),open=dist(foe.pos,me.pos)>1.5;
  if(d<1.7||think>1&&d<6.5&&Math.random()<dt*(open?1.8:.35)||think>7)shoot(foe,acc+.15)}
 else if(owner===me){ // stay between the player and the hoop
  const gap=1.1-st*.3,v=HOOP.clone().sub(me.pos).setY(0).normalize();tx=me.pos.x+v.x*gap;tz=me.pos.z+v.z*gap;
  if(Math.random()<dt*st*.8)steal(foe,.12+st*.15);
  if(charge>.3&&dist(foe.pos,me.pos)<1.4&&Math.random()<dt*st*5)jump(foe)}
 else{const q=shot?HOOP:ball.position;tx=q.x;tz=q.z+(shot?1:0)}
 const dx=tx-foe.pos.x,dz=tz-foe.pos.z,far=Math.hypot(dx,dz)>.2;move(foe,far?dx:0,far?dz:0,dt)}

function updateBall(dt){
 if(owner){const a=owner.root.rotation.y;dribble+=dt*9;
  const up=charge>=0&&owner===me;
  ball.position.set(owner.pos.x+Math.sin(a+.7)*.45,owner.pos.y+(up?2.1:.17+Math.abs(Math.sin(dribble))*.85),owner.pos.z+Math.cos(a+.7)*.45);
  if(!up&&Math.sin(dribble)*Math.sin(dribble-dt*9)<0)tone(110,.08,'sine',.25,60)}
 else if(shot){shot.t+=dt/shot.T;const k=Math.min(1,shot.t);ball.position.lerpVectors(shot.from,shot.to,k);ball.position.y+=Math.sin(Math.PI*k)*shot.h;
  if(k===1){const o=shot;shot=null;loose=.25;
   if(o.made){s[o.by===me?0:1]+=o.pts;cheer=1.5;roar();say(o.dunk?'دانك!':o.pts===3?'ثلاثية!':'سلة!');vel.set(0,-2,.5);
    setTimeout(()=>{if(running)reset(other(o.by))},900);loose=2}
   else{tone(220,.25,'square',.15);vel.set((Math.random()-.5)*4,3,1.5+Math.random()*2)}}}
 else{loose-=dt;vel.y-=G*dt;ball.position.addScaledVector(vel,dt);
  if(ball.position.y<.17){ball.position.y=.17;if(vel.y<-1)tone(100,.1,'sine',.2,55);vel.y=-vel.y*.7;vel.x*=.85;vel.z*=.85}
  if(Math.abs(ball.position.x)>7){ball.position.x=Math.sign(ball.position.x)*7;vel.x*=-.6}
  if(ball.position.z<-6.3||ball.position.z>6.6){ball.position.z=THREE.MathUtils.clamp(ball.position.z,-6.3,6.6);vel.z*=-.6}
  if(loose<=0)for(const p of[me,foe])if(dist(p.pos,ball.position)<.7&&ball.position.y<p.pos.y+2.3){give(p);break}}
 ball.rotation.x+=dt*5}

// input
const stick={x:0,y:0},keys={},pad=$('stick'),knob=pad.firstElementChild;
const drag=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.x-65)/55,y=(e.clientY-r.y-65)/55;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;knob.style.transform=`translate(${stick.x*40}px,${stick.y*40}px)`};
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag(e)};pad.onpointermove=e=>pad.hasPointerCapture(e.pointerId)&&drag(e);
pad.onpointerup=pad.onpointercancel=()=>{stick.x=stick.y=0;knob.style.transform=''};
function press(){if(!running)return;if(owner===me){charge=0;$('meter').style.display='block'}else steal(me,.35)}
function release(){if(charge<0||owner!==me)return;const q=charge>.68&&charge<.84?.95:Math.max(.1,.65-Math.abs(charge-.76));if(q>.9)say('توقيت مثالي');charge=-1;$('meter').style.display='none';shoot(me,q)}
$('a').onpointerdown=e=>{$('a').setPointerCapture(e.pointerId);press()};$('a').onpointerup=$('a').onpointercancel=release;
$('b').onpointerdown=()=>running&&jump(me);
onkeydown=e=>{if(e.repeat)return;keys[e.code]=1;if(e.code==='Space')press();if(e.code==='KeyK'&&running)jump(me)};
onkeyup=e=>{keys[e.code]=0;if(e.code==='Space')release()};

function finish(){running=false;tone(880,1,'sawtooth',.2);
 const win=s[0]>s[1],champ=win&&stage===4;
 $('menu').style.display='';$('menu').querySelector('h1').textContent=champ?'أنت الملك!':win?'فزت!':'خسرت';
 $('info').textContent=`النتيجة ${s[0]} مقابل ${s[1]}`;
 $('go').textContent=champ?'العب من جديد':win?'المنافس التالي':'أعد المحاولة';
 if(win)stage=(stage+1)%5}
$('go').onclick=async()=>{ac??=new AudioContext();ac.resume();$('go').disabled=true;$('go').textContent='جارٍ التحميل';
 for(const p of[me,foe])p&&scene.remove(p.root);
 const [model,name,speed]=STAGES[stage];
 [me,foe]=await Promise.all([makePlayer(stage===4?'PG_3':'SG_11',0x35e06b),makePlayer(model,0xe8364f)]);
 foe.speed=speed;s=[0,0];time=90;$('foe').textContent=name;$('stage').textContent=`المرحلة ${stage+1} من 5`;
 reset(me);running=true;$('menu').style.display='none';$('go').disabled=false;say(name)};

const timer=new THREE.Clock();
R.setAnimationLoop(()=>{const dt=Math.min(.05,timer.getDelta());clock+=dt;cheer-=dt;
 if(running){
  if((time-=dt)<=0){time=0;if(!shot){if(s[0]!==s[1])finish();else if(msgT<=0)say('النقطة الذهبية')}}
  const x=stick.x+(keys.KeyD||0)-(keys.KeyA||0),z=stick.y+(keys.KeyS||0)-(keys.KeyW||0);
  move(me,x,z,dt);ai(dt);updateBall(dt);
  if(charge>=0){charge=(charge+dt*.9)%1;$('meter').firstElementChild.style.left=charge*100+'%'}
  $('s1').textContent=s[0];$('s2').textContent=s[1];$('time').textContent=`${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')}`}
 if((msgT-=dt)<=0)$('msg').textContent='';
 animCrowd(clock);
 const px=me?me.pos.x*.45:0;cam.position.set(px,6.2,10.5);cam.lookAt(px,1.4,-2.5);
 R.render(scene,cam)});
