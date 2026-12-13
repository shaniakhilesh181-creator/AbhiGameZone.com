(function(){
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const TAU=Math.PI*2;
const wrapA=a=>{a%=TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;return a;};
const S=100,R=20,B=S-R,RAD=3;            // block spacing, road width, block size, streaming radius
const stage=$('#stage');
if(typeof THREE==='undefined'){$('#loading').textContent='The 3D library could not load. Check your connection and reload.';return;}
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
catch(e){$('#loading').textContent='This game needs WebGL, which is turned off in this browser.';return;}
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const HOR=0xcfe4f4;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(HOR,90,330);
const camera=new THREE.PerspectiveCamera(62,1,.3,1500);

/* ---------- sky, sun, clouds ---------- */
const sunVec=new THREE.Vector3(.45,.72,.38).normalize();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new THREE.Color(0x2f78d2)},hor:{value:new THREE.Color(HOR)},sunDir:{value:sunVec}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 hor;uniform vec3 sunDir;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(d,sunDir),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*2.+pow(s,8.)*.18);gl_FragColor=vec4(c,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,24,12),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);

const sun=new THREE.DirectionalLight(0xfff0d4,1.05);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
{const c=sun.shadow.camera;c.left=-60;c.right=60;c.top=60;c.bottom=-60;c.near=10;c.far=300;sun.shadow.bias=-0.0006;}
scene.add(sun,sun.target,new THREE.HemisphereLight(0xbcd9f5,0x77705f,.85));

function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}

const clouds=new THREE.Group();scene.add(clouds);
{const c=mkCanvas(128,64),g=c.getContext('2d');
 for(let i=0;i<9;i++){const x=20+Math.random()*88,y=26+Math.random()*14,r=14+Math.random()*12;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
 const ct=new THREE.CanvasTexture(c);
 for(let i=0;i<16;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,fog:false,depthWrite:false,transparent:true,opacity:.8}));
  const a=Math.random()*TAU,d=450+Math.random()*350;m.position.set(Math.cos(a)*d,110+Math.random()*160,Math.sin(a)*d);m.scale.set(260+Math.random()*160,90+Math.random()*40,1);clouds.add(m);}}

/* ---------- textures and shared materials ---------- */
function roadTex(horiz){
 const W=horiz?256:128,H=horiz?128:256,c=mkCanvas(W,H),g=c.getContext('2d');
 g.fillStyle='#3c3f45';g.fillRect(0,0,W,H);
 for(let i=0;i<1800;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.fillRect(Math.random()*W,Math.random()*H,2,2);}
 g.fillStyle='#e9e9e4';
 if(!horiz){g.fillRect(6,0,3,H);g.fillRect(W-9,0,3,H);g.fillRect(W/2-2,0,4,96);}
 else{g.fillRect(0,6,W,3);g.fillRect(0,H-9,W,3);g.fillRect(0,H/2-2,96,4);}
 const t=tex(c);if(horiz)t.repeat.set(5,1);else t.repeat.set(1,5);return t;}
function crossTex(){
 const c=mkCanvas(160,160),g=c.getContext('2d');g.fillStyle='#3c3f45';g.fillRect(0,0,160,160);
 for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.fillRect(Math.random()*160,Math.random()*160,2,2);}
 g.fillStyle='rgba(240,240,235,.92)';
 for(let k=16;k<144;k+=24){g.fillRect(k,4,12,24);g.fillRect(k,132,12,24);g.fillRect(4,k,24,12);g.fillRect(132,k,24,12);}
 return tex(c);}
const roadMat=new THREE.MeshLambertMaterial({map:roadTex(false)});
const roadMatX=new THREE.MeshLambertMaterial({map:roadTex(true)});
const crossMat=new THREE.MeshLambertMaterial({map:crossTex()});
const roadGeo=new THREE.PlaneGeometry(R,S-R),roadGeoX=new THREE.PlaneGeometry(S-R,R),crossGeo=new THREE.PlaneGeometry(R,R);
const slabGeo=new THREE.BoxGeometry(B,.3,B),slabMat=new THREE.MeshLambertMaterial({color:0xc9c6bd});
const parkGeo=new THREE.BoxGeometry(B/2-4,.2,B/2-4),parkMat=new THREE.MeshLambertMaterial({color:0x5da05a});
const roofMat=new THREE.MeshLambertMaterial({color:0x8a8f94});
const trunkGeo=new THREE.CylinderGeometry(.22,.35,7,6),crownGeo=new THREE.SphereGeometry(1,7,5);
const trunkMat=new THREE.MeshLambertMaterial({color:0x8a6a4a}),crownMat=new THREE.MeshLambertMaterial({color:0x2f8a3e});

const PAL=[['#d9d2c3','#6f9fc4',0],['#c8cdd2','#5d8fb5',1],['#e6dccb','#7fb1c9',0],['#b8644b','#4d6f8a',0],['#eef0f2','#79a8c8',1],['#3b6f86','#8fc4dc',1]];
const sideMats=PAL.map(([wall,glass,ribbon])=>{
 const c=mkCanvas(64,64),g=c.getContext('2d');g.fillStyle=wall;g.fillRect(0,0,64,64);
 const gr=g.createLinearGradient(0,10,0,50);gr.addColorStop(0,'#bfe0f4');gr.addColorStop(1,glass);g.fillStyle=gr;
 if(ribbon){g.fillRect(0,10,64,38);g.fillStyle='rgba(20,30,40,.35)';for(let x=0;x<64;x+=16)g.fillRect(x,10,2,38);}
 else{g.fillRect(14,12,36,36);g.strokeStyle='rgba(30,35,40,.55)';g.lineWidth=2;g.strokeRect(14,12,36,36);}
 g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,56,64,8);
 return new THREE.MeshLambertMaterial({map:tex(c)});});

