(function(){
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const stage=$('#stage');
if(typeof THREE==='undefined'){$('#loading').textContent='The 3D library could not load. Check your connection and reload.';return;}
const coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
if(coarse)document.body.classList.add('touch');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!coarse,powerPreference:'high-performance'});}
catch(e){$('#loading').textContent='This game needs WebGL, which is turned off in this browser.';return;}
stage.appendChild(renderer.domElement);

const BG=0x080b26,LANE=3.2,SEG=48,NSEG=6;
const scene=new THREE.Scene();scene.background=new THREE.Color(BG);scene.fog=new THREE.Fog(BG,45,230);
const camera=new THREE.PerspectiveCamera(70,1,.1,600);scene.add(camera);
scene.add(new THREE.HemisphereLight(0x8a9cff,0x2a1050,.9));
const rimR=new THREE.DirectionalLight(0x27e6ff,.9);rimR.position.set(8,6,2);scene.add(rimR);
const rimL=new THREE.DirectionalLight(0xff3fb4,.9);rimL.position.set(-8,6,2);scene.add(rimL);

function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}

/* ---------- sky: stars and horizon glow ---------- */
{const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rand(0,TAU),e=rand(.12,1.3),r=420;p.set([Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,-Math.abs(Math.sin(a)*Math.cos(e)*r)-40],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.85}));s.frustumCulled=false;camera.add(s);
 s.position.set(0,0,0);}
{const c=mkCanvas(8,128),g=c.getContext('2d'),gr=g.createLinearGradient(0,128,0,0);gr.addColorStop(0,'rgba(255,63,180,.85)');gr.addColorStop(.4,'rgba(90,70,255,.45)');gr.addColorStop(1,'rgba(20,30,120,0)');g.fillStyle=gr;g.fillRect(0,0,8,128);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(900,150),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
 m.position.set(0,34,-380);m.frustumCulled=false;camera.add(m);}

/* ---------- textures ---------- */
function roadTex(){
 const c=mkCanvas(256,256),g=c.getContext('2d');
 g.fillStyle='#0a0d30';g.fillRect(0,0,256,256);
 const bg=g.createLinearGradient(0,0,256,0);bg.addColorStop(0,'rgba(255,63,180,.22)');bg.addColorStop(.18,'rgba(255,63,180,0)');bg.addColorStop(.82,'rgba(39,230,255,0)');bg.addColorStop(1,'rgba(39,230,255,.22)');g.fillStyle=bg;g.fillRect(0,0,256,256);
 g.strokeStyle='rgba(90,130,255,.12)';g.lineWidth=1;for(let y=0;y<256;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();}
 for(let i=0;i<500;i++){g.fillStyle='rgba(120,160,255,'+rand(.02,.07)+')';g.fillRect(rand(0,256),rand(0,256),2,2);}
 g.shadowBlur=10;g.shadowColor='#27e6ff';g.fillStyle='#bfe9ff';for(const x of[128-29,128+29])g.fillRect(x-2.5,0,5,107);
 g.shadowBlur=18;g.shadowColor='#ff3fb4';g.fillStyle='#ff6ccb';g.fillRect(3,0,6,256);
 g.shadowColor='#27e6ff';g.fillStyle='#8ff3ff';g.fillRect(247,0,6,256);
 const t=tex(c);t.repeat.set(1,SEG/12);return t;}
function bTex(hue){
 const c=mkCanvas(128,128),g=c.getContext('2d');g.fillStyle='#0b1030';g.fillRect(0,0,128,128);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(Math.random()<.5){g.fillStyle=pick(['#ffd88a','#7ff1ff','#ff7ad1','#fff2c9','#9aa8ff'].slice(0,hue?5:3));g.globalAlpha=rand(.55,1);g.fillRect(x*16+3,y*16+4,10,8);}else{g.fillStyle='#141a48';g.globalAlpha=1;g.fillRect(x*16+3,y*16+4,10,8);}g.globalAlpha=1;}
 return tex(c);}
const bMats=[bTex(0),bTex(1),bTex(1)].map(t=>new THREE.MeshBasicMaterial({map:t}));
const roofMat=new THREE.MeshBasicMaterial({color:0x0a0e2c});
const SIGNS=['NEON RUN','CYBERDRIVE','RAMEN','HOTEL','2077','ARCADE','TOKYO','BAR'],SCOL=['#ff3fb4','#27e6ff','#ff9a2e','#9b6bff','#3dff9a'];
const signMats=SIGNS.map((t,i)=>{const c=mkCanvas(256,96),g=c.getContext('2d'),col=SCOL[i%SCOL.length];g.fillStyle='#0a0c28';g.fillRect(0,0,256,96);
 g.shadowColor=col;g.shadowBlur=16;g.strokeStyle=col;g.lineWidth=5;g.strokeRect(8,8,240,80);g.fillStyle='#fff';g.font='800 40px Orbitron,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,50,220);
 return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)});});
