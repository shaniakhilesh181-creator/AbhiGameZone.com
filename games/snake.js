// ================= Snake 3D (Three.js) =================
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const msgEl = document.getElementById('msg');
const msgTitle = document.getElementById('msgTitle');
const msgSub = document.getElementById('msgSub');

let best = Number(localStorage.getItem('snakeBest3d') || 0);
bestEl.textContent = best;

const GRID = 20;
const OFFSET = (GRID - 1) / 2;
const toWorld = v => v - OFFSET;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1f3b);
scene.fog = new THREE.Fog(0x1b1f3b, 30, 70);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
function placeCamera() {
  // chhoti/lambi screen ke hisaab se doori
  const portrait = innerWidth < innerHeight;
  camera.userData.base = portrait ? new THREE.Vector3(0, 30, 17) : new THREE.Vector3(0, 21, 15);
}
placeCamera();
camera.position.copy(camera.userData.base);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  placeCamera();
});

scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x2a2f55, 0.85));
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(10, 25, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 80 });
scene.add(sun);

// ---------- Board ----------
const tex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = GRID * 2;
  const g = c.getContext('2d');
  const s = c.width / GRID;
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) {
      g.fillStyle = (x + y) % 2 ? '#2f7d4f' : '#348a57';
      g.fillRect(x * s, y * s, s, s);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  return t;
})();

const board = new THREE.Mesh(
  new THREE.PlaneGeometry(GRID, GRID),
  new THREE.MeshLambertMaterial({ map: tex })
);
board.rotation.x = -Math.PI / 2;
board.position.y = -0.5;
board.receiveShadow = true;
scene.add(board);

// base + deewarein
const base = new THREE.Mesh(
  new THREE.BoxGeometry(GRID + 2, 1.2, GRID + 2),
  new THREE.MeshLambertMaterial({ color: 0x3b2f5a })
);
base.position.y = -1.15;
scene.add(base);

const wallMat = new THREE.MeshLambertMaterial({ color: 0x8a6ad0 });
const wl = GRID + 2;
[[0, -(GRID + 1) / 2, wl, 1], [0, (GRID + 1) / 2, wl, 1], [-(GRID + 1) / 2, 0, 1, GRID], [(GRID + 1) / 2, 0, 1, GRID]]
  .forEach(([x, z, w, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), wallMat);
    m.position.set(x, 0, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  });

// ---------- Snake & Food ----------
const segGeo = new THREE.BoxGeometry(0.88, 0.88, 0.88);
let snake = [], meshes = [], dir, dirQueue, food, foodMesh, score, tickMs, acc, state = 'menu', shake = 0, popT = 0;

function segColor(i, len, dead) {
  if (i === 0) return dead ? 0xff4b4b : 0xb6ff6a;
  const k = i / Math.max(len - 1, 1);
  return new THREE.Color().setHSL(0.36 - 0.08 * k, 0.65, 0.5 - 0.15 * k).getHex();
}

function makeSeg(x, y) {
  const m = new THREE.Mesh(segGeo, new THREE.MeshLambertMaterial({ color: 0x44cc66 }));
  m.position.set(toWorld(x), 0, toWorld(y));
  m.castShadow = true;
  scene.add(m);
  return m;
}

function paintSnake(dead) {
  meshes.forEach((m, i) => m.material.color.setHex(segColor(i, meshes.length, dead)));
}

// Seb
const apple = new THREE.Group();
const appleBody = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), new THREE.MeshPhongMaterial({ color: 0xff3b3b, shininess: 80 }));
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3), new THREE.MeshLambertMaterial({ color: 0x6b3d1a }));
stem.position.y = 0.5;
const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.15), new THREE.MeshLambertMaterial({ color: 0x3fd45c }));
leaf.position.set(0.17, 0.58, 0);
apple.add(appleBody, stem, leaf);
apple.traverse(o => { if (o.isMesh) o.castShadow = true; });
scene.add(apple);
foodMesh = apple;

function placeFood() {
  const free = [];
  for (let x = 0; x < GRID; x++)
    for (let y = 0; y < GRID; y++)
      if (!snake.some(s => s.x === x && s.y === y)) free.push({ x, y });
  food = free[Math.floor(Math.random() * free.length)];
  foodMesh.position.set(toWorld(food.x), 0, toWorld(food.y));
}

function startGame() {
  meshes.forEach(m => scene.remove(m));
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  meshes = snake.map(s => makeSeg(s.x, s.y));
  dir = { x: 1, y: 0 };
  dirQueue = [];
  score = 0; tickMs = 150; acc = 0; shake = 0;
  scoreEl.textContent = 0;
  paintSnake(false);
  placeFood();
  state = 'play';
  msgEl.classList.add('hidden');
}