/* ---------- ground and chunks ---------- */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),new THREE.MeshLambertMaterial({color:0x454a50}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.05;scene.add(ground);

function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const hash=(i,j)=>(i*73856093)^(j*19349663)^0x9e3779b9;
function bGeo(w,h,d,floors){
 const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;
 const bw=Math.max(1,Math.round(w/4)),bd=Math.max(1,Math.round(d/4));
 for(let k=0;k<24;k++){const f=k>>2;if(f>=2&&f<4)continue;const u=f<2?bd:bw;uv.setXY(k,uv.getX(k)*u,uv.getY(k)*floors);}
 return g;}

const chunks=new Map();
const dummy=new THREE.Object3D();
function makeChunk(i,j){
 const g=new THREE.Group(),r=rng(hash(i,j)),geos=[],inst=[];
 const cx=(i+.5)*S,cz=(j+.5)*S,palms=[];
 const add=(geo,mat,x,y,z,rx)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;m.receiveShadow=true;g.add(m);return m;};
 add(slabGeo,slabMat,cx,.15,cz);
 add(roadGeo,roadMat,i*S,.02,cz,-Math.PI/2);
 add(roadGeoX,roadMatX,cx,.02,j*S,-Math.PI/2);
 add(crossGeo,crossMat,i*S,.025,j*S,-Math.PI/2);
 const hw=B/2;
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{
  const mx=cx+a*hw/2,mz=cz+b*hw/2;
  if(r()<.18){add(parkGeo,parkMat,mx,.35,mz);for(let k=0;k<3;k++)palms.push([mx+(r()-.5)*22,mz+(r()-.5)*22]);return;}
  const x0=a<0?cx-hw+5.5:cx+1+r()*1.5,x1=a<0?cx-1-r()*1.5:cx+hw-5.5;
  const z0=b<0?cz-hw+5.5:cz+1+r()*1.5,z1=b<0?cz-1-r()*1.5:cz+hw-5.5;
  const floors=r()<.12?12+Math.floor(r()*14):2+Math.floor(r()*9),h=floors*4;
  const geo=bGeo(x1-x0,h,z1-z0,floors);geos.push(geo);
  const side=sideMats[Math.floor(r()*sideMats.length)];
  const m=new THREE.Mesh(geo,[side,side,roofMat,roofMat,side,side]);
  m.position.set((x0+x1)/2,h/2+.3,(z0+z1)/2);m.castShadow=m.receiveShadow=true;g.add(m);});
 const e=hw-2.5;
 for(const t of[-30,-10,10,30]){
  if(r()<.75)palms.push([cx-e,cz+t+r()*4]);if(r()<.75)palms.push([cx+e,cz+t+r()*4]);
  if(r()<.75)palms.push([cx+t+r()*4,cz-e]);if(r()<.75)palms.push([cx+t+r()*4,cz+e]);}
 const tr=new THREE.InstancedMesh(trunkGeo,trunkMat,palms.length),cr=new THREE.InstancedMesh(crownGeo,crownMat,palms.length);
 palms.forEach(([x,z],k)=>{const s=.85+r()*.4;
  dummy.position.set(x,3.5*s+.3,z);dummy.rotation.set(0,r()*TAU,0);dummy.scale.set(s,s,s);dummy.updateMatrix();tr.setMatrixAt(k,dummy.matrix);
  dummy.position.set(x,7*s+.6,z);dummy.scale.set(3.2*s,.9*s,3.2*s);dummy.updateMatrix();cr.setMatrixAt(k,dummy.matrix);});
 tr.castShadow=cr.castShadow=true;tr.frustumCulled=cr.frustumCulled=false;
 g.add(tr,cr);inst.push(tr,cr);
 scene.add(g);return{i,j,g,geos,inst};}
function destroyChunk(c){scene.remove(c.g);c.geos.forEach(x=>x.dispose());c.inst.forEach(m=>m.dispose());}
function updateChunks(px,pz,all){
 const ci=Math.floor(px/S),cj=Math.floor(pz/S);
 for(const[k,c]of chunks)if(Math.abs(c.i-ci)>RAD+1||Math.abs(c.j-cj)>RAD+1){destroyChunk(c);chunks.delete(k);}
 const need=[];
 for(let a=-RAD;a<=RAD;a++)for(let b=-RAD;b<=RAD;b++){const k=(ci+a)+','+(cj+b);if(!chunks.has(k))need.push([a*a+b*b,ci+a,cj+b,k]);}
 need.sort((p,q)=>p[0]-q[0]);let n=0;
 for(const[,i,j,k]of need){chunks.set(k,makeChunk(i,j));if(!all&&++n>=2)break;}}

const Q={high:true};
function resize(){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(typeof hudResize==='function')hudResize();}
function applyQuality(){
 renderer.setPixelRatio(Q.high?Math.min(window.devicePixelRatio||1,1.75):1);
 renderer.shadowMap.enabled=Q.high;sun.castShadow=Q.high;
 scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=true;});});
 resize();}
