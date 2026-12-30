/* 街區：棋盤式道路、騎樓透天厝、招牌、廟、公園、路口號誌與可撞飛的路邊雜物 */
import { T, Geo, seeded, canvas, tex, clamp } from './util.js';
export const N = 6, P = 76, W = 15, SW = 4, SIZE = N * P; // 街廓數、間距、路寬、人行道寬
const L = P - W, R = seeded(7788), rr = (a, b) => a + R() * (b - a), rp = a => a[R() * a.length | 0];
const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","WenQuanYi Zen Hei",sans-serif';
export const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], RIGHT = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const solids = []; // {x,z,hw,hl}：建築碰撞盒
const cells = new Map();
const key = (i, j) => i * 100 + j;
function solid(x, z, hw, hl, cell) { const s = { x, z, hw, hl, h: 0, still: true, height: 14 }; solids.push(s); if (cell !== undefined) { if (!cells.has(cell)) cells.set(cell, []); cells.get(cell).push(s); } else edge.push(s); }
const edge = [];
export function near(x, z) { return [...(cells.get(key(Math.floor(x / P), Math.floor(z / P))) || []), ...edge]; }
export const inBlock = (x, z) => { const a = ((x % P) + P) % P, b = ((z % P) + P) % P; return a > W / 2 && a < P - W / 2 && b > W / 2 && b < P - W / 2 || x < -W / 2 || z < -W / 2 || x > SIZE + W / 2 || z > SIZE + W / 2; };
export const groundY = (x, z) => inBlock(x, z) ? .16 : 0;
export function blocked(x, z, r = 0) { for (const s of near(x, z)) if (Math.abs(x - s.x) < s.hw + r && Math.abs(z - s.z) < s.hl + r) return s; return null; }

/* ---------- 貼圖 ---------- */
function asphalt(c, w, h) { c.fillStyle = '#4d4c52'; c.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 60; i++) { const g = 55 + R() * 50 | 0; c.fillStyle = `rgba(${g},${g},${g + 4},.35)`; c.fillRect(R() * w, R() * h, 2, 2); }
  for (let i = 0; i < 7; i++) { c.fillStyle = `rgba(30,30,36,${rr(.1, .28)})`; c.fillRect(R() * w, R() * h, rr(30, 130), rr(40, 220)); } }
function roadTex() {
  const s = 34, [cv, c] = canvas(512, 2048), H = L * s; asphalt(c, 512, 2048);
  c.save(); c.scale(512 / (W * s), 2048 / H); const w = W * s;
  const half = () => { // 往畫面上方行駛的那一側
    c.fillStyle = '#e9e6dc'; for (let x = .5; x < W - .5; x += 1) c.fillRect(x * s, 1 * s, .55 * s, 3 * s);
    c.fillRect(w / 2 + .25 * s, 5 * s, w / 2 - .7 * s, .4 * s); c.fillRect(w / 2 + .25 * s, 8.6 * s, w / 2 - .7 * s, .35 * s);
    c.strokeStyle = '#e9e6dc'; c.lineWidth = .1 * s; // 機車停等區
    for (const x of [1.9, 5.4]) { const X = w / 2 + x * s; c.beginPath(); c.arc(X - .55 * s, 7.2 * s, .38 * s, 0, 7); c.moveTo(X + .93 * s, 7.2 * s); c.arc(X + .55 * s, 7.2 * s, .38 * s, 0, 7); c.moveTo(X - .5 * s, 7.2 * s); c.lineTo(X + .2 * s, 6.6 * s); c.lineTo(X + .55 * s, 7.2 * s); c.stroke(); }
    for (let y = 10; y < L / 2; y += 6) c.fillRect(w / 2 + 3.6 * s, y * s, .14 * s, 3 * s);
    const arrow = (x, y, t) => { c.save(); c.translate(w / 2 + x * s, y * s); c.fillRect(-.12 * s, 0, .24 * s, 2.6 * s); c.beginPath(); c.moveTo(0, -1.2 * s); c.lineTo(.5 * s, .2 * s); c.lineTo(-.5 * s, .2 * s); c.fill(); if (t) { c.fillRect(0, 1.3 * s, t * .8 * s, .22 * s); c.beginPath(); c.moveTo(t * 1.4 * s, 1.4 * s); c.lineTo(t * .7 * s, .9 * s); c.lineTo(t * .7 * s, 1.95 * s); c.fill(); } c.restore(); };
    arrow(1.9, 13, -1); arrow(5.4, 13, 1);
    c.save(); c.translate(w / 2 + 5.4 * s, 23 * s); c.scale(1, 2.1); c.font = `900 ${1.9 * s}px ${FONT}`; c.textAlign = 'center'; c.fillText('慢', 0, 0); c.restore();
    c.fillStyle = '#c23a30'; c.fillRect(w - .32 * s, 0, .16 * s, H / 2);
    c.fillStyle = '#d9a520'; c.fillRect(w / 2 + .08 * s, 5 * s, .12 * s, H / 2);
  };
  half(); c.translate(w, H); c.rotate(Math.PI); half(); c.restore();
  return tex(cv);
}
function crossTex() { const [cv, c] = canvas(512, 512); asphalt(c, 512, 512); c.strokeStyle = 'rgba(217,165,32,.75)'; c.lineWidth = 5; c.strokeRect(90, 90, 332, 332); c.save(); c.beginPath(); c.rect(90, 90, 332, 332); c.clip(); for (let i = -512; i < 1024; i += 62) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i, 512); c.lineTo(i + 512, 0); c.stroke(); } c.restore();
  return tex(cv); }
