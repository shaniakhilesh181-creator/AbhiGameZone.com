const cv=document.getElementById('c'),ctx=cv.getContext('2d'),$=id=>document.getElementById(id);
let W,H,S,cam,Z,zt,t0,hits,mag,res,time,run,targets,holes,kick,reloading,fx=[],last;
let paused=false;
const WORLD=2400;
function size(){const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);S=H/900}
addEventListener('resize',size);size();
// deterministic scenery
const trees=[];for(let i=0;i<26;i++)trees.push({x:-1100+i*140+(i*53%70),h:110+(i*37%90)});
const crates=[{x:-700,w:150},{x:-120,w:110},{x:520,w:140},{x:1000,w:120}];
function spawn(){let x,d,ok;do{x=-950+Math.random()*1900;d=.7+Math.random()*.9;ok=targets.every(o=>o.hit||Math.abs(o.x-x)>150)}while(!ok);
 const r=44*d;return{x:x,d:d,r:r,y:40+d*55-r*1.3,hit:false,fall:0}}
function reset(){paused=false;cam={x:0,y:-30};Z=1;zt=1;hits=0;mag=5;res=20;time=60;run=true;holes=[];kick=0;reloading=0;fx=[];targets=[];for(let i=0;i<4;i++)targets.push(spawn());last=performance.now();hud()}
function hud(){$('tg').textContent=hits+'/10';const s=Math.max(0,Math.ceil(time));$('tm').textContent='00:'+String(Math.min(s,59)).padStart(2,'0');if(time>=60)$('tm').textContent='01:00';$('am').textContent=(reloading?'...':mag)+' / '+res}
function beep(f,l,v){try{const a=beep.a||(beep.a=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,a.currentTime);o.frequency.exponentialRampToValueAtTime(40,a.currentTime+l);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+l);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+l)}catch(e){}}
function fire(){if(!run||paused||reloading)return;if(mag<=0){reload();return}
 mag--;kick=14;beep(180,.25,.25);try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}
 const wx=cam.x,wy=cam.y,sw=scopeSway();const px=wx+sw.x,py=wy+sw.y;
 for(const t of targets){if(t.hit)continue;const dist=Math.hypot(px-t.x,py-t.y);
  if(dist<=t.r){t.hit=true;hits++;holes.push({t:t,dx:px-t.x,dy:py-t.y});const ring=dist<t.r*.2?'Bullseye!':dist<t.r*.6?'Good hit':'Hit';fx.push({x:px,y:py,txt:ring,a:1});beep(700,.12,.15);
   setTimeout(()=>{targets.splice(targets.indexOf(t),1);if(hits+targets.length<10+0&&false){}
    if(hits+targets.filter(o=>!o.hit).length<10)targets.push(spawn())},700);break}}
 if(hits>=10)end(true);else if(mag<=0&&res<=0&&!targets.some(o=>false))setTimeout(()=>{if(run&&mag<=0&&res<=0&&hits<10)end(false,'Out of ammo.')},900);
 hud()}