/* ---------- cars ---------- */
const lam=c=>new THREE.MeshLambertMaterial({color:c});
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
function bx(parent,w,h,d,mat,x,y,z,rx){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;m.castShadow=true;parent.add(m);return m;}
function wheel(parent,x,z,rad,wid){
 const pivot=new THREE.Group(),spin=new THREE.Group();pivot.position.set(x,rad,z);pivot.add(spin);
 const tg=new THREE.CylinderGeometry(rad,rad,wid,14);tg.rotateZ(Math.PI/2);
 const rg=new THREE.CylinderGeometry(rad*.62,rad*.62,wid+.03,10);rg.rotateZ(Math.PI/2);
 const t=new THREE.Mesh(tg,wheelMat),rm=new THREE.Mesh(rg,rimMat);t.castShadow=true;spin.add(t,rm);
 const bar=new THREE.Mesh(new THREE.BoxGeometry(wid+.04,rad*1.1,.06),wheelMat);spin.add(bar);
 parent.add(pivot);return{pivot,spin};}
const wheelMat=lam(0x15171a),rimMat=lam(0xcfd4da);

function buildPlayer(){
 const car=new THREE.Group(),body=new THREE.Group();car.add(body);
 const Y=new THREE.MeshPhongMaterial({color:0xffc400,shininess:90,specular:0x886600}),D=lam(0x15181c),Sx=lam(0x2b2e33),leather=lam(0x4a3c2c);
 const glass=bas(0x9ec9ee,{transparent:true,opacity:.4});
 const tail=bas(0xb01e14),head=bas(0xc3cbd2),indL=bas(0x5a3a00),indR=bas(0x5a3a00);
 bx(body,1.8,.3,4.2,D,0,.3,0);
 bx(body,1.9,.42,4.3,Y,0,.58,0);
 bx(body,1.8,.28,1.7,Y,0,.72,1.5,.1);
 bx(body,1.8,.45,1.5,Y,0,.8,-1.35);
 for(const s of[-1,1]){bx(body,.38,.42,1.3,Y,s*.92,.75,1.38);bx(body,.4,.46,1.4,Y,s*.92,.78,-1.3);bx(body,.5,.3,1.1,Y,s*.45,1.08,-.75);}
 bx(body,1.3,.3,1.5,Sx,0,.9,.05);
 for(const s of[-1,1]){bx(body,.46,.5,.5,leather,s*.36,1.02,-.12);bx(body,.4,.3,.14,leather,s*.36,1.3,-.38);}
 bx(body,1.55,.55,.06,glass,0,1.15,.62,-.75);
 for(const s of[-1,1]){bx(body,.18,.1,.14,Y,s*1.0,1.0,.72);bx(body,.06,.34,.06,D,s*.78,1.2,.5,-.75);}
 for(const s of[-1,1])bx(body,.06,.38,.1,D,s*.55,1.08,-1.85);
 bx(body,1.7,.06,.52,Y,0,1.27,-2.0,.05);
 for(const s of[-1,1])bx(body,.05,.2,.52,Y,s*.86,1.23,-2.0);
 for(const s of[-1,1]){bx(body,.46,.14,.06,tail,s*.6,.8,-2.17);bx(body,.42,.12,.06,head,s*.62,.76,2.17);bx(body,.14,.1,.06,s<0?indL:indR,s*.9,.8,2.17);bx(body,.14,.1,.06,s<0?indL:indR,s*.9,.8,-2.17);}
 bx(body,.5,.14,.02,bas(0xf2f2f2),0,.52,-2.18);
 bx(body,1.5,.15,.3,D,0,.36,-2.1);
 const fg=new THREE.ConeGeometry(.15,1,8);fg.translate(0,.5,0);fg.rotateX(-Math.PI/2);
 const flameMat=bas(0xff9a2e,{transparent:true,opacity:.9}),flames=[];
 for(const s of[-1,1]){const f=new THREE.Mesh(fg,flameMat);f.position.set(s*.45,.42,-2.3);f.scale.z=.01;car.add(f);flames.push(f);}
 const wf=[wheel(car,-.95,1.35,.38,.3),wheel(car,.95,1.35,.38,.3)],wr=[wheel(car,-.95,-1.3,.4,.34),wheel(car,.95,-1.3,.4,.34)];
 return{group:car,body,front:wf,spins:[...wf,...wr].map(w=>w.spin),flames,flameMat,tail,head,indL,indR};}