function paveTex() { const [cv, c] = canvas(256, 256); c.fillStyle = '#a89a90'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const g = rr(-14, 14); c.fillStyle = `rgb(${172 + g},${148 + g},${134 + g})`; c.fillRect(x * 64 + (y % 2) * 32 + 1, y * 32 + 1, 62, 30); if (y % 2 && x === 3) c.fillRect(-31, y * 32 + 1, 62, 30); } return tex(cv, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); }

const SHOPS = ['好鄰居便利店', '阿財機車行', '大碗滷肉飯', '真好喝手搖飲', '平安大藥局', '夾到賺娃娃機', '永發五金行', '老王牛肉麵', '美美髮廊', '國民早餐店', '發財彩券行', '阿嬤古早味豆花', '全能文理補習班', '歡唱卡拉ＯＫ', '金順當舖', '深夜鹽酥雞'];
const BLADE = ['牙科', '當舖', '補習班', '大旅社', '足體養生', '檳榔', '網咖', '藥局', '眼科', '寵物店', '汽車借款', '律師', '火鍋', '熱炒', '撞球', '租書店', '銀樓', '中醫', '鎖匙', '刻印', '洗衣', '素食', '麵線', '書局', '照相館', '茶行', '鐘錶', '燒臘', '水電', '花店', '搬家'];
const SCOL = [['#0f7a4c', '#fff'], ['#c8201f', '#ffe94d'], ['#ffd21f', '#c2181d'], ['#1660b8', '#fff'], ['#fff', '#c8201f'], ['#e8641b', '#fff'], ['#6d2a83', '#ffe37a'], ['#fff6da', '#143d8c']];
const A = 2048, uv = (x, y, w, h) => [(x + 1) / A, 1 - (y + h - 1) / A, (x + w - 1) / A, 1 - (y + 1) / A];
const cellUp = i => uv(i % 8 * 256, (i / 8 | 0) * 128, 256, 128), cellShop = i => uv(i % 4 * 512, 768 + (i / 4 | 0) * 256, 512, 256), cellSign = i => uv(i % 4 * 512, 1280 + (i / 4 | 0) * 128, 512, 128), cellBlade = i => uv(i * 64, 1792, 64, 256);
const WU = (31 * 64 + 32) / A, WV = 1 - 1920 / A;
function atlas() {
  const [a, c] = canvas(A, A), [b, e] = canvas(A / 2, A / 2); e.scale(.5, .5); c.fillStyle = '#fff'; c.fillRect(0, 0, A, A); e.fillStyle = '#000'; e.fillRect(0, 0, A, A);
  const wall = ['#d8c6a5', '#cfa79b', '#b9b6ae', '#e4dfd2', '#b5c4b4', '#a9705a', '#c7b48c', '#9fb0bb'];
  for (let i = 0; i < 48; i++) { const x = i % 8 * 256, y = (i / 8 | 0) * 128, st = i % 8;
    c.fillStyle = wall[st]; c.fillRect(x, y, 256, 128);
    c.strokeStyle = 'rgba(60,40,30,.13)'; c.lineWidth = 1; c.beginPath(); for (let k = 8; k < 128; k += 8) { c.moveTo(x, y + k); c.lineTo(x + 256, y + k); } for (let k = 10; k < 256; k += 10) { c.moveTo(x + k, y); c.lineTo(x + k, y + 128); } c.stroke();
    c.fillStyle = 'rgba(70,60,50,.35)'; c.fillRect(x, y + 118, 256, 10);
    for (let k = 0; k < 6; k++) { const g = c.createLinearGradient(0, y, 0, y + 100); g.addColorStop(0, 'rgba(50,40,35,.22)'); g.addColorStop(1, 'rgba(50,40,35,0)'); c.fillStyle = g; c.fillRect(x + R() * 240, y, rr(3, 14), 100); }
    const win = st === 5 ? [[20, 100], [136, 100]] : st === 3 ? [[14, 228]] : [[22, 92], [142, 92]];
    for (const [wx, ww] of win) { const lit = R() < .42, X = x + wx, Y = y + 26, hh = 72;
      c.fillStyle = '#e9e7e0'; c.fillRect(X - 4, Y - 4, ww + 8, hh + 8);
      const g = c.createLinearGradient(X, Y, X + ww, Y + hh); lit ? (g.addColorStop(0, '#ffe2a0'), g.addColorStop(1, '#e8a95a')) : (g.addColorStop(0, '#6f8796'), g.addColorStop(.5, '#33434f'), g.addColorStop(1, '#4e6370')); c.fillStyle = g; c.fillRect(X, Y, ww, hh);
      if (lit) { e.fillStyle = rp(['#ffcf80', '#ffe9c0', '#ffb861']); e.fillRect(X, Y, ww, hh); }
      if (R() < .5) { const q = rp(['#b7a58c', '#8fa7a0', '#c48f86']); c.fillStyle = q; c.fillRect(X, Y, ww * .3, hh); e.fillStyle = 'rgba(0,0,0,.6)'; e.fillRect(X, Y, ww * .3, hh); }
      c.fillStyle = '#d8d6d0'; c.fillRect(X + ww / 2 - 2, Y, 4, hh);
      if (R() < .55) { c.strokeStyle = rp(['#e8e8e8', '#7d4a35', '#4e7a62']); c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= ww; k += 9) { c.moveTo(X + k, Y - 2); c.lineTo(X + k, Y + hh + 6); } for (const k of [18, 40, 62]) { c.moveTo(X - 4, Y + k); c.lineTo(X + ww + 4, Y + k); } c.stroke(); }
      else if (R() < .4) for (let k = 0; k < 5; k++) { c.fillStyle = rp(['#d95555', '#f2f2f2', '#4a79c4', '#e3b84d']); c.fillRect(X + 4 + k * ww / 5.4, Y + 44, ww / 7, rr(18, 30)); }
    } }
  const scene = [i => { c.fillStyle = '#eefaf2'; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 60; k++) { c.fillStyle = `hsl(${R() * 360} 65% 55%)`; c.fillRect(20 + R() * 460, 70 + (k % 4) * 36, 16, 26); } c.fillStyle = '#0f7a4c'; c.fillRect(0, 0, 512, 16); c.fillStyle = '#ec7a1c'; c.fillRect(0, 16, 512, 12); },
    i => { c.fillStyle = '#b9bcbd'; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 256; k += 12) { c.fillStyle = k % 24 ? '#a5a9ab' : '#cfd2d3'; c.fillRect(0, k, 512, 9); } c.fillStyle = '#c8201f'; c.font = `900 40px ${FONT}`; c.fillText('請勿停車', 170, 150); },
    i => { c.fillStyle = '#5b3420'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#c23a30'; c.fillRect(0, 0, 512, 30); for (let k = 0; k < 6; k++) { c.fillStyle = '#ffe9b8'; c.fillRect(20 + k * 82, 44, 62, 70); c.fillStyle = '#a02018'; c.font = `900 26px ${FONT}`; c.fillText(rp(['滷', '麵', '湯', '飯', '蛋', '魚']), 38 + k * 82, 90); } c.fillStyle = '#d8d8d8'; c.fillRect(30, 160, 300, 96); },
    i => { c.fillStyle = '#fff2d6'; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 8; k++) { c.fillStyle = `hsl(${k * 42} 70% 60%)`; c.fillRect(30 + k * 58, 60, 34, 60); c.fillStyle = '#fff'; c.fillRect(30 + k * 58, 60, 34, 10); } c.fillStyle = '#e8641b'; c.fillRect(0, 150, 512, 106); },
    i => { c.fillStyle = '#e8f4ff'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1660b8'; c.fillRect(0, 0, 512, 24); c.fillStyle = '#2aa35f'; c.fillRect(225, 60, 60, 150); c.fillRect(180, 105, 150, 60); },
    i => { c.fillStyle = '#26184a'; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 6; k++) { c.fillStyle = `hsl(${k * 60} 90% 65%)`; c.fillRect(14 + k * 84, 50, 66, 190); c.fillStyle = '#cfeaff'; c.fillRect(20 + k * 84, 70, 54, 80); for (let q = 0; q < 9; q++) { c.fillStyle = `hsl(${R() * 360} 80% 60%)`; c.beginPath(); c.arc(28 + k * 84 + R() * 40, 140 - R() * 20, 9, 0, 7); c.fill(); } } },
    i => { c.fillStyle = '#4c4a45'; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 90; k++) { c.fillStyle = rp(['#c9a24a', '#8b9399', '#c23a30', '#3c70a0']); c.fillRect(R() * 500, 30 + R() * 200, rr(6, 26), rr(6, 26)); } },
    i => { c.fillStyle = '#7f98a6'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#31414c'; c.fillRect(16, 20, 230, 230); c.fillRect(264, 20, 232, 230); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(40, 20, 40, 230); }];
  scene.forEach((f, i) => { const x = i % 4 * 512, y = 768 + (i / 4 | 0) * 256; c.save(); c.beginPath(); c.rect(x, y, 512, 256); c.clip(); c.translate(x, y); f(); c.strokeStyle = 'rgba(40,40,40,.7)'; c.lineWidth = 6; if (i !== 1) { c.strokeRect(3, 3, 506, 250); c.strokeRect(170, 30, 172, 226); } c.restore();
    if (i !== 1 && i !== 7) { e.globalAlpha = .55; e.drawImage(a, x, y, 512, 256, x, y, 512, 256); e.globalAlpha = 1; } });
  const sign = (x, y, w, h, t, i, v) => { const [bg, fg] = SCOL[i % 8]; for (const q of [c, e]) { q.save(); if (q === e) q.globalAlpha = .62; q.fillStyle = bg; q.fillRect(x, y, w, h); q.strokeStyle = fg; q.lineWidth = 5; q.strokeRect(x + 6, y + 6, w - 12, h - 12); q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle';
    if (v) { const f = Math.min(50, 226 / t.length); q.font = `900 ${f}px ${FONT}`; [...t].forEach((k, j) => q.fillText(k, x + w / 2, y + h * (j + .5) / t.length * .9 + h * .05)); } else { q.font = `900 ${Math.min(82, 440 / t.length)}px ${FONT}`; q.fillText(t, x + w / 2, y + h / 2 + 4); } q.restore(); } };
  SHOPS.forEach((t, i) => sign(i % 4 * 512, 1280 + (i / 4 | 0) * 128, 512, 128, t, i * 3 + (i >> 2))); BLADE.forEach((t, i) => sign(i * 64, 1792, 64, 256, t, i * 5 + 1, true));
  return [tex(a), tex(b)];
}

