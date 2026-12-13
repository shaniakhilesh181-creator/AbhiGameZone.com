// ================= Tic Tac Toe 3D (Three.js) =================
const statusEl = document.getElementById('status');
const sxEl = document.getElementById('sx');
const soEl = document.getElementById('so');
const sdEl = document.getElementById('sd');
const modeBtn = document.getElementById('modeBtn');
const restartBtn = document.getElementById('restartBtn');

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1d1740);
scene.fog = new THREE.Fog(0x1d1740, 25, 60);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
let camBase = new THREE.Vector3(0, 12, 9);
function layoutCamera() {
  camBase = innerWidth < innerHeight ? new THREE.Vector3(0, 17, 11) : new THREE.Vector3(0, 12, 9);
}
layoutCamera();
camera.position.copy(camBase);
camera.lookAt(0, 0, 0);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  layoutCamera();
});

scene.add(new THREE.HemisphereLight(0xdde6ff, 0x3a2f6a, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(6, 14, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 50 });
scene.add(sun);

// ---------- Board ----------
const GAP = 2.2;
const base = new THREE.Mesh(
  new THREE.BoxGeometry(7.6, 0.6, 7.6),
  new THREE.MeshLambertMaterial({ color: 0x35285f })
);
base.position.y = -0.45;
base.receiveShadow = true;
scene.add(base);

const tiles = [];
const tileColor = 0x4d3f86, tileHover = 0x7a66c8;
for (let i = 0; i < 9; i++) {
  const col = i % 3, row = Math.floor(i / 3);
  const tile = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.3, 2),
    new THREE.MeshLambertMaterial({ color: tileColor })
  );
  tile.position.set((col - 1) * GAP, -0.0, (row - 1) * GAP);
  tile.receiveShadow = true;
  tile.userData.index = i;
  scene.add(tile);
  tiles.push(tile);
}

// ---------- Pieces ----------
const xMat = new THREE.MeshPhongMaterial({ color: 0xff5fb7, emissive: 0x4a0f2c, shininess: 60 });
const oMat = new THREE.MeshPhongMaterial({ color: 0x4de3ff, emissive: 0x0b3a48, shininess: 60 });

function makePiece(player) {
  const g = new THREE.Group();
  if (player === 'X') {
    const geo = new THREE.BoxGeometry(1.6, 0.45, 0.4);
    const a = new THREE.Mesh(geo, xMat);
    const b = new THREE.Mesh(geo, xMat);
    a.rotation.y = Math.PI / 4;
    b.rotation.y = -Math.PI / 4;
    g.add(a, b);
  } else {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.2, 16, 40), oMat);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- Game state ----------
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board, turn, over, vsComputer = true, winLine = null, pieces, wins = { X: 0, O: 0, D: 0 };
let thinking = false;

function resetGame() {
  if (pieces) pieces.forEach(p => p && scene.remove(p));
  pieces = new Array(9).fill(null);
  tiles.forEach(t => t.material.color.setHex(tileColor));
  board = new Array(9).fill(null);
  turn = 'X';
  over = false;
  winLine = null;
  thinking = false;
  updateStatus();
}

function winnerOf(b) {
  for (const l of LINES) {
    if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l };
  }
  return b.every(Boolean) ? { who: 'D' } : null;
}

function updateStatus(text) {
  if (text) { statusEl.textContent = text; return; }
  if (vsComputer) statusEl.textContent = turn === 'X' ? 'Aapki baari (X)' : 'Computer soch raha hai...';
  else statusEl.textContent = 'Player ' + turn + ' ki baari';
}

