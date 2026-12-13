(function(){
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const wrapA=a=>{a%=TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;return a;};
const stage=$('#stage');
if(typeof THREE==='undefined'){$('#loading').textContent='The 3D library could not load. Check your connection and reload.';return;}
const coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
if(coarse)document.body.classList.add('touch');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!coarse,powerPreference:'high-performance'});}
catch(e){$('#loading').textContent='This game needs WebGL, which is turned off in this browser.';return;}
stage.appendChild(renderer.domElement);

const FOG=0xa9cbe8,BX=15,BZ=66;           // fog colour, player bounds (half-width, half-length)
const scene=new THREE.Scene();scene.background=new THREE.Color(FOG);scene.fog=new THREE.Fog(FOG,30,170);
const camera=new THREE.PerspectiveCamera(72,1,.05,300);camera.rotation.order='YXZ';scene.add(camera);
scene.add(new THREE.HemisphereLight(0xdbe9f7,0x6a6f66,1.0));
const dl=new THREE.DirectionalLight(0xfff3dc,.85);dl.position.set(-20,40,10);scene.add(dl);
const gunLight=new THREE.PointLight(0xffffff,.35,3);gunLight.position.set(0,.2,-.2);camera.add(gunLight);
const flashLight=new THREE.PointLight(0xffa04a,0,14);flashLight.position.set(0,0,-1.2);camera.add(flashLight);

function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c,rx,ry){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}
function noise(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a*1.4+')';g.fillRect(Math.random()*w,Math.random()*h,2,2);}}

/* ---------- ground ---------- */
{const c=mkCanvas(128,256),g=c.getContext('2d');g.fillStyle='#3a3d3f';g.fillRect(0,0,128,256);noise(g,128,256,2600,.05);
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;for(let i=0;i<7;i++){g.beginPath();let x=Math.random()*128,y=Math.random()*256;g.moveTo(x,y);for(let k=0;k<5;k++){x+=rand(-14,14);y+=rand(6,20);g.lineTo(x,y);}g.stroke();}
 g.fillStyle='rgba(230,190,60,.8)';g.fillRect(60,0,3,100);g.fillRect(66,0,3,100);g.fillStyle='rgba(230,230,225,.55)';g.fillRect(7,0,3,256);g.fillRect(118,0,3,256);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(20,150),new THREE.MeshLambertMaterial({map:tex(c,1,10)}));road.rotation.x=-Math.PI/2;scene.add(road);}
{const c=mkCanvas(64,64),g=c.getContext('2d');g.fillStyle='#8d908b';g.fillRect(0,0,64,64);noise(g,64,64,500,.07);g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(0,0,64,64);
 const t=tex(c,3,25),m=new THREE.MeshLambertMaterial({map:t});
 for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(6,.16,150),m);w.position.set(s*13,.08,0);scene.add(w);}}
const farGround=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshLambertMaterial({color:0x3b3e3c}));farGround.rotation.x=-Math.PI/2;farGround.position.y=-.03;scene.add(farGround);

/* ---------- buildings ---------- */
const WALL=['#6b7378','#7a736b','#5f6a6d','#84807a','#686560'];
const bMats=WALL.map(w=>{const c=mkCanvas(64,64),g=c.getContext('2d');g.fillStyle=w;g.fillRect(0,0,64,64);noise(g,64,64,260,.06);
 g.fillStyle='#232a2f';g.fillRect(14,12,36,34);g.fillStyle='rgba(150,170,180,.22)';g.fillRect(14,12,36,10);
 if(Math.random()<.5){g.strokeStyle='rgba(200,210,210,.5)';g.beginPath();g.moveTo(14,12);g.lineTo(50,46);g.stroke();}
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,56,64,8);return new THREE.MeshLambertMaterial({map:tex(c)});});
const roofMat=new THREE.MeshLambertMaterial({color:0x4a4d4d});
const blockers=[],cols=[];             // meshes bullets stop on, circle colliders {x,z,r}
function bGeo(w,h,d){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,bw=Math.max(1,Math.round(w/4)),bd=Math.max(1,Math.round(d/4)),fl=Math.max(1,Math.round(h/4));
 for(let k=0;k<24;k++){const f=k>>2;if(f>=2&&f<4)continue;uv.setXY(k,uv.getX(k)*(f<2?bd:bw),uv.getY(k)*fl);}return g;}
for(const s of[-1,1])for(let z=-72;z<=72;z+=18){
 const w=rand(12,16),h=rand(14,34),d=16,sd=pick(bMats),m=new THREE.Mesh(bGeo(w,h,d),[sd,sd,roofMat,roofMat,sd,sd]);
 m.position.set(s*(16.2+w/2),h/2,z);scene.add(m);blockers.push(m);}
{const container=(x,y,z,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(12,2.6,2.6),new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);scene.add(m);blockers.push(m);};
 for(const z of[-71,71]){for(const x of[-9,3])container(x,1.3,z,pick([0x8a3b2f,0x2f4f6a,0x6b6a3a]));container(-3,3.9,z,0x56594f);container(9,3.9,z,0x8a3b2f);}}