/* ---------- 建築 ---------- */
function lot(g, x, w, D, endL, endR) { // 正面朝 +z，z=0 是騎樓柱線
  const fl = R() < .12 ? rr(7, 9) | 0 : rr(3, 6) | 0, h0 = 4.1, fh = 3.3, top = h0 + fl * fh, st = R() * 8 | 0, wallc = ['#d8c6a5', '#cfa79b', '#b9b6ae', '#e4dfd2', '#b5c4b4', '#a9705a', '#c7b48c', '#9fb0bb'][st], tint = new T.Color(1, 1, 1).multiplyScalar(rr(.86, 1.05)).getHex(), x2 = x + w, shop = R() * 8 | 0;
  g.quad([x, .16, -2.6], [x2, .16, -2.6], [x2, 3.5, -2.6], [x, 3.5, -2.6], 0xffffff, cellShop(shop));
  g.quad([x, 3.5, -2.6], [x2, 3.5, -2.6], [x2, 3.5, 0], [x, 3.5, 0], 0x9a948a);
  g.box(x + .25, 1.8, -.25, .5, 3.4, .5, wallc); g.box(x2 - .25, 1.8, -.25, .5, 3.4, .5, wallc);
  const s = R() * 16 | 0; g.box(x + w / 2, 3.95, .1, w - .3, 1.15, .28, 0x55504a); g.quad([x + .2, 3.42, .26], [x2 - .2, 3.42, .26], [x2 - .2, 4.48, .26], [x + .2, 4.48, .26], 0xffffff, cellSign(s));
  for (let f = 0; f < fl; f++) { const y = h0 + f * fh, u = cellUp(st + 8 * (R() * 6 | 0)); g.quad([x, y, 0], [x2, y, 0], [x2, y + fh, 0], [x, y + fh, 0], tint, u);
    if (R() < .45) { const ax = x + rr(.8, w - .8); g.box(ax, y + .55, .25, .85, .6, .5, 0xd7d6d0); g.box(ax, y + .55, .51, .5, .42, .04, 0x4a4a4a); }
    if (R() < .18) { g.box(x + w / 2, y + .1, .5, w - .4, .16, 1, wallc); g.box(x + w / 2, y + .62, .98, w - .4, .9, .07, rp([0x8a9aa0, 0xd8d2c4, 0x5f8a78])); }
    if (R() < .16) g.quad([x + .6, y + 2.5, 1], [x2 - .6, y + 2.5, 1], [x2 - .6, y + 3, .05], [x + .6, y + 3, .05], rp([0x2f7f5c, 0xc2483a, 0x3a68a8])); }
  for (const [e, X, sg] of [[endL, x, -1], [endR, x2, 1]]) if (e) { for (let f = -1; f < fl; f++) { const y = f < 0 ? .16 : h0 + f * fh, y2 = f < 0 ? h0 : y + fh, u = f < 0 ? cellShop(R() < .5 ? 1 : 6) : cellUp(st + 8 * (R() * 6 | 0)); sg > 0 ? g.quad([X, y, 0], [X, y, -D], [X, y2, -D], [X, y2, 0], tint, u) : g.quad([X, y, -D], [X, y, 0], [X, y2, 0], [X, y2, -D], tint, u); } }
    else { const y = 3.5, c = 0xa39c90; sg > 0 ? g.quad([X, y, 0], [X, y, -D], [X, top, -D], [X, top, 0], c) : g.quad([X, y, -D], [X, y, 0], [X, top, 0], [X, top, -D], c); }
  g.quad([x2, .16, -D], [x, .16, -D], [x, top, -D], [x2, top, -D], 0x9a948a);
  g.quad([x, top, 0], [x2, top, 0], [x2, top, -D], [x, top, -D], 0x8d8a86); g.box(x + w / 2, top + .4, -.12, w, .8, .22, wallc);
  if (R() < .5) { const c = rp([0x3f8a66, 0x9a4a38, 0x4a7196, 0xb9b9b4]); g.box(x + w / 2, top + 1.3, -D / 2 - 1, w - 1, 2.6, D * .5, 0xc9c5ba); g.box(x + w / 2, top + 2.8, -D / 2 - 1, w - .4, .2, D * .56, c, [.09, 0, 0]); }
  else { const tx = x + rr(1.5, w - 1.5); g.cyl(tx, top + 1.9, -3, .85, .85, 1.9, 12, 0xdfe5e8); g.cyl(tx, top + 3, -3, .1, .85, .35, 12, 0xc8ced2); for (const [q, r] of [[-.6, -.6], [.6, .6], [-.6, .6], [.6, -.6]]) g.box(tx + q, top + .5, -3 + r, .1, 1, .1, 0x6a6a6a); }
  if (R() < .62) { const bx = x + rr(.4, w - .4), y = rr(4.9, 6), bh = rr(3, 4.2), u = cellBlade(R() * 31 | 0); g.box(bx, y + bh / 2, .85, .2, bh + .1, 1.1, 0x4c4844); g.quad([bx + .11, y, 1.36], [bx + .11, y, .34], [bx + .11, y + bh, .34], [bx + .11, y + bh, 1.36], 0xffffff, u); g.quad([bx - .11, y, .34], [bx - .11, y, 1.36], [bx - .11, y + bh, 1.36], [bx - .11, y + bh, .34], 0xffffff, u); }
}
function row(g, cx, cz, h, len, D, ends) { g.at(cx, 0, cz, h); let x = -len / 2; while (x < len / 2 - .1) { let w = rr(6, 8.6); if (len / 2 - x - w < 5.5) w = Math.min(9.5, len / 2 - x); if (len / 2 - x - w < 5.5 && len / 2 - x - w > .1) w = (len / 2 - x) / 2; lot(g, x, w, D, ends && x <= -len / 2 + .1, ends && x + w >= len / 2 - .1); x += w; } g.at(); }
function curvedRoof(g, cx, cy, cz, w, d, h, col, ridge) { // 廟頂：屋面內凹、屋角起翹
  const n = 10, m = 6, pt = (u, v, s) => { const X = u * w / 2, t = v, lift = Math.pow(Math.abs(u), 4) * .9 * (.35 + .65 * (1 - t)); return [cx + X * (1 + .06 * (1 - t)), cy + h * (t * .45 + t * t * .55) + lift, cz + s * d / 2 * (1 - t)]; };
  for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = pt(-1 + 2 * i / n, j / m, s), b = pt(-1 + 2 * (i + 1) / n, j / m, s), c = pt(-1 + 2 * (i + 1) / n, (j + 1) / m, s), e = pt(-1 + 2 * i / n, (j + 1) / m, s), q = i % 2 ? col : ridge; s > 0 ? g.quad(a, b, c, e, q) : g.quad(b, a, e, c, q); s > 0 ? g.quad(b, a, e, c, 0x6b2418) : g.quad(a, b, c, e, 0x6b2418); }
  for (let i = 0; i < n; i++) { const a = pt(-1 + (2 * i + 1) / n, 1, 1); g.box(a[0], a[1] + .15, cz, w / n + .1, .45, .5, 0xe0a72f); }
  for (const s of [-1, 1]) { g.box(cx + s * w * .47, cy + h + 1.35, cz, .3, 1.5, .3, 0x2a9a78, [0, 0, -s * .7]); g.ball(cx + s * w * .36, cy + h + .9, cz, .5, .35, .3, 0xd8452c); }
  g.ball(cx, cy + h + .9, cz, .45, .6, .45, 0xffc93c);
}
function temple(g, x, z) {
  g.at(x, 0, z, 0); g.box(0, .5, -3, 30, .9, 20, 0xb9aa98); for (let i = 0; i < 3; i++) g.box(0, .16 + i * .22, 8.4 - i * .5, 12, .3, 1.2, 0xcfc2b0);
  g.box(0, 3.6, -6, 24, 5.4, 11, 0xa82a20); g.box(0, 2.9, -.45, 5, 4, .2, 0x6a160f); for (const s of [-1, 1]) { g.box(s * 1.2, 2.9, -.3, .12, 3.6, .1, 0xe0a72f); g.box(s * 7, 3.2, -.4, 3.6, 3.2, .2, 0xe0a72f); g.box(s * 7, 3.2, -.3, 3.1, 2.7, .1, 0x2b6a5a); }
  for (const s of [-10, -5, 5, 10]) { g.cyl(s, 3.4, 3.4, .42, .46, 5, 10, 0xd8432c); g.cyl(s, 1.2, 3.4, .62, .7, .5, 10, 0x9a9288); }
  for (let i = -4; i <= 4; i++) if (i) g.ball(i * 2.6, 5.1, 4.2, .45, .55, .45, 0xff4a2a);
  curvedRoof(g, 0, 6, -1.5, 29, 17, 3.2, 0xe8792a, 0xc85a1c); g.box(0, 9.6, -3, 14, 2.4, 6, 0xa82a20); curvedRoof(g, 0, 10.6, -3, 18, 10, 2.8, 0xe8792a, 0xc85a1c);
  g.cyl(0, 1.6, 13, 1.2, .8, 1, 12, 0xc99a3a); g.cyl(0, .8, 13, .5, .9, .9, 8, 0x8a6a2a);
  for (const s of [-1, 1]) { g.box(s * 8, 2.6, 23, .8, 5, .8, 0xc23a2a); } g.box(0, 5.4, 23, 18, 1, .9, 0xc23a2a); curvedRoof(g, 0, 5.9, 23, 20, 3.4, 1.3, 0xe8792a, 0xc85a1c); g.at();
  g.at(x, 0, z + 23.5, 0); g.quad([-4, 4.95, 0], [4, 4.95, 0], [4, 5.85, 0], [-4, 5.85, 0], 0xffe9a0); g.at();
}
export const props = []; const propCell = new Map(); export const moving = new Set();
const kinds = {}; export const lamps = [];
const spec = { scooter: { r: .75, m: .35, y: 0 }, cone: { r: .35, m: .05 }, bin: { r: .45, m: .12 }, lamp: { r: .28, m: .5 }, tree: { r: .4, m: .9 }, stand: { r: .5, m: .1 } };
function prop(k, x, z, h = 0, col = 0xffffff, y = null) { const p = { k, x, z, h, y: y ?? groundY(x, z), rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0, col, r: spec[k].r, m: spec[k].m, s: k === 'tree' ? rr(.8, 1.2) : 1 }; p.y0 = p.y; props.push(p); const c = key(Math.floor(x / 12), Math.floor(z / 12)); if (!propCell.has(c)) propCell.set(c, []); propCell.get(c).push(p); }
export function propsNear(x, z, f) { const a = Math.floor(x / 12), b = Math.floor(z / 12); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const p of propCell.get(key(i, j)) || []) if (!p.hit) f(p); }
export function scooterGeo(rider = false) { const g = new Geo(); // 車殼白色，用 instance 顏色染
  g.box(0, .32, .02, .3, .1, .6, 0x3a3a3e); g.box(0, .58, -.42, .32, .38, .75, 0xffffff); g.box(0, .82, -.35, .3, .12, .78, 0x27272b); g.box(0, .62, .42, .4, .62, .1, 0xffffff, [-.25, 0, 0]); g.box(0, .98, .5, .3, .2, .2, 0xffffff); g.box(0, 1.06, .44, .66, .05, .05, 0x222226); g.box(0, .97, .61, .16, .1, .04, 0xfff4c8); g.box(0, .66, -.81, .22, .1, .05, 0xd03028); g.box(0, .45, -.83, .2, .16, .02, 0xeeeeee);
  for (const s of [-1, 1]) { g.box(s * .36, 1.24, .42, .04, .2, .04, 0x2a2a2e); g.box(s * .38, 1.34, .41, .14, .1, .03, 0x59666e); } for (const z of [-.55, .66]) g.cyl(0, .25, z, .25, .25, .12, 10, 0x1c1c1f, [0, 0, Math.PI / 2]); g.box(0, .45, .62, .08, .5, .08, 0x8a8a90, [-.25, 0, 0]); return g.build(); }

