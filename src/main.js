import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const HOOP=V(0,3.05,-12),HOOP2=V(0,3.05,12), G=9.8, THREE_R=5.8;
const STARS={rocket:{n:'الصاروخ',v:5.4,aim:0},sniper:{n:'القناص',v:4.6,aim:.12},wall:{n:'الجدار',v:4.3,aim:0},giant:{n:'العملاق',v:4.2,aim:0},king:{n:'الملك',v:5,aim:.07}};
const STAGES=[['rocket','الصاروخ',3.2,.30,.20],['sniper','القناص',3.6,.44,.35],['wall','الجدار',3.9,.48,.50],['giant','العملاق',4.3,.57,.65],['king','الملك',4.8,.68,.85]];

const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x7a3b7a,45,95);
const cam=new THREE.PerspectiveCamera(60,1,.1,100);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;
 cam.fov=Math.min(88,Math.max(52,2*Math.atan(Math.tan(.42)/cam.aspect)*180/Math.PI));cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xfff1e0,0x403070,1.8));
const sun=new THREE.DirectionalLight(0xffffff,1.8);sun.position.set(6,14,6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});scene.add(sun);

function add(geo,color,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.7}));m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m}
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}

// full court: 16 x 28 m, 64 px per metre
const floor=add(new THREE.PlaneGeometry(16,28),0xffffff);floor.rotation.x=-Math.PI/2;
floor.material.map=texture(1024,1792,c=>{
 for(let i=0;i<32;i++){c.fillStyle=i%2?'#d89a55':'#cf8f4a';c.fillRect(i*32,0,32,1792)}
 c.translate(512,896);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(-467,-851,934,1702);
 for(const d of[0,Math.PI]){c.save();c.rotate(d);c.fillStyle=d?'#1d4fc8':'#c8324f';c.fillRect(-154,-851,308,358);c.strokeRect(-154,-851,308,358);
  c.beginPath();c.arc(0,-493,115,0,7);c.stroke();c.beginPath();c.arc(0,-768,THREE_R*64,0,Math.PI);c.stroke();c.restore()}
 c.beginPath();c.moveTo(-467,0);c.lineTo(467,0);c.stroke();c.beginPath();c.arc(0,0,115,0,7);c.stroke()});
add(new THREE.PlaneGeometry(60,60),0x35267a,0,-.02,0).rotation.x=-Math.PI/2;
// sunset sky, stars, city, floodlights
const sky=add(new THREE.SphereGeometry(80,32,24),0);
sky.material=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,map:texture(1024,512,c=>{
 const g=c.createLinearGradient(0,0,0,270);[[0,'#070b2e'],[.45,'#2d2a7c'],[.72,'#a8468c'],[.9,'#ff7a4d'],[1,'#ffd27a']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,1024,512);
 c.fillStyle='#fff';for(let i=0;i<350;i++)c.fillRect(Math.random()*1024,Math.random()*150,1.5,1.5);
 for(let i=0;i<60;i++){const x=Math.random()*1024,y=190+Math.random()*55,w=50+Math.random()*90;c.fillStyle='#ffffff14';c.beginPath();c.ellipse(x,y,w,5,0,0,7);c.fill()}})});
const windows=texture(64,128,c=>{c.fillStyle='#161236';c.fillRect(0,0,64,128);for(let x=6;x<60;x+=12)for(let y=6;y<124;y+=10){c.fillStyle=Math.random()<.35?'#ffd77a':'#2a2560';c.fillRect(x,y,6,5)}});
for(let i=0;i<68;i++){const h=5+Math.random()*9,b=add(new THREE.BoxGeometry(2.5,h,2),0,(i%34-17)*2.6,h/2,(i<34?-1:1)*(27+Math.random()*8));b.material=new THREE.MeshBasicMaterial({map:windows})}
for(const x of[-10,10]){add(new THREE.CylinderGeometry(.1,.15,8),0x333355,x,4,-13);add(new THREE.BoxGeometry(2,.7,.2),0,x,8.2,-13).material=new THREE.MeshBasicMaterial({color:0xfffbe0});
 const l=new THREE.PointLight(0xfff0d0,60,30);l.position.set(x,8,-12);scene.add(l)}
