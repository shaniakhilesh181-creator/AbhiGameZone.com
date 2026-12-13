const HEX=['#d6453d','#2f9e5b','#f0b429','#2f6fd0'],N=['Red','Green','Yellow','Blue'],START=[0,13,26,39];
const P=[];
function run(x,y,dx,dy,n){for(let k=0;k<n;k++)P.push([x+dx*k,y+dy*k]);}
run(1,6,1,0,5);run(6,5,0,-1,6);run(7,0,1,0,2);run(8,1,0,1,5);run(9,6,1,0,6);run(14,7,0,1,2);
run(13,8,-1,0,5);run(8,9,0,1,6);run(7,14,-1,0,2);run(6,13,0,-1,5);run(5,8,-1,0,6);run(0,7,0,-1,2);
const SAFE=new Set([0,13,26,39,8,21,34,47]);
const $=id=>document.getElementById(id),msg=$('msg'),dot=$('dot'),rollB=$('roll'),setup=$('setup'),wrap=$('wrap');
let S=null;
const cur=()=>S.act[S.t];
const isBot=()=>S.cpu&&cur()!==0;

/* ---------- game logic ---------- */
function pos(c,i){
  const p=S.pc[c][i];
  if(p<0){const b=[[2,2],[4,2],[2,4],[4,4]][i],o=[[0,0],[9,0],[9,9],[0,9]][c];return[o[0]+b[0],o[1]+b[1]];}
  if(p<=50){const q=P[(START[c]+p)%52];return[q[0]+.5,q[1]+.5];}
  if(p<56){const k=p-51,q=[[1+k,7],[7,1+k],[13-k,7],[7,13-k]][c];return[q[0]+.5,q[1]+.5];}
  const d=[[-1,0],[0,-1],[1,0],[0,1]][c],o=(i-1.5)*.3;
  return[7.5+d[0]*.75+(d[0]?0:o),7.5+d[1]*.75+(d[1]?0:o)];
}
function mov(c,d){const r=[];S.pc[c].forEach((p,i)=>{if(p<0?d===6:(p<56&&p+d<=56))r.push(i);});return r;}
function caps(c,i,d){
  const p=S.pc[c][i],np=p<0?0:p+d;if(np>50)return false;
  const idx=(START[c]+np)%52;if(SAFE.has(idx))return false;
  return S.act.some(o=>o!==c&&S.pc[o].some(q=>q>=0&&q<=50&&(START[o]+q)%52===idx));
}
function best(c,m){
  let b=m[0],bs=-1;
  m.forEach(i=>{const p=S.pc[c][i],np=p<0?0:p+S.d;
    const s=caps(c,i,S.d)?100:np===56?90:p<0?60:np>50?70:np;
    if(s>bs){bs=s;b=i;}});
  return b;
}
function ui(){
  const c=cur();dot.style.background=HEX[c];
  rollB.style.background=HEX[c];rollB.style.color=c===2?'#26211b':'#fff';
  rollB.disabled=!S.over&&(S.rolled||isBot()||S.busy);
  $('rdie').textContent=S.over?'🏆':'🎲';
  $('rtxt').textContent=S.over?'Phir se khelo':S.busy?'Dice ghoom raha hai…':isBot()?'Computer ki baari':S.rolled?(S.m.length>1?'Goti par tap karo':S.m.length?'Goti chal rahi hai…':'Koi chal nahi'):'Dice roll karo';
}
function say(t){msg.textContent=t;}
function turnStart(){
  S.rolled=false;S.m=[];ui();sync();TT.set(0,0,1.4);
  say(N[cur()]+(isBot()?' (computer) ki baari':' ki baari'));
  if(isBot())setTimeout(roll,800);
}
function nextTurn(){S.t=(S.t+1)%S.act.length;turnStart();}
function roll(){
  if(!S||S.rolled||S.over||S.busy)return;
  S.busy=true;S.d=1+(Math.random()*6|0);ui();vib(12);
  const e=FE[S.d];
  DI={on:true,t0:performance.now(),q0:null,qf:new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0],e[1],e[2]))};
}
function after(){
  const c=cur(),m=mov(c,S.d);S.m=m;ui();
  if(!m.length){say(N[c]+': '+S.d+' aaya, koi chal nahi');setTimeout(nextTurn,1100);return;}
  if(isBot())setTimeout(()=>mv(best(c,m)),750);
  else if(m.length===1){say(S.d+' aaya!');setTimeout(()=>mv(m[0]),500);}
  else say(S.d+' aaya, goti chuno');
}
function mv(i){
  if(!S.rolled||!S.m.includes(i))return;
  const c=cur(),d=S.d,cap=caps(c,i,d);S.m=[];
  const p=S.pc[c][i],np=p<0?0:p+d;S.pc[c][i]=np;stepFx(c,i,p,np,cap);
  if(cap){const idx=(START[c]+np)%52;
    S.act.forEach(o=>{if(o!==c)S.pc[o].forEach((q,j)=>{if(q>=0&&q<=50&&(START[o]+q)%52===idx)S.pc[o][j]=-1;});});}
  sync();
  if(S.pc[c].every(q=>q===56)){S.over=true;ui();say(N[c]+' jeet gaya! 🎉');winFx();return;}
  if(d===6||cap){setTimeout(()=>{turnStart();say(N[c]+(cap?' ne goti kaati! Dobara chalo':' ko dobara chance'));},900);}
  else setTimeout(nextTurn,900);
}

