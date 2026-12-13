// ================= Car Racing 3D (Three.js) =================
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const msgEl = document.getElementById('msg');
const msgTitle = document.getElementById('msgTitle');
const msgSub = document.getElementById('msgSub');
const flashEl = document.getElementById('flash');

let best = Number(localStorage.getItem('racingBest3d') || 0);
bestEl.textContent = best;

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Scene ----------
const SKY = 0xf08ad0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 60, 300);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 600);
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

scene.add(new THREE.HemisphereLight(0xffd6f5, 0x4a2f7a, 1.0));
const sunLight = new THREE.DirectionalLight(0xffe0b0, 0.7);
sunLight.position.set(-20, 40, -30);
scene.add(sunLight);

// Door ka suraj
const sun = new THREE.Mesh(
  new THREE.CircleGeometry(40, 40),
  new THREE.MeshBasicMaterial({ color: 0xffb36b, fog: false })
);
sun.position.set(0, 45, -480);
scene.add(sun);

// ---------- Road ----------
const ROAD_W = 14;
const ROAD_LEN = 600;
const roadTex = (() => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#34343f';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#ffd24a';                    // kinare ki lines
  g.fillRect(6, 0, 6, 256);
  g.fillRect(244, 0, 6, 256);
  g.fillStyle = '#ffffff';                    // lane ki dashed lines
  [64, 128, 192].forEach(x => g.fillRect(x - 3, 0, 6, 128));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, ROAD_LEN / 16);
  t.anisotropy = 4;
  return t;
})();

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(ROAD_W, ROAD_LEN),
  new THREE.MeshLambertMaterial({ map: roadTex })
);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -ROAD_LEN / 2 + 40);
scene.add(road);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, ROAD_LEN),
  new THREE.MeshLambertMaterial({ color: 0x3a2a66 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.05, -ROAD_LEN / 2 + 40);
scene.add(ground);

// ---------- Side buildings ----------
const palette = [0xd9739a, 0xe39a6a, 0x9a78d8, 0xc9609a, 0x7f6ad0, 0xf0a0b8, 0x8f5fb8];
const LOOP_LEN = 440;
const buildings = [];
function randomizeBuilding(b, side) {
  const w = rand(8, 20), d = rand(10, 20), h = rand(12, 55);
  b.mesh.scale.set(w, h, d);
  b.mesh.position.x = side * (ROAD_W / 2 + 6 + w / 2 + rand(0, 10));
  b.mesh.position.y = h / 2;
  b.mesh.material.color.setHex(palette[Math.floor(rand(0, palette.length))]);
}
for (let i = 0; i < 44; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  const b = { mesh, side };
  randomizeBuilding(b, side);
  mesh.position.z = 30 - (i >> 1) * (LOOP_LEN / 22);
  scene.add(mesh);
  buildings.push(b);
}

// ---------- Cars ----------
const carGeo = {
  body: new THREE.BoxGeometry(2.6, 1.1, 5.4),
  roof: new THREE.BoxGeometry(2.2, 0.1, 2.4),
  cabin: new THREE.BoxGeometry(2.25, 0.8, 2.7),
  wheel: (() => { const g = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14); g.rotateZ(Math.PI / 2); return g; })(),
  lamp: new THREE.BoxGeometry(0.6, 0.3, 0.1)
};
const glassMat = new THREE.MeshLambertMaterial({ color: 0x1b2a44 });
const tireMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
const headMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8 });
const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
const bodyMats = {};
function bodyMat(c) { return bodyMats[c] || (bodyMats[c] = new THREE.MeshLambertMaterial({ color: c })); }

