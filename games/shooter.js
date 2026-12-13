// ================= Space Shooter 3D (Three.js) =================
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const levelEl = document.getElementById('level');
const livesEl = document.getElementById('lives');
const msgEl = document.getElementById('msg');
const msgTitle = document.getElementById('msgTitle');
const msgSub = document.getElementById('msgSub');
const flashEl = document.getElementById('flash');

let best = Number(localStorage.getItem('shooterBest3d') || 0);
bestEl.textContent = best;

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07041a);
scene.fog = new THREE.Fog(0x07041a, 120, 300);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 700);
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x40205a, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 0.9);
key.position.set(10, 20, 20);
scene.add(key);

// Door ka grah
const planet = new THREE.Mesh(
  new THREE.SphereGeometry(40, 32, 24),
  new THREE.MeshLambertMaterial({ color: 0xd9739a, fog: false })
);
planet.position.set(-90, 30, -380);
scene.add(planet);
const ring = new THREE.Mesh(
  new THREE.RingGeometry(55, 75, 48),
  new THREE.MeshBasicMaterial({ color: 0xf0c0e0, side: THREE.DoubleSide, transparent: true, opacity: 0.5, fog: false })
);
ring.position.copy(planet.position);
ring.rotation.x = Math.PI / 2.4;
scene.add(ring);

// Taare
const STARS = 700;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(STARS * 3);
for (let i = 0; i < STARS; i++) {
  starPos[i * 3] = rand(-160, 160);
  starPos[i * 3 + 1] = rand(-90, 90);
  starPos[i * 3 + 2] = rand(-320, 30);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: true }));
scene.add(stars);

// ---------- Player ship ----------
function makeShip() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhongMaterial({ color: 0xcfd8ff, shininess: 80 });
  const wingMat = new THREE.MeshPhongMaterial({ color: 0x4d7bff, shininess: 60 });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.85, 4, 10).rotateX(-Math.PI / 2), bodyMat);
  g.add(body);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.15, 1.8), wingMat);
  wings.position.z = 0.9;
  g.add(wings);
  [-1, 1].forEach(s => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 1.2), wingMat);
    fin.position.set(s * 2.4, 0.5, 1.2);
    g.add(fin);
  });
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 14, 10),
    new THREE.MeshPhongMaterial({ color: 0x6fe9ff, emissive: 0x0b4a66, shininess: 100 })
  );
  cockpit.position.set(0, 0.45, 0.2);
  cockpit.scale.set(1, 0.8, 1.6);
  g.add(cockpit);

  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffa040 });
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), glowMat);
  glow.position.z = 2.1;
  g.add(glow);
  g.userData.glow = glow;
  return g;
}
const ship = makeShip();
scene.add(ship);

// ---------- Shared geometry / materials ----------
const bulletGeo = new THREE.BoxGeometry(0.22, 0.22, 2);
const bulletMat = new THREE.MeshBasicMaterial({ color: 0x7ffbff });

const fighterGeo = new THREE.OctahedronGeometry(1.9);
const fighterMat = new THREE.MeshPhongMaterial({ color: 0xff3b5c, emissive: 0x4a0a18, flatShading: true });
const eyeGeo = new THREE.SphereGeometry(0.5, 10, 8);
const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe14a });
const rockGeo = new THREE.IcosahedronGeometry(2.8, 0);
const rockMat = new THREE.MeshLambertMaterial({ color: 0x8a7a8f, flatShading: true });

const partGeo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
const partMats = [0xff8a2b, 0xffd23f, 0xff3b3b].map(c => new THREE.MeshBasicMaterial({ color: c }));

// ---------- Game state ----------
const AREA_X = 15, AREA_Y = 8;
let state = 'menu';
let bullets = [], enemies = [], parts = [];
let score, lives, level, spawnT, fireT, invuln, shake, elapsed;
let sx = 0, sy = 0, vx = 0, vy = 0;
const keys = {};
let pointerTarget = null;

function clearAll() {
  [...bullets, ...enemies, ...parts].forEach(o => scene.remove(o.mesh));
  bullets = []; enemies = []; parts = [];
}

function updateLives() {
  livesEl.textContent = lives > 0 ? Array(lives).fill('♥').join(' ') : '—';
}

function startGame() {
  clearAll();
  score = 0; lives = 3; level = 1; spawnT = 1; fireT = 0; invuln = 0; shake = 0; elapsed = 0;
  sx = 0; sy = 0; vx = 0; vy = 0;
  scoreEl.textContent = 0; levelEl.textContent = 1; updateLives();
  ship.visible = true;
  state = 'play';
  msgEl.classList.add('hidden');
}

