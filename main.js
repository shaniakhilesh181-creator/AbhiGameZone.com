// AbhiGameZone: 14 game cards ke liye 3D picture icons (cards ke order mein)
(function () {
  const r = (x, y, w, h, f, o = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o}" fill="${f}"/>`;
  const c = (x, y, s, f) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const l = (d, s, w = 7) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const man = (x, y, s) => c(x, y, 8, s) + l(`M${x} ${y + 9}v22l-11 18M${x} ${y + 31}l12 17M${x - 15} ${y + 22}l15-8 16 6`, s);
  const car = (x, y, f) => r(x + 7, y, 22, 15, f) + r(x, y + 10, 40, 16, f, 6) + r(x + 11, y + 3, 14, 8, '#bfeaff', 2) + c(x + 9, y + 27, 6, '#222') + c(x + 31, y + 27, 6, '#222');

  const icons = [
    // [rang 1, rang 2, picture]
    ['#7be06a', '#14803c', l('M18 74h40V52H30V30h38', '#d9ff57', 13) + c(70, 30, 9, '#d9ff57') + c(72, 27, 2, '#111') + c(76, 70, 9, '#ff4757')],
    ['#b18cff', '#4b2aa8', l('M38 18v64M62 18v64M18 38h64M18 62h64', '#fff', 4) + l('M22 22l10 10M32 22L22 32M45 45l10 10M55 45L45 55', '#ffd23f', 5) + `<circle cx="74" cy="74" r="7" fill="none" stroke="#5ff3ff" stroke-width="5"/>`],
    ['#6fc3ff', '#1d4e9e', r(14, 42, 20, 44, '#12284f', 2) + r(38, 20, 24, 66, '#1b376b', 2) + r(66, 34, 20, 52, '#12284f', 2) + r(44, 28, 5, 7, '#ffe066') + r(53, 44, 5, 7, '#ffe066') + r(20, 52, 5, 7, '#ffe066') + r(73, 46, 5, 7, '#ffe066')],
    ['#ff9a5a', '#b32d1d', p('M34 14h32l24 74H10z', '#3d3d4a') + l('M50 20v12M50 42v10', '#fff', 4) + car(30, 52, '#ffd23f')],
    ['#4b3f99', '#0d0a2b', c(20, 22, 2, '#fff') + c(80, 34, 2, '#fff') + c(28, 66, 2, '#fff') + p('M50 12c14 14 15 34 11 52H39C35 46 36 26 50 12z', '#e8eefc') + p('M39 48L22 74l18-6zM61 48l17 26-18-6z', '#ff4757') + c(50, 38, 7, '#36c5f0') + p('M42 66h16l-8 22z', '#ffb627')],
    ['#ffcf5c', '#c2570c', man(32, 28, '#1d1d2b') + man(68, 28, '#fff') + p('M50 24l4 10 10 2-9 6 3 11-8-7-8 7 3-11-9-6 10-2z', '#ff4757')],
    ['#ff8fa3', '#6a2c91', c(72, 28, 14, '#ffd23f') + r(8, 70, 28, 20, '#2a1640', 2) + r(62, 78, 30, 12, '#2a1640', 2) + man(46, 22, '#fff')],
    ['#5aa2ff', '#1a237e', car(30, 44, '#f4f6fb') + r(42, 36, 8, 8, '#ff4757', 2) + r(50, 36, 8, 8, '#2979ff', 2) + l('M10 56h12M8 68h14', '#fff', 4)],
    ['#a3b18a', '#3a4a2a', r(16, 34, 66, 18, '#252a33') + r(60, 30, 24, 8, '#4a5363', 2) + p('M24 50h22l-8 34H20z', '#6b4226') + l('M48 54q8 14 16 0', '#252a33', 4) + p('M84 34l12 9-12 9 4-9z', '#ffd23f')],
    ['#ffb347', '#8c1c13', car(6, 46, '#2979ff') + car(54, 46, '#e53935') + p('M50 18l6 14 14-6-8 14 12 8-17 2-7 12-5-14-15 2 11-11-9-13 14 6z', '#fff176')],
    ['#6b2d8f', '#12051f', c(72, 24, 13, '#f4f1c9') + p('M18 88V46l30-24 30 24v42z', '#08030f') + r(60, 24, 9, 18, '#08030f', 1) + r(27, 50, 11, 13, '#ff3b30', 2) + r(58, 50, 11, 13, '#ff3b30', 2) + p('M41 88V72q7-10 14 0v16z', '#ffb627') + l('M10 24q6-7 12 0q6-7 12 0', '#08030f', 4) + r(6, 86, 88, 6, '#2c1642', 3)],
    ['#ff6b81', '#7a0f2b', c(48, 52, 34, '#fff') + c(48, 52, 24, '#e53935') + c(48, 52, 14, '#fff') + c(48, 52, 6, '#e53935') + l('M49 51l34-34M72 16l11 1 1 11', '#ffd23f', 5)],
    ['#1b1464', '#05021a', l('M8 78h84', '#ff2bd6', 4) + l('M50 78L16 96M50 78v18M50 78l34 18', '#7b2cff', 2) + man(54, 18, '#2ef2ff') + l('M10 34h20M6 48h22M14 62h14', '#ff2bd6', 4) + r(76, 60, 12, 16, '#ffe600', 2)],
    ['#6ee7b7', '#047857', r(26, 26, 54, 54, '#9aa5b8', 12) + r(18, 18, 54, 54, '#fff', 12) + [[31, 31], [59, 31], [45, 45], [31, 59], [59, 59]].map(d => c(d[0], d[1], 5, '#e53935')).join('')]
  ];

  const style = document.createElement('style');
  style.textContent = `
    .icon3d-pic{display:block;width:96px;height:96px;margin:0 0 18px;border-radius:24px;overflow:hidden;
      transform:perspective(400px) rotateX(12deg) rotateY(-12deg);transition:transform .25s}
    .icon3d-pic svg{display:block;width:100%;height:100%;filter:drop-shadow(0 3px 2px #0006)}
    .game-card:hover .icon3d-pic,.game-card:focus-visible .icon3d-pic{transform:perspective(400px) translateY(-6px) scale(1.08)}`;
  document.head.appendChild(style);

  document.querySelectorAll('.game-card').forEach((card, i) => {
    if (!icons[i]) return;
    const [a, b, art] = icons[i];
    const box = document.createElement('span');
    box.className = 'icon3d-pic';
    box.setAttribute('aria-hidden', 'true');
    box.style.background = `linear-gradient(145deg,${a},${b})`;
    box.style.boxShadow = `inset 0 3px 2px #fff8, inset 0 -5px 6px #0005, 6px 8px 0 ${b}, 8px 16px 18px #0008`;
    box.innerHTML = `<svg viewBox="0 0 100 100">${art}</svg>`;
    const old = card.querySelector('span:not(.play)');
    old ? old.replaceWith(box) : card.prepend(box);
  });
})();

// Footer year + game search
document.getElementById('year').textContent = new Date().getFullYear();
const input = document.getElementById('gameSearch');
input.addEventListener('input', () => {
  const q = input.value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll('.game-card').forEach(card => {
    const match = card.textContent.toLowerCase().includes(q);
    card.style.display = match ? '' : 'none';
    if (match) visible++;
  });
  document.getElementById('noResults').hidden = visible !== 0;
});