/* ---------- cars, barrels, lamps, trees ---------- */
const CAR_COL=[0xa3262a,0xd9a21b,0x6f7778,0x2a3a55,0xc9c9c2,0x3c5a3c];
function buildCar(col){
 const g=new THREE.Group(),paint=new THREE.MeshLambertMaterial({color:col}),glass=new THREE.MeshLambertMaterial({color:0x1d2a33}),tire=new THREE.MeshLambertMaterial({color:0x151617});
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.9,.7,4.3),paint);body.position.y=.65;
 const cab=new THREE.Mesh(new THREE.BoxGeometry(1.7,.6,2.3),glass);cab.position.set(0,1.28,-.2);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.74,.07,2.4),paint);roof.position.set(0,1.6,-.2);
 g.add(body,cab,roof);
 for(const sx of[-1,1])for(const sz of[-1.4,1.4]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.26,10),tire);w.rotation.z=Math.PI/2;w.position.set(sx*.95,.36,sz);g.add(w);}
 g.userData.hit=[body,cab,roof];return g;}
function addCar(x,z,yaw){
 const c=buildCar(pick(CAR_COL));c.position.set(x,0,z);c.rotation.y=yaw;scene.add(c);blockers.push(...c.userData.hit);
 const fx=Math.sin(yaw),fz=Math.cos(yaw);for(const o of[-1.4,0,1.4])cols.push({x:x+fx*o,z:z+fz*o,r:1.15});}
const carSpots=[[-5,-52],[4,-44],[-6,-30],[6,-18],[-4,-8],[7,6],[-7,14],[3,26],[-5,36],[6,48],[-3,58],[11.5,-36],[-11.5,-14],[11.5,20],[-11.5,40],[10,60]];
carSpots.forEach(([x,z],i)=>{if(Math.hypot(x,z-40)<8&&i>0)return;addCar(x,z,Math.abs(x)>10?Math.PI/2+rand(-.2,.2):rand(-.5,.5)+(Math.random()<.5?0:Math.PI));});
{const bm=new THREE.MeshLambertMaterial({color:0x7a4a2a}),bg=new THREE.CylinderGeometry(.35,.35,.9,10);
 for(let i=0;i<10;i++){const x=rand(-8,8),z=rand(-60,60);if(Math.hypot(x,z-40)<7)continue;const m=new THREE.Mesh(bg,bm);m.position.set(x,.45,z);scene.add(m);blockers.push(m);cols.push({x,z,r:.42});}}
{const pm=new THREE.MeshLambertMaterial({color:0x2d3030});
 for(const s of[-1,1])for(let z=-60;z<=60;z+=24){const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,7,6),pm),a=new THREE.Mesh(new THREE.BoxGeometry(1.6,.1,.1),pm);
  p.position.set(s*10.8,3.5,z);a.position.set(s*10.0,7,z);scene.add(p,a);cols.push({x:s*10.8,z,r:.25});}
 const tm=new THREE.MeshLambertMaterial({color:0x3b3128});
 for(const[x,z]of[[-13,-50],[13,-22],[-13,8],[13,34],[-13,52],[13,-60]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.14,.28,4.4,6),tm);t.position.set(x,2.2,z);scene.add(t);
  for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.08,2.4,5),tm);b.position.set(x+Math.cos(k*2.1)*.7,4.4,z+Math.sin(k*2.1)*.7);b.rotation.set(Math.sin(k*2.1)*.8,0,-Math.cos(k*2.1)*.8);scene.add(b);}
  cols.push({x,z,r:.35});}}

const Q={high:true};
function resize(){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function applyQuality(){renderer.setPixelRatio(Q.high?Math.min(window.devicePixelRatio||1,coarse?1.5:2):.75);resize();}
/* ---------- audio ---------- */
let actx=null,soundOn=true,noiseBuf=null;
function initAudio(){
 if(actx||!(window.AudioContext||window.webkitAudioContext))return;
 try{actx=new(window.AudioContext||window.webkitAudioContext)();
  noiseBuf=actx.createBuffer(1,actx.sampleRate*.5,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){actx=null;}}
function noiseHit(freq,q,vol,dur,type,delay){
 if(!actx||!soundOn)return;const t=actx.currentTime+(delay||0),s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
 s.buffer=noiseBuf;f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(actx.destination);s.start(t);s.stop(t+dur+.02);}
function tone(f0,f1,vol,dur,type,delay){
 if(!actx||!soundOn)return;const t=actx.currentTime+(delay||0),o=actx.createOscillator(),g=actx.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.02);}
const sfxShot=()=>{noiseHit(1800,.6,.5,.12);tone(150,40,.5,.1,'triangle');};
const sfxEmpty=()=>noiseHit(3000,2,.25,.04,'highpass');
const sfxReload=(late)=>{noiseHit(2500,2,.3,.05,'highpass',late?1.45:0);tone(300,200,.15,.05,'square',late?1.45:0);};
const sfxHurt=()=>{tone(110,38,.6,.22,'sine');noiseHit(300,1,.3,.12,'lowpass');};
const sfxPick=()=>{tone(600,900,.2,.12,'sine');};
function sfxGroan(vol){if(!actx||!soundOn)return;const t=actx.currentTime,o=actx.createOscillator(),f=actx.createBiquadFilter(),g=actx.createGain(),b=rand(55,95);
 o.type='sawtooth';o.frequency.setValueAtTime(b*1.3,t);o.frequency.linearRampToValueAtTime(b*.7,t+.9);f.type='lowpass';f.frequency.value=380;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.2);g.gain.linearRampToValueAtTime(0,t+.95);o.connect(f);f.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+1);}

