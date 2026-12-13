// ================= Police Chase 3D (Three.js) =================
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const msgEl = document.getElementById('msg');
const msgTitle = document.getElementById('msgTitle');
const msgSub = document.getElementById('msgSub');

let best = Number(localStorage.getItem('policeBest3d') || 0);
bestEl.textContent = best;

// ---------- Helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const normAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- Renderer / Scene ----------
const SKY = 0xe28ad8;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 80, 460);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 10, 90);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

// Lights
scene.add(new THREE.HemisphereLight(0xffd6f5, 0x5a3d8f, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(60, 100, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -110; sun.shadow.camera.right = 110;
sun.shadow.camera.top = 110;   sun.shadow.camera.bottom = -110;
sun.shadow.camera.far = 300;
scene.add(sun);

// ---------- World ----------
const HALF = 85; // road/platform ka aadha size

// Platform (ooncha road)
const platform = new THREE.Mesh(
  new THREE.BoxGeometry(HALF * 2, 2, HALF * 2),
  new THREE.MeshLambertMaterial({ color: 0x3b8fd8 })
);
platform.position.y = -1;
platform.receiveShadow = true;
scene.add(platform);

const grid = new THREE.GridHelper(HALF * 2, 17, 0xffffff, 0xffffff);
grid.position.y = 0.03;
grid.material.transparent = true;
grid.material.opacity = 0.22;
scene.add(grid);

// Kinare ki patti
const rimMat = new THREE.MeshLambertMaterial({ color: 0x9fd4ff });
[[0, -HALF, HALF * 2, 1], [0, HALF, HALF * 2, 1], [-HALF, 0, 1, HALF * 2], [HALF, 0, 1, HALF * 2]]
  .forEach(([x, z, w, d]) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), rimMat);
    r.position.set(x, 0.3, z);
    scene.add(r);
  });

// Neeche ke khambe
const legMat = new THREE.MeshLambertMaterial({ color: 0x4a4466 });
[[-60, -60], [60, -60], [-60, 60], [60, 60], [0, 0]].forEach(([x, z]) => {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(7, 220, 7), legMat);
  leg.position.set(x, -112, z);
  scene.add(leg);
});

// Door ki buildings (shehar)
const bPalette = [0xd9739a, 0xe39a6a, 0x9a78d8, 0xc9609a, 0x7f6ad0, 0xf0a0b8, 0x8f5fb8];
for (let i = 0; i < 90; i++) {
  const ang = rand(0, Math.PI * 2);
  const dist = rand(140, 400);
  const w = rand(18, 50), d = rand(18, 50), h = rand(120, 320);
  const b = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: bPalette[Math.floor(rand(0, bPalette.length))] })
  );
  b.position.set(Math.cos(ang) * dist, -200 + h / 2, Math.sin(ang) * dist);
  scene.add(b);
}

// ---------- Cars ----------
function makeCar(isCop) {
  const g = new THREE.Group();
  const bodyColor = isCop ? 0x15151d : 0xb9ab93;
  const mat = c => new THREE.MeshLambertMaterial({ color: c });

  const body = new THREE.Mesh(new THREE.BoxGeometry(6, 1.3, 2.8), mat(bodyColor));
  body.position.y = 1.2;
  g.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 2.4), mat(isCop ? 0x15151d : 0xa89a82));
  cabin.position.set(-0.4, 2.35, 0);
  g.add(cabin);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.7, 2.45), mat(0x7fb6d8));
  glass.position.set(-0.4, 2.4, 0);
  glass.scale.set(0.97, 1, 0.97);
  g.add(glass);

  if (isCop) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.32, 2.82), mat(0xffffff));
    door.position.set(0.3, 1.2, 0);
    g.add(door);
  }

  // Pahiye
  const wheelGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelMat = mat(0x111111);
  [[-1.9, -1.4], [-1.9, 1.4], [1.9, -1.4], [1.9, 1.4]].forEach(([x, z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(x, 0.6, z);
    g.add(w);
  });

  // Head/tail lights
  const hl = new THREE.MeshBasicMaterial({ color: 0xfff6b0 });
  const tl = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
  [-0.9, 0.9].forEach(z => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.6), hl);
    h.position.set(3.02, 1.3, z);
    g.add(h);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.6), tl);
    t.position.set(-3.02, 1.3, z);
    g.add(t);
  });

  let siren = null;
  if (isCop) {
    const redM = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
    const blueM = new THREE.MeshBasicMaterial({ color: 0x2b6bff });
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 1.0), redM);
    r.position.set(-0.4, 3.1, 0.6);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 1.0), blueM);
    b.position.set(-0.4, 3.1, -0.6);
    g.add(r, b);
    const glow = new THREE.PointLight(0xff2b3a, 1.2, 25);
    glow.position.set(-0.4, 4, 0);
    g.add(glow);
    siren = { redM, blueM, glow };
  }

  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
  return { group: g, siren };
}