/* ---------- 3D scene ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
wrap.appendChild(renderer.domElement);
const el=renderer.domElement,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.1,200);
scene.add(new THREE.AmbientLight(0xffffff,.62));
const sun=new THREE.DirectionalLight(0xffffff,.5);
sun.position.set(6,16,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:40});
scene.add(sun);

// background: dusk sky, felt table, floating sparks
let sparks;
(function(){
  const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#141a3a');gr.addColorStop(.55,'#3b2a63');gr.addColorStop(1,'#c9604f');
  g.fillStyle=gr;g.fillRect(0,0,4,512);
  {const nb=document.createElement('canvas');nb.width=nb.height=512;const q=nb.getContext('2d');
  q.fillStyle='#070714';q.fillRect(0,0,512,512);
  [[120,110,220,'#5b2a9e'],[400,200,200,'#1f6fb5'],[260,420,240,'#a8328f'],[60,380,150,'#1a8f8a']].forEach(b=>{const r=q.createRadialGradient(b[0],b[1],0,b[0],b[1],b[2]);r.addColorStop(0,b[3]+'aa');r.addColorStop(1,b[3]+'00');q.fillStyle=r;q.fillRect(0,0,512,512);});
  for(let k=0;k<260;k++){q.fillStyle='rgba(255,255,255,'+(.2+Math.random()*.8)+')';const s=Math.random()<.1?2:1;q.fillRect(Math.random()*512,Math.random()*512,s,s);}
  scene.background=new THREE.CanvasTexture(nb);}
  scene.background=makeBG(null);
  
  const t=document.createElement('canvas');t.width=t.height=512;const h=t.getContext('2d');
  const rg=h.createRadialGradient(256,256,20,256,256,256);
  rg.addColorStop(0,'#1c1f4a');rg.addColorStop(.6,'#10122d');rg.addColorStop(1,'#07071a');
  h.fillStyle=rg;h.fillRect(0,0,512,512);
  for(let k=0;k<2500;k++){h.fillStyle='rgba(255,255,255,'+Math.random()*.05+')';h.fillRect(Math.random()*512,Math.random()*512,2,2);}
  const table=new THREE.Mesh(new THREE.CircleGeometry(70,64),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(t)}));
  table.rotation.x=-Math.PI/2;table.position.y=-.62;table.receiveShadow=true;scene.add(table);table.visible=false;
  [[11.5,11.7,0x35e0ff],[13.6,13.75,0xff4fd8]].forEach(a=>{
    const rg2=new THREE.Mesh(new THREE.RingGeometry(a[0],a[1],72),new THREE.MeshBasicMaterial({color:a[2],transparent:true,opacity:.75,side:THREE.DoubleSide}));
    rg2.rotation.x=-Math.PI/2;rg2.position.y=-.58;rg2.visible=false;scene.add(rg2);
  });
  const n=420,pa=new Float32Array(n*3);
  for(let k=0;k<n;k++){const a=Math.random()*6.28,r=10+Math.random()*50;pa[k*3]=Math.cos(a)*r;pa[k*3+1]=-1+Math.random()*34;pa[k*3+2]=Math.sin(a)*r;}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pa,3));
  sparks=new THREE.Points(pg,new THREE.PointsMaterial({color:0xcfe3ff,size:.24,transparent:true,opacity:.9}));
  
})();

// board texture
const tc=document.createElement('canvas');tc.width=tc.height=1024;
(function(){
  const g=tc.getContext('2d'),s=1024/15;g.setTransform(s,0,0,s,0,0);
  const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
  const circ=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill();};
  const cell=(x,y,f)=>{g.fillStyle=f;g.fillRect(x,y,1,1);g.strokeStyle='#cfc6b8';g.lineWidth=.04;g.strokeRect(x,y,1,1);};
  g.fillStyle='#fffdf9';g.fillRect(0,0,15,15);
  [[0,0],[9,0],[9,9],[0,9]].forEach((o,c)=>{
    g.fillStyle=HEX[c];g.fillRect(o[0],o[1],6,6);
    g.fillStyle='#fffdf9';rr(o[0]+1,o[1]+1,4,4,.5);
    [[2,2],[4,2],[2,4],[4,4]].forEach(b=>circ(o[0]+b[0],o[1]+b[1],.5,HEX[c]+'44'));
  });
  P.forEach((q,i)=>{const s=START.indexOf(i);cell(q[0],q[1],s>=0?HEX[s]:'#fffdf9');});
  for(let c=0;c<4;c++)for(let k=0;k<5;k++){const q=[[1+k,7],[7,1+k],[13-k,7],[7,13-k]][c];cell(q[0],q[1],HEX[c]);}
  g.font='bold .62px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#b3a794';
  [8,21,34,47].forEach(i=>g.fillText('★',P[i][0]+.5,P[i][1]+.55));
  [[[6,6],[6,9]],[[6,6],[9,6]],[[9,6],[9,9]],[[6,9],[9,9]]].forEach((t,c)=>{
    g.beginPath();g.moveTo(t[0][0],t[0][1]);g.lineTo(t[1][0],t[1][1]);g.lineTo(7.5,7.5);g.closePath();g.fillStyle=HEX[c];g.fill();});
})();
const plane=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(tc)}));
plane.rotation.x=-Math.PI/2;plane.position.y=.01;plane.receiveShadow=true;scene.add(plane);
const base=new THREE.Mesh(new THREE.BoxGeometry(15.7,.6,15.7),new THREE.MeshLambertMaterial({color:0x6b4a2f}));
base.position.y=-.3;base.castShadow=true;scene.add(base);

// pawns
const prof=[[0,0],[.4,0],[.42,.08],[.28,.2],[.17,.55],[.3,.62],[.2,.74],[0,.74]].map(p=>new THREE.Vector2(p[0],p[1]));
const bodyG=new THREE.LatheGeometry(prof,20),headG=new THREE.SphereGeometry(.24,16,12),ringG=new THREE.TorusGeometry(.55,.06,8,28);
const pawns=new THREE.Group();scene.add(pawns);
let M=[[],[],[],[]];
function buildPawns(){
  pawns.clear();M=[[],[],[],[]];
  S.act.forEach(c=>{
    const mat=new THREE.MeshStandardMaterial({color:HEX[c],roughness:.35,metalness:.1});
    for(let i=0;i<4;i++){
      const gr=new THREE.Group(),b=new THREE.Mesh(bodyG,mat),h=new THREE.Mesh(headG,mat);
      h.position.y=.95;b.castShadow=h.castShadow=true;
      const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xffffff}));
      r.rotation.x=Math.PI/2;r.position.y=.04;r.visible=false;
      gr.add(b,h,r);gr.userData={c,i,ring:r,tx:0,tz:0};
      const q=pos(c,i);gr.position.set(q[0]-7.5,.02,q[1]-7.5);gr.userData.tx=gr.position.x;gr.userData.tz=gr.position.z;
      pawns.add(gr);M[c][i]=gr;
    }
  });
}
function sync(){
  const grp={};
  S.act.forEach(c=>S.pc[c].forEach((p,i)=>{
    const q=pos(c,i);let off=0;
    if(p>=0&&p<56){const k=q[0]+','+q[1];off=grp[k]||0;grp[k]=off+1;}
    const m=M[c][i];m.userData.tx=q[0]-7.5+off*.3;m.userData.tz=q[1]-7.5-off*.12;
  }));
}

// dice
function face(v){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#fffdf9';g.fillRect(0,0,128,128);g.strokeStyle='#d9d0c2';g.lineWidth=6;g.strokeRect(3,3,122,122);
  const pp={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[v];
  pp.forEach(a=>{g.beginPath();g.arc(30+a[0]*34,30+a[1]*34,11,0,7);g.fillStyle=v===1?'#d6453d':'#26211b';g.fill();});
  return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)});
}
const dice=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,1.4),[1,6,2,5,3,4].map(face));
dice.position.set(5.4,.7,9.4);dice.castShadow=true;scene.add(dice);
const FE={2:[0,0,0],5:[Math.PI,0,0],1:[0,0,Math.PI/2],6:[0,0,-Math.PI/2],3:[-Math.PI/2,0,0],4:[Math.PI/2,0,0]};
let DI={on:false};

// camera + input
let th=0,ph=.85,zoom=1;
const T=new THREE.Vector3(0,0,1.4);
function cam(){
  const R=Math.min(40,Math.max(21,23/camera.aspect))*zoom;
  camera.position.set(T.x+R*Math.sin(ph)*Math.sin(th),T.y+R*Math.cos(ph),T.z+R*Math.sin(ph)*Math.cos(th));
  if(shake>0)camera.position.add(new THREE.Vector3((Math.random()-.5)*shake,(Math.random()-.5)*shake,(Math.random()-.5)*shake));camera.lookAt(T);
}
function resize(){
  const w=wrap.clientWidth,h=wrap.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();cam();
}
const ptr=new Map();let moved=0,pd=0;
const pdist=()=>{const a=[...ptr.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);};
el.addEventListener('pointerdown',e=>{TG=null;el.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(ptr.size===2)pd=pdist();});
el.addEventListener('pointermove',e=>{
  if(!ptr.has(e.pointerId))return;
  const p=ptr.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];
  ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size===1){th-=dx*.008;ph=Math.min(1.3,Math.max(.25,ph-dy*.006));}
  else if(ptr.size===2){const nd=pdist();zoom=Math.min(1.5,Math.max(.55,zoom*pd/nd));pd=nd;}
  cam();
});
const endP=e=>{const was=ptr.size===1&&moved<8;ptr.delete(e.pointerId);if(was&&e.type==='pointerup')tap(e);};
el.addEventListener('pointerup',endP);el.addEventListener('pointercancel',endP);
el.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(1.5,Math.max(.55,zoom*(1+e.deltaY*.001)));cam();},{passive:false});
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function tap(e){
  if(!S||S.over||isBot())return;
  const r=el.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,camera);
  if(!S.rolled){if(ray.intersectObject(dice).length)roll();return;}
  const c=cur();
  const hit=ray.intersectObjects(S.m.map(i=>M[c][i]),true)[0];
  if(hit){let o=hit.object;while(o&&o.userData.i===undefined)o=o.parent;if(o){mv(o.userData.i);return;}}
  const pt=new THREE.Vector3();
  if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),pt)){
    let b=-1,bd=1.1;
    S.m.forEach(i=>{const u=M[c][i].userData,d=Math.hypot(u.tx-pt.x,u.tz-pt.z);if(d<bd){bd=d;b=i;}});
    if(b>=0)mv(b);
  }
}

/* ---------- 4D effects: sound, haptics, particles, light, camera ---------- */
const FX=false; // 4D effects (shake, vibration, particles, sound effects) are switched off
let AC=null,muted=false,shake=0,lastT=0,lastTick=0,lastWin=0;