function reload(){if(!run||paused||reloading||mag>=5||res<=0)return;reloading=1;hud();setTimeout(()=>{const n=Math.min(5-mag,res);mag+=n;res-=n;reloading=0;hud()},1100)}
function end(win,why){run=false;$('mt').textContent=win?'Range cleared':'Mission failed';$('mp').textContent=win?'All 10 targets down with '+Math.ceil(time)+' seconds left.':(why||'Time is up.')+' You hit '+hits+' of 10 targets.';$('go').textContent='Play again';$('msg').classList.remove('hide')}
function scopeSway(){if(Z<1.5)return{x:0,y:0};const n=performance.now()/700;return{x:Math.sin(n)*4,y:Math.cos(n*1.3)*3}}
// background music: generated synth loop, Am - F - G - Em
const music={on:true,started:false,step:0,bar:0,
 start(){if(this.started)return;this.started=true;const au=new Audio('sniper-range.mp3');au.loop=true;au.volume=.6;au.play().then(()=>{this.au=au;au.muted=!this.on}).catch(()=>this.synth())},
 synth(){try{const a=this.a=beep.a||(beep.a=new AudioContext());a.resume();this.m=a.createGain();this.m.gain.value=.45;this.m.connect(a.destination);this.next=a.currentTime+.1;setInterval(()=>this.sched(),100)}catch(e){this.started=false}},
 tone(f,t,d,ty,v){const a=this.a,o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.m);o.start(t);o.stop(t+d+.02)},
 kick(t){const a=this.a,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(this.m);o.start(t);o.stop(t+.22)},
 sched(){const a=this.a;if(!a||a.state!=='running')return;const sp=60/108/4,roots=[55,43.65,49,41.2],arp=[1,1.2,1.5,2],mel=[[659,0,0,587,0,523,0,0,587,0,659,0,784,0,659,0],[784,0,659,0,587,0,523,0,440,0,523,587,0,659,0,0]][this.bar%2];
  while(this.next<a.currentTime+.3){const s=this.step,t=this.next,r=roots[this.bar%4];
   if(s%4===0)this.kick(t);if(s%8===4)this.tone(190,t,.12,'triangle',.25);if(s%2===1)this.tone(7000,t,.03,'square',.03);
   if([0,3,6,8,11,14].includes(s))this.tone(r,t,.22,'sawtooth',.22);
   if(s%2===0)this.tone(r*4*arp[(s/2)%4],t,.2,'square',.03);
   if(s===0){this.tone(r*8,t,sp*16,'sine',.07);this.tone(r*12,t,sp*16,'sine',.05)}
   if(mel[s])this.tone(mel[s],t,.34,'triangle',.16);
   this.next+=sp;this.step=(s+1)%16;if(this.step===0)this.bar++}},
 set(v){this.on=v;if(this.m)this.m.gain.value=v?.45:0;if(this.au)this.au.muted=!v;$('mus').classList.toggle('off',!v)}};
document.addEventListener('visibilitychange',()=>{const a=beep.a;if(a)document.hidden?a.suspend():a.resume()});
// joystick: push to aim smoothly
let jx=0,jy=0,jid=null;const joy=$('joy'),knob=$('knob');
function jmove(e){const r=joy.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const d=Math.hypot(dx,dy),m=R*.55;if(d>m){dx*=m/d;dy*=m/d}jx=dx/m;jy=dy/m;knob.style.transform='translate('+dx+'px,'+dy+'px)'}
joy.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;joy.setPointerCapture(jid);jmove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;jx=jy=0;knob.style.transform=''};
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
// input
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const k=1/(S*Z);cam.x+=(e.clientX-drag.x)*k*1.4;cam.y+=(e.clientY-drag.y)*k*1.4;drag={x:e.clientX,y:e.clientY};clampCam()});
cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointercancel',()=>drag=null);
function clampCam(){cam.x=Math.max(-WORLD/2+200,Math.min(WORLD/2-200,cam.x));cam.y=Math.max(-170,Math.min(170,cam.y))}
const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();f()});
tap('fire',fire);tap('reload',reload);tap('scope',()=>{zt=zt>1?1:3});tap('mus',()=>{music.start();music.set(!music.on)});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();fire()}if(e.key==='r'||e.key==='R')reload();if(e.key==='Escape')pauseGame(!paused);if(e.key==='z'||e.key==='Z')zt=zt>1?1:3;
 const m=18;if(e.key==='ArrowLeft')cam.x-=m;if(e.key==='ArrowRight')cam.x+=m;if(e.key==='ArrowUp')cam.y-=m;if(e.key==='ArrowDown')cam.y+=m;clampCam()});