export function build(scene) {
  const bmat = (() => { const [m, e] = atlas(); return new T.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: .95, vertexColors: true, roughness: .82, envMapIntensity: .45 }); })();
  const shadowed = (m, c = true) => { m.castShadow = c; m.receiveShadow = true; scene.add(m); m.matrixAutoUpdate = false; m.updateMatrix(); return m; };
  // 路面
  const seg = new Geo(), crs = new Geo(), pv = new Geo();
  const flat = (g, w, l) => g.quad([w / 2, 0, -l / 2], [-w / 2, 0, -l / 2], [-w / 2, 0, l / 2], [w / 2, 0, l / 2], 0xffffff, [0, 0, 1, 1]);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { crs.at(i * P, 0, j * P); flat(crs, W, W); if (j < N) { seg.at(i * P, 0, (j + .5) * P); flat(seg, W, L); } if (i < N) { seg.at((i + .5) * P, 0, j * P, Math.PI / 2); flat(seg, W, L); } }
  const rough = { roughness: .93, envMapIntensity: .3 };
  shadowed(new T.Mesh(seg.build(), new T.MeshStandardMaterial({ map: roadTex(), ...rough })), false); shadowed(new T.Mesh(crs.build(), new T.MeshStandardMaterial({ map: crossTex(), ...rough })), false);
  const slab = (x, z, w, l) => { pv.at(x, 0, z); pv.quad([-w / 2, .16, l / 2], [w / 2, .16, l / 2], [w / 2, .16, -l / 2], [-w / 2, .16, -l / 2], 0xffffff, [0, 0, w / 3, l / 3]); const c = 0xc9c4ba, a = w / 2, b = l / 2; pv.quad([-a, 0, b], [a, 0, b], [a, .16, b], [-a, .16, b], c); pv.quad([a, 0, -b], [-a, 0, -b], [-a, .16, -b], [a, .16, -b], c); pv.quad([a, 0, b], [a, 0, -b], [a, .16, -b], [a, .16, b], c); pv.quad([-a, 0, -b], [-a, 0, b], [-a, .16, b], [-a, .16, -b], c); };
  const special = { [key(2, 3)]: 'temple', [key(1, 1)]: 'park', [key(4, 4)]: 'park', [key(4, 1)]: 'park' };
  const S = L - 2 * SW, D = 12, grass = new Geo();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const cx = (i + .5) * P, cz = (j + .5) * P, k = key(i, j), sp = special[k]; slab(cx, cz, L, L); const g = new Geo(WU, WV);
    if (!sp) { for (const [h, len, ends] of [[0, S, true], [Math.PI, S, true], [Math.PI / 2, S - 2 * D, false], [-Math.PI / 2, S - 2 * D, false]]) row(g, cx + Math.sin(h) * S / 2, cz + Math.cos(h) * S / 2, h, len, D, ends); solid(cx, cz, S / 2, S / 2, k); }
    else { if (sp === 'temple') { temple(g, cx, cz + 1); solid(cx, cz - 2, 15, 10, k); solids.at(-1).height = 12; }
      else { grass.at(cx, .17, cz); grass.quad([-24, 0, 24], [24, 0, 24], [24, 0, -24], [-24, 0, -24], 0x6d8f4a); grass.quad([-24, .01, 2], [24, .01, 2], [24, .01, -2], [-24, .01, -2], 0xc9b99a); grass.quad([-2, .015, 24], [2, .015, 24], [2, .015, -24], [-2, .015, -24], 0xc9b99a); g.at(cx, .16, cz); g.cyl(0, .4, 0, 3.4, 3.6, .8, 20, 0xb9b2a6); g.cyl(0, .82, 0, 3, 3, .06, 20, 0x4e9fb8); g.cyl(0, 1.3, 0, .3, .5, 1.6, 8, 0xb9b2a6); for (const s of [-1, 1]) { g.box(s * 9, .55, 3, 2.4, .12, .6, 0x9a6a3e); g.box(s * 9, .9, 3.3, 2.4, .5, .1, 0x9a6a3e); } g.at(); solid(cx, cz, 3.2, 3.2, k); solids.at(-1).height = 1.5; }
      for (let q = 0; q < (sp === 'park' ? 26 : 8); q++) { const a = rr(-23, 23), b = sp === 'park' ? rr(-23, 23) : rr(12, 22) * (R() < .5 ? -1 : 1); if (Math.abs(a) > 4 && Math.abs(b) > 4) prop('tree', cx + a, cz + b, rr(0, 6), rp([0xffffff, 0xe8ffd0, 0xd8f0c8])); } }
    if (g.p.length) shadowed(new T.Mesh(g.build(), bmat));
    // 人行道雜物
    for (let s = 0; s < 4; s++) { const h = s * Math.PI / 2, o = L / 2 - .9, at = (a, b) => [cx + Math.sin(h) * b + Math.cos(h) * a, cz + Math.cos(h) * b - Math.sin(h) * a];
      for (const a of [-21, 0, 21]) prop('lamp', ...at(a, o + .3), h); let a = -18; while (a < 18) { const t = R(); if (t < .55 && !sp) { const n = rr(3, 8) | 0; for (let q = 0; q < n && a < 18.5; q++, a += .82) if (Math.abs(a) > .6) prop('scooter', ...at(a, o - .5), h + rr(-.1, .1), rp([0xd8d8dc, 0x2b2b30, 0xc23a30, 0x2f6fb5, 0xe8b730, 0x7ac0b5, 0xf2f2f2])); a += 2; } else if (t < .72) { prop('tree', ...at(a, o - .1), rr(0, 6)); a += 5; } else if (t < .82) { prop('bin', ...at(a, o)); a += 2; } else if (t < .92) { prop('stand', ...at(a, o - 1.6), h, rp([0xffffff, 0xffe08a])); a += 3; } else { prop('cone', ...at(a, o + 2)); prop('cone', ...at(a + 1.4, o + 2)); a += 5; } } }
  }
  // 外圈
  for (let s = 0; s < 4; s++) { const h = s * Math.PI / 2, c = SIZE / 2, o = c + W / 2 + SW, x = c - Math.sin(h) * o, z = c - Math.cos(h) * o, len = SIZE + W + 2 * SW + 2 * D; for (let q = 0; q < 6; q++) { const g = new Geo(WU, WV), l = len / 6, a = -len / 2 + (q + .5) * l; row(g, x + Math.cos(h) * a, z - Math.sin(h) * a, h, l, D, false); shadowed(new T.Mesh(g.build(), bmat)); }
    const v = s % 2; slab(c - Math.sin(h) * (o - SW / 2), c - Math.cos(h) * (o - SW / 2), v ? SW : len, v ? len : SW); solid(c - Math.sin(h) * (o + 10), c - Math.cos(h) * (o + 10), v ? 10 : len / 2, v ? len / 2 : 10); }
  const pm = new T.MeshStandardMaterial({ map: paveTex(), vertexColors: true, ...rough }); shadowed(new T.Mesh(pv.build(), pm), false);
  const vm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 }); shadowed(new T.Mesh(grass.build(), vm), false);
  // 號誌
  const tl = new Geo(), heads = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let d = 0; d < 4; d++) { const pi = i - DIR[d][0], pj = j - DIR[d][1]; if (pi < 0 || pj < 0 || pi > N || pj > N) continue; const [dx, dz] = DIR[d], [rx, rz] = RIGHT[d], X = i * P + dx * 8.4 + rx * 8.4, Z = j * P + dz * 8.4 + rz * 8.4; tl.at(X, 0, Z, d * Math.PI / 2); tl.cyl(0, 3.1, 0, .11, .14, 6.2, 6, 0x4d5a58); tl.box(2.7, 6, 0, 5.4, .13, .13, 0x4d5a58); tl.box(4.3, 5.65, 0, 1.7, .56, .3, 0x23282a); heads.push([X, Z, d, i, j]); }
  shadowed(new T.Mesh(tl.build(), vm));
  const lg = new T.SphereGeometry(.21, 8, 6), li = new T.InstancedMesh(lg, new T.MeshBasicMaterial({ toneMapped: false }), heads.length * 3), m4 = new T.Matrix4(); li.frustumCulled = false;
  heads.forEach(([x, z, d], q) => { const h = d * Math.PI / 2; for (let k = 0; k < 3; k++) { const a = 4.3 + (1 - k) * .52, b = -.16; m4.makeTranslation(x + Math.cos(h) * a + Math.sin(h) * b, 5.65, z - Math.sin(h) * a + Math.cos(h) * b); li.setMatrixAt(q * 3 + k, m4); } }); scene.add(li);
  const on = [new T.Color(0xff3020), new T.Color(0xffb020), new T.Color(0x35ff9a)], off = [new T.Color(0x3a1210), new T.Color(0x3a2a10), new T.Color(0x0f3323)]; let last = -1;
  const lights = t => { const q = t * 2 | 0; if (q === last) return; last = q; heads.forEach(([, , d, i, j], n) => { const s = signal(i, j, d, t); for (let k = 0; k < 3; k++) li.setColorAt(n * 3 + k, k === s ? on[k] : off[k]); }); li.instanceColor.needsUpdate = true; };
  // 雜物 instancing
  const G = { scooter: scooterGeo(), cone: new Geo().cyl(0, .35, 0, .05, .2, .7, 8, 0xe8561c).cyl(0, .4, 0, .11, .15, .16, 8, 0xf4f4f0).box(0, .03, 0, .46, .06, .46, 0xe8561c).build(), bin: new Geo().cyl(0, .45, 0, .32, .28, .9, 8, 0x3f7a58).cyl(0, .93, 0, .34, .34, .08, 8, 0x2a5a3e).build(),
    stand: new Geo().box(0, .55, .12, .62, 1.05, .05, 0xffffff, [-.18, 0, 0]).box(0, .55, -.12, .62, 1.05, .05, 0xffffff, [.18, 0, 0]).box(0, .75, .18, .46, .16, .03, 0xc8201f, [-.18, 0, 0]).box(0, .45, .24, .4, .1, .03, 0x1660b8, [-.18, 0, 0]).build(),
    lamp: new Geo().cyl(0, 3.4, 0, .07, .12, 6.8, 6, 0x59655f).box(0, 6.8, .9, .1, .1, 1.9, 0x59655f).box(0, 6.72, 1.8, .34, .12, .7, 0xfff0c0).build(),
    tree: (() => { const g = new Geo(); g.cyl(0, 1.3, 0, .13, .22, 2.6, 6, 0x6b4a34); for (const [x, y, z, r, c] of [[0, 3.5, 0, 1.35, 0x5f8a3c], [.8, 3, .4, .95, 0x4f7a36], [-.7, 3.1, -.5, 1, 0x6f9a44], [.1, 4.4, -.2, .9, 0x7aa64c]]) g.add(new T.IcosahedronGeometry(r, 1), x, y, z, c); return g.build(); })() };
  for (const k in G) { const l = props.filter(p => p.k === k), im = new T.InstancedMesh(G[k], vm, l.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.setColorAt(0, new T.Color(1, 1, 1)); l.forEach(p => { p.i = -1; p.c3 = new T.Color(p.col); }); scene.add(im); kinds[k] = im; im.list = l; }
  // 遠景：地面、山、地標高樓
  const far = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshStandardMaterial({ color: 0x7c7672, roughness: 1 })); far.rotation.x = -Math.PI / 2; far.position.set(SIZE / 2, -.4, SIZE / 2); scene.add(far);
  const mg = new Geo(); for (let q = 0; q < 70; q++) { const a = q / 70 * 6.283, d = rr(560, 720), h = rr(50, 135); mg.at(SIZE / 2 + Math.cos(a) * d, 0, SIZE / 2 + Math.sin(a) * d).cyl(0, h / 2 - 6, 0, 0, rr(90, 150), h, 7, q % 2 ? 0x8a6f8d : 0x9a7a92); }
  mg.at(SIZE / 2 + 60, 0, SIZE + 330); for (let q = 0; q < 8; q++) mg.cyl(0, 40 + q * 17, 0, 15, 11.5, 17, 4, 0x6f7f96, [0, Math.PI / 4, 0]); mg.cyl(0, 16, 0, 17, 22, 34, 4, 0x6f7f96, [0, Math.PI / 4, 0]); mg.cyl(0, 192, 0, .6, 3, 44, 6, 0x6f7f96);
  const sil = new T.Mesh(mg.build(), new T.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(sil);
  return { lights };
}
/* 只畫附近的雜物，鏡頭移動一段距離才重排 */
let cx0 = 1e9, cz0 = 1e9; export function cullProps(x, z, r) { if (Math.hypot(x - cx0, z - cz0) < 9) return; cx0 = x; cz0 = z; for (const k in kinds) { const im = kinds[k]; let n = 0; for (const p of im.list) if (Math.hypot(p.x - x, p.z - z) < r) { p.i = n; im.setColorAt(n++, p.c3); put(p, im); } else p.i = -1; im.count = n; im.instanceColor.needsUpdate = true; } }
const q4 = new T.Matrix4(), qe = new T.Euler(), qq = new T.Quaternion(), qp = new T.Vector3(), qs = new T.Vector3();
function put(p, im) { if (p.i < 0) return; q4.compose(qp.set(p.x, p.y, p.z), qq.setFromEuler(qe.set(p.rx, p.h, p.rz, 'YXZ')), qs.setScalar(p.s)); im.setMatrixAt(p.i, q4); im.instanceMatrix.needsUpdate = true; }
export function knock(p, vx, vz) { p.hit = true; p.vx = vx * 1.05 + (Math.random() - .5) * 3; p.vz = vz * 1.05 + (Math.random() - .5) * 3; const s = Math.hypot(vx, vz); p.vy = 1.5 + s * .22 * (1 - p.m * .6); p.wx = (Math.random() - .3) * s * .7; p.wz = (Math.random() - .5) * s * .7; moving.add(p); }
export function stepProps(dt) { for (const p of moving) { p.vy -= 18 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.rx += p.wx * dt; p.rz += p.wz * dt; const g = groundY(p.x, p.z) + (p.k === 'scooter' ? .28 : .15); if (p.y < g) { p.y = g; if (Math.abs(p.vy) < 1.6 && Math.hypot(p.vx, p.vz) < .8) { p.rz = Math.PI / 2 * (p.rz < 0 ? -1 : 1); p.rx = 0; moving.delete(p); } p.vy = Math.abs(p.vy) * .35; p.vx *= .6; p.vz *= .6; p.wx *= .5; p.wz *= .5; } const s = blocked(p.x, p.z); if (s && s.height > 3) { p.vx *= -.4; p.vz *= -.4; p.x += p.vx * dt * 3; p.z += p.vz * dt * 3; } put(p, kinds[p.k]); } }
/* 號誌：0 紅 1 黃 2 綠 */
export function signal(i, j, d, t) { const q = (t + (i * 7 + j * 11) % 22) % 22, ns = d % 2 === 0; if (ns) return q < 8.5 ? 2 : q < 10.5 ? 1 : 0; return q >= 11 && q < 19.5 ? 2 : q >= 19.5 && q < 21.5 ? 1 : 0; }
export function mapCanvas() { const s = 2, [cv, c] = canvas((SIZE + 60) * s, (SIZE + 60) * s); c.scale(s, s); c.translate(30, 30); c.fillStyle = '#26323a'; c.fillRect(-30, -30, SIZE + 60, SIZE + 60); c.fillStyle = '#e4dfd0'; for (let i = 0; i <= N; i++) { c.fillRect(i * P - W / 2, -W / 2, W, SIZE + W); c.fillRect(-W / 2, i * P - W / 2, SIZE + W, W); } for (const s of solids) if (s.height < 13) { c.fillStyle = s.height > 3 ? '#d8452c' : '#5f9a50'; c.fillRect(s.x - 22, s.z - 22, 44, 44); } return cv; }