/* ---------- state ---------- */
const P={x:0,z:40,yaw:0,pitch:0,vx:0,vz:0,hp:100,hurt:0,score:0,kills:0,bob:0,moving:0};
const W={mag:30,res:90,reloading:false,rt:0,cool:0,kick:0,flash:0,heat:0};
let mode='boot',time=0,shake=0,aliveN=0;

/* ---------- gun viewmodel ---------- */
const gun=new THREE.Group();camera.add(gun);gun.position.set(.2,-.24,-.42);gun.rotation.y=.04;
const dark=new THREE.MeshLambertMaterial({color:0x23262a}),mid=new THREE.MeshLambertMaterial({color:0x3a3f45}),red=new THREE.MeshLambertMaterial({color:0x9a1f1a}),sleeve=new THREE.MeshLambertMaterial({color:0x4c5240}),glove=new THREE.MeshLambertMaterial({color:0x1b1d1e});
function gpart(w,h,d,m,x,y,z,rx){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;gun.add(o);return o;}
gpart(.085,.11,.62,mid,0,0,-.1);gpart(.07,.07,.4,dark,0,.01,-.62);gpart(.03,.03,.3,dark,0,.01,-.95);
gpart(.05,.03,.62,dark,0,.07,-.14);for(let i=0;i<7;i++)gpart(.055,.016,.03,mid,0,.092,-.36+i*.07);
gpart(.06,.1,.28,dark,0,-.02,.32);gpart(.07,.2,.1,dark,0,-.14,-.02,.2);gpart(.03,.05,.12,red,.047,.0,-.06);
gpart(.04,.05,.03,dark,0,.1,-.94);gpart(.012,.035,.012,dark,0,.12,-.98);
gpart(.07,.16,.1,sleeve,-.02,-.19,.16,-.5);gpart(.08,.07,.18,glove,-.02,-.1,-.5);gpart(.08,.06,.1,glove,0,-.1,-.08);
const tip=new THREE.Object3D();tip.position.set(0,.01,-1.0);gun.add(tip);
const flashTex=(()=>{const c=mkCanvas(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,250,200,1)');gr.addColorStop(.35,'rgba(255,170,60,.85)');gr.addColorStop(1,'rgba(255,100,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const flashMesh=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:flashTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
flashMesh.position.set(0,.01,-1.08);flashMesh.visible=false;gun.add(flashMesh);gun.visible=false;

/* ---------- particles and tracers ---------- */
const NP=220,pPos=new Float32Array(NP*3),pCol=new Float32Array(NP*3),pVel=new Float32Array(NP*3),pLife=new Float32Array(NP);let pHead=0;
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);
for(let i=0;i<NP;i++)pPos[i*3+1]=-100;
function emit(p,col,n,sp,up){const c=new THREE.Color(col);for(let k=0;k<n;k++){const i=pHead++%NP;pPos.set([p.x,p.y,p.z],i*3);pVel.set([rand(-1,1)*sp,rand(0,1)*sp+up,rand(-1,1)*sp],i*3);pCol.set([c.r,c.g,c.b],i*3);pLife[i]=rand(.3,.7);}}
function updateParticles(dt){for(let i=0;i<NP;i++){if(pLife[i]<=0){pPos[i*3+1]=-100;continue;}pLife[i]-=dt;pVel[i*3+1]-=9*dt;pPos[i*3]+=pVel[i*3]*dt;pPos[i*3+1]+=pVel[i*3+1]*dt;pPos[i*3+2]+=pVel[i*3+2]*dt;if(pPos[i*3+1]<.02){pPos[i*3+1]=.02;pVel[i*3+1]=0;pVel[i*3]*=.5;pVel[i*3+2]*=.5;}}pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;}
const tracers=[];for(let i=0;i<16;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffe9a8,transparent:true,opacity:0,fog:false}));l.frustumCulled=false;scene.add(l);tracers.push({l,life:0});}
let tIdx=0;
function tracer(a,b){const t=tracers[tIdx++%tracers.length],p=t.l.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;t.life=.07;t.l.material.opacity=.8;}

/* ---------- enemy soldiers ---------- */
const TYPES={
 grunt:{hp:100,sp:[2.2,3],dmg:8,scale:1,skin:0xd2a37c,suit:0x5b6b3d,pts:100,rate:[.8,1.4],range:[12,24],acc:.5},
 sniper:{hp:60,sp:[1.5,2],dmg:20,scale:1,skin:0xc59a74,suit:0x39434c,pts:200,rate:[2.2,3.2],range:[30,46],acc:.65},
 heavy:{hp:260,sp:[1.6,2.1],dmg:6,scale:1.2,skin:0xb98b66,suit:0x6a3b30,pts:350,rate:[.35,.6],range:[8,16],acc:.35}};
