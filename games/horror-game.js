const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R=["###############","#P....#......K#","#.####.#.####.#","#.#A...#...#S.#","#.#.#########.#","#...#...K...#.#","###.#.#####.#.#","#K..#.#A....#.#","#.###.#.#.#...#","#.#...#.#S###.#","#.#.###.#...#M#","#S..B.M.###.#E#","###############"];
const C=4,MW=15,MH=13,cell=v=>Math.floor(v/C),ctr=i=>(i+.5)*C;
const at=(i,j)=>(i<0||j<0||i>=MW||j>=MH)?'#':R[j][i];
const wall=(i,j)=>{const c=at(i,j);return c==='#'||c==='B'};
function sol(x,z,r){return wall(cell(x-r),cell(z-r))||wall(cell(x+r),cell(z-r))||wall(cell(x-r),cell(z+r))||wall(cell(x+r),cell(z+r))}
function LOS(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.6);for(let i=1;i<n;i++){const t=i/n;if(at(cell(x0+(x1-x0)*t),cell(z0+(z1-z0)*t))==='#')return false}return true}
const rd=new THREE.WebGLRenderer({antialias:false});rd.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(rd.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color(0x040404);sc.fog=new THREE.FogExp2(0x040404,.09);
const cam=new THREE.PerspectiveCamera(75,1,.05,60);cam.rotation.order='YXZ';sc.add(cam);
function rs(){rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
sc.add(new THREE.AmbientLight(0x6a6a6a,.5));
const fl=new THREE.SpotLight(0xfff0d8,2.6,26,.55,.5,1.4);fl.position.set(0,0,0);fl.target.position.set(0,0,-10);cam.add(fl,fl.target);
function tex(base,n,rx,ry,brick){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,128,128);
if(brick){q.strokeStyle='#060606';q.lineWidth=3;for(let y=0;y<128;y+=32){q.beginPath();q.moveTo(0,y);q.lineTo(128,y);q.stroke();for(let x=((y/32)%2)*32;x<128;x+=64){q.beginPath();q.moveTo(x,y);q.lineTo(x,y+32);q.stroke()}}}
for(let i=0;i<n;i++){q.fillStyle='rgba('+(Math.random()<.5?'0,0,0':'255,255,255')+','+Math.random()*.12+')';q.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*10,2+Math.random()*10)}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
const wm=new THREE.MeshLambertMaterial({map:tex('#5c5c5c',500,1,1,true)});
const fm=new THREE.MeshLambertMaterial({map:tex('#3a3a3a',700,MW,MH)}),cm=new THREE.MeshLambertMaterial({map:tex('#202020',300,MW,MH)});
const fg=new THREE.PlaneGeometry(MW*C,MH*C),fp=new THREE.Mesh(fg,fm);fp.rotation.x=-Math.PI/2;fp.position.set(MW*C/2,0,MH*C/2);sc.add(fp);
const cp=new THREE.Mesh(fg,cm);cp.rotation.x=Math.PI/2;cp.position.set(MW*C/2,3.5,MH*C/2);sc.add(cp);
const bm=new THREE.MeshLambertMaterial({color:0x2a2a2a}),wg=new THREE.BoxGeometry(C,3.5,C);
const lights=[];
for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const c=R[j][i];
if(c==='#'){let open=false;for(const d of[[1,0],[-1,0],[0,1],[0,-1]])if(at(i+d[0],j+d[1])!=='#')open=true;if(open){const m=new THREE.Mesh(wg,wm);m.position.set(ctr(i),1.75,ctr(j));sc.add(m)}}
else if(c==='B'){const ew=at(i-1,j)!=='#'&&at(i+1,j)!=='#';for(let k=-4;k<=4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.07,3.5,.07),bm);b.position.set(ctr(i)+(ew?0:k*.45),1.75,ctr(j)+(ew?k*.45:0));sc.add(b)}
[.3,1.7,3.2].forEach(y=>{const r=new THREE.Mesh(new THREE.BoxGeometry(ew?.1:C,.1,ew?C:.1),bm);r.position.set(ctr(i),y,ctr(j));sc.add(r)})}}
[[3,1],[9,5],[11,8],[3,9],[7,11]].forEach(p=>{const l=new THREE.PointLight(0xffd8a0,1.1,11,1.6);l.position.set(ctr(p[0]),3,ctr(p[1]));sc.add(l);lights.push(l);
const bb=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:0xfff0c0}));bb.position.copy(l.position);sc.add(bb)});
// gun
const gun=new THREE.Group(),gm=new THREE.MeshLambertMaterial({color:0x2c2c2c}),sk=new THREE.MeshLambertMaterial({color:0x6a4a3a});
const gp=(g,m,x,y,z,rx)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;gun.add(o);return o};
gp(new THREE.CylinderGeometry(.02,.022,.75,8),gm,0,0,-.2,Math.PI/2);gp(new THREE.CylinderGeometry(.03,.03,.3,8),gm,0,-.04,-.05,Math.PI/2);
gp(new THREE.BoxGeometry(.06,.1,.3),new THREE.MeshLambertMaterial({color:0x3a2a1a}),0,-.07,.28);
gp(new THREE.BoxGeometry(.09,.09,.22),sk,.02,-.1,-.05);gp(new THREE.BoxGeometry(.11,.14,.5),new THREE.MeshLambertMaterial({color:0x252d22}),.1,-.16,.2,.25);
gun.position.set(.24,-.2,-.5);gun.rotation.y=.06;cam.add(gun);
const mf=new THREE.PointLight(0xffa050,0,8);mf.position.set(0,0,-.9);gun.add(mf);
// spiders
function mkSp(){const g=new THREE.Group(),dm=new THREE.MeshLambertMaterial({color:0x161616}),em=new THREE.MeshBasicMaterial({color:0xff1010});
const b=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),dm);b.scale.set(1,.8,1.4);b.position.y=2;g.add(b);
const h=new THREE.Mesh(new THREE.SphereGeometry(.32,10,8),dm);h.position.set(0,2.05,.85);g.add(h);
[[-.12,.1],[.12,.1],[-.2,0],[.2,0]].forEach(p=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.05,6,6),em);e.position.set(p[0],2.12+p[1],1.12);g.add(e)});
const legs=[];for(let i=0;i<8;i++){const sd=i<4?1:-1,ix=i%4,r=new THREE.Group(),u=new THREE.Group(),l=new THREE.Group();
r.position.set(sd*.3,2,(ix-1.5)*.4);r.rotation.y=-sd*(ix-1.5)*.4;u.rotation.z=-sd*1.1;
const ug=new THREE.CylinderGeometry(.05,.045,1.6,6);ug.translate(0,.8,0);u.add(new THREE.Mesh(ug,dm));
l.position.y=1.6;l.rotation.z=sd*1.35;const lg=new THREE.CylinderGeometry(.04,.015,2.8,6);lg.translate(0,-1.4,0);l.add(new THREE.Mesh(lg,dm));
u.add(l);r.add(u);g.add(r);legs.push({r,u,ix,sd,base:r.rotation.y})}
g.scale.setScalar(.85);sc.add(g);return{g,legs,b}}
// state
let state='menu',yaw=0,pitch=0,px=0,pz=0,hp=100,keys=0,ammo=6,res=18,fcd=0,rl=0,recoil=0,flash=0,shake=0,dmg=0,msgT=0,hbT=0,fireHeld=false,dist=null,dcell='',tt=0,killed=0;
const sp=[],pk=[];let exitM,sdSpawns=[];
function msg(t){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=2.2}
function bfs(){const ci=cell(px),cj=cell(pz);dist=R.map(r=>r.split('').map(()=>999));dist[cj][ci]=0;const q=[[ci,cj]];
while(q.length){const[x,y]=q.shift();for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+d[0],ny=y+d[1];if(!wall(nx,ny)&&dist[ny][nx]===999){dist[ny][nx]=dist[y][x]+1;q.push([nx,ny])}}}}
function clear(){sp.forEach(s=>sc.remove(s.g));sp.length=0;pk.forEach(p=>sc.remove(p.m));pk.length=0;if(exitM)sc.remove(exitM)}
function reset(){clear();sdSpawns=[];keys=0;ammo=6;res=18;hp=100;rl=0;fcd=0;killed=0;dcell='';
for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const c=R[j][i],x=ctr(i),z=ctr(j);
if(c==='P'){px=x;pz=z;yaw=-Math.PI/2;pitch=0}
else if(c==='S'){sdSpawns.push([x,z]);addSp(x,z)}
else if('KAM'.includes(c)){const m=new THREE.Mesh(new THREE.BoxGeometry(c==='K'?.25:.5,c==='K'?.25:.3,c==='K'?.25:.4),new THREE.MeshLambertMaterial({color:c==='K'?0xffc830:c==='A'?0x6a7a40:0xeeeeee,emissive:c==='K'?0xaa7000:c==='M'?0x440000:0x101808}));m.position.set(x,c==='K'?1.1:.3,z);sc.add(m);pk.push({m,t:c,x,z})}
else if(c==='E'){const d=[[0,1],[0,-1],[1,0],[-1,0]].find(d=>at(i+d[0],j+d[1])==='#')||[0,1];
exitM=new THREE.Mesh(new THREE.BoxGeometry(d[0]?.2:3,2.8,d[0]?3:.2),new THREE.MeshBasicMaterial({color:0xa01010}));exitM.position.set(x+d[0]*1.9,1.4,z+d[1]*1.9);sc.add(exitM);exitM.userData={x,z}}}
state='play';$('ov').style.display='none';$('rst').style.display='none';aud();msg('Chaabiyan dhoondo (0/3)');try{rd.domElement.requestPointerLock()}catch(_){}}
function addSp(x,z){const o=mkSp();Object.assign(o,{x,z,hp:7,dead:false,rt:0,tg:null,prev:null,cd:0,hit:0,stun:0,ang:0,v:2.4});o.g.position.set(x,0,z);sp.push(o)}
function hurt(n){hp-=n;dmg=1;shake=.5;sfxN(.3,500,.5,'lowpass');if(hp<=0)end(false)}
function end(win){state='over';try{document.exitPointerLock()}catch(_){}$('go').textContent='↻ RETRY';
$('ov').querySelector('h1').innerHTML=win?'YOU<br><span>ESCAPED</span>':'YOU<br><span>DIED</span>';$('sub').textContent=win?'Aap zinda bach nikle! Spiders maare: '+killed:'Spider ne pakad liya...';$('ov').style.display='flex'}
function pauseG(){if(state!=='play')return;state='pause';try{document.exitPointerLock()}catch(_){}$('go').textContent='▶ RESUME';$('sub').textContent='PAUSED';$('ov').querySelector('h1').innerHTML='<span>PAUSED</span>';$('rst').style.display='block';$('ov').style.display='flex'}
const isF=location.protocol==='file:';
$('bk').onclick=()=>{if(isF)location.href='../index.html';else pauseG()};
$('go').onclick=()=>{if(state==='pause'){state='play';$('ov').style.display='none';$('rst').style.display='none';aud();try{rd.domElement.requestPointerLock()}catch(_){}}else reset()};$('rst').onclick=reset;
// audio
let ac,mg,NB;
function aud(){if(ac){if(ac.resume)ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=.9;mg.connect(ac.destination);
NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
[55,55.8,82.4].forEach(f=>{const o=ac.createOscillator(),fi=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;fi.type='lowpass';fi.frequency.value=180;g.gain.value=.05;o.connect(fi);fi.connect(g);g.connect(mg);o.start()})}
function sfxN(du,fr,v,ty){if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=NB;f.type=ty;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+du);s.connect(f);f.connect(g);g.connect(mg);s.start(t,Math.random()*.4,du)}
function sfxT(f0,f1,du,v){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+du);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+du);o.connect(g);g.connect(mg);o.start(t);o.stop(t+du)}
// actions
function reload(){if(rl>0||ammo>=6||res<=0||state!=='play')return;rl=1.3;sfxN(.12,2500,.3,'highpass')}
function fire(){if(state!=='play'||fcd>0||rl>0)return;if(ammo<=0){sfxN(.05,3000,.2,'highpass');reload();return}
ammo--;fcd=.85;recoil=1;flash=.08;shake=.25;sfxN(.55,1200,1,'lowpass');sfxT(120,30,.4,.8);
const dx=-Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=-Math.cos(yaw)*Math.cos(pitch);
for(const s of sp){if(s.dead)continue;const vx=s.x-px,vy=1.4-1.6,vz=s.z-pz,d=Math.hypot(vx,vz);if(d<.3)continue;
const ang=Math.acos(clamp((vx*dx+vy*dy+vz*dz)/Math.hypot(vx,vy,vz),-1,1));
if(ang<Math.atan(1.5/d)+.05&&LOS(px,pz,s.x,s.z)){s.hp-=d<5?4:d<10?3:d<16?2:1;s.hit=.25;s.stun=.5;if(s.hp<=0){s.dead=true;s.rt=0;killed++;sfxT(500,80,.6,.5);msg('Spider mara gaya!')}}}}
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();aud();fireHeld=true;try{e.target.setPointerCapture(e.pointerId)}catch(_){}});
['pointerup','pointercancel'].forEach(t=>$('fire').addEventListener(t,()=>fireHeld=false));
$('rl').addEventListener('pointerdown',e=>{e.preventDefault();reload()});
// input
const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='KeyR')reload();if(e.code==='Escape'||e.code==='KeyP')pauseG()});addEventListener('keyup',e=>K[e.code]=0);
addEventListener('mousemove',e=>{if(document.pointerLockElement){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0025,-1.2,1.2)}});
addEventListener('mousedown',e=>{if(state!=='play'||e.target.closest('.btn,#ov,#bk'))return;if(document.pointerLockElement)fire();else try{rd.domElement.requestPointerLock()}catch(_){}});
let jid=null,jx0,jy0,jv={x:0,y:0},lid=null,lx,ly;const jb=$('jb'),jk=$('jk');
addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(t.target.closest&&t.target.closest('.btn,#ov,#bk'))continue;
if(t.clientX<innerWidth*.45&&jid===null){jid=t.identifier;jx0=t.clientX;jy0=t.clientY;jb.style.display='block';jb.style.left=(jx0-55)+'px';jb.style.top=(jy0-55)+'px';jk.style.transform='translate(0,0)'}
else if(lid===null&&t.clientX>=innerWidth*.3){lid=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:true});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid){let dx=t.clientX-jx0,dy=t.clientY-jy0;const m=Math.hypot(dx,dy);if(m>50){dx*=50/m;dy*=50/m}jv.x=dx/50;jv.y=dy/50;jk.style.transform='translate('+dx+'px,'+dy+'px)'}
else if(t.identifier===lid){yaw-=(t.clientX-lx)*.006;pitch=clamp(pitch-(t.clientY-ly)*.006,-1.2,1.2);lx=t.clientX;ly=t.clientY}}},{passive:true});
const tend=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;jv.x=jv.y=0;jb.style.display='none'}if(t.identifier===lid)lid=null}};addEventListener('touchend',tend);addEventListener('touchcancel',tend);
// loop
let last=performance.now();
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;tt+=dt;
$('bk').style.display=(isF||state==='play')?'block':'none';
if(state==='play'){
if(fireHeld||K.Space)fire();fcd-=dt;
if(rl>0){rl-=dt;if(rl<=0){const n=Math.min(6-ammo,res);ammo+=n;res-=n;sfxN(.1,2000,.3,'highpass')}}
let mx=(K.KeyD?1:0)-(K.KeyA?1:0)+jv.x,mz=(K.KeyS?1:0)-(K.KeyW?1:0)+jv.y;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
const v=(K.ShiftLeft?4.6:3.2)*dt,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
const nx=px+(rx*mx-fx*mz)*v,nz=pz+(rz*mx-fz*mz)*v;if(!sol(nx,pz,.5))px=nx;if(!sol(px,nz,.5))pz=nz;
if(ml>.1&&Math.random()<dt*2)sfxN(.06,300,.12,'lowpass');
if(cell(px)+','+cell(pz)!==dcell){dcell=cell(px)+','+cell(pz);bfs()}
for(let i=pk.length-1;i>=0;i--){const p=pk[i];p.m.rotation.y+=dt*2;if(Math.hypot(p.x-px,p.z-pz)<1){
if(p.t==='K'){keys++;msg('Chaabi mili! '+keys+'/3'+(keys===3?' - ab bhaago, EXIT!':''));if(keys===3)exitM.material.color.setHex(0x20c040)}
else if(p.t==='A'){res+=6;msg('+6 shells')}else{if(hp>=100)continue;hp=Math.min(100,hp+40);msg('+Health')}
sfxT(600,900,.15,.3);sc.remove(p.m);pk.splice(i,1)}}
if(exitM&&Math.hypot(exitM.userData.x-px,exitM.userData.z-pz)<1.8){if(keys>=3)end(true);else if(msgT<=0)msg('Gate band hai: chaabiyan '+keys+'/3')}
let near=99;
for(const s of sp){const dx=px-s.x,dz=pz-s.z,d=Math.hypot(dx,dz);
if(s.dead){s.rt+=dt;s.g.rotation.z=Math.min(1.2,s.rt*2);s.g.position.y=-Math.min(2,s.rt);if(s.rt>25){const p=sdSpawns.map(q=>({q,d:Math.hypot(q[0]-px,q[1]-pz)})).sort((a,b)=>b.d-a.d)[0].q;s.x=p[0];s.z=p[1];s.hp=7;s.dead=false;s.g.rotation.z=0;s.g.position.y=0;s.v=Math.min(3.6,s.v+.25)}continue}
near=Math.min(near,d);s.hit-=dt;s.stun-=dt;s.cd-=dt;
let tx,tz;if(d<9&&LOS(s.x,s.z,px,pz)){tx=px;tz=pz}else{const ci=cell(s.x),cj=cell(s.z);
if(!s.tg||Math.hypot(s.tg[0]-s.x,s.tg[1]-s.z)<.5){const ns=[[1,0],[-1,0],[0,1],[0,-1]].map(q=>[ci+q[0],cj+q[1]]).filter(q=>!wall(q[0],q[1]));let pick;
const dd=dist?dist[cj][ci]:999;if(dd<20&&dist){pick=ns.sort((a,b)=>dist[a[1]][a[0]]-dist[b[1]][b[0]])[0]}else{const f=ns.filter(q=>!s.prev||q[0]+','+q[1]!==s.prev);pick=(f.length?f:ns)[(Math.random()*(f.length?f.length:ns.length))|0]}
s.prev=ci+','+cj;if(pick)s.tg=[ctr(pick[0]),ctr(pick[1])]}
if(s.tg){tx=s.tg[0];tz=s.tg[1]}else{tx=s.x;tz=s.z}}
const sv=s.stun>0?s.v*.2:s.v,ddx=tx-s.x,ddz=tz-s.z,dd2=Math.hypot(ddx,ddz)||1;
if(d>1.9){const sx=ddx/dd2*sv*dt,sz=ddz/dd2*sv*dt;if(!sol(s.x+sx,s.z,.55))s.x+=sx;if(!sol(s.x,s.z+sz,.55))s.z+=sz}
s.ang+=(((Math.atan2(ddx,ddz)-s.ang+Math.PI*5)%(Math.PI*2))-Math.PI)*Math.min(1,dt*6);
if(d<2.3&&s.cd<=0){s.cd=1.1;hurt(14);sfxN(.4,3000,.4,'highpass')}
s.g.position.x=s.x;s.g.position.z=s.z;s.g.rotation.y=s.ang;const mv=d>1.9?1:0;
for(const l of s.legs){l.r.rotation.y=l.base+Math.sin(tt*6+l.ix*1.7+(l.sd>0?0:3))*.2*mv;l.u.rotation.z=-l.sd*(1.1+Math.max(0,Math.sin(tt*6+l.ix*1.7+(l.sd>0?0:3)))*.18*mv)}
s.b.position.y=2+Math.sin(tt*12)*.04*mv;s.b.material.color.setHex(s.hit>0?0x802020:0x161616)}
if(near<18){hbT-=dt;if(hbT<=0){hbT=.35+near/18*.9;sfxT(70,40,.14,.7);setTimeout(()=>sfxT(65,38,.14,.5),170)}}
}
// camera + fx
recoil=Math.max(0,recoil-dt*4);flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt*1.5);dmg=Math.max(0,dmg-dt*1.6);
const bob=state==='play'&&(Math.abs(jv.x)+Math.abs(jv.y)>.1||K.KeyW||K.KeyS||K.KeyA||K.KeyD)?Math.sin(tt*9)*.04:0;
cam.position.set(px+(Math.random()-.5)*shake*.1,1.6+bob,pz+(Math.random()-.5)*shake*.1);cam.rotation.set(pitch+recoil*.03,yaw,0);
gun.position.set(.24,-.2-(rl>0?Math.sin(clamp(rl/1.3,0,1)*Math.PI)*.25:0)+bob*.5,-.5+recoil*.12);gun.rotation.x=recoil*.25+(rl>0?Math.sin(clamp(rl/1.3,0,1)*Math.PI)*.5:0);
mf.intensity=flash>0?7:0;$('fl').style.opacity=flash>0?.25:0;$('dm').style.opacity=dmg;
fl.intensity=Math.random()<.01?.4:2.6;lights.forEach((l,i)=>l.intensity=Math.random()<.04?.2:1.1);
if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
rd.render(sc,cam);
$('hb').style.width=Math.max(0,hp)+'%';$('kk').textContent='KEYS '+keys+'/3';$('am').textContent=(rl>0?'RELOADING':ammo+' / '+res)}
requestAnimationFrame(loop);