// hoops
const hoops=[-1,1].map(e=>{const g=new THREE.Group();g.position.z=e*12;g.rotation.y=e>0?Math.PI:0;scene.add(g);
 add(new THREE.CylinderGeometry(.14,.14,3.4),0x222244,0,1.7,-1.2,g);add(new THREE.BoxGeometry(.2,.2,.7),0x222244,0,3.3,-.85,g);
 add(new THREE.BoxGeometry(1.8,1.1,.08),0xffffff,0,3.5,-.45,g);add(new THREE.BoxGeometry(.65,.45,.02),0xe8364f,0,3.3,-.4,g);add(new THREE.BoxGeometry(.55,.35,.02),0xffffff,0,3.3,-.385,g);
 add(new THREE.TorusGeometry(.3,.028,8,32),0xff5a1f,0,3.05,0,g).rotation.x=Math.PI/2;
 add(new THREE.CylinderGeometry(.29,.18,.45,12,4,true),0xffffff,0,2.82,0,g).material.wireframe=true;
 g.traverse(o=>{if(o.isMesh)o.material.transparent=true});return g});
// stands, and a crowd built from the player models
const ends=[-1,1].map(e=>{const g=new THREE.Group();scene.add(g);for(let r=0;r<4;r++)add(new THREE.BoxGeometry(19,.5+r*.7,1),0x1d1450,0,(.5+r*.7)/2,e*(16+r),g);return g});
for(let r=0;r<4;r++)for(const e of[-1,1])add(new THREE.BoxGeometry(1,.5+r*.7,31),0x1d1450,e*(9.5+r),(.5+r*.7)/2,0);
const fans=[],pick=a=>a[Math.random()*a.length|0],seat=new THREE.Object3D(),mat4=new THREE.Matrix4();let cheer=0,view=1,frame=0;
['PG_3','SF_23','PF_34'].forEach(async(model,n)=>{
 const g=await new GLTFLoader().loadAsync(`assets/models/players/${model}.glb`),seats=[],parts=[];g.scene.updateMatrixWorld(true);
 for(let i=n;i<156;i+=3){const zone=i%4,row=Math.floor(i/4)%4,k=Math.floor(i/16)/9-.5,y=.5+row*.7;
  seats.push(zone<2?V(k*17,y,(zone?1:-1)*(16+row)):V((zone>2?-1:1)*(9.5+row),y,k*28))}
 g.scene.traverse(o=>{if(!o.isMesh||o.material.name==='ball')return;const name=o.material.name,m=o.material.clone();if(name==='jersey'||name==='skin')m.color.set(0xffffff);
  const im=new THREE.InstancedMesh(o.geometry,m,seats.length);im.frustumCulled=false;
  seats.forEach((p,i)=>im.setColorAt(i,new THREE.Color(name==='jersey'?new THREE.Color().setHSL(Math.random(),.7,.45):name==='skin'?pick([0xf1c9a5,0xd9a066,0xa86b3c,0x6b4226]):0xffffff)));
  scene.add(im);parts.push({im,base:o.matrixWorld.clone()})});
 fans.push({seats,parts})});
function animCrowd(t){ends.forEach((g,i)=>g.visible=(i?1:-1)!==view);if(frame++%2)return;
 for(const f of fans){f.seats.forEach((p,i)=>{seat.position.copy(p);seat.position.y+=Math.max(0,Math.sin(t*(cheer>0?9:2)+i*1.7))*(cheer>0?.35:.03);
   seat.rotation.y=Math.atan2(-p.x,Math.abs(p.z)>15?-p.z:0);seat.scale.setScalar(p.z*view>15?0:.8);seat.updateMatrix();
   for(const q of f.parts)q.im.setMatrixAt(i,mat4.multiplyMatrices(seat.matrix,q.base))});
  for(const q of f.parts)q.im.instanceMatrix.needsUpdate=true}}
// ball
const ball=add(new THREE.SphereGeometry(.17,24,16),0xffffff);ball.castShadow=true;
ball.material.map=texture(256,128,c=>{c.fillStyle='#e8701a';c.fillRect(0,0,256,128);c.fillStyle='#221';for(const x of[0,64,128,192])c.fillRect(x,0,4,128);c.fillRect(0,62,256,4)});