/* ---------- background image ---------- */
function makeBG(img){
  const Z=1024,cv=document.createElement('canvas');cv.width=cv.height=Z;const g=cv.getContext('2d');
  if(img){
    const s=Math.max(Z/img.width,Z/img.height);
    g.drawImage(img,(Z-img.width*s)/2,(Z-img.height*s)/2,img.width*s,img.height*s);
    g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,0,Z,Z);
  }else{
    const gr=g.createRadialGradient(512,430,80,512,512,780);gr.addColorStop(0,'#3d2b8f');gr.addColorStop(1,'#130a30');
    g.fillStyle=gr;g.fillRect(0,0,Z,Z);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++)if((x+y)%2===0){g.fillStyle=HEX[((x>>1)+(y>>1))%4]+'30';g.fillRect(x*64,y*64,64,64);}
    g.font=`bold 230px 'Baloo 2',sans-serif`;g.textAlign='center';g.fillStyle='rgba(255,255,255,.08)';
    g.fillText('LUDO',512,250);g.fillText('LUDO',512,980);
    const pips={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    for(let k=0;k<14;k++){
      const x=Math.random()*Z,y=Math.random()*Z,s=70+Math.random()*70,v=1+(Math.random()*6|0);
      g.save();g.globalAlpha=.85;g.translate(x,y);g.rotate(Math.random()*1.2-.6);
      g.fillStyle='#fffdf9';g.beginPath();g.roundRect(-s/2,-s/2,s,s,s*.18);g.fill();
      g.fillStyle=v===1?'#d6453d':'#26211b';
      pips[v].forEach(a=>{g.beginPath();g.arc(a[0]*s*.25,a[1]*s*.25,s*.07,0,7);g.fill();});
      g.restore();
    }
    for(let k=0;k<12;k++){
      const x=Math.random()*Z,y=80+Math.random()*(Z-160),s=70+Math.random()*50;
      g.globalAlpha=.9;g.fillStyle=HEX[k%4];
      g.beginPath();g.moveTo(x-s*.34,y+s*.5);g.lineTo(x-s*.12,y-s*.1);g.lineTo(x+s*.12,y-s*.1);g.lineTo(x+s*.34,y+s*.5);g.closePath();g.fill();
      g.beginPath();g.arc(x,y-s*.28,s*.2,0,7);g.fill();
      g.globalAlpha=1;
    }
  }
  return new THREE.CanvasTexture(cv);
}
/* menu screen background: Ludo board picture (or your own image) */
function setMenuBG(im){
  try{
    const W=800,H=1400,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
    if(im){
      const s=Math.max(W/im.width,H/im.height);
      g.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s);
    }else{
      g.drawImage(makeBG(null).image,-300,0,1400,1400);
      g.save();g.translate(400,560);g.rotate(-.12);
      g.beginPath();g.roundRect(-330,-330,660,660,28);g.clip();
      g.drawImage(tc,-330,-330,660,660);g.restore();
    }
    setup.style.background='linear-gradient(rgba(14,9,34,.3),rgba(14,9,34,.55)),url("'+cv.toDataURL('image/jpeg',.82)+'") center/cover';
  }catch(e){}
}
setMenuBG(null);
$('bgBtn').addEventListener('click',()=>$('bgIn').click());
$('bgIn').addEventListener('change',e=>{
  const f=e.target.files[0];if(!f)return;
  createImageBitmap(f).then(im=>{scene.background=makeBG(im);setMenuBG(im);}).catch(()=>say('Image load nahi hui, dusri file try karo'));
  e.target.value='';
});