const playerCar = makeCar(false);
const copCar = makeCar(true);

// ---------- Game state ----------
let state = 'menu'; // menu | play | over
let player, cop, gems = [], blocks = [], score = 0, time = 0, shake = 0, fallTimer = 0;
let touchSteer = 0;
const keys = {};

const gemGeo = new THREE.OctahedronGeometry(1.4);
const gemMat = new THREE.MeshPhongMaterial({ color: 0x35b4ff, emissive: 0x0a5fa8, shininess: 100 });

function buildBlocks() {
  blocks.forEach(b => scene.remove(b.mesh));
  blocks = [];
  const cols = [0xe0607e, 0xf0a05c, 0x9a78d8, 0x5fd0c0];
  let tries = 0;
  while (blocks.length < 9 && tries++ < 200) {
    const w = rand(7, 14), d = rand(7, 14), h = rand(4, 8);
    const x = rand(-HALF + 15, HALF - 15), z = rand(-HALF + 15, HALF - 15);
    if (Math.hypot(x, z - 60) < 22 || Math.hypot(x, z + 60) < 22) continue;
    if (blocks.some(b => Math.hypot(b.x - x, b.z - z) < 22)) continue;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: cols[blocks.length % cols.length] })
    );
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    blocks.push({ x, z, w, d, h, mesh });
  }
}

function inBlock(x, z, pad) {
  return blocks.some(b => Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad);
}

function spawnGem() {
  let x, z, tries = 0;
  do {
    x = rand(-HALF + 8, HALF - 8);
    z = rand(-HALF + 8, HALF - 8);
  } while (inBlock(x, z, 4) && tries++ < 50);
  const mesh = new THREE.Mesh(gemGeo, gemMat);
  mesh.position.set(x, 2.5, z);
  mesh.castShadow = true;
  scene.add(mesh);
  gems.push({ x, z, mesh, t: rand(0, 6) });
}

function startGame() {
  buildBlocks();
  gems.forEach(g => scene.remove(g.mesh));
  gems = [];
  for (let i = 0; i < 6; i++) spawnGem();

  player = { x: 0, y: 0, z: 60, a: -Math.PI / 2, v: 0, falling: false };
  cop = { x: 0, y: 0, z: -60, a: Math.PI / 2, v: 0 };
  score = 0; time = 0; shake = 0; fallTimer = 0;
  scoreEl.textContent = 0;
  state = 'play';
  msgEl.classList.add('hidden');

  const fx = Math.cos(player.a), fz = Math.sin(player.a);
  camera.position.set(player.x - fx * 15, 8, player.z - fz * 15);
}

function gameOver(title) {
  state = 'over';
  if (score > best) {
    best = score;
    localStorage.setItem('policeBest3d', best);
    bestEl.textContent = best;
  }
  msgTitle.textContent = title;
  msgSub.textContent = 'Score: ' + score + ' — dobara khelne ke liye Space ya touch karo';
  msgEl.classList.remove('hidden');
}

// ---------- Input ----------
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if ((e.key === ' ' || e.key === 'Enter') && state !== 'play') startGame();
  if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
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

// ---------- Update ----------
function moveCar(car, steer, maxV, turn, dt, isPlayer) {
  car.a += steer * turn * clamp(car.v / maxV, 0.35, 1) * dt;
  const nx = car.x + Math.cos(car.a) * car.v * dt;
  const nz = car.z + Math.sin(car.a) * car.v * dt;
  if (inBlock(nx, nz, 2.6)) {
    car.v *= 0.45;
    car.a += 0.25;
    if (isPlayer) shake = 0.6;
  } else {
    car.x = nx; car.z = nz;
  }
}