function bGeo(w,h,d){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;for(let k=0;k<24;k++){const f=k>>2;if(f>=2&&f<4)continue;uv.setXY(k,uv.getX(k)*((f<2?d:w)/32),uv.getY(k)*(h/32));}return g;}
const NEON=[0xff3fb4,0x27e6ff,0xff9a2e,0x9b6bff];
const emi=c=>new THREE.MeshBasicMaterial({color:c}),dark=new THREE.MeshBasicMaterial({color:0x0c0f2e});

/* ---------- road segments ---------- */
const segs=[];
const roadMat=new THREE.MeshBasicMaterial({map:roadTex()}),sideMat=new THREE.MeshBasicMaterial({color:0x0a0c28});
const roadGeo=new THREE.PlaneGeometry(14,SEG),sideGeo=new THREE.PlaneGeometry(4.5,SEG);
function addBox(g,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;}
function makeSegment(){
 const g=new THREE.Group();
 const r=new THREE.Mesh(roadGeo,roadMat);r.rotation.x=-Math.PI/2;r.position.set(0,0,-SEG/2);g.add(r);
 for(const s of[-1,1]){const p=new THREE.Mesh(sideGeo,sideMat);p.rotation.x=-Math.PI/2;p.position.set(s*9.25,.02,-SEG/2);g.add(p);
  for(let k=0;k<3;k++){const z=-SEG/2+(k-1)*16+rand(-2,2),bw=rand(8,14),bd=rand(10,16),bh=rand(18,70),x=s*(11.5+bw/2+rand(0,3));
   const b=new THREE.Mesh(bGeo(bw,bh,bd),[bMats[k],bMats[k],roofMat,roofMat,bMats[k],bMats[k]]);b.position.set(x,bh/2,z);g.add(b);
   const nc=pick(NEON);addBox(g,bw+.4,.5,bd+.4,emi(nc),x,bh+.25,z);addBox(g,.35,bh,.35,emi(nc),x-s*(bw/2),bh/2,z+bd/2);
   if(Math.random()<.75){const sg=new THREE.Mesh(new THREE.PlaneGeometry(rand(5,8),2.4),pick(signMats));sg.position.set(x-s*(bw/2+.1),rand(5,16),z+rand(-2,2));sg.rotation.y=-s*Math.PI/2;g.add(sg);}}
  for(const z of[-12,-36]){addBox(g,.18,7,.18,dark,s*7.6,3.5,z);addBox(g,1.8,.14,.2,dark,s*6.8,7,z);addBox(g,1.1,.1,.4,emi(0xa8f7ff),s*6.2,6.9,z);}
  for(const z of[-8,-24,-40]){addBox(g,.14,1.2,.14,dark,s*8.2,.6,z-3);addBox(g,.14,1.2,.14,dark,s*8.2,.6,z+3);for(let j=0;j<3;j++)addBox(g,.1,.1,6,emi(0xff9a2e),s*8.2,.35+j*.3,z);}}
 scene.add(g);return g;}
for(let i=0;i<NSEG;i++){const g=makeSegment();g.position.z=SEG*.25-i*SEG;segs.push(g);}
function moveWorld(d){for(const g of segs){g.position.z+=d;if(g.position.z-SEG>12)g.position.z-=NSEG*SEG;}}