/* ---------- background music (original tune, or your own song) ---------- */
const MEL=[4,7,12,7,4,7,12,16, 9,12,16,12,9,12,16,19, 5,9,12,9,5,9,12,17, 7,11,14,11,7,11,14,11],BASS=[0,-3,-7,-5];
let mg=null,mT=null,mStep=0,mNext=0,UB=null,US=null;
const hz=n=>261.63*Math.pow(2,n/12);
function mtone(f,t,d,type,v){
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.05);
}
function mSched(){
  while(mNext<AC.currentTime+.3){
    const k=mStep%32;
    mtone(hz(MEL[k]),mNext,.24,'triangle',.16);
    if(k%4===0)mtone(hz(BASS[k>>3]-12),mNext,.9,'sine',.2);
    if(k%2===1)mtone(hz(MEL[k]+12),mNext,.08,'square',.025);
    mNext+=.25;mStep++;
  }
}
function musicStart(){
  if(muted||!ac())return;
  if(!mg){mg=AC.createGain();mg.gain.value=.5;mg.connect(AC.destination);}
  if(UB){if(!US){US=AC.createBufferSource();US.buffer=UB;US.loop=true;US.connect(mg);US.start();}return;}
  if(!mT){mNext=AC.currentTime+.1;mT=setInterval(mSched,100);}
}
function musicStop(){
  if(mT){clearInterval(mT);mT=null;}
  if(US){try{US.stop();}catch(e){}US=null;}
}
$('songBtn').addEventListener('click',()=>{ac();$('songIn').click();});
$('songIn').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  const a=ac();if(!a)return;
  try{UB=await a.decodeAudioData(await f.arrayBuffer());}
  catch(err){say('Gana load nahi hua, dusri file try karo');return;}
  e.target.value='';muted=false;$('snd').textContent='🔊';
  musicStop();musicStart();say('Aapka gana chal raha hai 🎵');
});
const TT=new THREE.Vector3(0,0,1.4),GC=new THREE.Color();
function ac(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}
  return AC;
}
addEventListener('pointerdown',()=>{if(!muted){ac();musicStart();}});
function tone(f,d,type,v,delay,toF){
  const a=ac();if(!FX||!a||muted)return;
  const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(toF)o.frequency.exponentialRampToValueAtTime(toF,t+d);
  g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);
}
const tick=()=>tone(900+Math.random()*500,.035,'square',.05);
const blip=f=>tone(f,.09,'triangle',.12);
const thump=()=>tone(110,.2,'sine',.35,0,45);
const boom=()=>tone(150,.5,'sawtooth',.22,0,35);
const arp=fs=>fs.forEach((f,k)=>tone(f,.3,'triangle',.14,k*.09));
function vib(p){if(FX&&!muted&&navigator.vibrate){try{navigator.vibrate(p);}catch(e){}}}
$('snd').addEventListener('click',()=>{muted=!muted;if(muted)musicStop();else musicStart();$('snd').textContent=muted?'🔇':'🔊';if(!muted){ac();blip(660);}});