// sound
let ac;
function tone(f,d,type='sine',v=.2,end=f){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
function roar(){if(!ac)return;const n=ac.sampleRate*1.4,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=900;g.gain.value=.5;s.connect(f).connect(g).connect(ac.destination);s.start()}

// players
const hoopOf=p=>p===foe?HOOP2:HOOP, loader=new GLTFLoader();
async function makePlayer(model,ring){
 const root=new THREE.Group(),p={root,pos:root.position,vy:0,busy:0,actions:{},cur:null,speed:4.6};
 const mark=add(new THREE.RingGeometry(.4,.52,32),ring,0,.02,0,root);mark.rotation.x=-Math.PI/2;scene.add(root);
 try{const g=await loader.loadAsync(`assets/models/stars/${model}.glb`);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true;});root.add(g.scene);
  p.mixer=new THREE.AnimationMixer(g.scene);for(const c of g.animations)p.actions[c.name]=p.mixer.clipAction(c)}
 catch(e){add(new THREE.CapsuleGeometry(.3,1.2),ring,0,.9,0,root);console.error(e)}
 return p}
// procedural run cycle, driven by distance so the feet don't slide
function legs(p,dt){const dx=p.pos.x-(p.px??p.pos.x),dz=p.pos.z-(p.pz??p.pos.z),d=Math.hypot(dx,dz);p.px=p.pos.x;p.pz=p.pos.z;
 if(d<dt*.5||d>1||p.pos.y>0||p.cur==='Shoot')return;
 p.phase=(p.phase||0)+d*2.1;const a=Math.sin(p.phase),c=Math.cos(p.phase),set=(n,v)=>{const b=p.root.getObjectByName(n);if(b)b.rotation.x=v};
 set('hipR',-a*.8-.1);set('hipL',a*.8-.1);set('kneeR',.15+Math.max(0,c)*1.4);set('kneeL',.15+Math.max(0,-c)*1.4);set('chest',.18);
 set('shoulderL',-a*.7);set('elbowL',-1.3);if(p.cur!=='Dribble'){set('shoulderR',a*.7);set('elbowR',-1.3)}}
function play(p,n){if(p.cur===n||!p.actions[n])return;p.actions[p.cur]?.fadeOut(.15);p.actions[n].reset().fadeIn(.15).play();p.cur=n}

let me,foe,owner=null,shot=null,vel=V(),stage=0,time=90,s=[0,0],running=false,online=null,conn=null,peer=null,msgId=0,sent=0,loose=0,think=0,msgT=0,clock=0,dribble=0;
const say=t=>{$('msg').textContent=t;msgT=1.3;msgId++};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const other=p=>p===me?foe:me;
function give(p){owner=p;shot=null;think=0;me.charge=foe.charge=-1}
function reset(p){me.stun=foe.stun=0;const e=p===me?1:-1;p.pos.set(0,0,e*8);other(p).pos.set(0,0,e*2);give(p)}

function shoot(p,quality){
 const d=dist(p.pos,hoopOf(p)),def=other(p),press=dist(p.pos,def.pos)<1.4?(def.pos.y>.2?.45:.2):0;
 const dunk=d<1.6;
 const fire=p.fire;p.fire=false;let chance=fire?1:(dunk?.95:quality*(1.05-Math.max(0,d-2)*.07)+(p.aim||0))-press;
 const made=Math.random()<chance,target=hoopOf(p).clone();
 if(!made){const a=Math.random()*7;target.x+=Math.cos(a)*.33;target.z+=Math.sin(a)*.33}
 shot={t:0,T:dunk?.4:.7+d*.07,from:ball.position.clone(),to:target,h:dunk?.5:1.2+d*.15,made,fire,pts:(d>THREE_R?3:2)+(fire?1:0),by:p,dunk};
 owner=null;p.busy=.6;p.vy=dunk?5.5:3.5;play(p,'Shoot');tone(300,.15,'triangle',.15,600)}