const Q={high:true};
function resize(){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function applyQuality(){renderer.setPixelRatio(Q.high?Math.min(window.devicePixelRatio||1,coarse?1.5:2):.75);resize();}
/* ---------- audio ---------- */
let actx=null,soundOn=true,noiseBuf=null,musicT=0,musicStep=0,musicOn=false;
function initAudio(){
 if(actx||!(window.AudioContext||window.webkitAudioContext))return;
 try{actx=new(window.AudioContext||window.webkitAudioContext)();noiseBuf=actx.createBuffer(1,actx.sampleRate*.6,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  musicT=setInterval(musicTick,135);}catch(e){actx=null;}}
function tone(f0,f1,vol,dur,type,delay){
 if(!actx||!soundOn)return;const t=actx.currentTime+(delay||0),o=actx.createOscillator(),g=actx.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.02);}
function noise(freq,vol,dur,type){
 if(!actx||!soundOn)return;const t=actx.currentTime,s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
 s.buffer=noiseBuf;f.type=type||'bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(actx.destination);s.start(t);s.stop(t+dur+.02);}
const sfxCoin=()=>{tone(880,1320,.12,.09,'square');tone(1320,1760,.1,.12,'square',.07);};
const sfxJump=()=>tone(260,620,.15,.18,'triangle');
const sfxSlide=()=>noise(900,.2,.25,'highpass');
const sfxLane=()=>noise(1400,.08,.07);
const sfxPower=()=>{tone(400,900,.18,.25,'sawtooth');tone(600,1400,.12,.3,'sine',.1);};
const sfxBoost=()=>{noise(500,.25,.6,'lowpass');tone(120,500,.15,.5,'sawtooth');};
const sfxShield=()=>{tone(500,120,.25,.3,'square');noise(1800,.25,.2);};
const sfxCrash=()=>{noise(300,.5,.5,'lowpass');tone(160,35,.4,.5,'sawtooth');};
const BASS=[55,0,55,0,73.4,0,65.4,0,55,0,55,0,82.4,0,73.4,0],ARP=[220,330,440,330,261.6,392,523,392,196,294,392,294,246.9,370,494,370];
function musicTick(){if(!musicOn||!soundOn||!actx)return;const i=musicStep++%16;if(BASS[i])tone(BASS[i],BASS[i]*.98,.07,.13,'sawtooth');if(i%2===0)tone(ARP[i],ARP[i],.025,.1,'square');if(i%4===2)noise(6000,.03,.04,'highpass');}

/* ---------- state ---------- */
const S={lane:1,x:0,y:0,vy:0,slide:0,power:0,boost:30,coins:0,score:0,dist:0,level:1,speed:0,inv:0,boosting:false,dead:false,deadT:0,phase:0,best:0};
let mode='boot',time=0,shake=0,spawnDist=0,patN=0;
try{S.best=+localStorage.getItem('neonrun-best')||0;}catch(e){}

/* ---------- runner ---------- */
const lm=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
function bxm(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o;}
const runner=(()=>{
 const root=new THREE.Group(),pose=new THREE.Group();root.add(pose);root.rotation.y=Math.PI;
 const suit=lm(0x1a2760,0x060c28),skin=lm(0xd9a07a),hair=lm(0x0b0b14),cy=lm(0x27e6ff,0x27e6ff),or=lm(0xff9a2e,0xc05a00),pants=lm(0x151b44,0x050820);
 bxm(pose,.46,.55,.26,suit,0,1.3,0);bxm(pose,.48,.06,.27,cy,0,1.48,0);bxm(pose,.48,.1,.28,or,0,1.02,0);
 const nc=document.createElement('canvas');nc.width=nc.height=64;{const g=nc.getContext('2d');g.fillStyle='#0b1030';g.fillRect(0,0,64,64);g.strokeStyle='#ff9a2e';g.lineWidth=3;g.strokeRect(3,3,58,58);g.fillStyle='#ff9a2e';g.font='800 30px Orbitron,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('24',32,34);}
 const num=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(nc)}));num.position.set(0,1.3,-.14);num.rotation.y=Math.PI;pose.add(num);
 bxm(pose,.24,.26,.24,skin,0,1.72,0);bxm(pose,.27,.2,.27,hair,0,1.82,-.03);bxm(pose,.27,.3,.12,hair,0,1.68,-.12);
 const pony=new THREE.Group();pony.position.set(0,1.78,-.18);bxm(pony,.07,.34,.07,hair,0,-.17,0);pose.add(pony);
 for(const s of[-1,1])bxm(pose,.2,.12,.2,or,s*.3,1.52,0);
 const mkArm=s=>{const sh=new THREE.Group();sh.position.set(s*.3,1.45,0);bxm(sh,.11,.28,.12,suit,0,-.14,0);const el=new THREE.Group();el.position.y=-.28;bxm(el,.1,.26,.11,suit,0,-.13,0);bxm(el,.12,.1,.13,cy,0,-.28,0);sh.add(el);pose.add(sh);return{sh,el};};
 const mkLeg=s=>{const hp=new THREE.Group();hp.position.set(s*.12,.95,0);bxm(hp,.16,.46,.18,pants,0,-.23,0);const kn=new THREE.Group();kn.position.y=-.46;bxm(kn,.14,.44,.16,pants,0,-.22,0);bxm(kn,.16,.12,.24,or,0,-.47,.04);bxm(kn,.05,.3,.17,cy,0,-.2,0);hp.add(kn);pose.add(hp);return{hp,kn};};
 const aL=mkArm(-1),aR=mkArm(1),lL=mkLeg(-1),lR=mkLeg(1);
 const shield=new THREE.Mesh(new THREE.SphereGeometry(1.25,16,12),new THREE.MeshBasicMaterial({color:0x27e6ff,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}));shield.position.y=1;shield.visible=false;root.add(shield);
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.35,3,8),new THREE.MeshBasicMaterial({color:0xff9a2e,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));flame.rotation.x=-Math.PI/2;flame.position.set(0,1,-1.8);flame.visible=false;root.add(flame);
 scene.add(root);return{root,pose,pony,aL,aR,lL,lR,shield,flame};})();