const glow=new THREE.PointLight(0xffffff,.4,45);glow.position.set(0,9,0);scene.add(glow);

const NP=260,pP=new Float32Array(NP*3),pC=new Float32Array(NP*3),pV=new Float32Array(NP*3),pL=new Float32Array(NP);
for(let i=0;i<NP;i++)pP[i*3+1]=-50;
const pGeo=new THREE.BufferGeometry();
pGeo.setAttribute('position',new THREE.BufferAttribute(pP,3));
pGeo.setAttribute('color',new THREE.BufferAttribute(pC,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.35,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));
pts.frustumCulled=false;scene.add(pts);
let pn=0;
function burst(x,y,z,hex,n,spd){if(!FX)return;
  const col=new THREE.Color(hex),white=new THREE.Color(0xffffff);
  for(let k=0;k<n;k++){
    const i=pn++%NP,a=Math.random()*6.28,s=spd*(.3+Math.random()*.7),w=Math.random()<.3?white:col;
    pP[i*3]=x;pP[i*3+1]=y;pP[i*3+2]=z;
    pV[i*3]=Math.cos(a)*s;pV[i*3+1]=spd*(.5+Math.random());pV[i*3+2]=Math.sin(a)*s;
    pL[i]=1;pC[i*3]=w.r;pC[i*3+1]=w.g;pC[i*3+2]=w.b;
  }
  pGeo.attributes.color.needsUpdate=true;
}
function landFx(){if(!FX)return;
  shake=.35;vib(40);thump();
  if(S.d===6){burst(5.4,1,9.4,'#ffd34d',60,7);arp([523,659,784,1047]);vib([30,40,30,40,60]);glow.intensity=1.6;}
}
function stepFx(c,i,p,np,cap){if(!FX)return;
  const q=pos(c,i),x=q[0]-7.5,z=q[1]-7.5,n=Math.max(1,Math.min(6,np-p));
  for(let k=0;k<n;k++)setTimeout(()=>{blip(520+k*40);vib(8);},k*110);
  TT.set(x*.3,0,z*.3+1.4);
  if(cap)setTimeout(()=>{burst(x,.6,z,HEX[c],50,6);boom();shake=.8;vib([60,30,90]);},n*110);
  if(np===56)setTimeout(()=>{burst(x,1,z,'#ffd34d',70,6);arp([784,988,1175,1568]);vib([40,30,40,30,80]);},n*110);
}
function winFx(){if(!FX)return;arp([523,659,784,1047,1319,1568]);vib([100,50,100,50,200]);shake=.3;}
function fxTick(now){
  const dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;
  if(S){GC.set(HEX[cur()]);glow.color.lerp(GC,.06);}
  glow.intensity+=(.4-glow.intensity)*.05;
  if(T.distanceTo(TT)>.002){T.lerp(TT,.05);cam();}
  if(shake>.005){shake*=.88;cam();}else if(shake){shake=0;cam();}
  if(FX&&S&&S.over){
    th+=.003;cam();
    if(now-lastWin>260){lastWin=now;burst((Math.random()-.5)*12,9,(Math.random()-.5)*12,HEX[Math.random()*4|0],14,2.5);}
  }
  let alive=false;
  for(let i=0;i<NP;i++){
    if(pL[i]>0){
      alive=true;pV[i*3+1]-=14*dt;
      pP[i*3]+=pV[i*3]*dt;pP[i*3+1]+=pV[i*3+1]*dt;pP[i*3+2]+=pV[i*3+2]*dt;
      pL[i]-=dt*.55;
      if(pL[i]<=0||pP[i*3+1]<0){pL[i]=0;pP[i*3+1]=-50;}
    }
  }
  if(alive)pGeo.attributes.position.needsUpdate=true;
}