function gameOver() {
  state = 'over';
  ship.visible = false;
  if (score > best) {
    best = score;
    localStorage.setItem('shooterBest3d', best);
    bestEl.textContent = best;
  }
  msgTitle.textContent = 'GAME OVER';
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

function setPointer(e) {
  // screen ka point -> khel ke daayre mein jagah
  pointerTarget = {
    x: (e.clientX / innerWidth * 2 - 1) * AREA_X,
    y: -(e.clientY / innerHeight * 2 - 1) * AREA_Y * 1.1
  };
}
addEventListener('pointerdown', e => {
  if (state !== 'play') { startGame(); return; }
  setPointer(e);
});
addEventListener('pointermove', e => { if (pointerTarget) setPointer(e); });
addEventListener('pointerup', () => { pointerTarget = null; });
addEventListener('pointercancel', () => { pointerTarget = null; });

// ---------- Back button ----------
const backBtn = document.getElementById('backBtn');
['pointerdown', 'pointerup', 'pointermove'].forEach(ev =>
  backBtn.addEventListener(ev, e => e.stopPropagation())
);
backBtn.addEventListener('click', () => {
  if (state === 'play') {
    state = 'menu';
    clearAll();
    pointerTarget = null;
    ship.visible = true;
    msgTitle.textContent = 'SPACE SHOOTER 3D';
    msgSub.textContent = 'Start karne ke liye Space ya screen touch karo';
    msgEl.classList.remove('hidden');
  } else {
    window.location.href = 'index.html';
  }
});

// ---------- Helpers ----------
function explode(pos, n = 14) {
  for (let i = 0; i < n; i++) {
    const mesh = new THREE.Mesh(partGeo, partMats[i % 3]);
    mesh.position.copy(pos);
    scene.add(mesh);
    parts.push({
      mesh,
      v: new THREE.Vector3(rand(-18, 18), rand(-18, 18), rand(-18, 18)),
      life: rand(0.4, 0.8), max: 0.8
    });
  }
}

function fire() {
  [-1.4, 1.4].forEach(dx => {
    const mesh = new THREE.Mesh(bulletGeo, bulletMat);
    mesh.position.set(sx + dx, sy, -2);
    scene.add(mesh);
    bullets.push({ mesh });
  });
}

function spawnEnemy() {
  const rock = Math.random() < 0.4;
  let mesh;
  if (rock) {
    mesh = new THREE.Mesh(rockGeo, rockMat);
  } else {
    mesh = new THREE.Mesh(fighterGeo, fighterMat);
    mesh.scale.set(1.1, 0.55, 1.3);
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0, 0.6, 1.0);
    eye.scale.set(1 / 1.1, 1 / 0.55, 1 / 1.3);
    mesh.add(eye);
  }
  mesh.position.set(rand(-AREA_X, AREA_X), rand(-AREA_Y, AREA_Y), -240);
  scene.add(mesh);
  enemies.push({
    mesh, rock,
    hp: rock ? 3 : 1,
    r: rock ? 3.2 : 2.3,
    v: rand(40, 55) + level * 4,
    phase: rand(0, 6),
    rot: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1))
  });
}

