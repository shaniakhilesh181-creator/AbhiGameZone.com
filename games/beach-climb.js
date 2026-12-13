const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let W,H,s=1,DPR=1;
function rs(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;s=Math.min(H/360,W/520)}addEventListener('resize',rs);rs();
// terrain
function gy(x){const r=clamp(x/500,0,1),A=1+Math.min(Math.max(x,0)/1500,1.2)*.45;return 300-r*(Math.sin(x*.0045)*60*A+Math.sin(x*.011+1.3)*28*A+Math.sin(x*.031)*6)}
const slope=x=>(gy(x+1)-gy(x-1))/2,SEA=335;
// physics constants
const WB=62,WH=18,WR=13,KS=2500,CD=45,G=620,I=900,DRV=270,ROLL=.12,BR=3,MU=1.25,AIRT=7000;
let dust=[],car,items,balls,genX,genP,genB,coins,total=0,best=0,fuel,boostM,timeL,state='menu',x0,pops,cam={x:0,y:0},air=0,whT=0,whN=0,k={gas:0,brake:0,boost:0},thr=0,stopT=0,tt=0,crashT=0,boostOn=false,fwd=0,pt=0;
try{total=+localStorage.getItem('bc_t')||0;best=+localStorage.getItem('bc_b')||0}catch(e){}
function init(){dust=[];car={x:60,y:0,a:0,vx:0,vy:0,w:0,wr:[0,0],gr:[1,1],wp:[[0,0],[0,0]]};car.y=gy(60)-WH-WR+1;items=[];balls=[];genX=260;genP=100;genB=1200;fuel=100;boostM=30;timeL=360;coins=0;x0=60;pops=[];air=0;whT=0;whN=0;stopT=0;crashT=0;thr=0;cam.x=car.x;cam.y=car.y;gen()}
function gen(){while(genX<car.x+1500){const n=(Math.random()*4)|0;if(Math.random()<.2)items.push({t:'f',x:genX,y:gy(genX)-26});else for(let i=0;i<4;i++){const x=genX+i*30;items.push({t:'c',x,y:gy(x)-30-(n===0?Math.sin(i)*14:0)})}genX+=170+Math.random()*180}
while(genP<car.x+1500){items.push({t:'p',x:genP,f:Math.random()<.5?1:-1,z:.8+Math.random()*.6});genP+=110+Math.random()*180}
while(genB<car.x+1500){balls.push({x:genB,y:gy(genB)-14,vx:0,vy:0,r:12,rot:0});genB+=1100+Math.random()*700}
items=items.filter(i=>i.x>car.x-900);balls=balls.filter(b=>b.x>car.x-900)}
function pop(t,sub){pops.push({t,sub,l:1.4})}
function phys(h){const ca=Math.cos(car.a),sa=Math.sin(car.a);let Fx=0,Fy=G,T=0;const drive=fuel>0&&state==='play';
for(let i=0;i<2;i++){const lx=i?WB/2:-WB/2,rx=lx*ca-WH*sa,ry=lx*sa+WH*ca,wx=car.x+rx,wy=car.y+ry;car.wp[i][0]=wx;car.wp[i][1]=wy;
const vpx=car.vx-car.w*ry,vpy=car.vy+car.w*rx,gv=gy(wx),sl=slope(wx),L=Math.sqrt(1+sl*sl),nx=sl/L,ny=-1/L,tx=1/L,ty=sl/L,pen=WR-(gv-wy)/L;car.gr[i]=pen>-1.5?1:0;
if(pen>0){const vn=vpx*nx+vpy*ny,fn=clamp(KS*pen-CD*vn,0,9000),vt=vpx*tx+vpy*ty;let ft=0;
if(thr>0&&drive)ft+=DRV*thr*Math.max(0,1-vt/(boostOn?760:520));
if(k.brake&&state==='play')ft+=vt>12?-BR*vt:-DRV*.45;else ft-=ROLL*vt;
const lim=MU*fn+30;ft=clamp(ft,-lim,lim);const fx=nx*fn+tx*ft,fy=ny*fn+ty*ft;Fx+=fx;Fy+=fy;T+=rx*fy-ry*fx;car.wr[i]+=vt/WR*h}}
if(!car.gr[0]&&!car.gr[1])T+=((state==='play'?k.brake:0)-thr)*AIRT;
if(boostOn){Fx+=ca*620;Fy+=sa*620}
car.vx+=Fx*h;car.vy+=Fy*h;car.w+=T/I*h;car.w*=1-1.3*h;car.x+=car.vx*h;car.y+=car.vy*h;car.a+=car.w*h}
function finish(msg){state='over';const m=Math.max(0,((car.x-x0)/20)|0);total+=coins;if(m>best)best=m;try{localStorage.setItem('bc_t',total);localStorage.setItem('bc_b',best)}catch(e){}
$('ov').querySelector('h1').innerHTML=msg;$('sub').textContent='Doori '+m+'m  •  Coins '+coins+'  •  Best '+best+'m';$('go').textContent='↻ RETRY';$('rst').style.display='none';$('ov').style.display='flex';sfxN(.5,400,.4)}
function start(){init();state='play';$('ov').style.display='none';$('rst').style.display='none';aud()}
function pause(){if(state!=='play')return;state='pause';$('go').textContent='▶ RESUME';$('sub').textContent='PAUSED';$('ov').querySelector('h1').innerHTML='<span>PAUSED</span>';$('rst').style.display='block';$('ov').style.display='flex'}
$('go').onclick=()=>{if(state==='pause'){state='play';$('ov').style.display='none';$('rst').style.display='none';aud()}else start()};$('rst').onclick=start;$('pz').onclick=pause;
const isF=location.protocol==='file:';$('bk').onclick=()=>{if(isF)location.href='../index.html';else pause()};
// audio
let ac,mg,eo,eg;
function aud(){if(ac){if(ac.resume)ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=.8;mg.connect(ac.destination);
eo=ac.createOscillator();eo.type='sawtooth';const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=500;eg=ac.createGain();eg.gain.value=0;eo.connect(f);f.connect(eg);eg.connect(mg);eo.start()}
function sfxN(du,fr,v){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*du|0,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;f.type='lowpass';f.frequency.value=fr;g.gain.value=v;n.connect(f);f.connect(g);g.connect(mg);n.start()}
function blip(f0,f1,du){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.setValueAtTime(f0,t);o.frequency.setValueAtTime(f1,t+du/2);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+du);o.connect(g);g.connect(mg);o.start(t);o.stop(t+du)}
// input
addEventListener('keydown',e=>{const c=e.code;if(c==='ArrowRight'||c==='KeyD'||c==='ArrowUp'||c==='KeyW')k.gas=1;else if(c==='ArrowLeft'||c==='KeyA'||c==='ArrowDown'||c==='KeyS')k.brake=1;else if(c==='KeyB'||c==='ShiftLeft')k.boost=1;else if(c==='Escape'||c==='KeyP')pause();if(c.startsWith('Arrow')||c==='Space')e.preventDefault()});
addEventListener('keyup',e=>{const c=e.code;if(c==='ArrowRight'||c==='KeyD'||c==='ArrowUp'||c==='KeyW')k.gas=0;else if(c==='ArrowLeft'||c==='KeyA'||c==='ArrowDown'||c==='KeyS')k.brake=0;else if(c==='KeyB'||c==='ShiftLeft')k.boost=0});
const tb=[...document.querySelectorAll('[data-k]')];
function tsync(e){const a={gas:0,brake:0,boost:0};for(const t of e.touches){const el=document.elementFromPoint(t.clientX,t.clientY),b=el&&el.closest('[data-k]');if(b)a[b.dataset.k]=1}
if((a.gas&&!k.gas)||(a.brake&&!k.brake)||(a.boost&&!k.boost)){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}Object.assign(k,a);tb.forEach(b=>b.classList.toggle('on',!!a[b.dataset.k]));aud()}
['touchstart','touchmove','touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(e.target.closest&&e.target.closest('#ov,#bk,#pz'))return;if(e.cancelable)e.preventDefault();tsync(e)},{passive:false}));
tb.forEach(b=>{b.addEventListener('mousedown',()=>{k[b.dataset.k]=1;b.classList.add('on');aud()});addEventListener('mouseup',()=>{if(k[b.dataset.k]&&b.classList.contains('on')){k[b.dataset.k]=0;b.classList.remove('on')}})});
// update
let last=performance.now();
function update(dt){tt+=dt;thr+=((state==='play'?k.gas:0)-thr)*Math.min(1,dt*10);
if(state==='play'||state==='crash'){boostOn=state==='play'&&k.boost&&boostM>0;for(let i=0;i<4;i++)phys(dt/4);gen();
const ca=Math.cos(car.a),sa=Math.sin(car.a);fwd=car.vx*ca+car.vy*sa;const inAir=!car.gr[0]&&!car.gr[1];if(state==='play'){for(let i=0;i<2;i++)if(car.gr[i]&&Math.abs(fwd)>60&&Math.random()<dt*30)dust.push({x:car.wp[i][0]+(Math.random()-.5)*6,y:car.wp[i][1]+WR-2,vx:-fwd*.15+(Math.random()-.5)*20,vy:-20-Math.random()*30,l:.6,c:0});if(thr>.3&&Math.random()<dt*25)dust.push({x:car.x-43*ca-6*sa,y:car.y-43*sa+6*ca,vx:-fwd*.1-25,vy:-18,l:.8,c:1})}
if(state==='play'){timeL-=dt;fuel-=dt*(.8+thr*1.1);if(boostOn)boostM-=dt*35;else if(inAir)boostM+=dt*6;boostM=clamp(boostM,0,100);
if(inAir)air+=car.w*dt;else{if(Math.abs(air)>5.6){const b=air<0;coins+=25;boostM=Math.min(100,boostM+25);pop(b?'BACK FLIP':'FRONT FLIP','+25');blip(500,900,.3)}air=0}
if(car.gr[0]&&!car.gr[1]){whT+=dt;if(whT>.6*(whN+1)){whN++;coins+=1;boostM=Math.min(100,boostM+6);pop('WHEELIE','+1')}}else{whT=0;whN=0}
for(let i=items.length-1;i>=0;i--){const it=items[i];if(it.t==='c'&&Math.hypot(it.x-car.x,it.y-car.y)<26){coins+=5;boostM=Math.min(100,boostM+3);items.splice(i,1);blip(900,1400,.12)}
else if(it.t==='f'&&Math.hypot(it.x-car.x,it.y-car.y)<32){fuel=Math.min(100,fuel+45);items.splice(i,1);blip(500,800,.25);pop('FUEL','+45')}}
if(fuel<=0&&Math.abs(fwd)<10){stopT+=dt;if(stopT>1.2)finish('OUT OF<br><span>FUEL</span>')}else stopT=0;
if(timeL<=0)finish('TIME<br><span>UP</span>');
const hx=car.x+3*ca+30*sa,hy=car.y+3*sa-30*ca;if(hy+7>gy(hx)){state='crash';crashT=.9;thr=0;sfxN(.6,600,.6)}}
else{crashT-=dt;if(crashT<=0)finish('YOU<br><span>CRASHED</span>')}
for(const b of balls){b.vy+=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const sl=slope(b.x),L=Math.sqrt(1+sl*sl),nx=sl/L,ny=-1/L,pen=b.r-(gy(b.x)-b.y)/L;
if(pen>0){const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.5*vn*nx;b.vy-=1.5*vn*ny}b.x+=nx*pen;b.y+=ny*pen;b.vx*=.995}
for(const p of[[car.wp[0][0],car.wp[0][1],WR],[car.wp[1][0],car.wp[1][1],WR],[car.x,car.y,20]]){const dx=b.x-p[0],dy=b.y-p[1],d=Math.hypot(dx,dy),rr=b.r+p[2];if(d<rr&&d>.01){const nx=dx/d,ny=dy/d;b.x=p[0]+nx*rr;b.y=p[1]+ny*rr;const rv=(b.vx-car.vx)*nx+(b.vy-car.vy)*ny;if(rv<0){b.vx-=1.7*rv*nx;b.vy-=1.7*rv*ny}}}
b.rot+=b.vx*dt/b.r}}
for(let i=dust.length-1;i>=0;i--){const d=dust[i];d.x+=d.vx*dt;d.y+=d.vy*dt;d.l-=dt;if(d.l<=0)dust.splice(i,1)}cam.x+=(car.x+clamp(car.vx*.25,-60,120)-cam.x)*Math.min(1,dt*4);cam.y+=(car.y-cam.y)*Math.min(1,dt*3);
for(let i=pops.length-1;i>=0;i--){pops[i].l-=dt;if(pops[i].l<=0)pops.splice(i,1)}
if(eg){const rpm=clamp(.2+Math.abs(fwd)/600*.6+thr*.2,0,1);eo.frequency.value=45+rpm*110;eg.gain.value=state==='play'?.035+thr*.03:0}}
// drawing
function palm(x,y,z,f){ctx.save();ctx.translate(x,y);ctx.scale(f*z,z);ctx.strokeStyle='#7a4a22';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(14,-45,6,-95);ctx.stroke();
ctx.strokeStyle='#1f9a3a';ctx.lineWidth=5;for(let i=0;i<6;i++){const a=-2.7+i*.55;ctx.beginPath();ctx.moveTo(6,-95);ctx.quadraticCurveTo(6+Math.cos(a)*32,-95+Math.sin(a)*32-14,6+Math.cos(a)*58,-95+Math.sin(a)*40+18);ctx.stroke()}ctx.restore()}
function gauge(cx,cy,r,v,lab,sub){ctx.save();ctx.translate(cx,cy);ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle='#d4d4d4';ctx.lineWidth=r*.08;ctx.stroke();
const a0=Math.PI*.75,sw=Math.PI*1.5;ctx.strokeStyle='#d82020';ctx.lineWidth=r*.1;ctx.beginPath();ctx.arc(0,0,r*.82,a0,a0+sw*Math.max(.03,v));ctx.stroke();
ctx.strokeStyle='#fff';ctx.lineWidth=1.5;for(let i=0;i<=8;i++){const a=a0+sw*i/8;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.66,Math.sin(a)*r*.66);ctx.lineTo(Math.cos(a)*r*.74,Math.sin(a)*r*.74);ctx.stroke()}
const an=a0+sw*clamp(v,0,1);ctx.strokeStyle='#ff2a2a';ctx.lineWidth=r*.07;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(an)*r*.72,Math.sin(an)*r*.72);ctx.stroke();
ctx.fillStyle='#ccc';ctx.beginPath();ctx.arc(0,0,r*.09,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='900 '+r*.2+'px Arial Black,Arial';ctx.fillText(lab,0,-r*.3);if(sub)ctx.fillText(sub,0,r*.62);ctx.restore()}
function drawCar(){
const g0=gy(car.x),sl0=slope(car.x);ctx.save();ctx.translate(car.x,g0+2);ctx.rotate(Math.atan(sl0));ctx.fillStyle='rgba(0,0,0,'+clamp(.32-(g0-car.y-40)/400,.05,.32)+')';ctx.beginPath();ctx.ellipse(0,0,46,5,0,0,7);ctx.fill();ctx.restore();
for(const d of dust){ctx.globalAlpha=clamp(d.l*1.2,0,.6);ctx.fillStyle=d.c?'#777':'#e8c48a';ctx.beginPath();ctx.arc(d.x,d.y,(d.c?3:4)+(1-d.l)*8,0,7);ctx.fill()}ctx.globalAlpha=1;
ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.a);
const bp=()=>{ctx.beginPath();ctx.moveTo(-38,8);ctx.lineTo(-40,-4);ctx.lineTo(-30,-10);ctx.lineTo(-18,-12);ctx.lineTo(-8,-25);ctx.lineTo(14,-25);ctx.lineTo(26,-12);ctx.lineTo(40,-8);ctx.lineTo(40,8);ctx.closePath()};
bp();const bg=ctx.createLinearGradient(0,-26,0,9);bg.addColorStop(0,'#fff58a');bg.addColorStop(.35,'#f5d720');bg.addColorStop(.75,'#d9a800');bg.addColorStop(1,'#7a5600');ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle='rgba(30,20,0,.8)';ctx.lineWidth=1.6;ctx.stroke();
ctx.save();bp();ctx.clip();ctx.fillStyle='#141414';for(let i=0;i<9;i++){ctx.fillRect(-40+i*9,-1,4.5,4.5);ctx.fillRect(-35.5+i*9,3.5,4.5,4.5)}ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(-40,-6,80,1.6);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-40,6,80,4);ctx.restore();
for(const wx of[-WB/2,WB/2]){ctx.fillStyle='#120e00';ctx.beginPath();ctx.arc(wx,WH-3,WR+3,Math.PI,0);ctx.fill()}
for(let i=0;i<2;i++){ctx.save();ctx.translate(i?WB/2:-WB/2,WH);
const tg=ctx.createRadialGradient(-3,-3,2,0,0,WR);tg.addColorStop(0,'#484848');tg.addColorStop(1,'#080808');ctx.fillStyle=tg;ctx.beginPath();ctx.arc(0,0,WR,0,7);ctx.fill();
ctx.rotate(car.wr[i]);ctx.fillStyle='#000';for(let j=0;j<14;j++){ctx.save();ctx.rotate(j*.4488);ctx.fillRect(-1.6,-WR-.8,3.2,3.4);ctx.restore()}
const rg=ctx.createRadialGradient(-2,-2,1,0,0,WR*.64);rg.addColorStop(0,'#fff');rg.addColorStop(.5,'#aab0b8');rg.addColorStop(1,'#4a4e56');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(0,0,WR*.64,0,7);ctx.fill();
ctx.strokeStyle='#2a2d33';ctx.lineWidth=1.8;for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(WR*.58,0);ctx.stroke();ctx.rotate(1.2566)}
ctx.fillStyle='#d0d4da';ctx.beginPath();ctx.arc(0,0,2.6,0,7);ctx.fill();ctx.restore()}
const wg=ctx.createLinearGradient(0,-23,0,-12);wg.addColorStop(0,'#c4eaff');wg.addColorStop(1,'#27465f');ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(-6,-22);ctx.lineTo(12,-22);ctx.lineTo(21,-13);ctx.lineTo(-10,-13);ctx.closePath();ctx.fill();
ctx.fillStyle='#f0c090';ctx.beginPath();ctx.arc(4,-17.5,4.2,0,7);ctx.fill();ctx.fillStyle='#e03a2a';ctx.beginPath();ctx.arc(4,-18,5,Math.PI*.95,Math.PI*2.05);ctx.fill();ctx.fillStyle='#111';ctx.fillRect(5,-18,5,2.2);
ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(-3,-22);ctx.lineTo(3,-22);ctx.lineTo(-2,-13);ctx.lineTo(-10,-13);ctx.fill();
ctx.strokeStyle='rgba(30,20,0,.85)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-6,-22);ctx.lineTo(12,-22);ctx.lineTo(21,-13);ctx.lineTo(-10,-13);ctx.closePath();ctx.stroke();
ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-24.3);ctx.lineTo(13,-24.3);ctx.stroke();
ctx.fillStyle='#161616';ctx.fillRect(-46,-19,10,2.6);ctx.fillRect(-42,-17,2,7);ctx.fillStyle='#2a2a2a';ctx.fillRect(38,0,4,8);ctx.fillRect(-42,2,4,6);ctx.fillStyle='#8a8f98';ctx.fillRect(-47,4,6,3.4);
const hg=ctx.createRadialGradient(39,-5,0,39,-5,9);hg.addColorStop(0,'#fffbd0');hg.addColorStop(1,'rgba(255,240,150,0)');ctx.fillStyle=hg;ctx.beginPath();ctx.arc(39,-5,9,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(37,-7,4,3);
ctx.fillStyle=k.brake&&state==='play'?'#ff5a5a':'#c01818';ctx.fillRect(-41,-7,3,4);if(k.brake&&state==='play'){ctx.fillStyle='rgba(255,60,60,.35)';ctx.beginPath();ctx.arc(-41,-5,7,0,7);ctx.fill()}
if(boostOn){for(let q=0;q<3;q++){ctx.fillStyle=['#ff5a10','#ffa020','#fff0a0'][q];ctx.beginPath();ctx.moveTo(-47,3);ctx.lineTo(-62-q*-4-Math.random()*(22-q*6),5.5);ctx.lineTo(-47,8.5);ctx.fill()}}
ctx.restore()}
function draw(){ctx.setTransform(DPR,0,0,DPR,0,0);const hy=H*.36,gr=ctx.createLinearGradient(0,0,0,hy);gr.addColorStop(0,'#4ec0ff');gr.addColorStop(1,'#c4ecff');ctx.fillStyle=gr;ctx.fillRect(0,0,W,hy+2);
ctx.fillStyle='#fff6a0';ctx.beginPath();ctx.arc(W*.82,H*.12,24,0,7);ctx.fill();
const mx=((W*.55-cam.x*.03*s)%(W*2)+W*2)%(W*2)-W*.4;ctx.fillStyle='#8a6a5a';ctx.beginPath();ctx.moveTo(mx-130,hy);ctx.lineTo(mx-40,hy-95);ctx.lineTo(mx-14,hy-100);ctx.lineTo(mx+30,hy-88);ctx.lineTo(mx+140,hy);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(mx-10,hy-104,30,9,0,0,7);ctx.fill();ctx.globalAlpha=1;
for(let i=0;i<5;i++){const cx=((i*W*.35-cam.x*.06*s+tt*6)%(W*1.8)+W*1.8)%(W*1.8)-W*.3;ctx.fillStyle='#fffc';ctx.beginPath();ctx.ellipse(cx,H*.1+i%3*H*.05,40,11,0,0,7);ctx.ellipse(cx+22,H*.1+i%3*H*.05-6,22,10,0,0,7);ctx.fill()}
const sg=ctx.createLinearGradient(0,hy,0,H);sg.addColorStop(0,'#27a8e0');sg.addColorStop(1,'#1676b8');ctx.fillStyle=sg;ctx.fillRect(0,hy,W,H-hy);
ctx.fillStyle='#f4dca0';ctx.fillRect(0,hy-4,W,9);ctx.strokeStyle='#2a8a3a';ctx.lineWidth=2;for(let i=0;i<14;i++){const px=((i*130-cam.x*.15*s)%(W+260)+W+260)%(W+260)-60;ctx.beginPath();ctx.moveTo(px,hy);ctx.lineTo(px+2,hy-14);ctx.moveTo(px-7,hy-12);ctx.lineTo(px+2,hy-14);ctx.lineTo(px+9,hy-11);ctx.stroke()}
ctx.save();ctx.translate(W*.35-cam.x*s,H*.55-cam.y*s);ctx.scale(s,s);const vx0=cam.x-W*.35/s-40,vx1=cam.x+W*.65/s+40,vy1=cam.y+H*.5/s+40;
for(const it of items)if(it.t==='p'&&it.x>vx0-80&&it.x<vx1+80)palm(it.x,gy(it.x)+4,it.z,it.f);
const gg=ctx.createLinearGradient(0,cam.y-150,0,cam.y+260);gg.addColorStop(0,'#eaa84c');gg.addColorStop(1,'#b86a22');ctx.fillStyle=gg;ctx.beginPath();ctx.moveTo(vx0,vy1);for(let x=vx0;x<=vx1;x+=8)ctx.lineTo(x,gy(x));ctx.lineTo(vx1,vy1);ctx.fill();
ctx.strokeStyle='#f7d57e';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();for(let x=vx0;x<=vx1;x+=8)x===vx0?ctx.moveTo(x,gy(x)):ctx.lineTo(x,gy(x));ctx.stroke();
for(let x=Math.floor(vx0/8)*8;x<=vx1;x+=8){const g0=gy(x);if(g0>SEA){ctx.fillStyle='rgba(40,175,235,.78)';ctx.fillRect(x,SEA,8.6,g0-SEA);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x,SEA+Math.sin(x*.05+tt*2)*1.5,8.6,2)}}
ctx.strokeStyle='#2c8a30';ctx.lineWidth=2;for(let x=Math.floor(vx0/40)*40;x<vx1;x+=40){const hh=Math.sin(x*12.9898)*43758.5453%1;if(hh>.2&&gy(x)<SEA){const y=gy(x);ctx.beginPath();ctx.moveTo(x,y+2);ctx.lineTo(x-4,y-9);ctx.moveTo(x,y+2);ctx.lineTo(x+1,y-12);ctx.moveTo(x,y+2);ctx.lineTo(x+5,y-8);ctx.stroke()}}
for(const it of items){if(it.x<vx0||it.x>vx1)continue;if(it.t==='c'){const w=Math.abs(Math.cos(tt*4+it.x*.1));ctx.fillStyle='#e8a000';ctx.beginPath();ctx.ellipse(it.x,it.y,9*w+1,9,0,0,7);ctx.fill();ctx.fillStyle='#ffd83a';ctx.beginPath();ctx.ellipse(it.x,it.y,6.5*w+.5,6.5,0,0,7);ctx.fill()}
else if(it.t==='f'){ctx.fillStyle='#d02a2a';ctx.fillRect(it.x-9,it.y-11,18,22);ctx.fillStyle='#a01818';ctx.fillRect(it.x-4,it.y-15,8,5);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(it.x,it.y-6);ctx.quadraticCurveTo(it.x+6,it.y+2,it.x,it.y+6);ctx.quadraticCurveTo(it.x-6,it.y+2,it.x,it.y-6);ctx.fill()}}
for(const b of balls){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,b.r,0,7);ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#222';for(let i=0;i<5;i++){const a=i*1.2566;ctx.beginPath();ctx.arc(Math.cos(a)*b.r*.55,Math.sin(a)*b.r*.55,b.r*.22,0,7);ctx.fill()}ctx.beginPath();ctx.arc(0,0,b.r*.25,0,7);ctx.fill();ctx.restore()}
drawCar();ctx.restore();
// popups
for(const p of pops){const sx=W*.35-(cam.x-car.x)*s,sy=H*.55-(cam.y-car.y)*s-60*s-(1.4-p.l)*30;ctx.globalAlpha=Math.min(1,p.l*2);ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='#0a3a60';ctx.lineWidth=5;ctx.font='900 '+Math.max(22,s*26)+'px Arial Black,Arial';ctx.strokeText(p.t,sx,sy);ctx.fillText(p.t,sx,sy);ctx.fillStyle='#ffb020';ctx.font='900 '+Math.max(16,s*18)+'px Arial Black,Arial';ctx.strokeText(p.sub,sx+s*70,sy+22);ctx.fillText(p.sub,sx+s*70,sy+22);ctx.globalAlpha=1}
// HUD
ctx.textAlign='left';ctx.fillStyle='#ffc21a';ctx.strokeStyle='#8a5a00';ctx.lineWidth=3;ctx.beginPath();ctx.arc(26,26,12,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=4;ctx.font='900 20px Arial Black,Arial';const ct=(total+coins).toLocaleString('en-US').replace(/,/g,' ');ctx.strokeText(ct,46,33);ctx.fillText(ct,46,33);
ctx.textAlign='center';ctx.fillStyle='#fff';ctx.lineWidth=3;ctx.font='700 11px Arial';ctx.strokeText('TIME LEFT',W/2,20);ctx.fillText('TIME LEFT',W/2,20);const tl=Math.max(0,timeL|0),ts=((tl/60)|0)+'min '+(tl%60)+'s';ctx.fillStyle='#3ad0ff';ctx.font='900 17px Arial Black,Arial';ctx.strokeText(ts,W/2,40);ctx.fillText(ts,W/2,40);
const r=Math.min(W*.11,H*.2,70),by=H-r-8-(0),rpm=clamp(.18+Math.abs(fwd)/600*.62+thr*.2,0,1);
gauge(W/2-r*1.05,by-r*.1,r,rpm,'RPM',(Math.max(0,((car.x-x0)/20)|0))+'m');gauge(W/2+r*1.05,by-r*.1,r,boostM/100,'BOOST','');gauge(W/2,by+r*.2,r*.62,fuel/100,'E   F','');
$('bk').style.display=(isF||state==='play')?'block':'none';$('bst').style.setProperty('--p',boostM);$('bst').style.opacity=boostM>0?1:.55}
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.033);last=t;if(state!=='pause'&&state!=='over'&&state!=='menu')update(dt);else if(state==='menu'||state==='over'){tt+=dt}
if(!car)init();draw()}
requestAnimationFrame(loop);