const NPC_COL=[0xd8dde3,0x2c3138,0xc43b32,0x2f6db5,0xe8e1cf,0x6b7580,0x2a8c5a,0xe0a21d];
const NPC_T=[{l:4.2,w:1.8,hb:.65,hc:.55,cl:2.1,cz:-.15},{l:4.6,w:1.95,hb:.9,hc:.7,cl:2.9,cz:-.4},{l:3.6,w:1.7,hb:.6,hc:.55,cl:2.0,cz:-.2}];
const npcGlass=lam(0x1c2a38),npcTail=bas(0xc02218),npcLamp=bas(0xdfe5ea);
function buildNPC(color,type){
 const t=NPC_T[type],g=new THREE.Group(),paint=lam(color);
 bx(g,t.w,t.hb,t.l,paint,0,.35+t.hb/2,0);
 bx(g,t.w-.2,t.hc,t.cl,npcGlass,0,.35+t.hb+t.hc/2,t.cz);
 bx(g,t.w-.28,.07,t.cl-.1,paint,0,.35+t.hb+t.hc,t.cz);
 for(const s of[-1,1]){bx(g,.4,.12,.05,npcTail,s*(t.w/2-.35),.35+t.hb*.7,-t.l/2-.01);bx(g,.36,.12,.05,npcLamp,s*(t.w/2-.35),.35+t.hb*.7,t.l/2+.01);}
 const rad=.34;for(const s of[-1,1]){wheel(g,s*(t.w/2-.08),t.l/2-.8,rad,.26);wheel(g,s*(t.w/2-.08),-t.l/2+.8,rad,.26);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 return g;}

/* ---------- player state ---------- */
const P={x:5,z:-30,h:0,vAng:0,v:0,s:0,yaw:0,throttle:0,brake:0,nitro:1,boost:false,accel:0,lean:0,pitch:0};
const player=buildPlayer();scene.add(player.group);
let gear='D',camMode=0,camH=0,shake=0,lightsOn=false,hazard=false,fov=62,flipT=0,lastCrash=0,time=0;

/* ---------- traffic ---------- */
const npcs=[];
const laneOff=(axis,dir)=>axis==='z'?(dir>0?R/4:-R/4):(dir>0?-R/4:R/4);
function npcPos(n){return n.axis==='z'?{x:n.line*S+laneOff('z',n.dir)+n.lat,z:n.pos}:{x:n.pos,z:n.line*S+laneOff('x',n.dir)+n.lat};}
function npcHead(n){return n.axis==='z'?(n.dir>0?0:Math.PI):(n.dir>0?Math.PI/2:-Math.PI/2);}
function placeNPC(n){const p=npcPos(n);n.obj.position.set(p.x,0,p.z);n.obj.rotation.y=npcHead(n)+n.spinA;}
function laneSpeed(axis,line,dir){return 8+((((line*7+(dir>0?3:5)+(axis==='x'?11:0))%5)+5)%5)*2;}
function spawnNPC(n,first){
 for(let tries=0;tries<20;tries++){
  const axis=Math.random()<.5?'x':'z',dir=Math.random()<.5?1:-1;
  const perp=axis==='z'?P.x:P.z,along=axis==='z'?P.z:P.x;
  const line=Math.round(perp/S)+Math.floor(Math.random()*5)-2;
  const f=axis==='z'?Math.cos(P.h):Math.sin(P.h);
  const sign=(Math.random()<.7?1:-1)*(f>=0?1:-1);
  const pos=first?along+(Math.random()-.5)*420:along+sign*(190+Math.random()*100);
  const probe={axis,line,dir,pos,lat:0};const pp=npcPos(probe);
  if(Math.hypot(pp.x-P.x,pp.z-P.z)<(first?40:150))continue;
  if(npcs.some(o=>o!==n&&o.axis===axis&&o.line===line&&o.dir===dir&&Math.abs(o.pos-pos)<16))continue;
  Object.assign(n,{axis,line,dir,pos,lat:0,latV:0,spinA:0,spinV:0,speed:laneSpeed(axis,line,dir),cur:laneSpeed(axis,line,dir)});
  placeNPC(n);return true;}
 n.pos=1e6;n.obj.position.set(1e6,0,1e6);return false;}
function initNPCs(count){
 for(let k=0;k<count;k++){const type=k%3,obj=buildNPC(NPC_COL[(k*3+1)%NPC_COL.length],type);scene.add(obj);
  const n={obj,type,len:NPC_T[type].l,wid:NPC_T[type].w,axis:'z',line:0,dir:1,pos:0,lat:0,latV:0,spinA:0,spinV:0,speed:10,cur:10};npcs.push(n);spawnNPC(n,true);}}
function updateNPCs(dt){
 for(const n of npcs){
  let want=n.speed;
  for(const o of npcs){if(o===n||o.axis!==n.axis||o.line!==n.line||o.dir!==n.dir)continue;const gap=(o.pos-n.pos)*n.dir;if(gap>0&&gap<18){want=Math.min(want,Math.max(0,o.cur-(18-gap)*.4));}}
  n.cur+=clamp(want-n.cur,-14*dt,6*dt);
  n.pos+=n.dir*n.cur*dt;
  n.lat+=n.latV*dt;n.latV*=Math.exp(-1.2*dt);n.lat*=Math.exp(-.7*dt);
  n.spinA+=n.spinV*dt;n.spinV*=Math.exp(-1.5*dt);n.spinA*=Math.exp(-1.1*dt);
  placeNPC(n);
  const p=npcPos(n);if(Math.hypot(p.x-P.x,p.z-P.z)>340)spawnNPC(n,false);}}
function circles(x,z,h,len,wid){const o=len/2-wid/2,sx=Math.sin(h),cz=Math.cos(h);return[{x:x+sx*o,z:z+cz*o,r:wid/2},{x:x-sx*o,z:z-cz*o,r:wid/2}];}

/* ---------- collisions ---------- */
function bump(nx,nz,soft){
 const fx=Math.sin(P.vAng),fz=Math.cos(P.vAng),vx=fx*P.v,vz=fz*P.v,vn=vx*nx+vz*nz;
 if(vn>=0)return 0;
 const e=soft?.15:.3,rx=vx-(1+e)*vn*nx,rz=vz-(1+e)*vn*nz,m=Math.hypot(rx,rz);
 P.v=(rx*fx+rz*fz>=0?1:-1)*m*(soft?.88:.8);
 const imp=-vn;
 if(imp>3){shake=Math.min(1,shake+imp/40);if(time-lastCrash>.25){lastCrash=time;sfxCrash(clamp(imp/30,.1,1));}}
 return imp;}
function collideBlocks(){
 const ci=Math.floor(P.x/S),cj=Math.floor(P.z/S);
 for(const c of circles(P.x,P.z,P.h,4.4,1.9))
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const i=ci+a,j=cj+b,x0=i*S+R/2,x1=(i+1)*S-R/2,z0=j*S+R/2,z1=(j+1)*S-R/2;
   const qx=clamp(c.x,x0,x1),qz=clamp(c.z,z0,z1);let dx=c.x-qx,dz=c.z-qz;const d2=dx*dx+dz*dz;
   if(d2>=c.r*c.r)continue;
   let nx,nz,pen;
   if(d2>1e-8){const d=Math.sqrt(d2);nx=dx/d;nz=dz/d;pen=c.r-d;}
   else{const l=c.x-x0,r2=x1-c.x,t=c.z-z0,bt=z1-c.z,m=Math.min(l,r2,t,bt);
    if(m===l){nx=-1;nz=0;}else if(m===r2){nx=1;nz=0;}else if(m===t){nx=0;nz=-1;}else{nx=0;nz=1;}pen=m+c.r;}
   P.x+=nx*pen;P.z+=nz*pen;c.x+=nx*pen;c.z+=nz*pen;bump(nx,nz,false);}}