function jump(p){if(p.pos.y===0){p.vy=4.2;
 if(shot&&shot.by!==p&&shot.t<.25&&dist(p.pos,shot.by.pos)<1.3&&Math.random()<.5){vel.set((Math.random()-.5)*5,2,3);shot=null;loose=.3;say('صدّة!');tone(120,.2,'square')}}}
function steal(p,odds){const o=other(p);p.busy=.3;if(owner===o&&dist(p.pos,o.pos)<1.2&&Math.random()<odds){give(p);say('خطف!');tone(500,.1,'square')}}

function push(p){const o=other(p);if(!running||p.cd>0||p.stun>0)return;p.cd=3;p.busy=.3;
 const d=dist(p.pos,o.pos);if(d>1.5)return;const x=(o.pos.x-p.pos.x)/(d||1),z=(o.pos.z-p.pos.z)/(d||1);o.stun=.6;o.kx=x;o.kz=z;tone(90,.2,'square',.3,40);
 if(owner===o){owner=null;o.charge=-1;vel.set(x*3,2.5,z*3);loose=.35;p.energy=Math.min(100,(p.energy||0)+20);say('دفعة قوية!')}}
function ignite(p){if(running&&p.energy>=100&&!p.fire){p.fire=true;p.energy=0;say('كرة نارية!');roar()}}
const sparks=Array.from({length:24},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),new THREE.MeshBasicMaterial({color:0xff7a00,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);return m});let spark=0;
function flames(on,dt){if(on){const m=sparks[spark=(spark+1)%24];m.visible=true;m.position.copy(ball.position);m.life=1;m.material.color.setHSL(Math.random()*.12,1,.5)}
 for(const m of sparks)if(m.visible){m.life-=dt*3;m.position.y+=dt*.6;m.scale.setScalar(Math.max(.01,m.life)*1.4);m.material.opacity=m.life;m.visible=m.life>0}}
function move(p,x,z,dt){p.cd-=dt;p.energy=Math.min(100,(p.energy||0)+dt*4);if((p.stun-=dt)>0){x=p.kx;z=p.kz}
 const l=Math.hypot(x,z),moving=l>.15;
 if(moving){const k=p.speed*Math.min(1,l)/l*dt;p.pos.x=THREE.MathUtils.clamp(p.pos.x+x*k,-7,7);p.pos.z=THREE.MathUtils.clamp(p.pos.z+z*k,-13,13);p.root.rotation.y=Math.atan2(x,z)}
 p.vy-=G*1.4*dt;p.pos.y=Math.max(0,p.pos.y+p.vy*dt);if(!p.pos.y)p.vy=0;
 if((p.busy-=dt)<=0)play(p,moving?(owner===p?'Dribble':'Run'):(owner===p?'Dribble':'Idle'));
 p.mixer?.update(dt);legs(p,dt)}

function ai(dt){
 const [, ,,acc,st]=STAGES[stage];think+=dt;let tx,tz;ignite(foe);
 if(owner===foe){
  const side=Math.sin(Math.floor(clock/1.6)*2.7)*3.5,drive=think>1.2;
  tx=drive?side*.4:side;tz=drive?10.3:6;
  const d=dist(foe.pos,HOOP2),open=dist(foe.pos,me.pos)>1.5;
  if(d<1.7||think>1&&d<6.5&&Math.random()<dt*(open?1.8:.35)||think>7&&d<8)shoot(foe,acc+.15)}
 else if(owner===me){ // stay between the player and the hoop
  const gap=1.1-st*.3,v=HOOP.clone().sub(me.pos).setY(0).normalize();tx=me.pos.x+v.x*gap;tz=me.pos.z+v.z*gap;
  if(Math.random()<dt*st*.8)steal(foe,.12+st*.15);if(dist(foe.pos,me.pos)<1.3&&Math.random()<dt*st*.5)push(foe);
  if(me.charge>.3&&dist(foe.pos,me.pos)<1.4&&Math.random()<dt*st*5)jump(foe)}
 else{const q=shot?hoopOf(shot.by):ball.position;tx=q.x;tz=q.z*(shot?.9:1)}
 const dx=tx-foe.pos.x,dz=tz-foe.pos.z,far=Math.hypot(dx,dz)>.2;move(foe,far?dx:0,far?dz:0,dt)}