cv.addEventListener('wheel',e=>{zt=e.deltaY<0?3:1});
function pauseGame(on){if(!run)return;paused=on;$('pause').classList.toggle('hide',!on);const a=beep.a;if(a)on?a.suspend():a.resume();if(music.au)on?music.au.pause():music.au.play()}
tap('back',()=>pauseGame(true));
$('resume').onclick=()=>pauseGame(false);
$('menu').onclick=()=>{paused=false;run=false;$('pause').classList.add('hide');$('mt').textContent='Sniper Range';$('mp').textContent='Drag to aim. Hit 10 targets in 60 seconds. Fire to shoot, scope to zoom in, reload when your magazine is empty.';$('go').textContent='Start';$('msg').classList.remove('hide');if(beep.a)beep.a.resume()};
$('go').onclick=()=>{$('msg').classList.add('hide');music.start();reset()};
// drawing
function bullseye(t){const rs=[1,.8,.6,.4,.2],cs=['#fff','#d93b30','#fff','#d93b30','#fff'];
 ctx.fillStyle='#8a5a2b';ctx.fillRect(t.x-t.r*1.15,t.y-t.r*1.15,t.r*2.3,t.r*2.3);ctx.fillStyle='#c98f4a';ctx.fillRect(t.x-t.r*1.08,t.y-t.r*1.08,t.r*2.16,t.r*2.16);
 rs.forEach((k,i)=>{ctx.fillStyle=cs[i];ctx.beginPath();ctx.arc(t.x,t.y,t.r*k,0,7);ctx.fill()});
 ctx.fillStyle='#222';ctx.beginPath();ctx.arc(t.x,t.y,t.r*.07,0,7);ctx.fill();
 ctx.fillStyle='#6b4520';const b=40+t.d*55;ctx.fillRect(t.x-t.r*.9,t.y+t.r*1.1,t.r*.15,b-t.y-t.r*1.1);ctx.fillRect(t.x+t.r*.75,t.y+t.r*1.1,t.r*.15,b-t.y-t.r*1.1)}
function world(){
 ctx.fillStyle='#6fa8dc';ctx.fillRect(-3000,-1500,6000,1500);
 ctx.fillStyle='#fff';ctx.globalAlpha=.7;[[-600,-330],[200,-380],[800,-300]].forEach(c=>{ctx.beginPath();ctx.ellipse(c[0],c[1],110,26,0,0,7);ctx.ellipse(c[0]+60,c[1]-14,70,24,0,0,7);ctx.fill()});ctx.globalAlpha=1;
 trees.forEach(t=>{ctx.fillStyle='#24472f';ctx.beginPath();ctx.moveTo(t.x,-30-t.h);ctx.lineTo(t.x+34,-30);ctx.lineTo(t.x-34,-30);ctx.fill()});
 ctx.fillStyle='#8d8f8c';ctx.fillRect(-1300,-60,2600,80);ctx.fillStyle='#7a7c79';ctx.fillRect(-1300,-60,2600,8);
 ctx.fillStyle='#7b5a3a';ctx.fillRect(760,-230,18,190);ctx.fillRect(900,-230,18,190);ctx.fillStyle='#9a7a52';ctx.fillRect(740,-260,200,40);ctx.fillStyle='#c0392b';ctx.fillRect(838,-310,40,22);
 ctx.fillStyle='#b9a98c';ctx.fillRect(-1500,20,3000,1500);
 const g=ctx.createLinearGradient(0,20,0,300);g.addColorStop(0,'#a89d82');g.addColorStop(1,'#8a7f66');ctx.fillStyle=g;ctx.fillRect(-1500,20,3000,400);
 crates.forEach(c=>{ctx.fillStyle='#b27b35';ctx.fillRect(c.x,-6,c.w,c.w*.7);ctx.strokeStyle='#6f4a1c';ctx.lineWidth=5;ctx.strokeRect(c.x,-6,c.w,c.w*.7);ctx.beginPath();ctx.moveTo(c.x,-6);ctx.lineTo(c.x+c.w,-6+c.w*.7);ctx.stroke()});
 [-300,330,1250].forEach(x=>{ctx.fillStyle='#c33';ctx.fillRect(x,-4,38,52);ctx.fillStyle='#eee';ctx.fillRect(x,14,38,14)});
 targets.slice().sort((a,b)=>a.d-b.d).forEach(t=>{ctx.save();if(t.hit){const k=Math.min(1,(performance.now()-(t.ht||(t.ht=performance.now())))/500);ctx.translate(t.x,t.y+t.r);ctx.rotate(-k*1.4);ctx.translate(-t.x,-t.y-t.r)}bullseye(t);
  holes.forEach(h=>{if(h.t===t){ctx.fillStyle='#111';ctx.beginPath();ctx.arc(t.x+h.dx,t.y+h.dy,3.5,0,7);ctx.fill()}});ctx.restore()});
 fx.forEach(f=>{ctx.globalAlpha=f.a;ctx.fillStyle='#ffc83d';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText(f.txt,f.x,f.y-30-(1-f.a)*40);ctx.globalAlpha=1})}