function collideNPCs(){
 const pcs=circles(P.x,P.z,P.h,4.4,1.9);
 for(const n of npcs){
  const p=npcPos(n);if(Math.abs(p.x-P.x)>7||Math.abs(p.z-P.z)>7)continue;
  const h=npcHead(n),ncs=circles(p.x,p.z,h,n.len,n.wid);
  for(const pc of pcs)for(const nc of ncs){
   const dx=pc.x-nc.x,dz=pc.z-nc.z,min=pc.r+nc.r,d=Math.hypot(dx,dz);
   if(d>=min||d<1e-6)continue;
   const nx=dx/d,nz=dz/d,pen=min-d;P.x+=nx*pen*.7;P.z+=nz*pen*.7;pc.x+=nx*pen*.7;pc.z+=nz*pen*.7;
   const imp=bump(nx,nz,true);
   const side=n.axis==='z'?-nx:-nz;n.latV+=side*clamp(imp*.5,0,9);n.cur*=.55;n.spinV+=(Math.random()-.5)*clamp(imp*.2,0,4);}}}
/* ---------- audio ---------- */
let actx=null,eng=null,soundOn=true;
function initAudio(){
 if(actx||!(window.AudioContext||window.webkitAudioContext))return;
 try{actx=new(window.AudioContext||window.webkitAudioContext)();
  const o1=actx.createOscillator(),o2=actx.createOscillator(),f=actx.createBiquadFilter(),g=actx.createGain();
  o1.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=500;g.gain.value=0;
  o1.connect(f);o2.connect(f);f.connect(g);g.connect(actx.destination);o1.start();o2.start();
  const hg=actx.createGain();hg.gain.value=0;hg.connect(actx.destination);
  const h1=actx.createOscillator(),h2=actx.createOscillator();h1.type=h2.type='square';h1.frequency.value=392;h2.frequency.value=494;h1.connect(hg);h2.connect(hg);h1.start();h2.start();
  eng={o1,o2,f,g,hg};}catch(e){actx=null;}}
function sfxCrash(v){
 if(!actx||!soundOn)return;
 const len=actx.sampleRate*.35,b=actx.createBuffer(1,len,actx.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
 const s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=.5*v;
 s.connect(f);f.connect(g);g.connect(actx.destination);s.start();}
function audioTick(rpm,thr,horn,on){
 if(!actx||!eng)return;const t=actx.currentTime,live=on&&soundOn;
 eng.o1.frequency.setTargetAtTime(34+rpm*19,t,.05);eng.o2.frequency.setTargetAtTime(17+rpm*9.5,t,.05);
 eng.f.frequency.setTargetAtTime(380+rpm*210+thr*600,t,.08);
 eng.g.gain.setTargetAtTime(live?.045+thr*.05:0,t,.1);
 eng.hg.gain.setTargetAtTime(live&&horn?.07:0,t,.015);}

/* ---------- HUD ---------- */
const mini=$('#mini'),mctx=mini.getContext('2d'),spd=$('#speedo'),sctx=spd.getContext('2d');
const toastEl=$('#toast');let toastT=0;
function toast(t){toastEl.textContent=t;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('show'),1400);}
function hudResize(){
 const dpr=Math.min(window.devicePixelRatio||1,2);
 let r=spd.getBoundingClientRect();spd.width=Math.max(2,Math.round(r.width*dpr));spd.height=Math.max(2,Math.round(r.height*dpr));
 r=mini.getBoundingClientRect();mini.width=Math.max(2,Math.round(r.width*dpr));mini.height=Math.max(2,Math.round(r.height*dpr));}