function collide(){const d=dist(me.pos,foe.pos);if(d>=.8||Math.abs(me.pos.y-foe.pos.y)>1)return;
 const k=(.8-d)/2/(d||1),x=(me.pos.x-foe.pos.x||.01)*k,z=(me.pos.z-foe.pos.z)*k;me.pos.x+=x;me.pos.z+=z;foe.pos.x-=x;foe.pos.z-=z}
function updateBall(dt){
 if(owner){const a=owner.root.rotation.y;dribble+=dt*9;
  const up=owner.charge>=0;
  ball.position.set(owner.pos.x+Math.sin(a+.7)*.45,owner.pos.y+(up?2.1:.17+Math.abs(Math.sin(dribble))*.85),owner.pos.z+Math.cos(a+.7)*.45);
  if(!up&&Math.sin(dribble)*Math.sin(dribble-dt*9)<0)tone(110,.08,'sine',.25,60)}
 else if(shot){shot.t+=dt/shot.T;const k=Math.min(1,shot.t);ball.position.lerpVectors(shot.from,shot.to,k);ball.position.y+=Math.sin(Math.PI*k)*shot.h;
  if(k===1){const o=shot;shot=null;loose=.25;
   if(o.made){s[o.by===me?0:1]+=o.pts;cheer=1.5;roar();o.by.energy=Math.min(100,o.by.energy+(o.fire?0:35));say(o.dunk?'دانك!':o.pts===3?'ثلاثية!':'سلة!');vel.set(0,-2,.5);
    setTimeout(()=>{if(running)reset(other(o.by))},900);loose=2}
   else{tone(220,.25,'square',.15);vel.set((Math.random()-.5)*4,3,1.5+Math.random()*2)}}}
 else{loose-=dt;vel.y-=G*dt;ball.position.addScaledVector(vel,dt);
  if(ball.position.y<.17){ball.position.y=.17;if(vel.y<-1)tone(100,.1,'sine',.2,55);vel.y=-vel.y*.7;vel.x*=.85;vel.z*=.85}
  if(Math.abs(ball.position.x)<.95&&Math.abs(Math.abs(ball.position.z)-12.45)<.2&&ball.position.y>2.9&&ball.position.y<4.1&&ball.position.z*vel.z>0){vel.z*=-.65;tone(180,.1,'square',.12)}
  if(Math.abs(ball.position.x)>7){ball.position.x=Math.sign(ball.position.x)*7;vel.x*=-.6}
  if(Math.abs(ball.position.z)>13){ball.position.z=Math.sign(ball.position.z)*13;vel.z*=-.6}
  if(loose<=0)for(const p of[me,foe])if(dist(p.pos,ball.position)<.7&&ball.position.y<p.pos.y+2.3){give(p);break}}
 ball.rotation.x+=dt*5}

// input
const stick={x:0,y:0},keys={},pad=$('stick'),knob=pad.firstElementChild;
const drag=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.x-65)/55,y=(e.clientY-r.y-65)/55;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;knob.style.transform=`translate(${stick.x*40}px,${stick.y*40}px)`};
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag(e)};pad.onpointermove=e=>pad.hasPointerCapture(e.pointerId)&&drag(e);
pad.onpointerup=pad.onpointercancel=()=>{stick.x=stick.y=0;knob.style.transform=''};
function press(p){if(!running)return;if(owner===p)p.charge=0;else steal(p,.35)}
function release(p){const c=p?.charge;if(!(c>=0)||owner!==p)return;const q=c>.68&&c<.84?.95:Math.max(.1,.65-Math.abs(c-.76));if(q>.9)say('توقيت مثالي');p.charge=-1;shoot(p,q)}
const guest=()=>online==='guest';
function act(k){if(guest())return conn?.send({k});if(!me)return;if(k==='p')press(me);if(k==='r')release(me);if(k==='j'&&running)jump(me);if(k==='u')push(me);if(k==='f')ignite(me)}
$('a').onpointerdown=e=>{$('a').setPointerCapture(e.pointerId);act('p')};$('a').onpointerup=$('a').onpointercancel=()=>act('r');
$('b').onpointerdown=()=>act('j');$('c').onpointerdown=()=>act('u');$('d').onpointerdown=()=>act('f');
onkeydown=e=>{if(e.repeat||e.target.tagName==='INPUT')return;keys[e.code]=1;if(e.code==='Space')act('p');if(e.code==='KeyK')act('j');if(e.code==='KeyL')act('u');if(e.code==='KeyF')act('f')};
onkeyup=e=>{keys[e.code]=0;if(e.code==='Space')act('r')};
const input=()=>({x:stick.x+(keys.KeyD||0)-(keys.KeyA||0),z:stick.y+(keys.KeyS||0)-(keys.KeyW||0)});
let remote={x:0,z:0};