const PANTS=[0x2b2f36,0x3a3426,0x262b30];
const gcache=new Map();function BG(w,h,d){const k=w+'|'+h+'|'+d;if(!gcache.has(k))gcache.set(k,new THREE.BoxGeometry(w,h,d));return gcache.get(k);}
const gunMat=new THREE.MeshLambertMaterial({color:0x1d1f22});
const blobMat=new THREE.MeshBasicMaterial({map:(()=>{const c=mkCanvas(32,32),g=c.getContext('2d'),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})(),transparent:true,depthWrite:false});
const blobGeo=new THREE.PlaneGeometry(1.4,1.4);
const zombies=[];let zMeshes=[],zDirty=true;
function rebuildTargets(){zMeshes=[];for(const z of zombies)if(!z.dead)zMeshes.push(...z.parts);zDirty=false;}
function buildZombie(key){
 const t=TYPES[key],root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const skin=new THREE.MeshLambertMaterial({color:t.skin}),suit=new THREE.MeshLambertMaterial({color:t.suit}),pants=new THREE.MeshLambertMaterial({color:pick(PANTS)}),vest=new THREE.MeshLambertMaterial({color:0x2c3128});
 const parts=[],box=(p,w,h,d,m,x,y,z,head)=>{const me=new THREE.Mesh(BG(w,h,d),m);me.position.set(x,y,z);p.add(me);parts.push(me);if(head)me.userData.head=true;return me;};
 box(body,.5,.7,.28,suit,0,1.2,0);box(body,.52,.4,.3,vest,0,1.28,0);
 box(body,.26,.28,.26,skin,0,1.72,.02,true);box(body,.32,.14,.32,vest,0,1.88,.02,true);
 const mk=(x,y,m,w,h,yy)=>{const g=new THREE.Group();g.position.set(x,y,0);box(g,w,h,w,m,0,yy,0);body.add(g);return g;};
 const legL=mk(-.13,.85,pants,.2,.85,-.42),legR=mk(.13,.85,pants,.2,.85,-.42),armL=mk(-.34,1.5,suit,.14,.62,-.3),armR=mk(.34,1.5,suit,.14,.62,-.3);
 armL.rotation.x=-1.25;armR.rotation.x=-1.4;armL.rotation.z=.25;armR.rotation.z=-.15;
 const rifle=new THREE.Mesh(BG(.08,.11,.75),gunMat);rifle.position.set(.08,1.34,.42);body.add(rifle);
 const blob=new THREE.Mesh(blobGeo,blobMat);blob.rotation.x=-Math.PI/2;blob.position.y=.03;root.add(blob);
 root.scale.setScalar(t.scale);
 const z={root,body,legL,legR,armL,armR,parts,mats:[skin,suit,pants,vest],t,key,hp:t.hp,speed:rand(t.sp[0],t.sp[1]),dead:false,dt:0,flash:0,stun:0,phase:rand(0,6),x:0,z:0,r:.5*t.scale,
  fireT:rand(.8,2),strafe:Math.random()<.5?-1:1,strafeT:rand(.5,2),recoil:0,moving:0};
 parts.forEach(m=>{m.userData.z=z;});return z;}
function spawnZombie(key,at){
 const z=buildZombie(key);let x,zz;
 if(at){x=at[0];zz=at[1];}
 else for(let i=0;i<20;i++){x=rand(-13,13);zz=rand(-64,64);if(Math.hypot(x-P.x,zz-P.z)>30)break;}
 z.x=x;z.z=zz;z.root.position.set(x,0,zz);z.root.rotation.y=Math.atan2(P.x-x,P.z-zz);scene.add(z.root);zombies.push(z);zDirty=true;return z;}
function removeZombie(z){scene.remove(z.root);z.mats.forEach(m=>m.dispose());zombies.splice(zombies.indexOf(z),1);}
function pushOut(o,r){for(const c of cols){const dx=o.x-c.x,dz=o.z-c.z,m=r+c.r,d2=dx*dx+dz*dz;if(d2<m*m&&d2>1e-8){const d=Math.sqrt(d2);o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);}}}
function hurtPlayer(d,fromX,fromZ){if(P.hp<=0)return;P.hp=Math.max(0,P.hp-d);P.hurt=1;shake=Math.min(1,shake+.5);sfxHurt();showDir(fromX,fromZ);if(P.hp<=0)gameOver();}
const rce=new THREE.Raycaster(),eo=new THREE.Vector3(),et=new THREE.Vector3(),ed=new THREE.Vector3();
function enemyShoot(z,d){
 const yaw=z.root.rotation.y,fx=Math.sin(yaw),fz=Math.cos(yaw),sc=z.t.scale;
 eo.set(z.x+fx*.9*sc,1.35*sc,z.z+fz*.9*sc);et.set(P.x,1.45,P.z);ed.subVectors(et,eo);const dist=ed.length();ed.normalize();
 rce.set(eo,ed);rce.far=dist;
 const wall=rce.intersectObjects(blockers,false);if(wall.length&&wall[0].distance<dist-.6)return false;
 z.recoil=1;emit(eo,0xffd27a,3,1,.4);noiseHit(1300,.6,clamp(.28-d*.006,.04,.28),.09);
 const chance=z.t.acc*clamp(1.25-d/60,.35,1)*(P.moving>.5?.72:1);
 if(Math.random()<chance){tracer(eo,et);hurtPlayer(z.t.dmg,z.x,z.z);}
 else{et.x+=rand(-1.2,1.2);et.y+=rand(-.8,.8);et.z+=rand(-1.2,1.2);tracer(eo,et);}
 return true;}