const GMAX=[16,28,40,52,64,80];
let rpmD=.9,gearN=1,absOn=false;
function drawSpeedo(rpm){
 const s=spd.width,c=s/2,r=s*.43,a0=Math.PI*.75,sw=Math.PI*1.5,A=k=>a0+sw*(k/8);
 sctx.clearRect(0,0,s,s);
 sctx.fillStyle='rgba(10,18,28,.38)';sctx.beginPath();sctx.arc(c,c,r*1.14,0,TAU);sctx.fill();
 sctx.lineCap='round';sctx.lineWidth=s*.035;
 sctx.strokeStyle='rgba(255,255,255,.22)';sctx.beginPath();sctx.arc(c,c,r,A(0),A(8));sctx.stroke();
 const e=Math.min(8,rpm);
 sctx.strokeStyle='#27d8c0';sctx.beginPath();sctx.arc(c,c,r,A(0),A(Math.min(e,6.6)));sctx.stroke();
 if(e>6.6){sctx.strokeStyle='#ff4d3d';sctx.beginPath();sctx.arc(c,c,r,A(6.6),A(e));sctx.stroke();}
 sctx.font='700 '+Math.round(s*.075)+'px Rajdhani,Arial Narrow,sans-serif';sctx.textAlign='center';sctx.textBaseline='middle';
 for(let k=0;k<=8;k++){const a=A(k);sctx.fillStyle=k>=7?'#ff8a7d':'#f4f8fb';sctx.fillText(String(k),c+Math.cos(a)*r*.76,c+Math.sin(a)*r*.76);}
 sctx.strokeStyle='#3aa0ff';sctx.lineWidth=s*.012;sctx.fillStyle='rgba(10,20,30,.62)';sctx.beginPath();sctx.arc(c,c,s*.15,0,TAU);sctx.fill();sctx.stroke();
 sctx.fillStyle='#fff';sctx.font='700 '+Math.round(s*.17)+'px Rajdhani,Arial Narrow,sans-serif';
 sctx.fillText(gear==='D'?String(gearN):gear,c,c+s*.008);
 sctx.font='700 '+Math.round(s*.055)+'px Rajdhani,Arial Narrow,sans-serif';
 sctx.fillStyle=absOn?'#ffc61a':'rgba(255,255,255,.55)';sctx.fillText('ABS',c-s*.255,c);
 sctx.fillStyle='rgba(255,255,255,.85)';sctx.fillText('KM/H',c+s*.265,c);
 sctx.fillStyle='#fff';sctx.font='700 '+Math.round(s*.2)+'px Rajdhani,Arial Narrow,sans-serif';
 sctx.fillText(String(Math.round(Math.abs(P.v)*3.6)),c,c+s*.3);}
function drawMini(){
 const w=mini.width,sc=w/200*.62*(w>0?1:1);
 mctx.setTransform(1,0,0,1,0,0);mctx.clearRect(0,0,w,w);
 mctx.save();mctx.beginPath();mctx.arc(w/2,w/2,w/2,0,TAU);mctx.clip();
 mctx.fillStyle='#dfe5d6';mctx.fillRect(0,0,w,w);
 mctx.translate(w/2,w/2);mctx.rotate(P.h-Math.PI);const k=w/200*.62;mctx.scale(k,k);mctx.translate(-P.x,-P.z);
 const span=w/k;mctx.fillStyle='#cdd2c8';
 const i0=Math.floor((P.x-span)/S),i1=Math.ceil((P.x+span)/S),j0=Math.floor((P.z-span)/S),j1=Math.ceil((P.z+span)/S);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)mctx.fillRect(i*S+R/2,j*S+R/2,B,B);
 mctx.strokeStyle='#8f969d';mctx.lineWidth=2;mctx.setLineDash([6,8]);mctx.beginPath();
 for(let i=i0;i<=i1;i++){mctx.moveTo(i*S,P.z-span);mctx.lineTo(i*S,P.z+span);}
 for(let j=j0;j<=j1;j++){mctx.moveTo(P.x-span,j*S);mctx.lineTo(P.x+span,j*S);}
 mctx.stroke();mctx.setLineDash([]);
 mctx.fillStyle='#e8892b';for(const n of npcs){const p=npcPos(n);if(Math.abs(p.x-P.x)<span&&Math.abs(p.z-P.z)<span){mctx.beginPath();mctx.arc(p.x,p.z,4.5,0,TAU);mctx.fill();}}
 mctx.restore();
 mctx.setTransform(1,0,0,1,0,0);mctx.translate(w/2,w/2);mctx.scale(w/200,w/200);
 mctx.fillStyle='#e5322d';mctx.strokeStyle='#fff';mctx.lineWidth=2;mctx.beginPath();mctx.moveTo(0,-13);mctx.lineTo(9,10);mctx.lineTo(0,5);mctx.lineTo(-9,10);mctx.closePath();mctx.fill();mctx.stroke();}

/* ---------- controls ---------- */
const keys=new Set(),touch={left:0,right:0,gas:0,brake:0,nitro:0,horn:0};
function hold(id,name){const el=$(id);
 const on=e=>{e.preventDefault();touch[name]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId);}catch(_){}};
 const off=()=>{touch[name]=0;el.classList.remove('on');};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);
 el.addEventListener('contextmenu',e=>e.preventDefault());}
hold('#steerL','left');hold('#steerR','right');hold('#gas','gas');hold('#brake','brake');hold('#bNitro','nitro');hold('#bHorn','horn');
function setGear(g,quiet){gear=g;document.querySelectorAll('#gears .g').forEach(b=>{b.classList.toggle('sel',b.dataset.g===g);b.setAttribute('aria-checked',b.dataset.g===g);});
 $('#knob').style.setProperty('--gy',g==='R'?'16.7%':g==='N'?'50%':'83.3%');if(!quiet)toast(g==='R'?'Reverse':g==='N'?'Neutral':'Drive');}