/* ---------- particles ---------- */
const NP=260,pPos=new Float32Array(NP*3),pCol=new Float32Array(NP*3),pVel=new Float32Array(NP*3),pLife=new Float32Array(NP);let pHead=0;
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.22,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);
for(let i=0;i<NP;i++)pPos[i*3+1]=-100;
function emit(x,y,z,col,n,sp,up,vz){const c=new THREE.Color(col);for(let k=0;k<n;k++){const i=pHead++%NP;pPos.set([x,y,z],i*3);pVel.set([rand(-1,1)*sp,rand(0,1)*sp+up,rand(-1,1)*sp+(vz||0)],i*3);pCol.set([c.r,c.g,c.b],i*3);pLife[i]=rand(.3,.8);}}
function updateParticles(dt){for(let i=0;i<NP;i++){if(pLife[i]<=0){pPos[i*3+1]=-100;continue;}pLife[i]-=dt;pVel[i*3+1]-=9*dt;pPos[i*3]+=pVel[i*3]*dt;pPos[i*3+1]+=pVel[i*3+1]*dt;pPos[i*3+2]+=pVel[i*3+2]*dt;if(pPos[i*3+1]<.02){pPos[i*3+1]=.02;pVel[i*3+1]*=-.3;}}pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;}

/* ---------- obstacles, coins, orbs ---------- */
const items=[];
const stripeMat=(()=>{const c=mkCanvas(128,32),g=c.getContext('2d');g.fillStyle='#d8202f';g.fillRect(0,0,128,32);g.fillStyle='#14040a';for(let x=-32;x<160;x+=32){g.beginPath();g.moveTo(x,32);g.lineTo(x+16,32);g.lineTo(x+48,0);g.lineTo(x+32,0);g.fill();}return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c),emissive:0x401018});})();
const orMat=new THREE.MeshBasicMaterial({color:0xffa03a}),darkL=lm(0x1a1d3a),cyanB=new THREE.MeshBasicMaterial({color:0x27e6ff});
const slideTex=(()=>{const c=mkCanvas(256,64),g=c.getContext('2d');g.fillStyle='#0a0c28';g.fillRect(0,0,256,64);g.fillStyle='#27e6ff';g.shadowColor='#27e6ff';g.shadowBlur=12;g.font='800 34px Orbitron,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('SLIDE',128,34);return new THREE.CanvasTexture(c);})();
const coinGeo=new THREE.CylinderGeometry(.42,.42,.09,18),coinMat=[new THREE.MeshBasicMaterial({color:0xffc72a}),new THREE.MeshBasicMaterial({color:0xfff0a0}),new THREE.MeshBasicMaterial({color:0xfff0a0})];
const orbGeo=new THREE.SphereGeometry(.42,14,10),orbMat=new THREE.MeshBasicMaterial({color:0x4fe9ff}),ringGeo=new THREE.TorusGeometry(.62,.05,6,20),ringMat=new THREE.MeshBasicMaterial({color:0xff3fb4});
function mkBarrier(){const g=new THREE.Group();bxm(g,2.2,.55,.14,stripeMat,0,.78,0);for(const s of[-1,1]){bxm(g,.1,.9,.1,darkL,s*.8,.45,.08).rotation.x=.2;bxm(g,.1,.9,.1,darkL,s*.8,.45,-.08).rotation.x=-.2;const l=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),orMat);l.position.set(s*.95,1.2,0);g.add(l);}return g;}
function mkWall(){const g=new THREE.Group();for(const s of[-1,1])bxm(g,.12,2.4,.12,darkL,s*1.1,1.2,0);for(let j=0;j<5;j++)bxm(g,2.3,.12,.08,orMat,0,.4+j*.45,0);bxm(g,2.4,.15,.5,darkL,0,.08,0);return g;}
function mkGate(){const g=new THREE.Group();for(const s of[-1,1])bxm(g,.14,2.9,.14,darkL,s*1.2,1.45,0);bxm(g,2.5,1.2,.3,darkL,0,2.05,0);bxm(g,2.5,.07,.32,cyanB,0,1.45,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(2,.5),new THREE.MeshBasicMaterial({map:slideTex}));p.position.set(0,2.1,.16);g.add(p);return g;}
function mkCar(){const g=new THREE.Group(),col=pick([0x5a2cff,0x1f6bff,0xc02a8f,0x1ab8c8]);bxm(g,1.9,.55,4.2,lm(col,col&0x1a1a1a),0,.55,0);bxm(g,1.5,.42,2,lm(0x0b1230,0x040820),0,1.02,.2);
 for(const s of[-1,1])bxm(g,.5,.12,.05,new THREE.MeshBasicMaterial({color:0xff2a3a}),s*.6,.65,2.11);
 const ug=new THREE.Mesh(new THREE.PlaneGeometry(2.6,4.8),new THREE.MeshBasicMaterial({color:0x27e6ff,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));ug.rotation.x=-Math.PI/2;ug.position.y=.05;g.add(ug);return g;}
function mkCoin(){const w=new THREE.Group(),m=new THREE.Mesh(coinGeo,coinMat);m.rotation.x=Math.PI/2;w.add(m);return w;}
function mkOrb(){const g=new THREE.Group();g.add(new THREE.Mesh(orbGeo,orbMat));const r=new THREE.Mesh(ringGeo,ringMat);g.add(r);g.userData.ring=r;return g;}
const DEF={barrier:{mk:mkBarrier,w:2.2,d:.6,y0:0,y1:1.1,v:0},wall:{mk:mkWall,w:2.4,d:.6,y0:0,y1:2.4,v:0},gate:{mk:mkGate,w:2.5,d:.5,y0:1.3,y1:3,v:0},car:{mk:mkCar,w:1.9,d:4.2,y0:0,y1:1.25,v:9}};
function addItem(type,lane,z,y){
 const g=type==='coin'?mkCoin():type==='orb'?mkOrb():DEF[type].mk(),x=(lane-1)*LANE;g.position.set(x,y||0,z);scene.add(g);
 const it={type,g,x,z,y:y||0,hit:false};if(DEF[type])Object.assign(it,DEF[type]);items.push(it);return it;}
function removeItem(it){scene.remove(it.g);items.splice(items.indexOf(it),1);}
function clearItems(){for(const it of items.slice())removeItem(it);}
function coinLine(l,z,n,y,sp){for(let i=0;i<n;i++)addItem('coin',l,z-i*(sp||2.2),y||1);}
function coinArc(l,z,n,peak){for(let i=0;i<n;i++)addItem('coin',l,z-i*2,1+(peak-1)*Math.sin(Math.PI*i/(n-1)));}
const rl=()=>Math.floor(Math.random()*3);
function spawnPattern(z){
 patN++;const lv=S.level,r=Math.random(),l=rl();
 if(patN%9===0){const o=rl();addItem('orb',o,z,1.1);coinLine(o,z-4,5);return;}
 if(r<.2){addItem('barrier',l,z);coinArc(l,z+8,9,2.6);}
 else if(r<.4){const o=rl();for(let i=0;i<3;i++)if(i!==o)addItem(Math.random()<.5?'wall':'car',i,z);coinLine(o,z+6,8);}
 else if(r<.55){for(let i=0;i<3;i++)addItem('gate',i,z);coinLine(l,z+6,6,.7);}
 else if(r<.7){for(let i=0;i<3;i++)addItem('barrier',i,z);coinArc(1,z+8,9,2.7);}
 else if(r<.85&&lv>1){addItem('car',l,z);addItem('barrier',(l+1+rl()%2)%3,z);coinLine(l,z+8,6,2,2.2);}
 else{let c=rl();for(let i=0;i<10;i++){if(i%4===3)c=clamp(c+(Math.random()<.5?-1:1),0,2);addItem('coin',c,z-i*2.2,1);}}}
/* ---------- HUD ---------- */
const toastEl=$('#toast');let toastTm=0,bannerTm=0;
function toast(t){toastEl.textContent=t;toastEl.classList.add('show');clearTimeout(toastTm);toastTm=setTimeout(()=>toastEl.classList.remove('show'),1300);}
function banner(t){const b=$('#banner');b.textContent=t;b.classList.add('on');clearTimeout(bannerTm);bannerTm=setTimeout(()=>b.classList.remove('on'),1500);}
const H={};
function setT(id,v){if(H[id]!==v){H[id]=v;$(id).textContent=v;}}
function hudTick(){
 setT('#scoreN',Math.floor(S.score).toLocaleString('en-US'));setT('#coinN',S.coins);setT('#levelN',S.level);setT('#distN',Math.floor(S.dist)+'m');
 const b=Math.round(S.boost);setT('#boostN',b+'%');if(H.bb!==b){H.bb=b;$('#boostBar').style.width=b+'%';}
 setT('#powerN',S.power);const p=S.power*33.4;if(H.pb!==p){H.pb=p;$('#powerBar').style.width=Math.min(100,p)+'%';}}

/* ---------- menus ---------- */
function showMenu(kind){
 const main=kind==='main',pause=kind==='pause',over=kind==='over';
 $('#mTitle').innerHTML=main?'Neon <span>Run</span>':over?'Crashed <span>out</span>':'Paused';
 $('#mSub').textContent=main?'Sprint through a night city. Dodge the barricades, grab coins, build your boost and see how far you can go.':over?'The city lights flicker out. Beat your best next time.':'Take a breath. The street is waiting.';
 const st=$('#mStats');st.hidden=!over;if(over)st.innerHTML='<div><b>'+Math.floor(S.score).toLocaleString('en-US')+'</b>score</div><div><b>'+S.coins+'</b>coins</div><div><b>'+Math.floor(S.dist)+'m</b>distance</div>';
 $('#mBest').textContent=Math.floor(S.best).toLocaleString('en-US');
 $('#mStart').hidden=!main;$('#mResume').hidden=!pause;$('#mRestart').hidden=!(pause||over);$('#mMenu').hidden=!(pause||over);$('#mBack').hidden=!main;
 $('#mRestart').textContent=over?'Run again':'Restart';$('#mKeys').hidden=!main;$('#mHint').hidden=!main;
 $('#hud').hidden=main;$('#menu').hidden=false;}
function resetRun(){Object.assign(S,{lane:1,x:0,y:0,vy:0,slide:0,slideQ:0,power:0,boost:30,coins:0,score:0,dist:0,level:1,speed:0,inv:0,boosting:false,dead:false,deadT:0});clearItems();spawnDist=0;patN=0;shake=0;}
function startGame(){initAudio();if(actx&&actx.state==='suspended')actx.resume();resetRun();mode='play';musicOn=true;$('#menu').hidden=true;$('#hud').hidden=false;spawnDist=18;banner('Go!');}
function pause(){if(mode!=='play')return;mode='pause';boostHeld=false;showMenu('pause');}
function resume(){mode='play';$('#menu').hidden=true;if(actx&&actx.state==='suspended')actx.resume();}
function toMenu(){resetRun();mode='menu';musicOn=false;showMenu('main');}
function crash(){S.dead=true;mode='dead';S.deadT=0;shake=1;boostHeld=false;sfxCrash();musicOn=false;emit(S.x,1,0,0xff3fb4,30,5,3,0);}
function gameOver(){mode='over';if(S.score>S.best){S.best=S.score;try{localStorage.setItem('neonrun-best',String(Math.floor(S.best)));}catch(e){}}showMenu('over');}

/* ---------- input ---------- */
let boostHeld=false;
function moveLane(d){if(mode!=='play')return;const n=clamp(S.lane+d,0,2);if(n!==S.lane){S.lane=n;sfxLane();}}
function jump(){if(mode!=='play')return;if(S.y<=.01){S.vy=10.5;S.slide=0;sfxJump();emit(S.x,.1,0,0x27e6ff,8,1.5,1,S.speed*.4);}}
function slideDown(){if(mode!=='play')return;if(S.y<=.01){S.slide=.75;sfxSlide();}else{S.vy=Math.min(S.vy,-16);S.slideQ=1;}}
const keys=new Set();
addEventListener('keydown',e=>{
 const k=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
 if(k==='ShiftLeft'||k==='ShiftRight'||k==='KeyB'){if(mode==='play'&&S.boost>5){if(!boostHeld)sfxBoost();boostHeld=true;}}
 if(e.repeat)return;
 if(k==='KeyA'||k==='ArrowLeft')moveLane(-1);else if(k==='KeyD'||k==='ArrowRight')moveLane(1);
 else if(k==='KeyW'||k==='ArrowUp'||k==='Space')jump();else if(k==='KeyS'||k==='ArrowDown')slideDown();
 else if(k==='KeyP'||k==='Escape'){if(mode==='play')pause();else if(mode==='pause')resume();}});
addEventListener('keyup',e=>{if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyB')boostHeld=false;});
addEventListener('blur',()=>{boostHeld=false;if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
addEventListener('touchstart',()=>{document.body.classList.add('touch');},{passive:true,once:true});
{let sx=0,sy=0,id=null;
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;id=e.pointerId;sx=e.clientX;sy=e.clientY;});
 stage.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;
  if(Math.abs(dx)>Math.abs(dy))moveLane(dx>0?1:-1);else if(dy<0)jump();else slideDown();});
 stage.addEventListener('pointercancel',()=>{id=null;});}
function tap(id,fn){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();fn();});}
tap('#bLeft',()=>moveLane(-1));tap('#bRight',()=>moveLane(1));tap('#bJump',jump);tap('#bSlide',slideDown);
{const b=$('#bBoost'),on=e=>{e.preventDefault();if(mode==='play'&&S.boost>5){if(!boostHeld)sfxBoost();boostHeld=true;}b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}},off=()=>{boostHeld=false;b.classList.remove('on');};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);}
function goBack(){try{if(history.length>1){history.back();return;}}catch(e){}try{location.href='../index.html';}catch(e){}}
$('#bBack').addEventListener('click',()=>{if(mode==='play')pause();else goBack();});
$('#mStart').addEventListener('click',startGame);$('#mResume').addEventListener('click',resume);$('#mRestart').addEventListener('click',startGame);$('#mMenu').addEventListener('click',toMenu);
$('#mBack').addEventListener('click',goBack);
$('#mQual').addEventListener('click',e=>{Q.high=!Q.high;e.target.textContent='Graphics: '+(Q.high?'High':'Low');applyQuality();});
$('#mSnd').addEventListener('click',e=>{soundOn=!soundOn;e.target.textContent='Sound: '+(soundOn?'On':'Off');});