function updateZombies(dt){
 aliveN=0;
 for(const z of zombies.slice()){
  if(z.dead){z.dt+=dt;const k=Math.min(1,z.dt/.6);z.body.rotation.x=-k*1.45;z.body.position.y=.14*k;if(z.dt>5)z.root.position.y-=dt*.4;if(z.dt>8)removeZombie(z);continue;}
  aliveN++;
  const dx=P.x-z.x,dz=P.z-z.z,d=Math.hypot(dx,dz)||.001;
  z.stun=Math.max(0,z.stun-dt);z.flash=Math.max(0,z.flash-dt);z.recoil=Math.max(0,z.recoil-dt*8);
  let moving=0;
  if(mode==='play'){
   const r0=z.t.range[0],r1=z.t.range[1];z.strafeT-=dt;if(z.strafeT<=0){z.strafeT=rand(1,2.6);z.strafe=Math.random()<.5?-1:1;}
   let mx=0,mz=0;
   if(d>r1){mx=dx/d;mz=dz/d;}else if(d<r0){mx=-dx/d*.8;mz=-dz/d*.8;}
   if(d<r1+6){mx+=-dz/d*z.strafe*.7;mz+=dx/d*z.strafe*.7;}
   const l=Math.hypot(mx,mz);if(l>.01){const st=z.speed*dt*(z.stun>0?.3:1);z.x+=mx/l*st;z.z+=mz/l*st;moving=1;}
   z.fireT-=dt;if(z.fireT<=0&&d<r1+14){if(enemyShoot(z,d))z.fireT=rand(z.t.rate[0],z.t.rate[1]);else z.fireT=.4;}}
  if(mode==='play'||mode==='menu'){for(const o of zombies){if(o===z||o.dead)continue;const ox=z.x-o.x,oz=z.z-o.z,m=z.r+o.r,q=ox*ox+oz*oz;if(q<m*m&&q>1e-6){const dd=Math.sqrt(q),p=(m-dd)*.5;z.x+=ox/dd*p;z.z+=oz/dd*p;}}}
  pushOut(z,z.r);z.x=clamp(z.x,-BX-1,BX+1);z.z=clamp(z.z,-BZ-3,BZ+3);
  z.root.position.x=z.x;z.root.position.z=z.z;
  if(mode==='play'||mode==='menu')z.root.rotation.y+=wrapA(Math.atan2(dx,dz)-z.root.rotation.y)*Math.min(1,dt*7);
  z.moving+=(moving-z.moving)*Math.min(1,dt*8);z.phase+=dt*z.speed*2.6*z.moving;
  const sw=Math.sin(z.phase)*z.moving;z.legL.rotation.x=sw*.7;z.legR.rotation.x=-sw*.7;
  z.armL.rotation.x=-1.25-z.recoil*.15;z.armR.rotation.x=-1.4-z.recoil*.15;z.body.rotation.x=-z.recoil*.04;
  const e=z.flash>0?0x771111:0x000000;z.mats[0].emissive.setHex(e);z.mats[1].emissive.setHex(e);}
 if(zDirty)rebuildTargets();}
function killZombie(z){z.dead=true;z.dt=0;zDirty=true;P.kills++;P.score+=z.t.pts;
 if(Math.random()<.3)dropPickup(z.x,z.z,Math.random()<.45?'med':'ammo');}
function hitZombie(z,dmg,head,pt){z.hp-=dmg;z.flash=.09;z.stun=.1;emit(pt,0x8a3a2a,head?10:6,2.2,1.5);
 if(z.hp<=0&&!z.dead){killZombie(z);return 2;}return head?1:0.5;}

/* ---------- pickups ---------- */
const pickups=[];
function dropPickup(x,z,type){
 const g=new THREE.Group();
 if(type==='med'){g.add(new THREE.Mesh(BG(.42,.28,.3),new THREE.MeshLambertMaterial({color:0xe8ece8})));const rm=new THREE.MeshBasicMaterial({color:0xd8281e});
  const a=new THREE.Mesh(BG(.24,.08,.02),rm),b=new THREE.Mesh(BG(.08,.24,.02),rm);a.position.z=b.position.z=.16;g.add(a,b);}
 else{g.add(new THREE.Mesh(BG(.44,.28,.3),new THREE.MeshLambertMaterial({color:0x56603a})));const s=new THREE.Mesh(BG(.46,.07,.32),new THREE.MeshBasicMaterial({color:0xe7b92d}));s.position.y=.04;g.add(s);}
 g.position.set(x,.5,z);scene.add(g);pickups.push({g,type,x,z,life:28,t:rand(0,6)});}
function updatePickups(dt){
 for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];p.life-=dt;p.t+=dt;p.g.rotation.y+=dt*1.6;p.g.position.y=.5+Math.sin(p.t*3)*.08;
  if(Math.hypot(p.x-P.x,p.z-P.z)<1.4){
   if(p.type==='med'){if(P.hp>=100)continue;P.hp=Math.min(100,P.hp+30);toast('+30 health');}
   else{W.res=Math.min(240,W.res+30);toast('+30 ammo');}
   sfxPick();scene.remove(p.g);pickups.splice(i,1);}
  else if(p.life<=0){scene.remove(p.g);pickups.splice(i,1);}}}