function menu(title,text,button){running=false;$('menu').style.display='';$('menu').querySelector('h1').textContent=title;$('info').textContent=text;$('go').textContent=button;$('go').disabled=false}
function result(a,b){const champ=!online&&a>b&&stage===4;menu(champ?'أنت الملك!':a>b?'فزت!':'خسرت',`النتيجة ${a} مقابل ${b}`,online?'مباراة جديدة':champ?'العب من جديد':a>b?'المنافس التالي':'أعد المحاولة')}
function finish(){tone(880,1,'sawtooth',.2);result(s[0],s[1]);send();if(!online&&s[0]>s[1])stage=(stage+1)%5}

async function load(model,name,speed,label,a=$('star').value){$('go').disabled=true;$('go').textContent='جارٍ التحميل';
 for(const p of[me,foe])p&&scene.remove(p.root);
 [me,foe]=await Promise.all([makePlayer(a,0x35e06b),makePlayer(model,0xe8364f)]);
 foe.speed=speed;me.speed=STARS[a].v;me.aim=STARS[a].aim;me.energy=foe.energy=0;s=[0,0];time=90;$('foe').textContent=name;$('stage').textContent=label;reset(me);running=true;$('menu').style.display='none';say(name)}
let pals=['king','giant'];
async function startOnline(){const[a,b]=pals;conn.send({k:'new',a,b});await load(b,'صديقك',STARS[b].v,'لعب مع صديق',a);foe.aim=STARS[b].aim}
function audio(){ac??=new AudioContext();ac.resume()}
$('go').onclick=()=>{audio();if(guest())return;if(online==='host')return startOnline();
 const [model,name,speed]=STAGES[stage];load(model,name,speed,`المرحلة ${stage+1} من 5`)};

// online: the host runs the match, the guest sends buttons and draws snapshots
const pack=p=>[p.pos.x,p.pos.y,p.pos.z,p.root.rotation.y,p.cur,p.charge];
function send(){if(online==='host'&&conn?.open&&me)conn.send({k:'s',me:pack(me),foe:pack(foe),ball:ball.position.toArray(),s,time,running,msg:$('msg').textContent,msgId,cheer,has:owner===foe,en:foe.energy,fire:!!(shot?.fire||owner?.fire)})}
let hot=false,snap=null,seen=0,mine=false;
function apply(d){
 if(d.running){running=true;$('menu').style.display='none'}
 if(d.msgId!==seen){seen=d.msgId;$('msg').textContent=d.msg;msgT=1.3;if(d.cheer>1){cheer=d.cheer;roar()}else tone(400,.1)}
 if(!d.running&&running)result(d.s[1],d.s[0]),$('go').disabled=true,$('go').textContent='بانتظار صديقك';
 snap=d;s=[d.s[1],d.s[0]];time=d.time;mine=d.has;hot=d.fire;foe.energy=d.en}