function gun(){const w=W,h=H;ctx.save();ctx.translate(w*.62,h*.98+kick*2);ctx.rotate(-.42);
 ctx.fillStyle='#2e3a22';ctx.fillRect(0,-h*.05,w*.5,h*.09);ctx.fillStyle='#14181a';ctx.fillRect(w*.04,-h*.2,w*.2,h*.1);ctx.fillRect(w*.3,-h*.04,w*.4,h*.025);
 ctx.fillStyle='#0d1114';ctx.beginPath();ctx.ellipse(w*.19,-h*.15,w*.07,h*.06,0,0,7);ctx.fill();ctx.fillStyle='#1b3a5c';ctx.beginPath();ctx.ellipse(w*.19,-h*.15,w*.045,h*.04,0,0,7);ctx.fill();ctx.restore()}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(run&&!paused){time-=dt;if(time<=0){time=0;hud();end(false,'Time is up.')}else hud()}
 Z+=(zt-Z)*Math.min(1,dt*10);kick*=.85;
 if(run&&!paused&&(jx||jy)){const sp=Math.max(.35,1/Math.sqrt(Z));cam.x+=jx*dt*520*sp;cam.y+=jy*dt*300*sp;clampCam()}
 $('scope').classList.toggle('on',zt>1);$('reload').classList.toggle('busy',!!reloading);fx.forEach(f=>f.a-=dt*.8);fx=fx.filter(f=>f.a>0);
 const sw=scopeSway();
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(Z*S,Z*S);ctx.translate(-cam.x-sw.x,-cam.y-sw.y+kick*.6);world();ctx.restore();
 const cx=W/2,cy=H/2;
 if(Z>1.6){const r=Math.min(W,H)*.42;ctx.fillStyle='#000';ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(cx,cy,r,0,7,true);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-r,cy);ctx.lineTo(cx+r,cy);ctx.moveTo(cx,cy-r);ctx.lineTo(cx,cy+r);ctx.stroke();ctx.fillStyle='#000';ctx.fillRect(cx-1,cy-1,2,2)}
 else{gun();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,14,0,7);ctx.moveTo(cx-24,cy);ctx.lineTo(cx-6,cy);ctx.moveTo(cx+6,cy);ctx.lineTo(cx+24,cy);ctx.moveTo(cx,cy-24);ctx.lineTo(cx,cy-6);ctx.moveTo(cx,cy+6);ctx.lineTo(cx,cy+24);ctx.stroke()}
 requestAnimationFrame(frame)}
reset();run=false;last=performance.now();requestAnimationFrame(frame);
const back = document.getElementById('back');
function goBack(e){
  e.preventDefault();
  e.stopPropagation();
  location.href = '../index.html';   // apne main page ka path yahan
}
back.addEventListener('click', goBack);
back.addEventListener('touchend', goBack, {passive:false});