/* ---------- weapon ---------- */
const rc=new THREE.Raycaster(),ndc=new THREE.Vector2(),v3=new THREE.Vector3(),v3b=new THREE.Vector3();
function reload(){if(W.reloading||W.mag>=30||W.res<=0)return;W.reloading=true;W.rt=1.6;sfxReload(false);sfxReload(true);}
function shoot(){
 W.mag--;W.cool=.09;W.kick=Math.min(1,W.kick+.55);W.flash=.05;W.heat=Math.min(1,W.heat+.12);
 sfxShot();flashMesh.rotation.z=rand(0,TAU);flashMesh.scale.setScalar(rand(.8,1.3));flashLight.intensity=2.2;
 const sp=(.006+W.heat*.016+P.moving*.01)*1.6;ndc.set(rand(-sp,sp),rand(-sp,sp));
 rc.setFromCamera(ndc,camera);rc.far=90;
 if(zDirty)rebuildTargets();
 const hits=rc.intersectObjects(zMeshes.concat(blockers),false);
 tip.getWorldPosition(v3);
 let end;
 if(hits.length){const h=hits[0],z=h.object.userData.z;end=h.point;
  if(z){const head=!!h.object.userData.head,res=hitZombie(z,head?90:34,head,h.point);
   const hm=$('#hit');hm.className='on'+(head||res===2?' head':'');void hm.offsetWidth;setTimeout(()=>{hm.className='';},90);}
  else emit(h.point,0xffd27a,5,2.5,1);}
 else end=v3b.copy(rc.ray.origin).addScaledVector(rc.ray.direction,60);
 tracer(v3,end);
 P.pitch+=rand(.004,.009);P.yaw+=rand(-.003,.003);
 const cr=$('#cross');cr.classList.add('fire');setTimeout(()=>cr.classList.remove('fire'),70);
 if(W.mag<=0)reload();}
function updateWeapon(dt,fireHeld){
 W.cool=Math.max(0,W.cool-dt);W.kick=Math.max(0,W.kick-dt*6);W.heat=Math.max(0,W.heat-dt*.9);
 if(W.flash>0){W.flash-=dt;flashMesh.visible=W.flash>0;if(W.flash<=0)flashLight.intensity=0;}
 if(W.reloading){W.rt-=dt;if(W.rt<=0){W.reloading=false;const n=Math.min(30-W.mag,W.res);W.mag+=n;W.res-=n;}}
 if(fireHeld&&!W.reloading&&W.cool<=0){if(W.mag>0)shoot();else if(W.res>0)reload();else{W.cool=.3;sfxEmpty();}}
 for(const t of tracers){if(t.life>0){t.life-=dt;t.l.material.opacity=Math.max(0,t.life/.07*.8);}}}

/* ---------- waves ---------- */
const Wv={n:0,total:0,spawned:0,timer:0,state:'idle'};
let bannerT=0;
function banner(t){const b=$('#banner');b.textContent=t;b.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('on'),2200);}
function startWave(n){Wv.n=n;Wv.total=Math.min(45,4+n*3);Wv.spawned=0;Wv.timer=1.5;Wv.state='run';banner('Round '+n);}
function pickType(){const n=Wv.n;if(n>=3&&Math.random()<.08+n*.02)return'heavy';if(n>=2&&Math.random()<.22)return'sniper';return'grunt';}
function updateWave(dt){
 if(Wv.state==='run'){Wv.timer-=dt;
  if(Wv.spawned<Wv.total&&Wv.timer<=0&&aliveN<Math.min(8+Wv.n*2,22)){spawnZombie(pickType());Wv.spawned++;Wv.timer=Math.max(.45,1.3-Wv.n*.07);}
  if(Wv.spawned>=Wv.total&&aliveN===0){Wv.state='break';Wv.timer=4.5;banner('Round '+Wv.n+' cleared');P.hp=Math.min(100,P.hp+20);W.res=Math.min(240,W.res+30);}}
 else if(Wv.state==='break'){Wv.timer-=dt;if(Wv.timer<=0)startWave(Wv.n+1);}}
/* ---------- HUD helpers ---------- */
const toastEl=$('#toast');let toastTm=0;
function toast(t){toastEl.textContent=t;toastEl.classList.add('show');clearTimeout(toastTm);toastTm=setTimeout(()=>toastEl.classList.remove('show'),1200);}
const H={hp:-1,mag:-1,res:-1,wave:'',left:-1,score:-1,kills:-1,rl:null};
function setText(id,v,key){if(H[key]!==v){H[key]=v;$(id).textContent=v;}}
function hudTick(){
 if(H.hp!==P.hp){H.hp=P.hp;$('#hpBar').style.width=P.hp+'%';$('#hpBar').classList.toggle('low',P.hp<30);$('#hpTxt').textContent=Math.ceil(P.hp);}
 setText('#mag',W.mag,'mag');setText('#res','/ '+W.res,'res');$('#mag').classList.toggle('empty',W.mag===0);
 setText('#waveN','Round '+Wv.n,'wave');
 const left=aliveN+Math.max(0,Wv.total-Wv.spawned);setText('#left',left+(left===1?' enemy left':' enemies left'),'left');
 setText('#scoreN',P.score,'score');setText('#killN',P.kills+(P.kills===1?' kill':' kills'),'kills');
 if(H.rl!==W.reloading){H.rl=W.reloading;$('#reloadTxt').classList.toggle('on',W.reloading);}}