/* ---------- simulation ---------- */
function collect(it){
 if(it.type==='coin'){S.coins++;S.score+=S.boosting?20:10;S.boost=Math.min(100,S.boost+4);sfxCoin();emit(it.x,it.y,it.z,0xffd23a,5,1.6,1.5,S.speed*.3);}
 else{S.power=Math.min(3,S.power+1);sfxPower();emit(it.x,it.y,it.z,0x4fe9ff,16,3,2,S.speed*.3);banner('Power +1');}
 removeItem(it);}
function checkHits(){
 const ph=S.slide>0?.8:1.8;
 for(const it of items.slice()){
  const dx=Math.abs(it.x-S.x);
  if(it.type==='coin'||it.type==='orb'){const r=it.type==='orb'?1.5:1.1;if(Math.abs(it.z)<r&&dx<1.1&&it.y+.5>S.y&&it.y-.5<S.y+ph)collect(it);continue;}
  if(Math.abs(it.z)<it.d/2+.35&&dx<it.w/2+.35&&S.y+ph>it.y0&&S.y<it.y1){
   if(S.inv>0)continue;
   if(S.boosting){S.score+=50;emit(it.x,1,it.z,0xff9a2e,22,5,3,S.speed*.2);emit(it.x,1,it.z,0xff3fb4,12,4,3,S.speed*.2);sfxShield();shake=Math.max(shake,.4);removeItem(it);}
   else if(S.power>0){S.power--;S.inv=1.3;sfxShield();shake=Math.max(shake,.5);emit(it.x,1,it.z,0x4fe9ff,26,5,3,S.speed*.2);removeItem(it);}
   else{crash();return;}}}}