function makeCar(color) {
  const g = new THREE.Group();
  const bm = bodyMat(color);
  const body = new THREE.Mesh(carGeo.body, bm); body.position.y = 0.9; g.add(body);
  const cabin = new THREE.Mesh(carGeo.cabin, glassMat); cabin.position.set(0, 1.85, 0.5); g.add(cabin);
  const roof = new THREE.Mesh(carGeo.roof, bm); roof.position.set(0, 2.3, 0.5); g.add(roof);
  [[-1.35, -1.7], [1.35, -1.7], [-1.35, 1.7], [1.35, 1.7]].forEach(([x, z]) => {
    const w = new THREE.Mesh(carGeo.wheel, tireMat); w.position.set(x, 0.55, z); g.add(w);
  });
  [-0.8, 0.8].forEach(x => {
    const h = new THREE.Mesh(carGeo.lamp, headMat); h.position.set(x, 1.0, -2.71); g.add(h);
    const t = new THREE.Mesh(carGeo.lamp, tailMat); t.position.set(x, 1.0, 2.71); g.add(t);
  });
  return g;
}

const player = { group: makeCar(0xb9ab93), x: 0, vx: 0 };
player.group.rotation.y = 0;
scene.add(player.group);

// ---------- Coins ----------
const coinGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.2, 20);
coinGeo.rotateX(Math.PI / 2);
const coinMat = new THREE.MeshPhongMaterial({ color: 0xffd23f, emissive: 0x7a5a00, shininess: 90 });

// ---------- Game state ----------
const LANES = [-5.25, -1.75, 1.75, 5.25];
let state = 'menu';
let traffic = [], coins = [];
let speed, elapsed, distance, score, spawnT, coinT, shake = 0, coinScore = 0;
const keys = {};
let touchSteer = 0;

function clearWorld() {
  traffic.forEach(t => scene.remove(t.mesh));
  coins.forEach(c => scene.remove(c.mesh));
  traffic = []; coins = [];
}

function startGame() {
  clearWorld();
  speed = 30; elapsed = 0; distance = 0; score = 0; coinScore = 0; spawnT = 0.5; coinT = 2; shake = 0;
  player.x = 1.75; player.vx = 0;
  scoreEl.textContent = 0;
  state = 'play';
  msgEl.classList.add('hidden');
}

function crash() {
  state = 'over';
  shake = 1.2;
  flashEl.classList.add('on');
  setTimeout(() => flashEl.classList.remove('on'), 60);
  if (score > best) {
    best = score;
    localStorage.setItem('racingBest3d', best);
    bestEl.textContent = best;
  }
  msgTitle.textContent = 'CRASH!';
  msgSub.textContent = 'Score: ' + score + ' — dobara khelne ke liye Space ya touch karo';
  msgEl.classList.remove('hidden');
}

// ---------- Input ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if ((k === ' ' || k === 'enter') && state !== 'play') startGame();
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('pointerdown', e => {
  if (state !== 'play') { startGame(); return; }
  touchSteer = e.clientX < innerWidth / 2 ? -1 : 1;
});
addEventListener('pointermove', e => {
  if (touchSteer !== 0) touchSteer = e.clientX < innerWidth / 2 ? -1 : 1;
});
addEventListener('pointerup', () => { touchSteer = 0; });
addEventListener('pointercancel', () => { touchSteer = 0; });

// ---------- Back button ----------
const backBtn = document.getElementById('backBtn');
['pointerdown', 'pointerup', 'pointermove'].forEach(ev =>
  backBtn.addEventListener(ev, e => e.stopPropagation())   // game start/steer na ho
);
backBtn.addEventListener('click', () => {
  if (window.history.length > 1) window.history.back();    // pichla page
  else window.location.href = 'index.html';                // nahi to home page
});

// ---------- Spawning ----------
function spawnTraffic() {
  const lane = LANES[Math.floor(rand(0, 4))];
  if (traffic.some(t => t.lane === lane && t.mesh.position.z < -150)) return;
  const cols = [0xe0607e, 0x4de3ff, 0xf0a05c, 0x7f6ad0, 0x5fd0a0, 0xf5f5f5, 0x2b2b38];
  const mesh = makeCar(cols[Math.floor(rand(0, cols.length))]);
  mesh.position.set(lane, 0, -230);
  scene.add(mesh);
  traffic.push({ mesh, lane, v: rand(12, 24) });
}