function gameOver() {
  state = 'over';
  shake = 0.6;
  paintSnake(true);
  if (score > best) {
    best = score;
    localStorage.setItem('snakeBest3d', best);
    bestEl.textContent = best;
  }
  msgTitle.textContent = 'GAME OVER';
  msgSub.textContent = 'Score: ' + score + ' — dobara khelne ke liye Space ya touch karo';
  msgEl.classList.remove('hidden');
}

function step() {
  if (dirQueue.length) dir = dirQueue.shift();
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID) return gameOver();

  const eating = head.x === food.x && head.y === food.y;
  const body = eating ? snake : snake.slice(0, -1); // tail aage badhegi
  if (body.some(s => s.x === head.x && s.y === head.y)) return gameOver();

  snake.unshift(head);
  if (eating) {
    meshes.unshift(makeSeg(head.x, head.y));
    score += 10;
    scoreEl.textContent = score;
    tickMs = Math.max(70, tickMs - 3);
    popT = 1;
    placeFood();
  } else {
    snake.pop();
    const m = meshes.pop();
    m.position.set(toWorld(head.x), 0, toWorld(head.y));
    meshes.unshift(m);
  }
  paintSnake(false);
}

// ---------- Input ----------
function turn(nx, ny) {
  const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
  if (nx === -last.x && ny === -last.y) return;      // ulta nahi mud sakte
  if (nx === last.x && ny === last.y) return;
  if (dirQueue.length < 2) dirQueue.push({ x: nx, y: ny });
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ((k === ' ' || k === 'enter') && state !== 'play') { startGame(); e.preventDefault(); return; }
  if (state !== 'play') return;
  if (k === 'arrowup' || k === 'w') turn(0, -1);
  else if (k === 'arrowdown' || k === 's') turn(0, 1);
  else if (k === 'arrowleft' || k === 'a') turn(-1, 0);
  else if (k === 'arrowright' || k === 'd') turn(1, 0);
  if (k.startsWith('arrow')) e.preventDefault();
});

let sx = 0, sy = 0, swiping = false;
addEventListener('pointerdown', e => {
  if (state !== 'play') { startGame(); return; }
  sx = e.clientX; sy = e.clientY; swiping = true;
});
addEventListener('pointermove', e => {
  if (!swiping || state !== 'play') return;
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.hypot(dx, dy) < 25) return;
  if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
  else turn(0, dy > 0 ? 1 : -1);
  sx = e.clientX; sy = e.clientY; // lagataar swipe ke liye reset
});
addEventListener('pointerup', () => { swiping = false; });
addEventListener('pointercancel', () => { swiping = false; });

// ---------- Loop ----------
const clock = new THREE.Clock();
const lookAt = new THREE.Vector3();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (state === 'play') {
    acc += dt * 1000;
    while (acc >= tickMs && state === 'play') { acc -= tickMs; step(); }
  }

  // seb ghoomta aur uchhalta hai
  foodMesh.rotation.y += dt * 2;
  foodMesh.position.y = Math.sin(t * 3) * 0.12;
  if (popT > 0 && meshes[0]) {
    popT = Math.max(0, popT - dt * 4);
    meshes[0].scale.setScalar(1 + popT * 0.35);
  }

  // camera head ki taraf halka sa jhukta hai
  const base = camera.userData.base;
  let hx = 0, hz = 0;
  if (state !== 'menu' && snake[0]) { hx = toWorld(snake[0].x) * 0.18; hz = toWorld(snake[0].y) * 0.1; }
  if (state === 'menu') {
    camera.position.set(Math.sin(t * 0.3) * 8, base.y, base.z);
  } else {
    camera.position.x += (base.x + hx - camera.position.x) * 0.05;
    camera.position.y += (base.y - camera.position.y) * 0.05;
    camera.position.z += (base.z + hz - camera.position.z) * 0.05;
  }
  if (shake > 0) {
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
    shake = Math.max(0, shake - dt * 1.5);
  }
  lookAt.set(hx * 0.5, 0, 0);
  camera.lookAt(lookAt);

  renderer.render(scene, camera);
}

// menu ke liye shuru ka snake
snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
meshes = snake.map(s => makeSeg(s.x, s.y));
paintSnake(false);
placeFood();
loop();

const back = document.getElementById('back');
function goBack(e){
  e.preventDefault();
  e.stopPropagation();
  location.href = '../index.html';   // apne main page ka path yahan
}
back.addEventListener('click', goBack);
back.addEventListener('touchend', goBack, {passive:false});