/* ---------- menus and modes ---------- */
function show(id,on){$(id).hidden=!on;}
function showMenu(kind){
 const over=kind==='over',pause=kind==='pause',main=kind==='main';
 $('#mTitle').innerHTML=main?'Gun <span>Fight</span>':over?'You were <span>eliminated</span>':'Paused';
 $('#mSub').textContent=main?'One rifle against a squad of soldiers. Move, use the cars as cover and win every round. Each round brings more enemies.':over?'The street goes quiet. Try for a higher round.':'Catch your breath. The enemy is holding fire for now.';
 $('#mSub').hidden=false;
 const st=$('#mStats');st.hidden=!over;if(over)st.innerHTML='<div><b>'+Wv.n+'</b>round</div><div><b>'+P.kills+'</b>kills</div><div><b>'+P.score+'</b>score</div>';
 show('#mStart',main);show('#mResume',pause);show('#mRestart',pause||over);show('#mMenu',pause||over);show('#mBack',main);
 $('#mRestart').textContent=over?'Try again':'Restart';
 $('#hud').hidden=main;$('#menu').hidden=false;}
function resetRun(){
 for(const z of zombies.slice())removeZombie(z);zDirty=true;
 for(const p of pickups)scene.remove(p.g);pickups.length=0;
 Object.assign(P,{x:0,z:40,yaw:0,pitch:0,vx:0,vz:0,hp:100,hurt:0,score:0,kills:0});
 Object.assign(W,{mag:30,res:90,reloading:false,rt:0,cool:0,kick:0,flash:0,heat:0});
 Wv.n=0;Wv.total=0;Wv.spawned=0;Wv.state='idle';H.hp=-1;}
function demoZombies(){for(const[x,z]of[[-4,28],[3,24],[-1,19],[6,30],[-7,21]])spawnZombie(pick(['grunt','grunt','heavy']),[x,z]);}
function lockPointer(){if(coarse)return;try{const p=renderer.domElement.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function isLocked(){return document.pointerLockElement===renderer.domElement;}
function startGame(){initAudio();if(actx&&actx.state==='suspended')actx.resume();resetRun();mode='play';gun.visible=true;$('#hud').hidden=false;$('#menu').hidden=true;startWave(1);lockPointer();}
function resume(){mode='play';$('#menu').hidden=true;if(actx&&actx.state==='suspended')actx.resume();lockPointer();}
function pause(){if(mode!=='play')return;mode='pause';fire=0;keys.clear();clearTouch();if(isLocked())document.exitPointerLock();showMenu('pause');}
let dirT=0;
function showDir(fx,fz){if(fx===undefined)return;const ax=fx-P.x,az=fz-P.z,s=Math.sin(P.yaw),c=Math.cos(P.yaw),dot=-ax*s-az*c,crs=ax*c-az*s,el=$('#dmg');el.style.transform='rotate('+Math.atan2(crs,dot)+'rad)';el.classList.add('on');clearTimeout(dirT);dirT=setTimeout(()=>el.classList.remove('on'),700);}
function toMenu(){resetRun();demoZombies();mode='menu';gun.visible=false;showMenu('main');}
function gameOver(){mode='over';fire=0;keys.clear();clearTouch();if(isLocked())document.exitPointerLock();setTimeout(()=>showMenu('over'),900);}

/* ---------- input ---------- */
const keys=new Set();let fire=0;
const touch={fire:0,move:{x:0,y:0}};
function clearTouch(){touch.fire=0;touch.move.x=touch.move.y=0;$('#knob').style.transform='';$('#bFire').classList.remove('on');}
addEventListener('keydown',e=>{
 const k=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(mode==='play'){if(k==='KeyR')reload();else if(k==='KeyP'||k==='Escape')pause();}
 else if(mode==='pause'&&(k==='KeyP'||k==='Escape'))resume();});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
document.addEventListener('pointerlockchange',()=>{if(!isLocked()&&mode==='play')pause();});
stage.addEventListener('mousedown',e=>{if(e.button!==0||mode!=='play')return;fire=1;if(!isLocked())lockPointer();});
addEventListener('mouseup',e=>{if(e.button===0)fire=0;});
addEventListener('mousemove',e=>{if(mode!=='play')return;
 if(isLocked()){P.yaw-=e.movementX*.0022;P.pitch-=e.movementY*.0022;}
 else if(e.buttons&1&&!coarse){P.yaw-=e.movementX*.004;P.pitch-=e.movementY*.004;}});
stage.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('touchstart',()=>{document.body.classList.add('touch');},{passive:true,once:true});
{const st=$('#stick'),kn=$('#knob');let sid=null,cx=0,cy=0;const R=()=>st.getBoundingClientRect().width*.4;
 const mv=e=>{let dx=(e.clientX-cx)/R(),dy=(e.clientY-cy)/R();const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}touch.move.x=dx;touch.move.y=dy;kn.style.transform='translate('+dx*R()+'px,'+dy*R()+'px)';};
 st.addEventListener('pointerdown',e=>{e.preventDefault();sid=e.pointerId;const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;try{st.setPointerCapture(sid);}catch(_){}mv(e);});
 st.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e);});
 const up=e=>{if(e.pointerId===sid){sid=null;touch.move.x=touch.move.y=0;kn.style.transform='';}};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);}
{const lk=$('#look');let id=null,lx=0,ly=0;
 lk.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;try{lk.setPointerCapture(id);}catch(_){}});
 lk.addEventListener('pointermove',e=>{if(e.pointerId!==id||mode!=='play')return;P.yaw-=(e.clientX-lx)*.0055;P.pitch-=(e.clientY-ly)*.0045;lx=e.clientX;ly=e.clientY;});
 const up=e=>{if(e.pointerId===id)id=null;};lk.addEventListener('pointerup',up);lk.addEventListener('pointercancel',up);}
{const b=$('#bFire'),on=e=>{e.preventDefault();touch.fire=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}},off=()=>{touch.fire=0;b.classList.remove('on');};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);}
$('#bReload').addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='play')reload();});
$('#bBack').addEventListener('click',pause);
$('#mStart').addEventListener('click',startGame);
$('#mResume').addEventListener('click',resume);
$('#mRestart').addEventListener('click',startGame);
$('#mMenu').addEventListener('click',toMenu);
$('#mBack').addEventListener('click',()=>{try{if(history.length>1){history.back();return;}}catch(e){}toast('Nothing to go back to');});
$('#mQual').addEventListener('click',e=>{Q.high=!Q.high;e.target.textContent='Graphics: '+(Q.high?'High':'Low');applyQuality();});
$('#mSnd').addEventListener('click',e=>{soundOn=!soundOn;e.target.textContent='Sound: '+(soundOn?'On':'Off');});