function update(dt){
 const lv=1+Math.floor(S.dist/600);if(lv>S.level){S.level=lv;banner('Level '+lv);sfxPower();}
 const base=Math.min(52,22+(S.level-1)*2.4);
 S.boosting=boostHeld&&S.boost>0;if(boostHeld&&S.boost<=0)boostHeld=false;
 const speed=base*(S.boosting?1.55:1);S.speed=speed;
 S.dist+=speed*dt;S.score+=dt*speed*.6*(S.boosting?2:1);
 S.boost=S.boosting?Math.max(0,S.boost-22*dt):Math.min(100,S.boost+1.5*dt);
 S.x+=((S.lane-1)*LANE-S.x)*Math.min(1,dt*14);
 if(S.y>0||S.vy>0){S.vy-=26*dt;S.y+=S.vy*dt;if(S.y<=0){S.y=0;S.vy=0;if(S.slideQ){S.slideQ=0;S.slide=.75;sfxSlide();}else emit(S.x,.05,0,0x27e6ff,6,1.5,.8,speed*.4);}}
 S.slide=Math.max(0,S.slide-dt);S.inv=Math.max(0,S.inv-dt);
 moveWorld(speed*dt);
 for(const it of items){it.z+=(speed-it.v)*dt;it.g.position.z=it.z;if(it.type==='coin')it.g.rotation.y+=dt*4;else if(it.type==='orb'){it.g.rotation.y+=dt*2;it.g.userData.ring.rotation.x+=dt*3;it.g.position.y=1.1+Math.sin(time*4)*.12;}}
 for(const it of items.slice())if(it.z>14)removeItem(it);
 spawnDist+=speed*dt;const gap=Math.max(15,26-S.level*1.2);if(spawnDist>=gap){spawnDist=0;spawnPattern(-210);}
 checkHits();
 if(S.y<=.01&&S.slide<=0&&Math.random()<.5)emit(S.x,.08,.1,Math.random()<.5?0xff9a2e:0x27e6ff,1,.5,.9,speed*.5);
 shake*=Math.exp(-5*dt);}