function follow(p,a,dt){const k=Math.min(1,dt*15);p.pos.x+=(a[0]-p.pos.x)*k;p.pos.y=a[1];p.pos.z+=(a[2]-p.pos.z)*k;p.root.rotation.y=a[3];p.charge=a[5];if(a[4])play(p,a[4]);p.mixer?.update(dt);legs(p,dt)}
function drop(){if(!online)return;online=conn=null;peer?.destroy();menu('انقطع الاتصال','يمكنك اللعب وحدك أو إنشاء غرفة جديدة.','ابدأ اللعب')}
function link(c,role){conn=c;online=role;c.on('close',drop);c.on('error',drop);
 c.on('open',()=>{if(role==='guest')c.send({k:'who',m:$('star').value})});
 c.on('data',async d=>{if(role==='guest'){if(d.k==='new'){running=false;snap=null;await load(d.b,'صديقك',4.6,'لعب مع صديق',d.a);running=false}else if(me&&foe)apply(d)}
  else if(d.k==='who'){if(STARS[d.m]){pals=[$('star').value,d.m];startOnline()}}else if(d.k==='m')remote=d;else if(foe){if(d.k==='p')press(foe);if(d.k==='r')release(foe);if(d.k==='j'&&running)jump(foe);if(d.k==='u')push(foe);if(d.k==='f')ignite(foe)}})}
function room(id){peer?.destroy();peer=new Peer(id);peer.on('error',()=>$('code').textContent='تعذر الاتصال، تحقق من الرقم وحاول مجدداً');return peer}
$('host').onclick=()=>{audio();const n=1000+Math.random()*9000|0;room('street-hoops-'+n).on('connection',c=>link(c,'host'));$('code').textContent=`رقم غرفتك: ${n} — أرسله لصديقك وانتظر`};
$('join').onclick=()=>{audio();const n=$('room').value.trim();if(!n)return;$('code').textContent='جارٍ الاتصال';const p=room();p.on('open',()=>link(p.connect('street-hoops-'+n),'guest'))};

const timer=new THREE.Clock(),look=V(0,1.4,2);let slow=0;
function quality(raw){slow=running&&raw>1/32?slow+raw:Math.max(0,slow-raw);if(slow>3){slow=-1e9;R.setPixelRatio(1);sun.castShadow=false;resize()}}
R.setAnimationLoop(()=>{const raw=timer.getDelta(),dt=Math.min(.05,raw);quality(raw);clock+=dt;cheer-=dt;
 if(guest()){if(snap&&me&&foe){follow(me,snap.me,dt);follow(foe,snap.foe,dt);ball.position.lerp(V(...snap.ball),Math.min(1,dt*18));
   if((sent+=dt)>.05){sent=0;const i=input();conn?.send({k:'m',x:-i.x,z:-i.z})}}}
 else if(running){
  if((time-=dt)<=0){time=0;if(!shot){if(s[0]!==s[1])finish();else if(msgT<=0)say('النقطة الذهبية')}}
  if(running){const i=input();move(me,i.x,i.z,dt);if(online)move(foe,remote.x,remote.z,dt);else ai(dt);collide();updateBall(dt);
   for(const p of[me,foe])if(p.charge>=0)p.charge=(p.charge+dt*.9)%1;
   if((sent+=dt)>.05){sent=0;send()}}}
 const self=guest()?foe:me,has=guest()?mine:owner===me;
 $('a').textContent=has?'سدّد':'اخطف';flames(running&&(guest()?hot:!!(shot?.fire||owner?.fire)),dt);$('d').style.opacity=self?.energy>=100?1:.4;$('d').textContent=self?.energy>=100?'🔥':Math.floor(self?.energy||0)+'%';$('meter').style.display=self?.charge>=0?'block':'none';
 if(self?.charge>=0)$('meter').firstElementChild.style.left=self.charge*100+'%';
 if(running){$('s1').textContent=s[0];$('s2').textContent=s[1];$('time').textContent=`${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')}`}
 if((msgT-=dt)<=0)$('msg').textContent='';
 animCrowd(clock);
 view=guest()?-1:1;const px=self?self.pos.x*.6:0,pz=self?self.pos.z:6;const k=1-Math.exp(-dt*5);cam.position.lerp(V(px,5.4,pz+view*8),k);look.lerp(V(px,1.4,pz-view*4),k);cam.lookAt(look);
 hoops.forEach((g,i)=>{const near=(i?1:-1)===view&&cam.position.z*view>10;g.traverse(o=>{if(o.isMesh)o.material.opacity=near?.25:1})});
 R.render(scene,cam)});
