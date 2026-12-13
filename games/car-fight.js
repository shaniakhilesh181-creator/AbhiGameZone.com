const R=document.createElement('canvas');document.body.prepend(R);
const rd=new THREE.WebGLRenderer({canvas:R,antialias:true});
rd.setPixelRatio(Math.min(devicePixelRatio,1.5));
const sc=new THREE.Scene();sc.background=new THREE.Color(0x0b0620);sc.fog=new THREE.FogExp2(0x2a0c4a,0.011);
const cam=new THREE.PerspectiveCamera(65,1,0.1,400);
function rs(){rd.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
sc.add(new THREE.HemisphereLight(0xb050ff,0x200840,0.9));
const gr=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshLambertMaterial({color:0x1a0a2e}));
gr.rotation.x=-Math.PI/2;sc.add(gr);
const gd=new THREE.GridHelper(500,50,0xff2bd6,0x6a1b9a);gd.position.y=0.02;sc.add(gd);
const B=130;
// city
const cols=[0xff3df0,0x3dd5ff,0xffb020,0x9d5cff];
for(let i=0;i<90;i++){const a=Math.random()*6.283,d=B+10+Math.random()*60,h=15+Math.random()*60,w=8+Math.random()*14;
const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),new THREE.MeshLambertMaterial({color:0x141030,emissive:cols[i%4],emissiveIntensity:0.18}));
m.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d);sc.add(m);}
// walls
const wm=new THREE.MeshBasicMaterial({color:0xff3df0});
[[0,B],[0,-B]].forEach(p=>{const w=new THREE.Mesh(new THREE.BoxGeometry(2*B,1.2,0.6),wm);w.position.set(p[0],0.6,p[1]);sc.add(w)});
[[B,0],[-B,0]].forEach(p=>{const w=new THREE.Mesh(new THREE.BoxGeometry(0.6,1.2,2*B),wm);w.position.set(p[0],0.6,p[1]);sc.add(w)});
// containers + cones
const obs=[];
for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(4,3,12),new THREE.MeshLambertMaterial({color:0xb01020,emissive:0x400008}));
m.position.set((Math.random()-.5)*200,1.5,(Math.random()-.5)*200);m.rotation.y=Math.random()*3;sc.add(m);obs.push({x:m.position.x,z:m.position.z,r:5})}
for(let i=0;i<28;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(0.7,1.6,10),new THREE.MeshLambertMaterial({color:0xff5a1f,emissive:0x802000}));
m.position.set((Math.random()-.5)*230,0.8,(Math.random()-.5)*230);sc.add(m);obs.push({x:m.position.x,z:m.position.z,r:1.6})}
for(let i=0;i<6;i++){const l=new THREE.PointLight([0xff3df0,0x3dd5ff,0xffb020][i%3],1.4,90);l.position.set((Math.random()-.5)*200,12,(Math.random()-.5)*200);sc.add(l)}
// car
const car=new THREE.Group();
const bm=new THREE.MeshLambertMaterial({color:0x2a5cff,emissive:0x0a1a66});
const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);car.add(o);return o};
add(new THREE.BoxGeometry(1.9,0.6,4.2),bm,0,0.6,0);
add(new THREE.BoxGeometry(1.6,0.55,2),new THREE.MeshLambertMaterial({color:0x10142e}),0,1.12,-0.2);
add(new THREE.BoxGeometry(2.2,0.08,0.7),new THREE.MeshLambertMaterial({color:0x111}),0,1.35,-2.05);
[-0.7,0.7].forEach(x=>{add(new THREE.BoxGeometry(0.08,0.5,0.4),new THREE.MeshLambertMaterial({color:0x111}),x,1.1,-2.0);
add(new THREE.BoxGeometry(0.4,0.2,0.1),new THREE.MeshBasicMaterial({color:0xff2020}),x,0.75,-2.12)});
[[-1,1.4],[1,1.4],[-1,-1.4],[1,-1.4]].forEach(p=>{const w=add(new THREE.CylinderGeometry(0.38,0.38,0.3,14),new THREE.MeshLambertMaterial({color:0x080808}),p[0]*0.95,0.38,p[1]);w.rotation.z=Math.PI/2});
const cl=new THREE.PointLight(0xff40ff,1.2,14);cl.position.y=1;car.add(cl);
sc.add(car);
// smoke
const sm=[];const sg=new THREE.SphereGeometry(1,8,6);
for(let i=0;i<90;i++){const m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0xc040ff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.userData.t=0;sc.add(m);sm.push(m)}
let si=0;
function puff(x,z){const m=sm[si++%sm.length];m.position.set(x,0.4,z);m.userData.t=1;m.visible=true;m.scale.setScalar(0.5)}
// state
const k={left:0,right:0,gas:0,brake:0,hb:0,fire:0};
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'hb',KeyF:'fire',KeyJ:'fire'};
addEventListener('keydown',e=>{if(map[e.code]){k[map[e.code]]=1;e.preventDefault()}});
addEventListener('keyup',e=>{if(map[e.code])k[map[e.code]]=0});
document.querySelectorAll('button').forEach(b=>{const n=b.dataset.k;
const on=e=>{if(e.pointerType==='touch')return;k[n]=1;b.classList.add('on');e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}if(navigator.vibrate)navigator.vibrate(8)},off=e=>{if(e.pointerType==='touch')return;k[n]=0;b.classList.remove('on')};
b.addEventListener('pointerdown',on);['pointerup','pointercancel'].forEach(t=>b.addEventListener(t,off));
b.addEventListener('contextmenu',e=>e.preventDefault())});
const st=document.getElementById('steer'),sl=document.getElementById('sl'),sr=document.getElementById('sr');
function sset(e){const r=st.getBoundingClientRect(),m=e.clientX<r.left+r.width/2;k.left=m?1:0;k.right=m?0:1;sl.classList.toggle('on',m);sr.classList.toggle('on',!m)}
function sclr(e){if(e&&e.pointerType==='touch')return;k.left=k.right=0;sl.classList.remove('on');sr.classList.remove('on')}
st.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;e.preventDefault();try{st.setPointerCapture(e.pointerId)}catch(_){}sset(e);if(navigator.vibrate)navigator.vibrate(6)});
st.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&st.hasPointerCapture&&st.hasPointerCapture(e.pointerId))sset(e)});
['pointerup','pointercancel'].forEach(t=>st.addEventListener(t,sclr));
st.addEventListener('contextmenu',e=>e.preventDefault());
const tb=[...document.querySelectorAll('[data-k]')];
function tsync(e){const a={left:0,right:0,gas:0,brake:0,hb:0,fire:0};
for(const t of e.touches){const el=document.elementFromPoint(t.clientX,t.clientY);if(!el)continue;const b=el.closest('[data-k]');
if(b){a[b.dataset.k]=1;continue}
if(el.closest('#steer')){const r=st.getBoundingClientRect();if(t.clientX<r.left+r.width/2)a.left=1;else a.right=1}}
for(const q in a)k[q]=a[q];
tb.forEach(b=>b.classList.toggle('on',!!a[b.dataset.k]));sl.classList.toggle('on',!!a.left);sr.classList.toggle('on',!!a.right)}
['touchstart','touchmove','touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(e.target.closest&&e.target.closest('#menu,#back,#mus'))return;if(e.cancelable)e.preventDefault();tsync(e)},{passive:false}));
let x=0,z=0,h=0,vx=0,vz=0,steer=0,total=0,cur=0,dT=0,idle=0,mult=1;
// ===== MUSIC (synthwave, WebAudio) =====
let ac,master,mOn=true,mSt=false,stp=0,nT=0,nb;
function startMusic(){if(mSt){if(ac.state==='suspended')ac.resume();return}mSt=true;
ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=0.5;master.connect(ac.destination);
nb=ac.createBuffer(1,4000,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<4000;i++)d[i]=Math.random()*2-1;
nT=ac.currentTime+0.1;setInterval(sched,100)}
function nt(m,t,du,ty,v){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=440*Math.pow(2,(m-69)/12);
g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+du);o.connect(g);g.connect(master);o.start(t);o.stop(t+du)}
function sched(){const sd=60/124/4;while(nT<ac.currentTime+0.3){const s=stp%64,r=[45,41,43,40][Math.floor(s/16)%4],t=nT;
if(s%2===0)nt(r+(s%4===2?12:0),t,0.2,'sawtooth',0.14);
nt(r+24+[0,7,12,7,15,12,7,3][s%8],t,0.14,'square',0.035);
if(s%4===0){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+0.15);
g.gain.setValueAtTime(0.7,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.2);o.connect(g);g.connect(master);o.start(t);o.stop(t+0.2)}
if(s%4===2){const n=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();n.buffer=nb;f.type='highpass';f.frequency.value=7000;
g.gain.setValueAtTime(0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.05);n.connect(f);f.connect(g);g.connect(master);n.start(t)}
stp++;nT+=sd}}
function sfx(fr,du){if(!mSt||!mOn)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr/4,t+du);
g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+du);o.connect(g);g.connect(master);o.start(t);o.stop(t+du)}
addEventListener('pointerdown',startMusic,{once:true});addEventListener('keydown',startMusic,{once:true});
$m=document.getElementById('mus');$m.onclick=()=>{startMusic();mOn=!mOn;master.gain.value=mOn?0.5:0;$m.textContent=mOn?'♪ MUSIC ON':'♪ MUSIC OFF'};
// ===== CAR FIGHT =====
let php=100,pcd=0,rc=0,msgT=0;const en=[],bl=[],bg=new THREE.SphereGeometry(0.3,6,6);
function mkE(){const g=new THREE.Group();const a=(geo,mat,px,py,pz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(px,py,pz);g.add(o)};
a(new THREE.BoxGeometry(1.9,0.6,4.2),new THREE.MeshLambertMaterial({color:0xcc1030,emissive:0x500010}),0,0.6,0);
a(new THREE.BoxGeometry(1.6,0.55,2),new THREE.MeshLambertMaterial({color:0x180812}),0,1.12,-0.2);
a(new THREE.BoxGeometry(1.6,0.12,0.1),new THREE.MeshBasicMaterial({color:0xffee00}),0,0.7,2.1);
sc.add(g);return{g,x:0,z:0,h:0,f:0,hp:100,dead:0,fc:2}}
function spawn(e){const a=Math.random()*6.283;e.x=Math.sin(a)*100;e.z=Math.cos(a)*100;e.h=a+3.14;e.f=0;e.hp=100;e.dead=0;e.g.visible=true}
for(let i=0;i<4;i++){const e=mkE();spawn(e);e.fc=2+i;en.push(e)}
function shoot(px,pz,a,own){const m=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:own?0x40ffff:0xff4020}));m.position.set(px+Math.sin(a)*2.6,1,pz+Math.cos(a)*2.6);m.scale.setScalar(own?1:1.5);sc.add(m);
const v=own?110:55;bl.push({m,vx:Math.sin(a)*v,vz:Math.cos(a)*v,t:1.4,own})}
function msg(t){const m=document.getElementById('msg');m.textContent=t;m.style.opacity=1;msgT=1.3}
function hurtP(n){php-=n;sfx(120,0.2);if(php<=0){php=100;cur=0;dT=0;mult=1;x=0;z=0;vx=0;vz=0;msg('WRECKED!')}}
function fight(dt){pcd-=dt;rc-=dt;msgT-=dt;if(msgT<=0)document.getElementById('msg').style.opacity=0;
if(k.fire&&pcd<=0){shoot(x,z,h,1);pcd=0.18;sfx(900,0.12)}
for(const e of en){if(e.dead>0){e.dead-=dt;if(e.dead<=0)spawn(e);continue}
const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1;let df=Math.atan2(dx,dz)-e.h;df=Math.atan2(Math.sin(df),Math.cos(df));
e.h+=Math.max(-1,Math.min(1,df*2))*dt*2.2;e.f+=((d>8?26:14)-e.f)*dt*1.2;
e.x=Math.max(-B+3,Math.min(B-3,e.x+Math.sin(e.h)*e.f*dt));e.z=Math.max(-B+3,Math.min(B-3,e.z+Math.cos(e.h)*e.f*dt));
e.g.position.set(e.x,0,e.z);e.g.rotation.y=e.h;
if(d<3.8&&rc<=0){const rel=Math.hypot(vx-Math.sin(e.h)*e.f,vz-Math.cos(e.h)*e.f);if(rel>6){hurtP(Math.min(25,rel*0.6));e.hp-=rel*0.9+8;rc=0.5;vx+=dx/d*10;vz+=dz/d*10;e.f*=0.3}}
e.fc-=dt;if(e.fc<=0&&d<70&&Math.abs(df)<0.4){shoot(e.x,e.z,e.h,0);e.fc=1.5+Math.random()*1.5}
if(e.hp<=0){e.dead=3;e.g.visible=false;total+=1500;for(let i=0;i<6;i++)puff(e.x+Math.random()*3-1.5,e.z+Math.random()*3-1.5);sfx(200,0.4);msg('KO  +1500')}}
for(let i=bl.length-1;i>=0;i--){const b=bl[i];b.m.position.x+=b.vx*dt;b.m.position.z+=b.vz*dt;b.t-=dt;let hit=false;
if(b.own){for(const e of en){if(e.dead>0)continue;if(Math.hypot(b.m.position.x-e.x,b.m.position.z-e.z)<2.6){e.hp-=25;hit=true;sfx(300,0.1);break}}}
else if(Math.hypot(b.m.position.x-x,b.m.position.z-z)<2.2){hurtP(8);hit=true}
if(hit||b.t<=0){sc.remove(b.m);b.m.material.dispose();bl.splice(i,1)}}
document.getElementById('hpi').style.width=Math.max(0,php)+'%'}
let paused=true;const mn=document.getElementById('menu'),pb=document.getElementById('play');
function openMenu(){paused=true;for(const q in k)k[q]=0;document.querySelectorAll('#ctl .on').forEach(e=>e.classList.remove('on'));pb.textContent='▶ RESUME';mn.style.display='flex';bk.style.display=isF?'block':'none'}
function closeMenu(){startMusic();paused=false;last=performance.now();mn.style.display='none';bk.style.display='block'}
pb.onclick=closeMenu;const bk=document.getElementById('back'),isF=location.protocol==='file:';
bk.style.display=isF?'block':'none';
bk.onclick=()=>{if(isF)location.href='../index.html';else if(!paused)openMenu()};
document.getElementById('rst').onclick=()=>{x=z=0;h=0;vx=vz=0;total=cur=0;dT=0;idle=0;mult=1;php=100;en.forEach(e=>spawn(e));bl.forEach(b=>sc.remove(b.m));bl.length=0;closeMenu()};
addEventListener('keydown',e=>{if(e.code==='Escape')openMenu()});
const names=['Evan Kennedy','Hayato Matsumoto','Raul Popescu','Rahim Sherrif','Mia Chen','Luca Rossi','Sven Berg','Aiko Tanaka','Omar Haddad','Ben Carter'];
const ai=[];for(let i=0;i<21;i++)ai.push({n:names[i%10]+(i>9?' '+i:''),s:20000+Math.random()*200000,r:300+Math.random()*900});
const $=id=>document.getElementById(id);
function ord(n){return n+(n%10==1&&n!=11?'ST':n%10==2&&n!=12?'ND':n%10==3&&n!=13?'RD':'TH')}
let last=performance.now(),lt=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,0.05);last=t;if(paused){rd.render(sc,cam);return}
const sx=Math.sin(h),sz=Math.cos(h),cx=Math.cos(h),cz=-Math.sin(h);
let f=vx*sx+vz*sz,l=vx*cx+vz*cz;
const ts=k.right-k.left;steer+=(ts-steer)*Math.min(1,dt*8);
f+=(k.gas*30-k.brake*(f>0?40:15))*dt;f*=1-0.25*dt;f=Math.max(-12,Math.min(f,58));
h+=steer*dt*2.3*Math.max(-1,Math.min(1,f/10));
const sl=Math.abs(steer)>0.3&&k.gas&&f>14;
const grip=k.hb?0.5:(sl?1.3:4.5);
l*=Math.exp(-grip*dt);if(k.hb)f*=1-0.5*dt;
const s2=Math.sin(h),c2=Math.cos(h);
vx=s2*f+c2*l;vz=c2*f-s2*l;
x+=vx*dt;z+=vz*dt;
if(Math.abs(x)>B-2){x=Math.sign(x)*(B-2);vx*=-0.4}
if(Math.abs(z)>B-2){z=Math.sign(z)*(B-2);vz*=-0.4}
for(const o of obs){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d<o.r+1.2){vx=vx*0.5+dx/d*4;vz=vz*0.5+dz/d*4;x=o.x+dx/d*(o.r+1.3);z=o.z+dz/d*(o.r+1.3)}}
const sp=Math.hypot(vx,vz),al=Math.abs(l);
const dr=sp>8&&al>3.5;
if(dr){dT+=dt;idle=0;mult=Math.min(8,1+Math.floor(dT/1.5));cur+=al*sp*dt*0.35*mult;
puff(x-s2*2+c2*0.9,z-c2*2-s2*0.9);puff(x-s2*2-c2*0.9,z-c2*2+s2*0.9)}
else{idle+=dt;if(idle>0.8&&cur>0){total+=cur;cur=0;dT=0;mult=1}}
car.position.set(x,0,z);car.rotation.y=h;car.rotation.z=-steer*0.03*Math.min(sp/20,1);
const tx=x-s2*8.5,tz=z-c2*8.5;
cam.position.x+=(tx-cam.position.x)*Math.min(1,dt*5);cam.position.z+=(tz-cam.position.z)*Math.min(1,dt*5);cam.position.y=3.6;
cam.lookAt(x+s2*5,1,z+c2*5);
for(const m of sm){if(m.userData.t>0){m.userData.t-=dt*0.9;m.material.opacity=Math.max(0,m.userData.t*0.4);m.scale.addScalar(dt*3);if(m.userData.t<=0)m.visible=false}}
fight(dt);rd.render(sc,cam);
// HUD
const pS=total+cur;
for(const a of ai)a.s+=a.r*dt*(0.6+Math.random()*0.8);
lt+=dt;if(lt>0.15){lt=0;
const all=ai.map(a=>({n:a.n,s:a.s})).concat([{n:'You',s:pS,me:1}]).sort((a,b)=>b.s-a.s);
const pi=all.findIndex(a=>a.me);$('pos').textContent=ord(pi+1);
const show=[0];for(let j=pi-2;j<=Math.min(pi+1,21);j++)if(j>0&&!show.includes(j))show.push(j);
$('lb').innerHTML=show.map(j=>`<div class="${all[j].me?'me':''}">${String(j+1).padStart(2,'0')} | ${all[j].n} ${Math.floor(all[j].s).toLocaleString()}</div>`).join('');
$('tot').textContent='⬤ '+Math.floor(total).toLocaleString();
$('cur').textContent=Math.floor(cur).toLocaleString();$('mult').textContent='X'+mult;
$('lbl').style.opacity=cur>0?1:0;
const mph=Math.round(sp*2.2);$('mph').textContent=mph;$('gear').textContent=Math.max(1,Math.min(6,1+Math.floor(mph/22)))}
}
requestAnimationFrame(loop);
