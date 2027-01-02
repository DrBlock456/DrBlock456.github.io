// 支線「穿白袍的人」：政變那夜，是誰從裡面打開城門？四個從王城逃出來的人，三件證物，自己判斷
// S.robe：m 問過誰 c 找到的證物 s 0 還在查 1 指對了 2 指錯了，真正的人躲起來 3 跪下了 4 結束 w 指錯的人 e 1 殺 2 放 p 他跪在哪裡 q 躲了多久 h 聽過消息
import * as T from './three.js?v=ea5849b7';
import { scene, W, TX, lam, gm, floorY, blocked, DYN } from './world.js?v=ea5849b7';
import { G, S, angd, damp } from './state.js?v=ea5849b7';
import { olMesh, Foe } from './foes.js?v=ea5849b7';
import { decal, cv, dm } from './old.js?v=ea5849b7';
import { Wild, Twin, ss } from './wild.js?v=ea5849b7';
import { ringRise, ringGain } from './trove.js?v=ea5849b7';
import * as F from './vfx.js?v=ea5849b7';
import { P } from './hero.js?v=ea5849b7';
import { sfx } from './audio.js?v=ea5849b7';
import { D } from './dungeon.js?v=ea5849b7';
const { R } = F, { sin, cos, atan2, hypot, min, max, abs, PI } = Math, V = T.Vector3, SQ = 1.9, N = 6, GR = [0.62, 0.92, 0.36];
const CAMP = [-96, -291], CLUE = [[-180, -449], [-75, -446], [138, -483]];
let A, root, men = [], spots = [], boss = null, knee = null, talking = 0, t = 0, key = '', wait = 0;
const Z = () => (S.robe ||= {}), st = () => Z().s || 0, clues = () => (Z().c ||= []), bit = i => (Z().m || 0) & 1 << i;
const open = () => S.stage >= 9 && !!W.pal && !!W.north;
// 站在哪一格很重要：(i + j) 是奇數的格子是黑的
const WHO = [
  { n: '守門官', m: 'rook', s: 0.0165, i: 1, j: 1, r: 0.8, dk: 1 }, { n: '馬廄官', m: 'knightB', s: 0.0158, i: 4, j: 1, r: 0.62 },
  { n: '抄經官', m: 'bishopB', s: 0.0145, i: 1, j: 4, r: 0.55 }, { n: '藥師', m: 'bishopB', s: 0.0141, i: 4, j: 4, r: 0.55 }
], BAD = 3;
const sqAt = (i, j) => [CAMP[0] + (i - (N - 1) / 2) * SQ, CAMP[1] + (j - (N - 1) / 2) * SQ];
const M = {}, mt = (k, c, s = 12, sp = 0x222222, o = {}) => M[k] ??= new T.MeshPhongMaterial({ color: c, specular: sp, shininess: s, ...o });
const add = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
// 舊石板棋盤；ash：爐灰踩出來的圓印
export function board(n, ash, sd = 5) { return cv(1024, 1024, g => { let s = sd; const r = () => (s = s * 16807 % 2147483647) / 2147483647, k = 1024 / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = i + j & 1, v = 0.82 + r() * 0.3; g.fillStyle = b ? `rgb(${66 * v | 0},${60 * v | 0},${54 * v | 0})` : `rgb(${150 * v | 0},${140 * v | 0},${116 * v | 0})`; g.fillRect(i * k + 2, j * k + 2, k - 4, k - 4); for (let q = 0; q < 90; q++) { g.fillStyle = `rgba(${b ? '150,140,120' : '60,50,36'},${(r() * 0.14).toFixed(2)})`; g.beginPath(); g.arc(i * k + r() * k, j * k + r() * k, 1 + r() * 7, 0, 7); g.fill(); } }
  for (let q = 0; q < n * 3; q++) { g.strokeStyle = 'rgba(30,24,18,.5)'; g.lineWidth = 1 + r() * 2; let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let e = 0; e < 5; e++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
  if (ash) for (let i = 0; i < n; i++) { const x = (i + 0.5) * k + (r() - 0.5) * 14, y = (i + 0.5) * k + (r() - 0.5) * 14; g.strokeStyle = 'rgba(38,36,34,.72)'; g.lineWidth = 15; g.beginPath(); g.arc(x, y, k * 0.27, 0, 7); g.stroke(); for (let q = 0; q < 240; q++) { const a = r() * 6.3, d = k * (0.05 + r() * 0.31); g.fillStyle = `rgba(34,32,30,${(r() * 0.4).toFixed(2)})`; g.beginPath(); g.arc(x + cos(a) * d, y + sin(a) * d, 1 + r() * 5, 0, 7); g.fill(); } }
  for (let q = 0; q < 420; q++) { const e = r() * n | 0, u = r() * 1024, d = e * k + (r() - 0.5) * 26, h = r() < 0.5; g.fillStyle = `rgba(${58 + r() * 26 | 0},${70 + r() * 26 | 0},${34 + r() * 14 | 0},${(0.12 + r() * 0.3).toFixed(2)})`; g.beginPath(); g.arc(h ? d : u, h ? u : d, 2 + r() * 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; const rag = (x, y, z) => { g.beginPath(); for (let a = 0; a < 9; a++) { const w = z * (0.6 + r() * 0.6), b = a * 0.698; g.lineTo(x + cos(b) * w, y + sin(b) * w); } g.fill(); };
  for (let q = 0; q < n * 34; q++) { const e = q & 3, u = r() * 1024, d = Math.pow(r(), 2.2) * k * 0.42; rag(e < 2 ? u : e === 2 ? d - 12 : 1036 - d, e < 2 ? (e ? d - 12 : 1036 - d) : u, 10 + r() * 26); }
  for (const [x, y] of [[0, 0], [1024, 0], [0, 1024], [1024, 1024]]) if (!ash || x !== y) for (let q = 0; q < 14; q++) rag(x + (r() - 0.5) * k * 1.1, y + (r() - 0.5) * k * 1.1, 14 + r() * 34); for (let q = 0; q < 26; q++) rag(r() * 1024, (r() * (n + 1) | 0) * k, 3 + r() * 8); }); }
function person(k) { const w = WHO[k], g = new T.Group(); let m = lam(w.m); if (w.dk) m = new T.MeshLambertMaterial({ map: m.map, color: new T.Color(0.11, 0.09, 0.095) }); const b = new T.Mesh(gm(w.m), m); b.castShadow = b.receiveShadow = true; g.add(b, olMesh(w.m, 0.8)); if (k > 1) g.add(robe(k === 2 ? 0x5a3f28 : 0x4e5250, k === 2 ? 0x3a2a1a : 0x32342f, 'p' + k)); g.scale.setScalar(w.s); return g; }
// 袍子：長袍加一層短披肩，布邊鑲線，前面敞開。單位跟著棋子的模型
function robe(col = 0xa49c8a, trim = 0x8e6c2c, k = '') {
  const c = mt('robe' + k, col, 6, 0x14120e, { side: T.DoubleSide }), au = mt('trim' + k, trim, 40, 0x997744, { side: T.DoubleSide }), g = new T.Group(), GAP = 1.5; g.L = [];
  const cloth = (L, f, sd, seg, m) => { const e = new T.LatheGeometry(new T.SplineCurve(L.map(q => new T.Vector2(...q))).getPoints(seg), 150, GAP / 2, PI * 2 - GAP), p = e.attributes.position, y1 = L[0][1], y0 = L.at(-1)[1]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(x, z), h = (y1 - y) / (y1 - y0), w = sin(a * 11 + sd + sin(a * 3 + sd) * 1.6), d = 1 + f * (m === au ? 1 : Math.sqrt(max(0, h))) * (Math.sign(w) * Math.pow(abs(w), 0.7) + 0.45 * sin(a * 23 + sd * 2 + (m === au ? 2 : h * 2))); const R0 = hypot(x, z) * d, sf = max(0, 1 - Math.pow((a - 1.19) / 0.42, 4)), dd = d * (y > 14 && R0 > 22 ? 1 - sf * (1 - 22 / R0) : 1); p.setXYZ(i, x * dd, y + (m === au ? 1 : h * h) * sin(a * 11 + sd) * 1.2, z * dd); } e.computeVertexNormals(); add(g, e, m, 0, 0, 0); g.L.push([e, p.array.slice()]); };
  const A1 = [[18, 80], [21.5, 74], [22.5, 62], [23.5, 46], [26.5, 28], [32.5, 11], [35.5, 3.5]], A2 = [[15.6, 86], [18.5, 83], [23, 77], [25.8, 68], [27, 59]]; cloth(A1, 0.09, 0, 26, c); cloth([[35.1, 6.6], [35.7, 5], [36.2, 3]], 0.09, 0, 3, au); cloth(A2, 0.055, 2, 16, c); cloth([[27, 61], [27.3, 59.6], [27.6, 58]], 0.055, 2, 3, au);
  add(g, new T.TorusGeometry(15.6, 1.9, 10, 60, PI * 2 - GAP).rotateZ(PI / 2 + GAP / 2).rotateX(PI / 2), au, 0, 86, 0); for (const q of [-1, 1]) add(g, new T.SphereGeometry(2.4, 16, 12), au, q * sin(GAP / 2) * 15.9, 85.7, cos(GAP / 2) * 15.9); return g;
}
// ---- 藥師：斜著滑行、掃杖、丟藥瓶。打到最後會跪下，由你決定 ----
class Doc extends Twin {
  deck(b, s) { this.cl = robe(); this.cl.scale.setScalar(s); b.add(this.cl); this.halo = new T.Object3D(); this.halo.position.set(0, 122 * s, 0); b.add(this.halo); }
  limb(dt) { const q = this.cl; if (!q) return; const v = min(1, (this.fast ? 1 : 0) + this.v / 9); q.k = damp(q.k || 0, v, 6, dt || 0.016); for (const [e, o] of q.L) { const p = e.attributes.position; for (let i = 0; i < p.count; i++) { const x = o[i * 3], y = o[i * 3 + 1], z = o[i * 3 + 2], d = max(0, 1 - y / 82), w = 1 + sin(W.t * 4 + atan2(x, z) * 3 - y * 0.05) * d * 0.04; p.setXYZ(i, x * w, y + (z < 0 ? q.k * d * d * 9 : 0), z * w - q.k * d * d * 26); } p.needsUpdate = true; } }
  start() { Wild.prototype.start.call(this); }
  reset() { super.reset(); gone(); }
  next() { const p2 = this.ph > 1; this.mad = p2 ? 1 : 0; let L = this.d < 5 ? ['sweep', 'flee', 'sweep', 'slide'] : this.d < 13 ? ['slide', 'flask', 'slide'] : ['flask', 'slide']; let a = L[Math.floor(R(L.length))]; if (a === this.last) a = L.find(q => q !== a) || a; this.last = a; if (a === 'slide') this.left = p2 ? 4 : 3; this.go(a, 9); }
  act(u, dt) {
    if (this.st === 'orbs') { this.go('flask', 9); return; } if (this.st !== 'flask') return super.act(u, dt);
    this.tr = 5; const a = 0.5, n = this.ph > 1 ? 4 : 3, g = 0.34; if (u > a + this.c * g && this.c < n) { const i = this.c++, q = G.p, k = i === 0 ? 0 : 0.9; this.flask(q.x + (q.mvx || 0) * 0.5 * k + R(-1, 1) * i, q.z + (q.mvz || 0) * 0.5 * k + R(-1, 1) * i); } if (u > a + n * g + 0.45) this.hold(R(0.9, 1.4)); const w = (u - a) / g % 1; return { lean: u < a ? -0.2 * ss(0, a, u) : this.c < n ? 0.16 - 0.34 * w : 0.04 };
  }
  flask(x, z) {
    const o = this.at(26 * this.s, 84 * this.s, 22 * this.s), y1 = floorY(x, z), m = new T.Group(); add(m, new T.SphereGeometry(0.2, 16, 12), mt('gls', 0x9bd65a, 90, 0xffffff, { transparent: true, opacity: 0.85, emissive: 0x2a4a10 }), 0, 0, 0); add(m, new T.CylinderGeometry(0.06, 0.07, 0.2, 10), M.gls, 0, 0.24, 0); add(m, new T.CylinderGeometry(0.075, 0.065, 0.1, 10), mt('cork', 0x7a5632), 0, 0.36, 0); scene.add(m); let k = 0; sfx('slash', this.x, this.z);
    this.shot((dt, end) => { if (end) { m.removeFromParent(); return false; } k += dt / 0.85; const w = min(1, k); m.position.set(o.x + (x - o.x) * w, o.y + (y1 + 0.2 - o.y) * w + sin(w * PI) * 4.2, o.z + (z - o.z) * w); m.rotation.set(k * 9, k * 4, 0); if (w < 1) return true; m.removeFromParent(); sfx('shatter', x, z); F.spark(x, y1 + 0.3, z, 14, GR, 6); F.puff(x, y1 + 0.2, z, 12, { s: 1.3, v: 3, c: [0.46, 0.60, 0.26], a: 0.55 }); if (hypot(P.x - x, P.z - z) < 1.8 && P.y - y1 < 1.6) this.hitP(10, 0, 0); this.mist(x, y1, z); return false; });
  }
  mist(x, y, z) { let k = 0, h = 0.35; this.shot((dt, end) => { if (end) return false; k += dt; h -= dt; if (Math.random() < dt * 16) { const a = R(6.28), r = R(0, 2.1); F.puff(x + cos(a) * r, y + 0.15, z + sin(a) * r, 1, { s: 1.1, v: 0.4, c: [0.42, 0.56, 0.24], a: 0.4 }); } if (h <= 0 && hypot(P.x - x, P.z - z) < 2.1 && P.y - y < 1.2) { h = 0.6; this.hitP(4, 0, 0); } return k < 4; }); }
  hurt(d, o = {}) { if (this.hp - d <= 0 && this.on && !this.dead) { F.tally(this, max(0, this.hp - 1), o.crit); this.hp = 1; return yieldNow(this); } super.hurt(d, o); }
  drop() { super.drop(); }
}
const DOC = () => ({ n: '藥師', m: 'bishopB', h: 4.4, r: 1.1, hp: 2300, v: 5, ar: 34, cam: 10, see: 0.01, far: 0, c: [1, 1, 1], gl: GR, dc: [0.6, 0.6, 0.45], sp: [[0.8, 1.15], [2.1, 0.95], [3.5, 0.95, 1.5]], g: 2600 });
function fight(x, z, a, two) { gone(); boss = new Doc('robe', { ...DOC(), x, z, a }); boss.two = two; G.en.push(boss); boss.y = floorY(x, z); boss.pose(0); boss.g.visible = true; boss.start(); if (two) for (const s of [-1, 1]) { const X = x + cos(a) * 3 * s, Z_ = z - sin(a) * 3 * s; if (!blocked(X, Z_, 1) && floorY(X, Z_) > 0.8) { const e = new Foe('guard', X, Z_); e.st = 'chase'; e.gd = 1; (boss.gs ||= []).push(e); G.en.push(e); } } }
function gone() { const b = boss; if (!b) return; boss = null; b.g.removeFromParent(); b.dead = true; b.run++; for (const e of b.gs || []) if (!e.dead) e.gone(); G.en = G.en.filter(e => e !== b && !e.dead); if (st() === 2) Z().q = 0; if (G.boss === b) G.boss = null; key = ''; }
// 跪下來，不再還手
function yieldNow(b) { const z = Z(); z.s = 3; const sp = A.freeSpot(b.x, b.z, 2.6) || [b.x, b.z]; z.p = [sp[0] ?? sp.x, sp[1] ?? sp.z]; b.on = false; b.dead = true; b.run++; b.wipe?.(); G.boss = null; for (const e of b.gs || []) if (!e.dead) e.gone(); boss = null; b.g.removeFromParent(); G.en = G.en.filter(e => e !== b && !e.dead); G.slowmo(0.2, 0.8); G.shake = 0.6; sfx('win'); F.puff(b.x, b.y + 0.6, b.z, 16, { s: 1.4, v: 4 }); S.gold += 2600; G.toast('藥師跪了下來　金幣 +2600'); kneel(b.yaw); A.store(); }
function kneel(yaw = 0) { knee?.g.removeFromParent(); const [x, z] = Z().p || CAMP, g = new T.Group(), k = 4.4 / gm('bishopB').boundingBox.max.y, b = new T.Mesh(gm('bishopB'), lam('bishopB')); b.castShadow = true; g.add(b, olMesh('bishopB', 0.6)); const c = robe(); g.add(c); g.scale.setScalar(k); g.position.set(x, floorY(x, z) - 0.2, z); g.rotation.set(0.05, yaw, 0, 'YXZ'); scene.add(g); knee = { g, x, z, u: 0 }; }

// ---- 說過的話 ----
const FIRST = [
  ['我守那道門十九年，一次都沒有開錯過。', '那天夜裡我值班。天氣冷，有人送了一壺熱茶來，我喝了一碗，眼睛一閉，再睜開就是滿城的白棋。', '守門簿還壓在崗哨的木箱上，往王宮長廊的路上，西邊那一段。最後一頁我自己都不記得寫了什麼。'],
  ['茶是我端去的。廚房桌上擺著一壺，壓了張紙條，說是給守夜弟兄的。我就順手帶過去了。', '我沒多想。後來我回馬廄，整晚就我一個人，陪一匹要生的母馬。', '半夜從馬廄的窗戶看出去，有個穿白袍的往中庭的絞盤走。走得歪歪的，也不是歪……是斜的。'],
  ['在找穿白袍的人嗎？那件白袍，恐怕是我的。', '前一天晾在外面，晚上就不見了。領口繡著我的名字，您找到了就會知道。', '可是我那天夜裡在抄經室，沒有人能替我作證。', '我們做主教的，一出生就分好了，走哪一種格子，一輩子都不會變。我從來沒有踩過白格。這話說出來，也沒有人要信。'],
  ['陛下受驚了。能活著逃出來，是老天保佑。', '那天夜裡啊，馬廄有匹母馬難產，我在那裡陪了一整晚，天亮才出來。馬廄官可以替我作證。', '要說可疑……抄經官的白袍不是正好不見了嗎？我聽說月影小徑的西邊，有人埋過東西。']
], MORE = [
  ['我只想知道，那壺茶是誰放的。', '十九年。就那一次。'], ['我要是多問一句就好了。那壺茶是誰放的，我連看都沒看。', '那匹母馬後來生了。那天夜裡只有我陪著牠。'], ['我走黑格，走了一輩子。現在站的也是。', '您不信的話，低頭看看就知道了。'], ['證物這種東西，都是可以放上去的，陛下。', '我只是個配藥的。']
], AFTER = [
  ['十九年，那道門只開錯過一次。現在我知道，不是我開的。'], ['母馬生的那匹小黑馬，我替牠取名叫天亮。'], ['袍子洗過了，還是有藥味。我想就留著吧，提醒自己。']
], GONE = ['算了。我守了十九年，您一句話就夠了。', '……茶是我端的。所以我說什麼，您都不會信。', '我說過，這話說出來也沒有人要信。', ''];
async function talkTo(i) {
  if (talking) return; talking = 1; const z = Z(), w = WHO[i], say = L => A.talk(w.n, L);
  try {
    if (z.s === 1 && i === BAD) { await say(['還要再來一次嗎？陛下真是死心眼。']); if (G.mode === 'play' && P.hp > 0) duel(); return; }
    if (z.s === 2) return void await say(['您指了一個人，那個人走了。', '可是今天早上，藥師也不見了。他的藥箱空了，只留下一件換下來的灰衣服。……陛下，走路小心背後。']);
    if (z.s > 3) return void await say(AFTER[i]);
    await say(bit(i) ? MORE[i] : FIRST[i]); if (!bit(i)) { z.m = (z.m || 0) | 1 << i; A.store(); } if (G.mode !== 'play') return;
    if (clues().length > 2) A.panel(`<h3>${w.n}</h3><p style="text-align:center">三件證物都找到了。只能指認一次。</p><button data-a="y"><span>指認他就是打開城門的人</span></button><button data-a="c"><span>再看一次證物</span></button><button data-a="x" class="go">離開</button>`, a => { if (a === 'c') return review(i); if (a !== 'y') return A.closeP(); A.panel(`<h3>就是${w.n}？</h3><p>說出口就收不回來了。</p><button data-a="y" class="go">是他打開城門的</button><button data-a="n">再想一想</button>`, b => { A.closeP(); if (b === 'y') accuse(i); }); });
  } finally { talking = 0; }
}
const NOTE = [
  ['絞盤前的灰印', ['中庭的石板地上，一排圓圓的灰印子，斜斜地走到絞盤前面。是爐灰。', '每一步都踩在白格上。旁邊的黑格乾乾淨淨，一點灰都沒有。', '絞盤上的繩子是解開的，不是砍斷的。']],
  ['守門簿', ['最後一頁寫著：「亥時，馬廄官端茶來。茶很苦。」', '後面的字越寫越歪，最後一筆一直拖到紙的外面。', '書頁中間夾著一小片泡開過的葉子，聞起來有藥味。']],
  ['埋起來的白袍', ['白袍埋得很淺，像是急著要埋，又像是希望有人找到。', '領口繡著抄經官的名字。袖口沾著爐灰，袖子裡掉出幾片曬乾的葉子，有股苦味。', '抄經室裡不生火，也不曬葉子。']]
];
const review = i => A.panel(`<h3>證物</h3>${NOTE.map(([n, L]) => `<h4>${n}</h4><p>${L.join('')}</p>`).join('')}<button data-a="x" class="go">返回</button>`, () => { A.closeP(); talkTo(i); });
async function clue(i) { if (talking) return; talking = 1; try { const c = clues(), nw = !c.includes(i); if (nw) { c.push(i); sfx('quest'); } await A.talk(...NOTE[i]); if (nw && G.mode === 'play') G.toast(c.length > 2 ? '三件證物都找到了。回溪谷小路的營地，找出那個人' : `證物 ${c.length}／3`); A.store(); } finally { talking = 0; } }
async function accuse(i) {
  const z = Z(); talking = 1; try {
    if (i !== BAD) { await A.talk(WHO[i].n, i === 1 ? ['……我？', GONE[i]] : ['……您是這樣想的。', GONE[i]]); z.s = 2; z.w = i; z.q = 0; A.store(); G.toast(`${WHO[i].n}收拾東西，離開了營地`); leave(i); return; }
    await A.talk('藥師', ['……爐灰。我竟然忘了擦腳。', '十九年守門、三十年抄經，全都比不上一壺茶。您知道白棋給了我什麼嗎？一張有靠背的椅子。在黑王國，我站了一輩子。', '袍子我多做了一件。這一件，繡的是我自己的名字。']); z.s = 1; A.store(); if (P.hp > 0 && G.mode === 'play') duel();
  } finally { talking = 0; }
}
function leave(i) { const m = men[i]; F.puff(m.x, m.y + 0.6, m.z, 12, { s: 1.2 }); key = ''; }
function duel() { const m = men[BAD]; fight(m.x, m.z, atan2(P.x - m.x, P.z - m.z), 0); key = ''; F.puff(m.x, m.y + 1, m.z, 18, { s: 1.6, v: 4, c: [0.9, 0.88, 0.8] }); }
function judge() {
  if (st() !== 3 || talking) return; talking = 1; A.talk('藥師', Z().w === undefined ? ['……椅子坐起來，也沒有比較舒服。', '要殺就殺吧，陛下。那杯茶裡我只放了讓人睡著的東西。這句話，您信不信都可以。'] : ['您連指錯了人，都還能走到這裡。', '被您趕走的那一個，是無辜的。我一直等您來問我，您沒有。', '要殺就殺吧。']).then(() => { talking = 0; if (G.mode !== 'play') return; A.panel(`<h3>藥師跪在地上</h3><p style="text-align:center">兩種選擇都會得到白袍指環，效果不同。</p><button data-a="k"><span>殺了他<br><small>擊倒敵人後的 8 秒內，攻擊力提高 15%</small></span></button><button data-a="s"><span>讓他走<br><small>喝藥水的恢復量多 20%</small></span></button><button data-a="x" class="go">再想一下</button>`, a => { A.closeP(); if (a === 'k' || a === 's') end(a === 'k'); }); });
}
async function end(kill) {
  const z = Z(), { x, z: q, g } = knee, y = floorY(x, q); talking = 1; z.s = 4; z.e = kill ? 1 : 2; delete z.p; A.store();
  try {
    if (kill) { sfx('slash', x, q); F.shatter(x, y, q, 3.6, 70, [[0.16, 0.12, 0.10], [0.9, 0.88, 0.8], [0.7, 0.5, 0.2]], 1.5); F.puff(x, y + 1, q, 18, { s: 1.8, v: 4 }); sfx('shatter', x, q); g.removeFromParent(); knee = null; await slp(900); }
    else { await A.talk('藥師', ['……為什麼？', '我會往北走，走到沒有棋盤的地方。這個您留著，配藥的時候我都戴著它。']); F.puff(x, y + 1, q, 22, { s: 1.8, v: 3, c: [0.9, 0.88, 0.8] }); g.removeFromParent(); knee = null; await slp(700); }
    ringRise('robe', x, y + 0.6, q, scene); const had = S.rings.includes('robe'); await ringGain('robe'); if (had) G.toast('白袍指環的效果改變了');
  } finally { talking = 0; key = ''; A.store(); }
}
const slp = k => new Promise(r => setTimeout(r, k));
export async function elderRobe() { const z = Z(); if (!open() || z.h || st()) { if (st() === 4 && !z.h2) { z.h2 = 1; A.store(); return A.talk('黑主教', z.w === undefined ? ['是藥師啊……村裡一半的人都喝過他配的藥。', '那天夜裡的門，總算可以關上了。'] : ['是藥師啊。那麼，之前走掉的那一位……', '我派人去找過，沒有找到。有些話，說出口就收不回來了。']); } return; } z.h = 1; A.store(); return A.talk('黑主教', ['陛下，有件事一直壓在我心裡。政變那一夜，城門是從裡面打開的。開門的人穿著白袍，可是沒有人看清楚是誰。', '從王城逃出來的人，有四個還活著，現在住在溪谷小路旁邊的舊棋盤上。他們每個人說的都不太一樣。', '真相大概還留在王城裡。您進了城，替大家看一看吧。']); }

// ---- 佈置 ----
export function buildRobe(a) { A = a; return sync; }
function build() {
  if (root) return; root = new T.Group(); scene.add(root); const it = o => G.inter.push({ hush: 1, r: 2.8, ...o }), [cx, cz] = CAMP, y = (x, z) => floorY(x, z), wd = mt('wd', 0x6a4a2c, 8, 0x1a120a, { map: TX.wod, normalMap: TX.wodn }), ir = mt('ir', 0x3c3a3c, 30, 0x777777), cl = mt('cl', 0x7a6a52, 6, 0x110f0a, { side: T.DoubleSide });
  root.add(decal(cx, cz, SQ * N, SQ * N, 0, dm(() => board(N, 0)), 24));
  // 營地：火堆、水壺、圓木、鋪蓋
  { const fx = cx, fz = cz, fy = y(fx, fz), st_ = mt('st', 0x77736a, 6, 0x111111, { map: TX.blk }); for (let i = 0; i < 9; i++) { const b = i * 0.698, q = add(root, new T.IcosahedronGeometry(0.17 + (i % 3) * 0.03, 1), st_, fx + cos(b) * 0.62, fy + 0.07, fz + sin(b) * 0.62, i, i * 2, 0); q.scale.y = 0.75; } for (const b of [0.3, 1.5, 2.7]) add(root, new T.CylinderGeometry(0.05, 0.06, 0.9, 8), mt('ch', 0x1c1714), fx, fy + 0.12, fz, PI / 2 - 0.12, 0, b); for (const s of [-1, 1]) add(root, new T.CylinderGeometry(0.03, 0.04, 1.5, 8), wd, fx + s * 0.95, fy + 0.7, fz, 0, 0, s * 0.05); add(root, new T.CylinderGeometry(0.025, 0.025, 2.1, 8), wd, fx, fy + 1.42, fz, 0, 0, PI / 2); add(root, new T.CylinderGeometry(0.008, 0.008, 0.5, 5), ir, fx, fy + 1.18, fz); add(root, new T.LatheGeometry([[0, 0], [0.2, 0.01], [0.27, 0.09], [0.28, 0.2], [0.22, 0.32], [0.23, 0.34]].map(q => new T.Vector2(...q)), 24), mt('pot', 0x2c2a2c, 30, 0x666666, { side: T.DoubleSide }), fx, fy + 0.6, fz); add(root, new T.TorusGeometry(0.2, 0.012, 6, 20, PI), ir, fx, fy + 0.92, fz); DYN.push({ x: fx, z: fz, r: 0.75, h: fy + 0.5, on: true }); root.fire = [fx, fy, fz]; }
  for (const [dx, dz, r, l] of [[-6.6, 0.4, 1.5, 2.3], [6.7, -0.6, 1.65, 2.0]]) { const x = cx + dx, z = cz + dz; if (blocked(x, z, 0.8)) continue; const q = add(root, new T.CylinderGeometry(0.27, 0.3, l, 14), wd, x, y(x, z) + 0.22, z, PI / 2, 0, 0); q.rotation.set(PI / 2, 0, r - 1.57); for (let k = -1; k <= 1; k++) DYN.push({ x: x + sin(r - 1.57) * k * l / 3, z: z + cos(r - 1.57) * k * l / 3, r: 0.32, h: y(x, z) + 0.5, on: true }); }
  // 各人身邊的東西，放在地上
  { const at = (i, dx, dz) => { const [x, z] = sqAt(WHO[i].i, WHO[i].j); return [x + dx, y(x + dx, z + dz), z + dz]; }; { const [x, h, z] = at(0, -1.1, 0.5); add(root, new T.TorusGeometry(0.2, 0.022, 8, 26).rotateX(PI / 2), ir, x, h + 0.07, z); for (let k = 0; k < 4; k++) { const b = k * 0.5 - 0.7; add(root, new T.BoxGeometry(0.035, 0.02, 0.3), ir, x + sin(b) * 0.34, h + 0.06, z + cos(b) * 0.34, 0, b, 0); } } { const [x, h, z] = at(1, 1.1, 0.4); add(root, new T.CylinderGeometry(0.27, 0.21, 0.42, 20, 1, true), mt('bk', 0x6a4a2c, 8, 0x1a120a, { map: TX.wod, side: T.DoubleSide }), x, h + 0.26, z); add(root, new T.CylinderGeometry(0.24, 0.24, 0.02, 20), mt('wt', 0x4a6a78, 90, 0xbbccdd), x, h + 0.38, z); for (const k of [0.12, 0.38]) add(root, new T.TorusGeometry(0.232 + k * 0.1, 0.014, 6, 24).rotateX(PI / 2), ir, x, h + k + 0.03, z); } { const [x, h, z] = at(2, -1.0, 0.5); for (let k = 0; k < 3; k++) add(root, new T.BoxGeometry(0.5 - k * 0.04, 0.1, 0.36), mt('bk' + k, [0x5a2a22, 0x2c3a4a, 0x4a4428][k]), x, h + 0.09 + k * 0.105, z, 0, k * 0.35, 0); } { const [x, h, z] = at(3, 1.05, 0.5); add(root, new T.BoxGeometry(0.62, 0.34, 0.4), wd, x, h + 0.2, z, 0, -0.3, 0); for (let k = 0; k < 4; k++) add(root, new T.CylinderGeometry(0.05, 0.06, 0.2, 10), mt('bt' + k, [0x7ca85a, 0xa86a3c, 0x5a7a98, 0xb8a45a][k], 80, 0xdddddd, { transparent: true, opacity: 0.8 }), x - 0.2 + k * 0.13, h + 0.47, z - 0.03 * (k & 1), 0, 0, 0); } }
  WHO.forEach((w, i) => { const [x, z] = sqAt(w.i, w.j), g = person(i), m = men[i] = { x, z, y: y(x, z), g, yaw: atan2(cx - x, cz - z), y0: atan2(cx - x, cz - z), d: { x, z, r: w.r, h: 99, on: false } }; g.position.set(x, m.y + 0.04, z); g.rotation.y = m.yaw; root.add(g); DYN.push(m.d); it({ x, z, t: `和${w.n}交談`, on: () => m.d.on && !boss && !talking, act: () => talkTo(i) }); });
  // 一、絞盤前的灰印
  { const [x, z] = CLUE[0], n = 5, h = y(x, z); root.add(decal(x, z, SQ * n, SQ * n, 0, dm(() => board(n, 1)), 20)); const wx = x + SQ * 2.9, wz = z + SQ * 2.9, wy = y(wx, wz), g = new T.Group(); g.position.set(wx, wy, wz); g.rotation.y = -PI / 4; root.add(g); for (const s of [-1, 1]) { add(g, new T.BoxGeometry(0.22, 1.5, 0.3), wd, s * 0.95, 0.7, 0); add(g, new T.BoxGeometry(0.2, 0.2, 1.3), wd, s * 0.95, 0.12, 0); add(g, new T.BoxGeometry(0.14, 1.1, 0.14), wd, s * 0.95, 0.5, 0.36, -0.6, 0, 0); } add(g, new T.CylinderGeometry(0.24, 0.24, 1.75, 20), wd, 0, 1.05, 0, 0, 0, PI / 2); const rp = mt('rp', 0xa08a5c, 4, 0x111111); for (let k = 0; k < 9; k++) add(g, new T.TorusGeometry(0.265, 0.035, 8, 26).rotateY(PI / 2), rp, -0.42 + k * 0.075, 1.05, 0); add(g, new T.CylinderGeometry(0.035, 0.035, 1.0, 8), rp, 0.2, 0.55, 0.27); for (let k = 0; k < 3; k++) add(g, new T.TorusGeometry(0.2 + k * 0.07, 0.034, 8, 26).rotateX(PI / 2), rp, 0.3, 0.05 + (2 - k) * 0.03, 0.55); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) add(g, new T.CylinderGeometry(0.03, 0.03, 1.1, 8), wd, s * 1.14, 1.05, 0, k * PI / 2 + 0.5, 0, 0); DYN.push({ x: wx, z: wz, r: 0.95, h: wy + 1.4, on: true }); it({ x: x + SQ * 1.4, z: z + SQ * 1.4, r: 3.4, t: '看地上的灰印', on: look, act: () => clue(0) }); void h; }
  // 二、崗哨木箱上的守門簿
  { const [x, z] = CLUE[1], h = y(x, z), g = new T.Group(); g.position.set(x, h, z); g.rotation.y = 0.5; root.add(g); add(g, new T.BoxGeometry(1.15, 0.72, 0.8), wd, 0, 0.32, 0); for (const s of [-0.42, 0.42]) add(g, new T.BoxGeometry(0.07, 0.75, 0.84), ir, s, 0.32, 0); const pg = mt('pg', 0xe2d6b4, 4, 0x111111, { map: cv(256, 192, c => { c.fillStyle = '#efe4c6'; c.fillRect(0, 0, 256, 192); c.strokeStyle = 'rgba(50,34,20,.75)'; c.lineWidth = 2.4; for (let i = 0; i < 9; i++) { c.beginPath(); for (let k = 0; k <= 22; k++) { const X = 16 + k * 10 * (i > 6 ? 1.05 : 0.95), Y = 24 + i * 18 + Math.sin(k * 2.1 + i) * 2 + (i > 6 ? k * (i - 6) * 0.9 : 0); if (k % 5 === 4) c.moveTo(X, Y); else c.lineTo(X, Y); } c.stroke(); } }) }); add(g, new T.BoxGeometry(0.66, 0.05, 0.46), mt('cv', 0x4a2018), 0, 0.71, 0, 0, 0.2, 0); for (const s of [-1, 1]) add(g, new T.BoxGeometry(0.31, 0.035, 0.42), pg, s * 0.155 * cos(0.2), 0.75, -s * 0.155 * sin(0.2), 0, 0.2, -s * 0.05); add(g, new T.CylinderGeometry(0.04, 0.05, 0.08, 12), ir, 0.42, 0.72, 0.2); add(g, new T.CylinderGeometry(0.035, 0.045, 2.3, 8), wd, -0.8, 1.05, -0.35, 0.05, 0, 0.03); add(g, new T.LatheGeometry([[0, 0.34], [0.1, 0.3], [0.13, 0.26], [0.13, 0.04], [0.15, 0], [0, 0]].map(q => new T.Vector2(...q)), 8), mt('lt', 0x2e2a26, 40, 0x888888), -0.6, 1.72, -0.35); add(g, new T.BoxGeometry(0.34, 0.035, 0.035), wd, -0.68, 2.1, -0.35); DYN.push({ x, z, r: 0.62, h: h + 0.7, on: true }); it({ x, z, t: '翻開守門簿', on: look, act: () => clue(1) }); }
  // 三、翻過的土，露出一角白布
  { const [x, z] = CLUE[2], h = y(x, z); root.add(decal(x, z, 2.7, 2.1, 0.4, dm(() => cv(128, 128, g => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 700; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 56, v = 40 + r() * 46; g.fillStyle = `rgba(${v * 1.2 | 0},${v * 0.86 | 0},${v * 0.56 | 0},${(0.85 * (1 - d / 64)).toFixed(2)})`; g.beginPath(); g.arc(64 + cos(a) * d, 64 + sin(a) * d, 2 + r() * 6, 0, 7); g.fill(); } })), 6)); const so = mt('so', 0x5c432b, 4, 0x0a0806, { flatShading: true }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.34 + i * 0.017, q = add(root, new T.DodecahedronGeometry(0.06 + (i * 7 % 5) * 0.022, 0), so, x + cos(a) * r, y(x + cos(a) * r, z + sin(a) * r) + 0.03, z + sin(a) * r, i, i * 2, 0); q.scale.y = 0.6; } const e = new T.PlaneGeometry(0.95, 0.8, 16, 14).rotateX(-PI / 2), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), d = hypot(a, b * 1.1), k = max(0, 1 - d * 2); p.setXYZ(i, a + sin(b * 9) * 0.05, 0.05 + 0.13 * Math.sqrt(k) + 0.035 * sin(a * 17 + b * 6) * min(1, k * 2 + 0.2) + 0.02 * sin(b * 23), b + sin(a * 8) * 0.06); } e.computeVertexNormals(); add(root, e, mt('rw', 0x9a917c, 6, 0x22201a, { side: T.DoubleSide }), x + 0.1, h + 0.05, z, 0, 0.7, 0); it({ x, z, t: '挖開鬆掉的土', on: look, act: () => clue(2) }); }
  G.inter.push({ get x() { return knee ? knee.x : 1e6; }, get z() { return knee ? knee.z : 1e6; }, r: 3.6, hush: 1, t: '決定藥師的下場', on: () => !!knee && !talking && !(G.boss?.on), act: judge });
}
const look = () => open() && st() !== 4 || clues().length > 0;
const want = () => [open(), st(), Z().w, !!boss, !!(D.k || W.void)].join();
function sync() {
  if (!A) return; if (boss && !boss.on) gone(); if (open()) build(); if (!root) return; root.visible = open(); const z = Z(), s = st(); men.forEach((m, i) => { const on = open() && i !== z.w && !(i === BAD && (s > 1 || boss)) && !(boss && !boss.two && s === 1); m.g.visible = m.d.on = on; });
  if (s === 3 && !knee) kneel(); else if (s !== 3 && knee) { knee.g.removeFromParent(); knee = null; } key = want();
}
export function stepRobe(dt) {
  t += dt; if (!A) return; if (D.k || W.void) { if (boss) { if (G.boss === boss) G.boss = null; gone(); } return; } if (key !== want()) sync(); if (!root?.visible) return;
  // 灰煙、轉頭看你、踩平草
  const dc = hypot(P.x - CAMP[0], P.z - CAMP[1]); if (dc < 60) { const [x, y, z] = root.fire; if (Math.random() < dt * 22) F.glow.add({ x: x + R(-0.2, 0.2), y: y + 0.15, z: z + R(-0.2, 0.2), vy: R(0.7, 1.5), s: 0.2, gs: -0.15, l: 0.5, c: [1, 0.55, 0.16], c2: [0.7, 0.12, 0], k: 1 }); men.forEach((m, i) => { if (!m.d.on) return; const d = hypot(P.x - m.x, P.z - m.z); m.yaw += angd(m.yaw, d < 7 ? atan2(P.x - m.x, P.z - m.z) : m.y0) * min(1, dt * 4); m.g.rotation.y = m.yaw; const b = sin(t * 1.6 + i * 2) * 0.01, k = WHO[i].s; m.g.scale.set(k * (1 - b / 2), k * (1 + b), k * (1 - b / 2)); }); if (dc < 30) for (let i = 0; i < N; i += 2) for (let j = 0; j < N; j += 2) { const [x, z] = sqAt(i + 0.5, j + 0.5); W.tramp(x, z, 2, 1); } }
  if (hypot(P.x - CLUE[0][0], P.z - CLUE[0][1]) < 30) for (let i = -2; i <= 2; i += 2) for (let j = -2; j <= 2; j += 2) W.tramp(CLUE[0][0] + i * SQ, CLUE[0][1] + j * SQ, 2, 1); if (hypot(P.x - CLUE[2][0], P.z - CLUE[2][1]) < 30) W.tramp(...CLUE[2], 1.3, 1);
  if (knee) { knee.u += dt; const g = knee.g; g.rotation.x = 0.04 + 0.26 * min(1, knee.u * 2) + 0.012 * sin(t * 2.4); }
  // 指錯了：真正的那個人，挑你落單的時候從背後出現
  if (st() === 2 && !boss) { const z = Z(); if (G.mode === 'play' && P.hp > 0) z.q = (z.q || 0) + dt; if (z.q > 150 && (wait -= dt) < 0) { wait = 1; if (G.combat > 0 || G.boss || P.fl || !P.ground || P.hp <= 0 || G.mode !== 'play' || talking || dc < 90 || hypot(P.x - W.P.village[0], P.z - W.P.village[1]) < 90 || W.fires.some(f => hypot(f[1] - P.x, f[2] - P.z) < 34)) return; for (const o of [0, 0.5, -0.5, 1, -1]) { const a = P.yaw + PI + o, x = P.x + sin(a) * 13, q = P.z + cos(a) * 13; let ok = floorY(x, q) > 0.8 && abs(floorY(x, q) - P.y) < 3; for (let k = 0; k <= 13 && ok; k += 1.6) if (blocked(P.x + sin(a) * k, P.z + cos(a) * k, 1.3) || floorY(P.x + sin(a) * k, P.z + cos(a) * k) < 0.8) ok = 0; if (!ok) continue; F.puff(x, floorY(x, q) + 1, q, 20, { s: 1.7, v: 4, c: [0.9, 0.88, 0.8] }); fight(x, q, a + PI, 1); G.toast('「陛下，您指錯人了。」'); key = ''; break; } } }
}
export const robeDbg = () => ({ men, boss, knee, CAMP, CLUE, WHO, clue, accuse, talkTo, judge, end, sync, fight, st });