function place(i, player) {
  board[i] = player;
  const p = makePiece(player);
  p.position.set(tiles[i].position.x, 0.45, tiles[i].position.z);
  p.scale.setScalar(0.01);
  p.userData.born = performance.now();
  scene.add(p);
  pieces[i] = p;

  const res = winnerOf(board);
  if (res) {
    over = true;
    if (res.who === 'D') {
      wins.D++; sdEl.textContent = wins.D;
      updateStatus('Draw! Barabari ka muqabla');
    } else {
      winLine = res.line;
      wins[res.who]++;
      (res.who === 'X' ? sxEl : soEl).textContent = wins[res.who];
      if (vsComputer) updateStatus(res.who === 'X' ? 'Aap jeet gaye! 🎉' : 'Computer jeet gaya!');
      else updateStatus('Player ' + res.who + ' jeet gaya! 🎉');
    }
    return;
  }
  turn = player === 'X' ? 'O' : 'X';
  updateStatus();
}

// ---------- Computer (minimax) ----------
function minimax(b, player) {
  const r = winnerOf(b);
  if (r) return r.who === 'O' ? 1 : r.who === 'X' ? -1 : 0;
  let bestScore = player === 'O' ? -2 : 2;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = player;
    const s = minimax(b, player === 'O' ? 'X' : 'O');
    b[i] = null;
    bestScore = player === 'O' ? Math.max(bestScore, s) : Math.min(bestScore, s);
  }
  return bestScore;
}

function computerMove() {
  const empty = board.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  let move;
  if (Math.random() < 0.2) {           // kabhi kabhi galti karta hai taaki jeet sako
    move = empty[Math.floor(Math.random() * empty.length)];
  } else {
    let bestScore = -2;
    for (const i of empty) {
      board[i] = 'O';
      const s = minimax(board, 'X');
      board[i] = null;
      if (s > bestScore) { bestScore = s; move = i; }
    }
  }
  place(move, 'O');
  thinking = false;
}

// ---------- Input ----------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hovered = null;

function pick(e) {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(tiles)[0];
  return hit ? hit.object : null;
}

renderer.domElement.addEventListener('pointermove', e => {
  const t = pick(e);
  if (hovered && hovered !== t) hovered.material.color.setHex(tileColor);
  hovered = t;
  if (t && !board[t.userData.index] && !over) t.material.color.setHex(tileHover);
});

renderer.domElement.addEventListener('pointerdown', e => {
  if (over || thinking) return;
  const t = pick(e);
  if (!t) return;
  const i = t.userData.index;
  if (board[i]) return;
  if (vsComputer && turn !== 'X') return;
  place(i, turn);
  t.material.color.setHex(tileColor);
  if (vsComputer && !over) {
    thinking = true;
    setTimeout(computerMove, 600);
  }
});

modeBtn.addEventListener('click', () => {
  vsComputer = !vsComputer;
  modeBtn.textContent = vsComputer ? 'Mode: Computer ke saath' : 'Mode: 2 Players';
  resetGame();
});
restartBtn.addEventListener('click', resetGame);

// ---------- Loop ----------
const clock = new THREE.Clock();
const easeOutBack = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  const now = performance.now();

  // pieces ka pop-in animation
  pieces.forEach((p, i) => {
    if (!p) return;
    const k = Math.min((now - p.userData.born) / 400, 1);
    p.scale.setScalar(Math.max(easeOutBack(k), 0.01));
    if (winLine && winLine.includes(i)) {
      p.position.y = 0.45 + Math.abs(Math.sin(t * 4 + i)) * 0.6;
      p.rotation.y += 0.04;
    }
  });

  // jeetne wali line ki tiles chamakti hain
  tiles.forEach((tile, i) => {
    if (winLine && winLine.includes(i)) {
      tile.material.color.setHSL((t * 0.6) % 1, 0.7, 0.55);
    }
  });

  // halka sa camera sway
  camera.position.x = camBase.x + Math.sin(t * 0.5) * 1.2;
  camera.position.y = camBase.y;
  camera.position.z = camBase.z;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}

resetGame();
loop();
const back = document.getElementById('back');
function goBack(e){
  e.preventDefault();
  e.stopPropagation();
  location.href = '../index.html';   // apne main page ka path yahan
}
back.addEventListener('click', goBack);
back.addEventListener('touchend', goBack, {passive:false});