document.querySelectorAll('#gears .g').forEach(b=>b.addEventListener('click',()=>setGear(b.dataset.g)));
{const el=$('#gears');let drag=false;const pick=e=>{const r=el.getBoundingClientRect(),f=(e.clientY-r.top)/r.height,g=f<.33?'R':f<.66?'N':'D';if(g!==gear)setGear(g);};
 el.addEventListener('pointerdown',e=>{drag=true;try{el.setPointerCapture(e.pointerId);}catch(_){}pick(e);});
 el.addEventListener('pointermove',e=>{if(drag)pick(e);});el.addEventListener('pointerup',()=>{drag=false;});el.addEventListener('pointercancel',()=>{drag=false;});}
const CAMN=['Chase camera','Far camera','Cockpit camera'];
function cycleCam(){camMode=(camMode+1)%3;toast(CAMN[camMode]);}
function toggleLights(){lightsOn=!lightsOn;$('#bLights').classList.toggle('lit',lightsOn);}
function toggleHazard(){hazard=!hazard;$('#bHaz').classList.toggle('blink',hazard);$('#bHaz').classList.toggle('lit',hazard);}
$('#bCam').addEventListener('click',cycleCam);$('#bLights').addEventListener('click',toggleLights);$('#bHaz').addEventListener('click',toggleHazard);
$('#bPause').addEventListener('click',()=>setMode('pause'));
addEventListener('keydown',e=>{
 const k=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat||mode==='menu')return;
 if(k==='KeyP'||k==='Escape')setMode(mode==='play'?'pause':'play');
 if(mode!=='play')return;
 if(k==='KeyC')cycleCam();else if(k==='KeyL')toggleLights();else if(k==='KeyR')setGear(gear==='R'?'D':'R');else if(k==='KeyX')toggleHazard();});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();if(mode==='play')setMode('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')setMode('pause');});

/* ---------- game modes ---------- */
let mode='boot',orbit=0;
function setMode(m){
 if(mode===m)return;const prev=mode;mode=m;
 $('#menu').hidden=m==='play';
 if(m==='pause'){$('#mTitle').innerHTML='Paused';$('#mSub').textContent='Take a breather. Your car and the traffic are right where you left them.';$('#mStart').textContent='Resume';}
 if(m==='play'){touch.left=touch.right=touch.gas=touch.brake=touch.nitro=touch.horn=0;document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));if(prev==='menu'||prev==='pause')camH=P.h;}
 if(actx&&actx.state==='suspended')actx.resume();}
$('#mStart').addEventListener('click',()=>{initAudio();if(actx&&actx.state==='suspended')actx.resume();setMode('play');});
$('#mQual').addEventListener('click',e=>{Q.high=!Q.high;e.target.textContent='Graphics: '+(Q.high?'High':'Low');applyQuality();});
$('#mSnd').addEventListener('click',e=>{soundOn=!soundOn;e.target.textContent='Sound: '+(soundOn?'On':'Off');});

/* ---------- simulation ---------- */
function update(dt){
 const kb=k=>keys.has(k);
 const kL=kb('KeyA')||kb('ArrowLeft'),kR=kb('KeyD')||kb('ArrowRight'),kU=kb('KeyW')||kb('ArrowUp'),kD=kb('KeyS')||kb('ArrowDown');
 const steerT=((kR||touch.right)?1:0)-((kL||touch.left)?1:0);
 let gasIn=touch.gas?1:0,brakeIn=touch.brake?1:0;
 if(gear==='R'){if(kD)gasIn=1;if(kU)brakeIn=1;}else{if(kU)gasIn=1;if(kD)brakeIn=1;}
 if(gear==='D'&&kD&&!kU&&Math.abs(P.v)<.8){flipT+=dt;if(flipT>.3){setGear('R');flipT=0;}}
 else if(gear==='R'&&kU&&!kD&&Math.abs(P.v)<.8){flipT+=dt;if(flipT>.3){setGear('D');flipT=0;}}
 else flipT=0;
 const hand=kb('Space'),nitroIn=kb('ShiftLeft')||kb('ShiftRight')||touch.nitro,horn=kb('KeyH')||touch.horn;
 P.s+=(steerT-P.s)*Math.min(1,dt*(steerT===0?10:6));
 P.throttle+=(gasIn-P.throttle)*Math.min(1,dt*6);
 P.brake=brakeIn;
 const boost=nitroIn&&P.nitro>.02&&gear==='D'&&gasIn>0&&P.v>2;P.boost=boost;
 P.nitro=clamp(P.nitro+(boost?-.22:.05)*dt,0,1);
 const vmax=58+(boost?20:0),oldV=P.v;
 if(gear==='D'&&gasIn)P.v+=(P.v<0?36:30*(boost?1.9:1)*Math.max(0,1-P.v/vmax))*P.throttle*dt;
 if(gear==='R'&&gasIn&&P.v>-14)P.v-=14*P.throttle*dt;
 const sg=Math.sign(P.v);
 if(brakeIn){const d=42*dt;if(Math.abs(P.v)<=d)P.v=0;else P.v-=sg*d;}
 if(hand){const d=12*dt;if(Math.abs(P.v)<=d)P.v=0;else P.v-=sg*d;}
 {const d=(.9+.0009*P.v*P.v)*dt;if((!gasIn||gear==='N')&&!brakeIn){if(Math.abs(P.v)<=d)P.v=0;else P.v-=Math.sign(P.v)*d;}}
 absOn=!!brakeIn&&Math.abs(oldV)>12;
 const av=Math.abs(P.v),maxAng=.5/(1+av*.18);
 P.yaw=-(P.v*Math.tan(P.s*maxAng))/2.7*(hand?1.7:1);P.h+=P.yaw*dt;
 P.vAng+=wrapA(P.h-P.vAng)*Math.min(1,(hand?1.8:9)*dt);
 P.x+=Math.sin(P.vAng)*P.v*dt;P.z+=Math.cos(P.vAng)*P.v*dt;
 collideBlocks();updateNPCs(dt);collideNPCs();collideBlocks();
 P.accel+=((P.v-oldV)/Math.max(dt,1e-4)-P.accel)*Math.min(1,dt*6);
 /* gearbox for the dial */
 gearN=GMAX.findIndex(m=>av<m)+1;if(gearN<1)gearN=6;
 const lo=gearN>1?GMAX[gearN-2]:0,hi=GMAX[gearN-1];
 let rt=1.1+clamp((av-lo)/(hi-lo),0,1)*5.6;
 if(gear==='R')rt=1+av/14*3;
 if(av<8)rt=Math.max(rt,.9+P.throttle*4.2);
 if(gear==='N')rt=.9+gasIn*5.5;
 rpmD+=(rt-rpmD)*Math.min(1,dt*9);
 return{rpm:rpmD,horn,hand};}