function animRunner(dt){
 const r=runner,air=S.y>.02,sl=S.slide>0&&!air;
 r.root.position.set(S.x,S.y,0);
 S.phase+=dt*((mode==='menu'?10:S.speed)*.55+4);
 const ph=S.phase;let pr=.22,py=0,hipL,hipR,knL,knR,arL,arR,elb=-1.15;
 if(S.dead){pr=1.5;py=.2;hipL=.3;hipR=-.2;knL=.4;knR=.4;arL=-1.3;arR=-1.3;}
 else if(sl){pr=-1.2;py=.15;hipL=hipR=-1.35;knL=knR=.15;arL=arR=.6;elb=-.3;}
 else if(air){pr=.1;hipL=-.7;hipR=.35;knL=1.1;knR=.6;arL=-1.2;arR=-.6;}
 else{const s=Math.sin(ph);hipL=s*.95;hipR=-s*.95;knL=.55+.55*Math.sin(ph+1.4);knR=.55+.55*Math.sin(ph+1.4+Math.PI);arL=-s*.9;arR=s*.9;}
 const k=Math.min(1,dt*16);
 r.pose.rotation.x+=(pr-r.pose.rotation.x)*k;r.pose.position.y+=(py-r.pose.position.y)*k;
 r.lL.hp.rotation.x+=(hipL-r.lL.hp.rotation.x)*k;r.lR.hp.rotation.x+=(hipR-r.lR.hp.rotation.x)*k;
 r.lL.kn.rotation.x+=(knL-r.lL.kn.rotation.x)*k;r.lR.kn.rotation.x+=(knR-r.lR.kn.rotation.x)*k;
 r.aL.sh.rotation.x+=(arL-r.aL.sh.rotation.x)*k;r.aR.sh.rotation.x+=(arR-r.aR.sh.rotation.x)*k;
 r.aL.el.rotation.x=r.aR.el.rotation.x=elb;
 r.pony.rotation.x=.45+Math.sin(ph*2)*.2;
 r.root.rotation.z=(S.lane-1)*0+((S.lane-1)*LANE-S.x)*.06;
 r.shield.visible=S.power>0||S.inv>0;if(r.shield.visible){r.shield.material.opacity=.14+.06*Math.sin(time*8);r.shield.scale.setScalar(1+.04*Math.sin(time*6));}
 r.flame.visible=S.boosting;if(S.boosting)r.flame.scale.set(1,1+Math.random()*.3,1);}