function frame(now){
  requestAnimationFrame(frame);
  fxTick(now);
  if(DI.on){
    const e=now-DI.t0;
    if(e<800){if(now-lastTick>110){lastTick=now;tick();}dice.rotation.x+=.33;dice.rotation.y+=.21;dice.rotation.z+=.27;
      dice.position.set(5.4-Math.sin(e/800*Math.PI)*3.2,.7+Math.abs(Math.sin(e/800*Math.PI*2.5))*2.2*(1-e/800),9.4-Math.sin(e/800*Math.PI)*3);}
    else{
      if(!DI.q0)DI.q0=dice.quaternion.clone();
      const k=Math.min(1,(e-800)/260);
      dice.quaternion.slerpQuaternions(DI.q0,DI.qf,k);
      dice.position.set(5.4,.7,9.4);
      if(k>=1){DI.on=false;S.busy=false;S.rolled=true;landFx();after();}
    }
  }
  if(S){
    const ok=S.rolled&&!S.over&&!isBot()?S.m:[],pulse=1+.12*Math.sin(now/160);
    S.act.forEach(c=>M[c].forEach((m,i)=>{
      const u=m.userData,dx=u.tx-m.position.x,dz=u.tz-m.position.z,d=Math.hypot(dx,dz);
      m.position.x+=dx*.2;m.position.z+=dz*.2;
      m.position.y=.02+Math.min(1,d)*.7+(c===cur()&&ok.includes(i)?Math.abs(Math.sin(now/170))*.28:0);
      const hi=c===cur()&&ok.includes(i);
      u.ring.visible=hi;if(hi)u.ring.scale.set(pulse,pulse,1);
    }));
  }
  if(TG){
    let d=TG.th-th;d=Math.atan2(Math.sin(d),Math.cos(d));
    th+=d*.12;ph+=(TG.ph-ph)*.12;zoom+=(TG.zoom-zoom)*.12;cam();
    if(Math.abs(d)<.004&&Math.abs(TG.ph-ph)<.004&&Math.abs(TG.zoom-zoom)<.004)TG=null;
  }
  if(sparks)sparks.rotation.y=now*.00004;
  renderer.render(scene,camera);
}