// ---------- Update ----------
function update(dt) {
  elapsed += dt;
  level = 1 + Math.floor(score / 200);
  levelEl.textContent = level;

  // --- ship movement ---
  let ix = 0, iy = 0;
  if (keys['arrowleft'] || keys['a']) ix -= 1;
  if (keys['arrowright'] || keys['d']) ix += 1;
  if (keys['arrowup'] || keys['w']) iy += 1;
  if (keys['arrowdown'] || keys['s']) iy -= 1;
  let tvx = ix * 30, tvy = iy * 22;
  if (pointerTarget) {
    tvx = clamp((pointerTarget.x - sx) * 6, -40, 40);
    tvy = clamp((pointerTarget.y - sy) * 6, -30, 30);
  }
  vx += (tvx - vx) * Math.min(1, dt * 10);
  vy += (tvy - vy) * Math.min(1, dt * 10);
  sx = clamp(sx + vx * dt, -AREA_X, AREA_X);
  sy = clamp(sy + vy * dt, -AREA_Y, AREA_Y);
  ship.position.set(sx, sy, 0);
  ship.rotation.z = -vx * 0.03;
  ship.rotation.x = vy * 0.015;
  ship.userData.glow.scale.setScalar(0.8 + Math.sin(elapsed * 40) * 0.25);

  // invulnerability blink
  if (invuln > 0) {
    invuln -= dt;
    ship.visible = Math.floor(invuln * 12) % 2 === 0;
    if (invuln <= 0) ship.visible = true;
  }

  // --- shooting ---
  fireT -= dt;
  const shooting = keys[' '] || pointerTarget;
  if (shooting && fireT <= 0) { fire(); fireT = 0.16; }

  // --- spawn ---
  spawnT -= dt;
  if (spawnT <= 0) {
    spawnEnemy();
    spawnT = Math.max(0.35, 1.1 - level * 0.08) * rand(0.6, 1.2);
  }

  // --- bullets ---
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.mesh.position.z -= 130 * dt;
    if (b.mesh.position.z < -260) { scene.remove(b.mesh); bullets.splice(i, 1); }
  }

  // --- enemies ---
  for (let ei = enemies.length - 1; ei >= 0; ei--) {
    const e = enemies[ei];
    e.mesh.position.z += e.v * dt;
    if (!e.rock) e.mesh.position.x += Math.sin(elapsed * 2 + e.phase) * 6 * dt;
    e.mesh.rotation.x += e.rot.x * dt;
    e.mesh.rotation.y += e.rot.y * dt;
    if (e.rock) e.mesh.rotation.z += e.rot.z * dt;
    else e.mesh.rotation.set(0, 0, Math.sin(elapsed * 3 + e.phase) * 0.3);

    // goli se takrana
    let dead = false;
    for (let bi = bullets.length - 1; bi >= 0; bi--) {
      const b = bullets[bi];
      const dx = Math.abs(b.mesh.position.x - e.mesh.position.x);
      const dy = Math.abs(b.mesh.position.y - e.mesh.position.y);
      const dz = Math.abs(b.mesh.position.z - e.mesh.position.z);
      if (dx < e.r && dy < e.r && dz < e.r + 1.5) {
        scene.remove(b.mesh);
        bullets.splice(bi, 1);
        e.hp--;
        explode(b.mesh.position, 3);
        if (e.hp <= 0) { dead = true; break; }
      }
    }
    if (dead) {
      explode(e.mesh.position, 16);
      scene.remove(e.mesh);
      enemies.splice(ei, 1);
      score += e.rock ? 20 : 10;
      scoreEl.textContent = score;
      continue;
    }

    // jahaz se takrana
    const px = Math.abs(e.mesh.position.x - sx);
    const py = Math.abs(e.mesh.position.y - sy);
    const pz = Math.abs(e.mesh.position.z);
    if (invuln <= 0 && px < e.r + 1.6 && py < e.r + 0.8 && pz < e.r + 2) {
      explode(e.mesh.position, 18);
      scene.remove(e.mesh);
      enemies.splice(ei, 1);
      lives--;
      updateLives();
      shake = 1.0;
      flashEl.classList.add('on');
      setTimeout(() => flashEl.classList.remove('on'), 60);
      if (lives <= 0) {
        explode(ship.position, 30);
        gameOver();
        return;
      }
      invuln = 2;
      continue;
    }

    if (e.mesh.position.z > 14) { scene.remove(e.mesh); enemies.splice(ei, 1); }
  }
}

function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { scene.remove(p.mesh); parts.splice(i, 1); continue; }
    p.mesh.position.addScaledVector(p.v, dt);
    p.mesh.scale.setScalar(Math.max(p.life / p.max, 0.05));
  }
}

function moveStars(dt, sp) {
  const arr = starGeo.attributes.position.array;
  for (let i = 0; i < STARS; i++) {
    arr[i * 3 + 2] += sp * dt;
    if (arr[i * 3 + 2] > 30) {
      arr[i * 3 + 2] = -320;
      arr[i * 3] = rand(-160, 160);
      arr[i * 3 + 1] = rand(-90, 90);
    }
  }
  starGeo.attributes.position.needsUpdate = true;
}

// ---------- Loop ----------
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (state === 'play') update(dt);
  else if (state === 'menu') {
    ship.position.set(Math.sin(t) * 4, Math.sin(t * 1.7) * 1.5, 0);
    ship.rotation.z = -Math.cos(t) * 0.25;
  }
  updateParticles(dt);
  moveStars(dt, state === 'play' ? 70 + level * 5 : 25);
  planet.rotation.y += dt * 0.05;

  // camera
  camera.position.set(sx * 0.35, sy * 0.35 + 4, 18);
  if (shake > 0) {
    camera.position.x += (Math.random() - 0.5) * shake * 1.5;
    camera.position.y += (Math.random() - 0.5) * shake * 1.5;
    shake = Math.max(0, shake - dt * 2);
  }
  camera.lookAt(sx * 0.5, sy * 0.5, -40);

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