let last=0,fov=70;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-(last||now))/1000);last=now;time+=dt;
 if(mode==='play')update(dt);
 else if(mode==='menu'){S.speed=10;moveWorld(10*dt);}
 else if(mode==='dead'){S.deadT+=dt;S.speed*=Math.exp(-4*dt);moveWorld(S.speed*dt);shake*=Math.exp(-5*dt);if(S.y>0){S.vy-=26*dt;S.y=Math.max(0,S.y+S.vy*dt);}if(S.deadT>1.2)gameOver();}
 if(mode!=='pause'&&mode!=='over')animRunner(dt);
 if(mode!=='pause')updateParticles(dt);
 const tf=70+(S.boosting?14:0)+clamp((S.speed-20)/40,0,1)*8;fov+=(tf-fov)*Math.min(1,dt*5);
 if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix();}
 const sh=shake*.25;camera.position.set(S.x*.5+(Math.random()-.5)*sh,3.6+(Math.random()-.5)*sh,7);camera.lookAt(S.x*.6,1.6,-9);
 renderer.render(scene,camera);
 if(mode!=='menu')hudTick();}

/* ---------- boot ---------- */
function boot(){
 try{
  applyQuality();addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);
  mode='menu';showMenu('main');$('#loading').hidden=true;requestAnimationFrame(frame);
 }catch(err){$('#loading').textContent='Something went wrong: '+err.message;}}
setTimeout(boot,30);
})();