function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-(frame.t||now))/1000);frame.t=now;time+=dt;
 let info={rpm:rpmD,horn:false,hand:false};
 if(mode==='play'){info=update(dt);updateChunks(P.x,P.z,false);}
 /* car visuals */
 const g=player.group;g.position.set(P.x,0,P.z);g.rotation.y=P.h;
 const tl=clamp(-P.yaw*Math.abs(P.v)*.0035,-.09,.09);P.lean+=(tl-P.lean)*Math.min(1,dt*6);
 player.body.rotation.z=P.lean;player.body.rotation.x=clamp(-P.accel*.0035,-.05,.05);
 player.front.forEach(w=>{w.pivot.rotation.y=-P.s*.4;});
 player.spins.forEach(s=>{s.rotation.x+=P.v*dt/.38;});
 const fl=mode==='play'&&((P.throttle>.5&&P.v>22)||P.boost)?(.5+P.throttle*.8+(P.boost?1.6:0))*(.8+Math.random()*.4):0.01;
 player.flames.forEach(f=>{f.scale.z=fl;});player.flameMat.color.setHex(P.boost?0x5ad0ff:0xff9a2e);
 player.tail.color.setHex(P.brake&&mode==='play'?0xff3a2a:(lightsOn?0xe02a1c:0xb01e14));
 player.head.color.setHex(lightsOn?0xfff3c0:0xc3cbd2);
 const bl=hazard&&Math.floor(time*2.6)%2===0;const ic=bl?0xffa31a:0x5a3a00;player.indL.color.setHex(ic);player.indR.color.setHex(ic);
 /* camera */
 const sp=Math.abs(P.v);shake*=Math.exp(-4*dt);
 let tf=60+Math.min(sp,75)*.42+(P.boost?8:0);
 if(mode!=='play'){orbit+=dt*.25;const a=orbit,d=9.5;camera.position.set(P.x+Math.sin(a)*d,2.7,P.z+Math.cos(a)*d);camera.lookAt(P.x,1,P.z);tf=58;}
 else{
  camH+=wrapA(P.h-camH)*Math.min(1,dt*4.5);
  const fx=Math.sin(camH),fz=Math.cos(camH);
  if(camMode===2){const hx=Math.sin(P.h),hz=Math.cos(P.h);camera.position.set(P.x+hx*.35,1.18,P.z+hz*.35);camera.lookAt(P.x+hx*20,1.05,P.z+hz*20);}
  else{const d=(camMode?14:8.2)+sp*.03,hgt=camMode?6:3.1;
   camera.position.set(P.x-fx*d,hgt,P.z-fz*d);camera.lookAt(P.x+fx*7,1.3,P.z+fz*7);}
  const sh=shake*.35+sp/80*.02;camera.position.x+=(Math.random()-.5)*sh;camera.position.y+=(Math.random()-.5)*sh;}
 fov+=(tf-fov)*Math.min(1,dt*5);if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
 sky.position.copy(camera.position);clouds.position.set(camera.position.x,0,camera.position.z);clouds.rotation.y+=dt*.003;
 ground.position.x=P.x;ground.position.z=P.z;
 sun.target.position.set(P.x,0,P.z);sun.position.set(P.x+sunVec.x*120,sunVec.y*120,P.z+sunVec.z*120);
 renderer.render(scene,camera);
 /* HUD */
 $('#fx').style.opacity=clamp((sp-30)/60,0,1)*.55+(P.boost?.25:0);
 $('#bNitro').style.setProperty('--n',P.nitro.toFixed(3));
 drawSpeedo(rpmD);drawMini();
 audioTick(rpmD,P.throttle,info.horn,mode==='play');}

/* ---------- boot ---------- */
function boot(){
 try{
  initNPCs(16);updateChunks(P.x,P.z,true);
  setGear('D',true);applyQuality();
  addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);
  $('#hud').hidden=false;hudResize();
  mode='menu';$('#menu').hidden=false;$('#loading').hidden=true;
  requestAnimationFrame(frame);
 }catch(err){$('#loading').textContent='Something went wrong while building the city: '+err.message;}}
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
