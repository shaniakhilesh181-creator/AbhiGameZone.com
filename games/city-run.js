const $=id=>document.getElementById(id);
const rd=new THREE.WebGLRenderer({antialias:true});rd.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(rd.domElement);
const sc=new THREE.Scene();const sk=document.createElement('canvas');sk.width=2;sk.height=256;const sq=sk.getContext('2d'),sgr=sq.createLinearGradient(0,0,0,256);sgr.addColorStop(0,'#04061f');sgr.addColorStop(.5,'#1a0b52');sgr.addColorStop(.78,'#5a1a8c');sgr.addColorStop(1,'#c2308f');sq.fillStyle=sgr;sq.fillRect(0,0,2,256);sc.background=new THREE.CanvasTexture(sk);sc.fog=new THREE.Fog(0x3a1068,25,160);
const cam=new THREE.PerspectiveCamera(70,1,.1,600);
function rs(){rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
sc.add(new THREE.HemisphereLight(0x9a80ff,0x301070,1.2));
const mat=(c,e=.5)=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:e});
const mMg=mat(0xff3df0,.9),mRed=mat(0xff2a4a),mOr=mat(0xffa020,.9),mCy=mat(0x19e6ff,.8),mWh=mat(0xffffff,.4),mDk=new THREE.MeshLambertMaterial({color:0x2a1650}),mGold=mat(0xffc21a,.8);
// road
const cv=document.createElement('canvas');cv.width=cv.height=128;let g=cv.getContext('2d');
g.fillStyle='#17133f';g.fillRect(0,0,128,128);g.fillStyle='#19e6ff';g.fillRect(0,0,4,128);g.fillRect(124,0,4,128);
g.fillStyle='#ff3df0';g.fillRect(4,0,2,128);g.fillRect(122,0,2,128);g.fillStyle='#9fb8ff';[43,85].forEach(x=>g.fillRect(x-1,0,3,56));
const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(1,30);
const road=new THREE.Mesh(new THREE.PlaneGeometry(9,300),new THREE.MeshBasicMaterial({map:tx}));road.rotation.x=-Math.PI/2;road.position.y=.02;sc.add(road);
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(200,300),new THREE.MeshLambertMaterial({color:0x0d0a28}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
// buildings
const wc=document.createElement('canvas');wc.width=64;wc.height=128;g=wc.getContext('2d');g.fillStyle='#0b0e30';g.fillRect(0,0,64,128);
for(let y=4;y<124;y+=10)for(let x=4;x<60;x+=10)if(Math.random()<.5){g.fillStyle=['#ffd27a','#19e6ff','#ff7be8'][(Math.random()*3)|0];g.fillRect(x,y,5,6)}
const wt=new THREE.CanvasTexture(wc),bc=[0xff7be8,0x6fe8ff,0xffc060,0xa88cff],bd=[],BL=352;wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(1,3);const wt2=wt.clone();wt2.repeat.set(2,8);wt2.needsUpdate=true;
const SM=[];['NEON RUN','CYBERDRIVE','24H RAMEN','ARCADE','HOTEL','NIGHT CLUB','HOLO SHOP','TURBO'].forEach((t,i)=>{const c=document.createElement('canvas');c.width=256;c.height=80;const q=c.getContext('2d');q.fillStyle='#0a0620';q.fillRect(0,0,256,80);const col=['#ff3df0','#19e6ff','#ffb020','#9d5cff'][i%4];q.strokeStyle=col;q.lineWidth=5;q.strokeRect(5,5,246,70);q.fillStyle=col;q.shadowColor=col;q.shadowBlur=14;q.font='900 28px Arial Black,Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(t,128,42);SM.push(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}))});
function place(m,z){const u=m.userData,f=u.far,h=f?55+Math.random()*80:12+Math.random()*45;m.scale.y=h;
const x=u.s*((f?26:7.5)+u.w/2+Math.random()*(f?30:4));m.position.set(x,h/2,z);m.material.color.setHex(bc[(Math.random()*4)|0]);
const sn=u.sign;if(sn){if(Math.random()<.85){sn.visible=true;sn.material=SM[(Math.random()*SM.length)|0];sn.position.set(x-u.s*(u.w/2+.06),5+Math.random()*10,z);sn.rotation.y=-u.s*Math.PI/2}else sn.visible=false}}
const SG=new THREE.PlaneGeometry(6,1.9);
for(let i=0;i<74;i++){const far=i>=44,w=far?10+Math.random()*10:5+Math.random()*5,m=new THREE.Mesh(new THREE.BoxGeometry(w,1,w),new THREE.MeshBasicMaterial({map:far?wt2:wt}));
const sn=far?null:new THREE.Mesh(SG,SM[0]);if(sn)sc.add(sn);m.userData={s:i%2?1:-1,w,far,sign:sn};place(m,far?20-((i-44)>>1)*24:20-(i>>1)*16);sc.add(m);bd.push(m)}
const sp=[];for(let i=0;i<300;i++)sp.push((Math.random()-.5)*300,40+Math.random()*80,-Math.random()*150);
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.8,fog:false}));sc.add(stars);
// lamps, fences, moon
const lamps=[];for(let i=0;i<24;i++){const s=i%2?1:-1,gp=new THREE.Group();bx(.12,5.5,.12,mDk,0,2.75,0,gp);bx(1.4,.1,.1,mDk,-s*.7,5.5,0,gp);bx(.6,.18,.34,i%4<2?mCy:mMg,-s*1.35,5.4,0,gp);gp.position.set(s*5.4,0,20-(i>>1)*24);sc.add(gp);lamps.push(gp)}
const fc=document.createElement('canvas');fc.width=16;fc.height=64;g=fc.getContext('2d');g.fillStyle='#120a30';g.fillRect(0,0,16,64);g.fillStyle='#ffa020';[10,26,42].forEach(y=>g.fillRect(0,y,16,8));
const ft=new THREE.CanvasTexture(fc),fn=[];
for(let i=0;i<80;i++){const s=i%2?1:-1,m=new THREE.Mesh(new THREE.BoxGeometry(.2,.9,7.6),new THREE.MeshBasicMaterial({map:ft}));m.position.set(s*4.8,.5,20-(i>>1)*8);sc.add(m);fn.push(m)}
const moon=new THREE.Group();moon.add(new THREE.Mesh(new THREE.SphereGeometry(14,24,16),new THREE.MeshBasicMaterial({color:0xd6c8ff,fog:false})));
moon.add(new THREE.Mesh(new THREE.SphereGeometry(21,20,14),new THREE.MeshBasicMaterial({color:0x8a5cff,transparent:true,opacity:.22,fog:false,depthWrite:false})));sc.add(moon);
// player
const P=new THREE.Group(),rig=new THREE.Group();P.add(rig);sc.add(P);
const pm=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.3});
function limb(w,l,c,x,y){const gg=new THREE.BoxGeometry(w,l,w);gg.translate(0,-l/2,0);const m=new THREE.Mesh(gg,pm(c));m.position.set(x,y,0);rig.add(m);return m}
const body=new THREE.Mesh(new THREE.BoxGeometry(.7,.9,.4),pm(0x1b6bff));body.position.y=1.15;rig.add(body);
const bk=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.05),mOr);bk.position.set(0,1.2,.22);rig.add(bk);
const hd=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),pm(0xc88a6a));hd.position.y=1.8;rig.add(hd);
const hr=new THREE.Mesh(new THREE.BoxGeometry(.48,.34,.46),pm(0x111122));hr.position.set(0,1.88,.05);rig.add(hr);
const LL=limb(.26,.8,0x19e6ff,-.18,.8),RL=limb(.26,.8,0x19e6ff,.18,.8),LA=limb(.2,.7,0xff9a20,-.46,1.55),RA=limb(.2,.7,0xff9a20,.46,1.55);
const pl=new THREE.PointLight(0x19e6ff,1.6,12);pl.position.set(0,.5,0);P.add(pl);
// obstacles
const L3=[-3,0,3],ob=[],co=[];
const coinG=new THREE.CylinderGeometry(.5,.5,.12,18);coinG.rotateX(Math.PI/2);
function bx(w,h,d,m,x,y,z,gr){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);gr.add(o)}
function mk(t){const gr=new THREE.Group();
if(t==='low'){bx(2.6,.55,.25,mRed,0,.75,0,gr);bx(2.6,.1,.28,mWh,0,.75,0,gr);[-1.1,1.1].forEach(x=>{bx(.12,.75,.12,mDk,x,.38,0,gr);bx(.2,.2,.2,mOr,x,1.15,0,gr)})}
else if(t==='high'){[-1.3,1.3].forEach(x=>bx(.15,2.2,.15,mDk,x,1.1,0,gr));bx(2.8,.5,.3,mCy,0,1.7,0,gr)}
else{bx(2.2,2.4,2.2,new THREE.MeshLambertMaterial({color:0x1a1040,emissive:0xff3df0,emissiveIntensity:.35}),0,1.2,0,gr);bx(2.3,.12,2.3,mCy,0,2.4,0,gr)}
return gr}
function addOb(t,l,z){const m=mk(t);m.position.set(L3[l],0,z);sc.add(m);ob.push({m,t,x:L3[l],z})}
function row(z){const r=Math.random(),T=['low','high','block'],rt=()=>T[(Math.random()*3)|0],free=(Math.random()*3)|0;let cl=free,cy=1.2;
if(r<.3){const t=Math.random()<.5?'low':'high';for(let i=0;i<3;i++)addOb(t,i,z);cy=t==='low'?2.3:1.2;cl=(Math.random()*3)|0}
else if(r<.7){const t=rt();for(let i=0;i<3;i++)if(i!==free)addOb(t,i,z)}
else{const l=(Math.random()*3)|0;addOb(rt(),l,z);cl=(l+1+((Math.random()*2)|0))%3}
for(let k=0;k<5;k++){const c=new THREE.Mesh(coinG,mGold);c.position.set(L3[cl],cy,z-4-k*2.2);sc.add(c);co.push(c)}}
// audio
let ac,ms,mOn=true,mst=false,stp=0,nT=0,nb;
function startM(){if(mst){if(ac.state==='suspended')ac.resume();return}mst=true;ac=new(window.AudioContext||window.webkitAudioContext)();ms=ac.createGain();ms.gain.value=.5;ms.connect(ac.destination);
nb=ac.createBuffer(1,4000,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<4000;i++)d[i]=Math.random()*2-1;nT=ac.currentTime+.1;setInterval(sched,100)}
function nt(m,t,du,ty,v){const o=ac.createOscillator(),gn=ac.createGain();o.type=ty;o.frequency.value=440*Math.pow(2,(m-69)/12);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+du);o.connect(gn);gn.connect(ms);o.start(t);o.stop(t+du)}
function sched(){const sd=60/132/4;while(nT<ac.currentTime+.3){const s=stp%64,r=[45,41,43,40][Math.floor(s/16)%4],t=nT;
if(s%2===0)nt(r+(s%4===2?12:0),t,.2,'sawtooth',.14);nt(r+24+[0,7,12,7,15,12,7,3][s%8],t,.14,'square',.035);
if(s%4===0){const o=ac.createOscillator(),gn=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);gn.gain.setValueAtTime(.7,t);gn.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(gn);gn.connect(ms);o.start(t);o.stop(t+.2)}
if(s%4===2){const n=ac.createBufferSource(),gn=ac.createGain(),f=ac.createBiquadFilter();n.buffer=nb;f.type='highpass';f.frequency.value=7000;gn.gain.setValueAtTime(.2,t);gn.gain.exponentialRampToValueAtTime(.001,t+.05);n.connect(f);f.connect(gn);gn.connect(ms);n.start(t)}
stp++;nT+=sd}}
function sfx(m,du,ty='square'){if(mst&&mOn)nt(m,ac.currentTime,du,ty,.15)}
$('mus').onclick=()=>{startM();mOn=!mOn;ms.gain.value=mOn?.5:0;$('mus').textContent=mOn?'♪ ON':'♪ OFF'};
// game
let state='menu',pz=0,z0=0,px=0,py=0,vy=0,lane=0,slide=0,lives=3,coins=0,dist=0,level=1,meter=0,boost=false,invul=0,spawnZ=-60,tm=0,shake=0,msgT=0;
function msg(t){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=1.4}
function reset(){ob.concat(co).forEach(o=>sc.remove(o.m||o));ob.length=co.length=0;z0=pz;spawnZ=pz-70;px=py=vy=lane=slide=0;lives=3;coins=0;dist=0;level=1;meter=0;boost=false;invul=0;state='play';$('ov').style.display='none';$('rst').style.display='none';startM()}
function over(){state='over';sfx(90,.6,'sawtooth');$('go').textContent='↻ RETRY';$('sub').textContent='SCORE '+score()+'  •  '+dist.toFixed(0)+'m  •  🪙'+coins;$('ov').querySelector('h1').innerHTML='CRASH<br><span>!</span>';$('ov').style.display='flex'}
const score=()=>Math.floor(dist*2)+coins*10;
function act(a){if(state!=='play')return;if(a==='L')lane=Math.max(-1,lane-1);else if(a==='R')lane=Math.min(1,lane+1);
else if(a==='U'){if(py===0){vy=10.5;slide=0;sfx(520,.12)}}else if(a==='D'){if(py>0)vy=-18;slide=.7}else if(a==='B'&&meter>=30&&!boost){boost=true;msg('BOOST!');sfx(300,.4,'sawtooth')}}
$('go').onclick=()=>{if(state==='pause'){state='play';$('ov').style.display='none';$('rst').style.display='none'}else reset()};
const isF=location.protocol==='file:';
function pauseG(){if(state!=='play')return;state='pause';$('go').textContent='▶ RESUME';$('sub').textContent='PAUSED';$('ov').querySelector('h1').innerHTML='NEON<br><span>PAUSED</span>';$('rst').style.display='block';$('ov').style.display='flex'}
$('bk').onclick=()=>{if(isF)location.href='../index.html';else pauseG()};
$('rst').onclick=reset;
document.querySelectorAll('.cb').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();startM();act(b.dataset.a)}));
const km={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'U',ArrowDown:'D',KeyS:'D',KeyB:'B',ShiftLeft:'B'};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP')pauseG();if(km[e.code]){e.preventDefault();act(km[e.code])}if(state==='menu'&&e.code==='Enter')reset()});
let tsx=0,tsy=0,used=true;
addEventListener('touchstart',e=>{if(e.target.closest('.cb,#ov,#mus'))return;tsx=e.touches[0].clientX;tsy=e.touches[0].clientY;used=false},{passive:true});
addEventListener('touchmove',e=>{if(used||e.target.closest('.cb,#ov'))return;const dx=e.touches[0].clientX-tsx,dy=e.touches[0].clientY-tsy;
if(Math.hypot(dx,dy)>28){used=true;act(Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D'))}},{passive:true});
let last=performance.now();
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;const play=state==='play';
const sp0=Math.min(22+(level-1)*3.5,46)*(boost?1.5:1),spd=(state==='over'||state==='pause')?0:(play?sp0:14);pz-=spd*dt;
px+=(L3[lane+1]-px)*Math.min(1,dt*14);
if(py>0||vy>0){vy-=30*dt;py+=vy*dt;if(py<=0){py=0;vy=0}}
slide=Math.max(0,slide-dt);invul=Math.max(0,invul-dt);
if(play){dist=z0-pz;const nl=1+Math.floor(dist/400);if(nl>level){level=nl;msg('LEVEL '+level);sfx(700,.3)}
if(boost){meter-=dt*20;if(meter<=0){meter=0;boost=false}}
while(spawnZ>pz-150){row(spawnZ);spawnZ-=15+Math.random()*10}
for(let i=ob.length-1;i>=0;i--){const o=ob[i];if(o.z>pz+12){sc.remove(o.m);ob.splice(i,1);continue}
if(!o.dead&&Math.abs(o.z-pz)<.9&&Math.abs(o.x-px)<1.25&&(o.t==='low'?py<.95:o.t==='high'?slide<=0:true)){
if(boost){o.dead=true;sc.remove(o.m);coins+=1;sfx(200,.2)}else if(invul<=0){lives--;invul=1.6;shake=.6;sfx(110,.3,'sawtooth');if(lives<=0)over()}}}
for(let i=co.length-1;i>=0;i--){const c=co[i];c.rotation.y+=dt*4;if(c.position.z>pz+12){sc.remove(c);co.splice(i,1);continue}
if(Math.abs(c.position.z-pz)<1.1&&Math.abs(c.position.x-px)<1.2&&Math.abs(c.position.y-(py+1))<1.2){sc.remove(c);co.splice(i,1);coins++;meter=Math.min(100,meter+4);sfx(1100+Math.min(coins%8,7)*60,.1)}}}
tm+=dt*(spd+6)*.45;const s=Math.sin(tm);
if(py>0){LL.rotation.x=-.9;RL.rotation.x=.5;LA.rotation.x=-2.4;RA.rotation.x=-2.4}else{LL.rotation.x=s*.95;RL.rotation.x=-s*.95;LA.rotation.x=-s*.9;RA.rotation.x=s*.9}
rig.rotation.x=slide>0?-1.3:.12;rig.position.y=slide>0?-.1:Math.abs(s)*.08;rig.rotation.z=(L3[lane+1]-px)*-.05;
P.position.set(px,py,pz);P.visible=invul<=0||Math.floor(t/80)%2===0;
for(const b of bd)if(b.position.z>pz+25)place(b,b.position.z-(b.userData.far?360:BL));
for(const l of lamps)if(l.position.z>pz+25)l.position.z-=288;for(const f of fn)if(f.position.z>pz+25)f.position.z-=320;moon.position.set(45,60,pz-300);
road.position.z=pz-100;gnd.position.z=pz-60;tx.offset.y=-pz/10;stars.position.z=pz;
shake=Math.max(0,shake-dt*2);
cam.fov+=((boost?86:70)-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix();
cam.position.set(px*.6+(Math.random()-.5)*shake,4.2+py*.3+(Math.random()-.5)*shake,pz+7.6);cam.lookAt(px*.5,1.4,pz-10);
if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
rd.render(sc,cam);
$('sc').textContent=score().toLocaleString();$('cn').textContent=coins;$('lv').textContent=level;$('di').textContent=Math.floor(dist)+'m';$('pw').textContent=Math.max(0,lives);$('bu').style.width=meter+'%';$('bb').style.opacity=meter>=30?1:.55;$('bb').style.setProperty('--p',meter);$('bk').style.display=(isF||state==='play')?'block':'none'}
requestAnimationFrame(loop);
