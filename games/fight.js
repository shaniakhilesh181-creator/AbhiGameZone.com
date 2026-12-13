const $=id=>document.getElementById(id),keys={},G=300;
let P,E,time,run=false,last=0;
const make=(px,robot)=>({x:px,y:G,vy:0,hp:100,dir:1,act:'',t:0,hit:false,block:false,robot,wait:0,move:0});
let ac,timer,step=0,sound=true;
function tone(freq,len,type,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len)}
function beat(){
  const tune=[330,0,392,440,0,392,330,294,330,0,440,494,587,494,440,0],n=tune[step%16];
  if(n)tone(n,.2,'square',.05);
  if(step%2==0)tone([110,110,147,98][Math.floor(step/4)%4],.25,'triangle',.18);
  if(step%4==0)tone(60,.12,'sine',.4);
  step++;
}
function music(on){
  clearInterval(timer);
  if(!on||!sound)return;
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
  step=0;timer=setInterval(beat,170);
}
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'Music on':'Music off';music(run)};
function start(){music(true);P=make(160,false);E=make(480,true);time=60;run=true;$('menu').hidden=true}
function end(text){music(false);run=false;$('msg').textContent=text;$('start').textContent='Phir se khelo';$('menu').hidden=false}
function back(){music(false);run=false;P=make(160,false);E=make(480,true);time=60;$('msg').textContent='Veer vs Loha';$('start').textContent='Khelo';$('menu').hidden=false}
function attack(f,type){if(!f.t&&!f.block){f.n=(f.n||0)+1;f.act=type;f.t=type=='punch'?.28:.45;f.hit=false}}
function jump(f){if(f.y>=G)f.vy=-520}
function update(f,o,dt){
  f.dir=o.x>f.x?1:-1;
  f.vy+=1400*dt;f.y=Math.min(G,f.y+f.vy*dt);if(f.y==G)f.vy=0;
  if(!f.block)f.x=Math.max(30,Math.min(610,f.x+f.move*(f.robot?120:180)*dt));
  if(f.t){
    f.t=Math.max(0,f.t-dt);
    const kick=f.act=='kick',gap=(o.x-f.x)*f.dir;
    if(!f.hit&&f.t<(kick?.25:.16)&&gap<(kick?90:72)&&Math.abs(o.y-f.y)<70){
      f.hit=true;
      o.hp=Math.max(0,o.hp-(kick?11:7)*(o.block?.2:1));
      o.x=Math.max(30,Math.min(610,o.x+f.dir*(o.block?8:22)));
    }
    if(!f.t)f.act='';
  }
}
function ai(dt){
  E.wait-=dt;if(E.wait>0)return;
  E.wait=.18+Math.random()*.2;
  const d=Math.abs(P.x-E.x),r=Math.random();
  E.block=false;E.move=0;
  if(d>80){E.move=P.x>E.x?1:-1;if(r<.08)jump(E)}
  else if(r<.35)attack(E,'punch');
  else if(r<.55)attack(E,'kick');
  else if(r<.75)E.block=true;
  else E.move=P.x>E.x?-1:1;
}
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});R.setSize(640,360,false);R.shadowMap.enabled=true;
const S=new THREE.Scene();S.background=new THREE.Color('#2b2260');
const cam=new THREE.PerspectiveCamera(40,16/9,.1,100);
S.add(new THREE.HemisphereLight('#cdd6ff','#40202a',.8));
const sun=new THREE.DirectionalLight('#fff1b8',.8);sun.position.set(4,8,6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-8,right:8,top:6,bottom:-6});S.add(sun);
function mesh(geo,color,parent,a,b,c){const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color}));m.position.set(a,b,c);m.castShadow=true;parent.add(m);return m}
const cube=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,20,16);
mesh(cube(13,1,4),'#a65a5a',S,0,-.5,0).receiveShadow=true;
for(let i=0;i<14;i++){const h=2+(i*7)%5,a=(i-6.5)*2,z=-6-(i%3)*2;mesh(cube(1.6,h,1.6),'#1b1743',S,a,h/2-2,z);mesh(cube(.2,.25,.1),'#ffcf5c',S,a,h-2.5,z+.85)}
mesh(ball(.7),'#fff1b8',S,5,5,-12).material.emissive.set('#bba860');
function model(robot){
  const g=new THREE.Group(),body=robot?'#8fa3b8':'#ff8c2b',leg=robot?'#4d5d75':'#f5efe0',skin=robot?'#c5d3e0':'#b9754a';
  const limb=(color,a,b,c,len,w)=>{const j=new THREE.Group();j.position.set(a,b,c);g.add(j);mesh(cube(w,len,w),color,j,0,-len/2,0);mesh(ball(w*.65),skin,j,0,-len,0);return j};
  mesh(cube(.45,.65,.6),body,g,0,1.08,0);
  if(robot){mesh(cube(.44,.4,.44),skin,g,0,1.65,0);mesh(cube(.05,.09,.3),'#ff3d6e',g,.23,1.68,0)}
  else{mesh(ball(.24),skin,g,0,1.65,0);mesh(cube(.5,.1,.5),'#22b8a7',g,0,1.8,0)}
  g.legs=[limb(leg,0,.78,.17,.7,.22),limb(leg,0,.78,-.17,.7,.22)];
  g.arms=[limb(body,0,1.35,.4,.62,.16),limb(body,0,1.35,-.4,.62,.16)];
  S.add(g);return g;
}
const models=[model(false),model(true)];
function draw(){
  [P,E].forEach((f,i)=>{
    const g=models[i],s=f.move&&f.y>=G?Math.sin(last/80)*.5:0;
    const air=f.y<G,punch=f.act=='punch',kick=f.act=='kick';
    const p=f.act?1-f.t/(punch?.28:.45):0,hit=Math.sin(p*Math.PI),hand=(f.n||0)%2;
    const spin=kick&&!air?Math.min(1,p/.45)*Math.PI*2:0,bob=f.act||air?0:Math.sin(last/160+i*2)*.04;
    g.position.set((f.x-320)/60+(punch?hit*.25*f.dir:0),(G-f.y)/60+bob+(kick?hit*.35:0)-(f.block?.12:0),0);
    g.rotation.y=(f.dir>0?-.35:Math.PI+.35)+spin;
    g.rotation.z=punch?-hit*.3:kick?hit*(air?.6:.4):f.block?.1:-.08;
    g.legs[0].rotation.z=kick?hit*2:air?1.1:.35+s;g.legs[1].rotation.z=kick&&air?-.9:air?-.3:-.35-s;
    g.arms.forEach((a,j)=>{a.rotation.z=f.block?2.5:punch&&j==hand?.7+hit*1.1:kick?-.8:j?1.3:1});
  });
  const mid=(P.x+E.x-640)/120;
  const el=R.domElement,w=el.clientWidth,h=el.clientHeight,pr=Math.min(devicePixelRatio,2);
  if(el.width!=Math.floor(w*pr)||el.height!=Math.floor(h*pr)){R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  cam.position.set(mid*.6,2.7,Math.max(8,12.5/cam.aspect));cam.lookAt(mid*.5,1.3,0);
  $('h1').value=P.hp;$('h2').value=E.hp;$('tm').textContent=Math.ceil(time);
  R.render(S,cam);
}
function loop(now){
  const dt=Math.min(.033,(now-last)/1000);last=now;
  if(run){
    P.move=(keys.d?1:0)-(keys.a?1:0);P.block=!!keys.l&&!P.t;
    if(keys.w)jump(P);
    ai(dt);update(P,E,dt);update(E,P,dt);
    time=Math.max(0,time-dt);
    if(!P.hp||!E.hp||!time)end(P.hp>E.hp?'Aap jeet gaye!':P.hp<E.hp?'Loha jeet gaya':'Barabari!');
  }
  draw();requestAnimationFrame(loop);
}
function press(k,v){if(v&&!keys[k]&&run){if(k=='j')attack(P,'punch');if(k=='k')attack(P,'kick')}keys[k]=v}
addEventListener('keydown',e=>{if(e.key=='Escape')back();press(e.key.toLowerCase(),true)});
addEventListener('keyup',e=>press(e.key.toLowerCase(),false));
document.querySelectorAll('[data-k]').forEach(b=>{
  const set=v=>{press(b.dataset.k,v);b.classList.toggle('on',v)};
  b.onpointerdown=()=>set(true);
  b.onpointerup=b.onpointerleave=b.onpointercancel=()=>set(false);
  b.oncontextmenu=e=>e.preventDefault();
});
$('start').onclick=start;$('back').onclick=back;
back();requestAnimationFrame(loop);