function update(dt) {
  time += dt;

  // --- player ---
  if (!player.falling) {
    let steer = 0;
    if (keys['arrowleft'] || keys['a']) steer -= 1;
    if (keys['arrowright'] || keys['d']) steer += 1;
    if (touchSteer) steer = touchSteer;
    const maxV = 1.05;
    const braking = keys['arrowdown'] || keys['s'];
    player.v += ((braking ? 0.3 : maxV) - player.v) * 0.04 * dt;
    moveCar(player, steer, maxV, 0.045, dt, true);

    // kinare se neeche gir gaye?
    if (Math.abs(player.x) > HALF || Math.abs(player.z) > HALF) player.falling = true;
  } else {
    fallTimer += dt;
    player.y -= 0.05 * fallTimer * dt;
    player.a += 0.03 * dt;
    if (fallTimer > 70) gameOver('NEECHE GIR GAYE!');
  }

  // --- cop ---
  if (!player.falling) {
    const copMax = Math.min(0.72 + time * 0.00018, 1.12);
    const want = Math.atan2(player.z - cop.z, player.x - cop.x);
    const diff = normAngle(want - cop.a);
    cop.v += (copMax - cop.v) * 0.05 * dt;
    moveCar(cop, clamp(diff * 2, -1, 1), copMax, 0.04, dt, false);
    const lim = HALF - 4;
    if (Math.abs(cop.x) > lim) { cop.x = clamp(cop.x, -lim, lim); cop.a = Math.PI - cop.a; cop.v *= 0.6; }
    if (Math.abs(cop.z) > lim) { cop.z = clamp(cop.z, -lim, lim); cop.a = -cop.a; cop.v *= 0.6; }

    // pakde gaye?
    if (Math.hypot(cop.x - player.x, cop.z - player.z) < 5) {
      shake = 1.2;
      gameOver('PAKDE GAYE!');
    }
  }

  // --- gems ---
  gems.forEach(g => {
    g.t += 0.05 * dt;
    g.mesh.rotation.y += 0.04 * dt;
    g.mesh.position.y = 2.6 + Math.sin(g.t * 2) * 0.5;
  });
  if (!player.falling) {
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      if (Math.hypot(g.x - player.x, g.z - player.z) < 4.2) {
        scene.remove(g.mesh);
        gems.splice(i, 1);
        spawnGem();
        score += 10;
        scoreEl.textContent = score;
      }
    }
  }

  if (shake > 0) shake = Math.max(0, shake - 0.03 * dt);
}

function syncMeshes(t) {
  const sync = (car, obj) => {
    obj.group.position.set(car.x, car.y, car.z);
    obj.group.rotation.y = -car.a;
  };
  sync(player, playerCar);
  sync(cop, copCar);
  if (player.falling) playerCar.group.rotation.z = Math.min(fallTimer * 0.03, 1.2);
  else playerCar.group.rotation.z = 0;

  // siren flash
  const flash = Math.floor(t * 6) % 2 === 0;
  const s = copCar.siren;
  s.redM.color.setHex(flash ? 0xff2b3a : 0x401018);
  s.blueM.color.setHex(flash ? 0x101840 : 0x2b6bff);
  s.glow.color.setHex(flash ? 0xff2b3a : 0x2b6bff);
}

function updateCamera(dt) {
  const fx = Math.cos(player.a), fz = Math.sin(player.a);
  const desired = new THREE.Vector3(player.x - fx * 15, 8, player.z - fz * 15);
  camera.position.lerp(desired, clamp(0.08 * dt, 0, 1));
  if (shake > 0) {
    camera.position.x += rand(-shake, shake);
    camera.position.y += rand(-shake, shake);
  }
  camera.lookAt(player.x + fx * 8, Math.max(player.y, -40) + 1.5, player.z + fz * 8);
}

// ---------- Main loop ----------
const clock = new THREE.Clock();

// menu ke liye shuru ka setup
player = { x: 0, y: 0, z: 60, a: -Math.PI / 2, v: 0, falling: false };
cop = { x: 0, y: 0, z: 20, a: Math.PI / 2, v: 0 };
buildBlocks();
for (let i = 0; i < 6; i++) spawnGem();

function loop() {
  requestAnimationFrame(loop);
  const delta = Math.min(clock.getDelta(), 0.05);
  const dt = delta * 60;
  const t = clock.elapsedTime;

  if (state === 'play') {
    update(dt);
  } else if (state === 'menu') {
    // menu mein camera dheere ghumta hai
    const ang = t * 0.2;
    camera.position.set(Math.cos(ang) * 60, 25, Math.sin(ang) * 60);
    camera.lookAt(0, 0, 0);
    gems.forEach(g => { g.mesh.rotation.y += 0.03; });
  }
  syncMeshes(t);
  if (state !== 'menu') updateCamera(dt);
  renderer.render(scene, camera);
}
loop();
const back = document.getElementById('back');
function goBack(e){
  e.preventDefault();
  e.stopPropagation();
  location.href = '../index.html';   // apne main page ka path yahan
}
back.addEventListener('click', goBack);
back.addEventListener('touchend', goBack, {passive:false});