/* ---------- simulation ---------- */
function update(dt){
 const k=c=>keys.has(c);
 if(k('ArrowLeft'))P.yaw+=1.9*dt;if(k('ArrowRight'))P.yaw-=1.9*dt;if(k('ArrowUp'))P.pitch+=1.4*dt;if(k('ArrowDown'))P.pitch-=1.4*dt;
 P.pitch=clamp(P.pitch,-1.3,1.3);
 let ix=(k('KeyD')?1:0)-(k('KeyA')?1:0)+touch.move.x,iz=(k('KeyS')?1:0)-(k('KeyW')?1:0)+touch.move.y;
 const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;}
 const sprint=(k('ShiftLeft')||k('ShiftRight'))&&iz<0&&!W.reloading;
 const sp=(sprint?8.5:5.5)*(coarse?1.05:1),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
 const tx=(ix*cy+iz*sy)*sp,tz=(-ix*sy+iz*cy)*sp,a=Math.min(1,dt*10);
 P.vx+=(tx-P.vx)*a;P.vz+=(tz-P.vz)*a;
 P.x=clamp(P.x+P.vx*dt,-BX+.5,BX-.5);P.z=clamp(P.z+P.vz*dt,-BZ,BZ);pushOut(P,.45);
 P.x=clamp(P.x,-BX+.5,BX-.5);P.z=clamp(P.z,-BZ,BZ);
 const spd=Math.hypot(P.vx,P.vz);P.moving=clamp(spd/sp,0,1);P.bob+=dt*spd*1.5;
 updateWeapon(dt,fire||touch.fire||k('Space'));
 updateZombies(dt);updatePickups(dt);updateWave(dt);
 P.hurt=Math.max(0,P.hurt-dt*1.6);shake*=Math.exp(-5*dt);}

let last=0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-(last||now))/1000);last=now;time+=dt;
 if(mode==='play')update(dt);
 else{updateZombies(dt);updatePickups(dt);if(mode==='pause'||mode==='over')updateWeapon(0,0);}
 updateParticles(dt);
 let vig=P.hurt*.9;
 if(mode==='menu'){const a=time*.12;camera.position.set(Math.sin(a)*3,1.7,40+Math.cos(a)*2);camera.rotation.set(-.02,Math.sin(time*.2)*.25,0);}
 else{
  const bob=Math.sin(P.bob)*.035*P.moving,sh=shake*.06;
  camera.position.set(P.x+(Math.random()-.5)*sh,1.65+bob+(Math.random()-.5)*sh,P.z);
  camera.rotation.set(P.pitch+W.kick*.012,P.yaw,0);
  gun.position.set(.2+Math.sin(P.bob*.5)*.008*P.moving,-.24+Math.abs(Math.sin(P.bob))*.012*P.moving+(W.reloading?-.12:0),-.42+W.kick*.05);
  gun.rotation.x=W.kick*.06+(W.reloading?.5:0);
  if(P.hp<30&&P.hp>0&&mode==='play')vig=Math.max(vig,.35+.2*Math.sin(time*6));}
 $('#vig').style.opacity=vig.toFixed(2);
 renderer.render(scene,camera);
 if(mode!=='menu')hudTick();}

/* ---------- boot ---------- */
function boot(){
 try{
  applyQuality();addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);
  demoZombies();rebuildTargets();
  mode='menu';showMenu('main');$('#loading').hidden=true;
  requestAnimationFrame(frame);
 }catch(err){$('#loading').textContent='Something went wrong: '+err.message;}}
setTimeout(boot,30);
})();
const back = document.getElementById('back');
function goBack(e){
  e.preventDefault();
  e.stopPropagation();
  location.href = '../index.html';   // apne main page ka path yahan
}
back.addEventListener('click', goBack);
back.addEventListener('touchend', goBack, {passive:false});