function spawnCoins() {
  const lane = LANES[Math.floor(rand(0, 4))];
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(coinGeo, coinMat);
    mesh.position.set(lane, 1.6, -230 - i * 7);
    scene.add(mesh);
    coins.push({ mesh });
  }
}

// ---------- Update ----------
function update(dt) {
  elapsed += dt;

  // speed
  const base = Math.min(35 + elapsed * 0.9, 90);
  let target = base;
  if (keys['arrowup'] || keys['w']) target = base * 1.25;
  if (keys['arrowdown'] || keys['s']) target = 22;
  speed += (target - speed) * Math.min(1, dt * 1.5);
  distance += speed * dt;
  score = Math.floor(distance / 8) + coinScore;
  scoreEl.textContent = score;
  speedEl.textContent = Math.round(speed * 2);

  // steering
  let steer = 0;
  if (keys['arrowleft'] || keys['a']) steer -= 1;
  if (keys['arrowright'] || keys['d']) steer += 1;
  if (touchSteer) steer = touchSteer;
  player.vx += (steer * 16 - player.vx) * Math.min(1, dt * 8);
  player.x = clamp(player.x + player.vx * dt, -5.6, 5.6);
  if (player.x === 5.6 || player.x === -5.6) player.vx *= 0.5;
  player.group.position.x = player.x;
  player.group.rotation.y = -player.vx * 0.025;
  player.group.rotation.z = -player.vx * 0.012;

  // spawning
  spawnT -= dt;
  if (spawnT <= 0) {
    spawnTraffic();
    spawnT = rand(0.45, 1.0) * (60 / speed) * 1.2;
  }
  coinT -= dt;
  if (coinT <= 0) { spawnCoins(); coinT = rand(4, 8); }

  // traffic move + collide
  for (let i = traffic.length - 1; i >= 0; i--) {
    const t = traffic[i];
    t.mesh.position.z += (speed - t.v) * dt;
    if (t.mesh.position.z > 25) { scene.remove(t.mesh); traffic.splice(i, 1); continue; }
    const dx = Math.abs(t.mesh.position.x - player.x);
    const dz = Math.abs(t.mesh.position.z);
    if (dx < 2.5 && dz < 5.2) { crash(); return; }
  }

  // coins
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.mesh.position.z += speed * dt;
    c.mesh.rotation.y += dt * 5;
    if (c.mesh.position.z > 15) { scene.remove(c.mesh); coins.splice(i, 1); continue; }
    if (Math.abs(c.mesh.position.x - player.x) < 2 && Math.abs(c.mesh.position.z) < 3) {
      scene.remove(c.mesh);
      coins.splice(i, 1);
      coinScore += 50;
    }
  }
}

function scrollWorld(dt, sp) {
  roadTex.offset.y += sp * dt / 16;
  buildings.forEach(b => {
    b.mesh.position.z += sp * dt;
    if (b.mesh.position.z > 40) {
      b.mesh.position.z -= LOOP_LEN;
      randomizeBuilding(b, b.side);
    }
  });
}

// ---------- Loop ----------
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (state === 'play') {
    update(dt);
    scrollWorld(dt, speed);
  } else if (state === 'menu') {
    scrollWorld(dt, 25);
    player.group.position.x = 0;
  }

  // camera
  const sp = state === 'menu' ? 25 : speed;
  const targetFov = 62 + (sp - 30) * 0.18;
  camera.fov += (targetFov - camera.fov) * 0.08;
  camera.updateProjectionMatrix();
  const cx = player.group.position.x * 0.6;
  camera.position.set(cx, 5.2, 12);
  if (shake > 0) {
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
    shake = Math.max(0, shake - dt * 2);
  }
  camera.lookAt(player.group.position.x * 0.8, 1.5, -18);

  renderer.render(scene, camera);
}
loop();