rollB.addEventListener('click',()=>{if(!S)return;if(S.over){setup.hidden=false;return;}if(!isBot())roll();});
let bkT=null;
$('nw').addEventListener('click',()=>{
  const b=$('nw');
  if(!S||S.over){setup.hidden=false;return;}
  if(bkT){clearTimeout(bkT);bkT=null;b.textContent='← Back';setup.hidden=false;return;}
  b.textContent='Pakka? Dobara tap karo';
  bkT=setTimeout(()=>{bkT=null;b.textContent='← Back';},2500);
});
$('bk2').addEventListener('click',()=>{
  if(S&&!S.over)setup.hidden=true;
  else if(history.length>1)history.back();
});
document.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
  const n=+b.dataset.n;
  S={act:n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3],t:0,d:0,rolled:false,busy:false,over:false,m:[],cpu:$('cpu').checked,
     pc:[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]]};
  DI={on:false};buildPawns();setup.hidden=true;turnStart();
}));
// camera buttons (hold to keep turning)
let TG=null,hold=null;
const AZ=[-3*Math.PI/4,3*Math.PI/4,Math.PI/4,-Math.PI/4];
const VS={l:()=>{th-=.05;},r:()=>{th+=.05;},u:()=>{ph=Math.max(.25,ph-.025);},d:()=>{ph=Math.min(1.3,ph+.025);},o:()=>{zoom=Math.min(1.5,zoom*1.025);},i:()=>{zoom=Math.max(.55,zoom*.975);}};
function stopHold(){if(hold){clearInterval(hold);hold=null;}}
function goTo(t,p,z){TG={th:t,ph:p,zoom:z};}
function act(v){
  TG=null;
  if(v==='me'){goTo(S?AZ[cur()]:0,.85,1);return;}
  if(v==='rs'){goTo(0,.85,1);return;}
  VS[v]();cam();
}
document.querySelectorAll('#pad button').forEach(b=>{
  const v=b.dataset.v;
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();act(v);stopHold();
    if(VS[v])hold=setInterval(()=>{VS[v]();cam();},35);
  });
  b.addEventListener('click',e=>{if(e.detail===0)act(v);});
  ['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stopHold));
});
addEventListener('keydown',e=>{
  if(e.target.tagName==='BUTTON')return;
  if(e.key===' '&&S&&!S.over&&!isBot()){e.preventDefault();roll();}
  else if(e.key==='ArrowLeft'){th-=.1;cam();}
  else if(e.key==='ArrowRight'){th+=.1;cam();}
  else if(e.key==='ArrowUp'){ph=Math.max(.25,ph-.06);cam();}
  else if(e.key==='ArrowDown'){ph=Math.min(1.3,ph+.06);cam();}
});
addEventListener('resize',resize);
resize();requestAnimationFrame(frame);
