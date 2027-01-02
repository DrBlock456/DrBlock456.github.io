// 支線「升變」：一枚想走到棋盤另一頭的小黑兵。南境、北岸、王城、永夜之城各遇到一次，陪他往前走完一段；走到底線，替他選要變成什麼
// S.pwn：n 走完幾段（0～4） m 說過話的段 h 聽過第幾段的消息 f 變成了什麼 off 留在村裡、不跟著打頭目
import * as T from './three.js?v=cea3a534';
import { scene, W, TX, gm, lam, floorY, blocked, DYN } from './world.js?v=cea3a534';
import { G, S, angd, damp } from './state.js?v=cea3a534';
import { olMesh } from './foes.js?v=cea3a534';
import { Raider, decal, cv, dm } from './old.js?v=cea3a534';
import { poke } from './poise.js?v=cea3a534';
import * as F from './fx.js?v=cea3a534';
import { P } from './hero.js?v=cea3a534';
import { sfx } from './audio.js?v=cea3a534';
import { D } from './dungeon.js?v=cea3a534';
const { R } = F, { sin, cos, atan2, hypot, min, max, abs, PI } = Math, V = T.Vector3, SQ = 2.3, GOLD = [1, 0.78, 0.36];
let A, me, t = 0, run = null, talking = 0, at = -1, key = '', root = [], HOME, used = 0, calm = 0, pal = null;
const Z = () => (S.pwn && S.pwn.n !== undefined ? S.pwn : (S.pwn = { n: 0, m: 0, h: 0 }));
// 起點、面向、走幾格；L：走到第幾格，前面會跳出什麼
const SITE = [
  { x: -162, z: 56, a: PI + 0.5, n: 13, L: { 2: ['pawn', 'pawn'], 6: ['pawn', 'pawn', 'pawn'], 10: ['pawn', 'knight', 'pawn'] }, on: () => S.stage >= 1 },
  { x: -147, z: -215, a: PI - 0.5, n: 13, L: { 2: ['mpawn', 'pawn'], 6: ['bishop', 'pawn', 'mpawn'], 10: ['mpawn', 'knight', 'mpawn'] }, on: () => S.stage >= 5 && !!W.north },
  { x: -33, z: -435, a: PI - 0.5, n: 13, L: { 2: ['guard', 'pawn'], 6: ['guard', 'bishop', 'knight'], 10: ['guard', 'knight', 'guard'] }, on: () => S.stage >= 9 && !!W.pal },
  { x: 0, z: -266, y: 35, a: PI, n: 12, night: 1, on: () => D.k === 'night' }
];
export const FORM = {
  queen: { n: '黑皇后', m: 'queen', s: 0.0118, dk: 1, d: '在遠處連續射出金光，每隔一陣子衝上去撞一次。傷害最高，停留 60 秒。', t: 60, sc: [104, 21] },
  knight: { n: '黑騎士', m: 'knightB', s: 0.0148, d: '繞到頭目身邊跳起來重踏，很容易把頭目打到破勢。停留 70 秒。', t: 70, sc: [27, 27] },
  rook: { n: '黑城堡', m: 'rook', s: 0.0142, dk: 1, d: '一直站在你旁邊。你在他五公尺內，受到的傷害減少 30%。停留 90 秒。', t: 90, sc: [36, 29] },
  bishop: { n: '黑主教', m: 'bishopB', s: 0.0138, d: '跟在你身後，每六秒替你補 5% 體力，偶爾射出金光。停留 80 秒。', t: 80, sc: [71, 30] }
};
// ---- 樣子 ----
const M = {}; const mt = (k, c, s = 18, sp = 0x333333, o = {}) => M[k] ??= new T.MeshPhongMaterial({ color: c, specular: sp, shininess: s, ...o });
const add = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; g.add(q); return q; };
// 量棋身在某個高度、前後方向的半徑，配件才會貼著身體
const rad = (m, y, w = 3) => { const p = gm(m).attributes.position; let r = 0; for (let i = 0; i < p.count; i++) if (abs(p.getY(i) - y) < w && abs(p.getX(i)) < 9) r = max(r, abs(p.getZ(i))); return r; };
// 紅圍巾：繞一圈，背後垂下兩條
function scarf(g, y, r) {
  const m = mt('red', 0x9c231d, 6, 0x221008, { side: T.DoubleSide }), e = new T.TorusGeometry(r, 4.4, 10, 40).rotateX(PI / 2), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const a = atan2(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) * 1.25 + sin(a * 3) * 0.8 - 1.6 * cos(a)); } e.computeVertexNormals(); add(g, e, m, 0, y, 0);
  g.tail = [-1, 1].map(s => { const l = s < 0 ? 40 : 31, q = new T.PlaneGeometry(9.5, l, 3, 10).translate(0, -l / 2, 0), h = add(g, q, m, s * 5, y - 1, -r - 2.5, 0.12, 0, s * 0.1); h.p0 = q.attributes.position.array.slice(); return h; });
}
const lid = () => { const c = new T.Group(), w = mt('wod', 0x8a6238, 8, 0x1a120a, { map: TX.wod }), d = mt('wdk', 0x4e3520, 8, 0x1a120a, { map: TX.wod }); add(c, new T.CylinderGeometry(17, 17.5, 3, 30).rotateX(PI / 2), w, 0, 0, 0); add(c, new T.TorusGeometry(16.6, 1.5, 8, 34), d, 0, 0, 0.8); add(c, new T.BoxGeometry(29, 4.4, 2), d, 0, 6, 2); add(c, new T.BoxGeometry(29, 4.4, 2), d, 0, -6, 2); add(c, new T.SphereGeometry(3.4, 14, 10), d, 0, 0, 4.4); return c; };
const buckler = () => { const c = new T.Group(), i = mt('iron', 0x8c8f96, 46, 0x9a9aa4), b = mt('bra', 0xb08a3e, 60, 0xffdf9a); add(c, new T.LatheGeometry([[0, 6.5], [6, 6], [12, 4.2], [17, 1.6], [19.5, 0], [19.5, -1.4], [0, -1.4]].map(q => new T.Vector2(...q)), 34).rotateX(PI / 2), i, 0, 0, 0); add(c, new T.TorusGeometry(19, 1.7, 9, 38), b, 0, 0, 0); add(c, new T.SphereGeometry(4.6, 16, 10), b, 0, 0, 5.4); for (let k = 0; k < 8; k++) add(c, new T.SphereGeometry(1.1, 8, 6), b, sin(k * PI / 4) * 14, cos(k * PI / 4) * 14, 3); return c; };
function body(n, f) {
  const g = new T.Group(), q = f && FORM[f], m = q ? q.m : 'pawnB'; let mm = lam(m); if (q?.dk) mm = M['d' + m] ??= new T.MeshLambertMaterial({ map: lam(m).map, color: new T.Color(0.095, 0.075, 0.082) }); const b = new T.Mesh(gm(m), mm); b.castShadow = b.receiveShadow = true; g.add(b, olMesh(m, 0.8));
  if (q) { scarf(g, q.sc[0], min(q.sc[1], rad(q.m, q.sc[0], 4) + 2.2)); g.k = q.s; return g; }
  g.k = [0.0112, 0.0121, 0.0131, 0.0142][min(3, n)]; scarf(g, 62, 17.5);
  const s = n < 2 ? lid() : buckler(); s.position.set(0, 44, max(rad('pawnB', 34), rad('pawnB', 44), rad('pawnB', 54)) + 1.2); s.rotation.x = -0.04; g.add(s);
  if (n < 2) { const w = mt('stk', 0x5e432a, 6, 0x110c08, { map: TX.wod }); add(g, new T.CylinderGeometry(1.3, 2, 74, 9), w, 0, 46, -25, 0.06, 0, 0.62); }
  else { add(g, new T.CylinderGeometry(1.4, 1.6, 86, 10), mt('wdk', 0x4e3520), 0, 48, -25, 0.06, 0, 0.62); const h = add(g, new T.ConeGeometry(4, 15, 4), mt('iron', 0x8c8f96, 46, 0x9a9aa4), -29, 88.5, -22.6, 0.06, 0, 0.62); h.scale.z = 0.4; }
  if (n) add(g, new T.TorusGeometry(rad('pawnB', 27) + 0.2, 1.7, 8, 40).rotateX(PI / 2), mt('lea', 0x4a2f1c, 10), 0, 27, 0); if (n > 2) for (const y of [21, 15]) add(g, new T.TorusGeometry(rad('pawnB', y) + 0.3, 1.7, 9, 44).rotateX(PI / 2), mt('bra', 0xb08a3e, 60, 0xffdf9a), 0, y, 0);
  return g;
}
const flap = (g, v) => { if (!g.tail) return; g.tail.forEach((h, j) => { const p = h.geometry.attributes.position, q = h.p0; for (let i = 0; i < p.count; i++) { const k = -q[i * 3 + 1] / 40; p.setZ(i, -k * k * (5 + v * 22) + sin(t * (4 + v * 5) - k * 5 + j) * 2.4 * k); p.setX(i, q[i * 3] + sin(t * 2.3 - k * 3 + j * 2) * 1.6 * k); } p.needsUpdate = true; h.geometry.computeVertexNormals(); }); };
// ---- 地面：露天和室內共用 ----
const gy = (x, y, z) => D.k ? D.d.under(x, y + 1.1, z)[0] : floorY(x, z), wall = (x, y, z, r) => D.k ? !!D.d.hitWall(x, y + 0.15, z, r) : blocked(x, z, r);
const home = () => !D.k && !W.void;

export function buildPawn(a) {
  A = a; HOME = A.freeSpot(W.P.village[0] + 10, W.P.village[1] + 1, 0.9); me = { x: 0, y: 0, z: 0, yaw: PI, hp: 100, g: null, d: { x: 0, z: 0, r: 0.5, h: 99, on: false } }; DYN.push(me.d);
  G.inter.push({ get x() { return me.x; }, get z() { return me.z; }, r: 2.8, hush: 1, t: '和小黑兵交談', on: () => me.here && !me.night && !run && !talking, act: speak });
  const ck = cv(128, 128, g => { let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; g.strokeStyle = 'rgba(240,236,222,.8)'; g.lineCap = 'round'; const ln = (a, b, c, d) => { for (let k = 0; k < 3; k++) { g.lineWidth = 1 + r() * 2.4; g.globalAlpha = 0.35 + r() * 0.4; g.beginPath(); g.moveTo(a + r() * 4, b + r() * 4); g.lineTo(c + r() * 4, d + r() * 4); g.stroke(); } }; ln(9, 9, 116, 11); ln(116, 11, 114, 116); ln(114, 116, 11, 114); ln(11, 114, 9, 9); for (let i = 1; i < 11; i++) ln(12 + i * 10, 14, 12, 14 + i * 10); for (let i = 1; i < 10; i++) ln(113, 14 + i * 10, 14 + i * 10, 113); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(r() * 128, r() * 128, 0.6 + r() * 2.2, 0, 7); g.fill(); } });
  M.chalk = dm(() => ck, { opacity: 0.5 }); return sync;
}
// 他用白粉筆在地上畫的格子：隔一格塗一格，一路往前
function chalk(i) { if (root[i]) return root[i]; const s = SITE[i], g = root[i] = new T.Group(); for (let k = -2; k <= s.n; k += 2) { const [x, z] = cell(s, k); g.add(decal(x, z, SQ * 0.94, SQ * 0.94, s.a, M.chalk, 4)); } scene.add(g); return g; }
const cell = (s, k) => [s.x + sin(s.a) * SQ * k, s.z + cos(s.a) * SQ * k];
const wear = (n, f) => { const k = n + (f || ''); if (me.gk === k) return; me.gk = k; me.g?.removeFromParent(); me.g = body(n, f); };
const stand = (x, y, z, yaw) => { me.x = me.d.x = x; me.y = y; me.z = me.d.z = z; me.yaw = me.want = yaw; };
// 他現在在哪裡
function sync() {
  if (!me) return; const p = Z(); stop(); at = -1; me.here = me.night = false;
  if (p.f) { wear(4, p.f); if (home()) { stand(HOME[0], floorY(...HOME), HOME[1], 0.4); me.here = true; scene.add(me.g); } }
  else { wear(min(3, p.n)); const n = min(3, p.n), s = SITE[n]; if (s.on() && S.camps.warden && !W.void && !D.k === !s.night) { at = n; const [x, z] = cell(s, p.n > 3 ? s.n : 0); stand(x, s.night ? gy(x, s.y + 0.4, z) : floorY(x, z), z, s.a); me.here = true; me.night = !!s.night; (s.night ? D.d.scene : scene).add(me.g); if (!s.night) chalk(n); } }
  root.forEach((g, i) => { if (g) g.visible = i === at; }); me.g.visible = me.here; me.d.on = me.here && !me.night; me.hp = 100; me.lean = 0; me.atk = undefined; key = want();
}
const want = () => { const p = Z(), n = min(3, p.n); return [D.k === 'night' ? 1 : D.k ? 2 : W.void ? 3 : 0, p.f || p.n, SITE[n].on(), !!S.camps.warden, D.k === 'night' ? D.d.scene.id : 0].join(); };
// 黑主教聽來的消息
const NEWS = [
  ['還有一件事。村裡最小的那個兵，天沒亮就出門了，脖子上圍著一條紅圍巾。', '他聽老人說，小兵走到棋盤的另一頭就能變成別的棋子。這幾天都在石丘山口那邊的草坡上，拿白粉筆畫格子，一格一格往前走。'],
  ['圍紅圍巾的那個小兵，有人看見他跟在您後面過了橋。', '北岸橋頭往北走一點的草地上，又出現了白粉筆畫的格子。'],
  ['小傢伙託人帶了口信回來，說他已經走到王城裡面了。', '就在王宮長廊的西邊。那裡都是御林衛，陛下要是經過，替我看他一眼。'],
  ['好久沒有小傢伙的消息了。他最後一次說，真正的底線不在地面上。', '永夜之城的內城裡，有一條通到王座的路。他想走的，大概就是那一條。']
];
export async function elderPawn() { const p = Z(), n = p.n; if (p.f || n > 3 || p.h > n || !S.camps.warden || S.stage < [1, 5, 9, 12][n]) return; p.h = n + 1; A.store(); return A.talk('黑主教', NEWS[n]); }
const HI = [
  ['啊！陛、陛下！', '我在練習往前走。您看，我把格子都畫好了，走完這一段，就算過了第二排。', '可是每次走到一半，白棋就會跳出來。我……我退不了。小兵只會往前走，不會後退。', '您可以走在我旁邊嗎？不用扶我，走在旁邊就好。'],
  ['陛下！您看，我過河了！', '橋上那塊板子好晃，我是閉著眼睛走過來的。', '這邊的白棋會自己轉，身體裡面有齒輪的聲音。我的鍋蓋可能擋不太住……再陪我走一段，好嗎？'],
  ['陛下，您也到這裡了。這面盾是從御林衛那裡撿來的，比鍋蓋重好多。', '以前我一聽到他們走路的聲音就想躲起來。現在還是怕，可是腳會自己往前。', '這一段走完，就只剩最後一排了。'],
  ['陛下。我就知道會在這裡等到您。', '前面那條紅線，就是底線。從村子走到這裡，我數過，一共七排。', '從來沒有小兵走到過這裡，所以那些東西也不知道該拿我怎麼辦，就一直站著看我。', '最後一段了。這次我走前面。']
], AGAIN = [['再、再來一次。我還沒有走完。'], ['我休息好了。鍋蓋凹了一點，沒關係。'], ['剛才是我太急了。再走一次。'], ['還差幾格。陛下，再陪我一次。']], DONE = [
  ['走完了……我真的走完了！', '原來前面的草，跟後面的草長得一樣。可是我覺得不一樣。', '下一段在河的對岸。陛下，我先走一步。我走得慢，要早點出發。'],
  ['呼……齒輪停下來了。', '陛下，您有沒有發現，剛才那一下是我自己打中的。', '再往前就是王城了。我會走到的。'],
  ['我打贏御林衛了。我！', '以前在村裡，大家都叫我「那個小的」。回去以後，我要他們叫我的名字。……我還沒想好要叫什麼。', '最後一排不在這裡。聽說地底下有一座城，城裡有一條走到底的路。我們在那裡見。'],
  ['到了。', '……陛下，我的腳碰到線了。', '老人說，走到這裡的小兵，可以變成別的棋子。可是沒有人說過，要變成什麼，是誰來選。', '我想讓您選。您一路都走在我旁邊，您比我知道，這盤棋還缺什麼。']
];
async function speak() {
  const p = Z(); if (p.f) return chat(); if (talking || !me.here) return; talking = 1;
  try {
    if (at < p.n && at >= 0 && at < 3) { await A.talk('小黑兵', ['我再站一下就出發。您先走，我會跟上的。']); return; }
    if (p.n > 3) { await A.talk('小黑兵', ['您想好了嗎？不急。我就站在線上，哪裡也不去。']); return choose(); }
    await A.talk('小黑兵', p.m > p.n ? AGAIN[p.n] : HI[p.n]); if (P.hp > 0 && G.mode === 'play' && me.here) { p.m = p.n + 1; A.store(); begin(); }
  } finally { talking = 0; }
}
// ---- 往前走：一次一格，前面有敵人就停下來打 ----
const host = { get me() { return me; }, get site() { const s = SITE[max(0, at)], [x, z] = cell(s, run?.k || 0); return [x, z]; }, get on() { return !!run; }, hit(d, e) { hitMe(d, e); } };
function begin() { const s = SITE[at]; run = { k: 0, stk: 0, w: 0.5, L: [], down: 0 }; me.hp = 100; me.cd = 0.6; if (s.night) run.L = G.en.filter(e => e.e && !e.dead && !e.e.elite && abs(e.e.x0) < 14 && e.e.z0 < -271 && e.e.z0 > -301 && abs(e.y - s.y) < 4); }
function stop() { if (run && !me.night) { for (const e of run.L) if (!e.dead) e.gone(); G.en = G.en.filter(e => !e.dead); } run = null; }
function jump(L) { const s = SITE[at]; sfx('warn', me.x, me.z); G.toast('「前面有東西！」'); L.forEach((k, i) => { for (let q = 0; q < 16; q++) { const a = s.a + (L.length > 1 ? i / (L.length - 1) - 0.5 : 0) * 1.5 + R(-0.15, 0.15) + (q > 7 ? R(-1, 1) : 0), r = 15 + R(0, 3) - q * 0.4, x = me.x + sin(a) * r, z = me.z + cos(a) * r; if (blocked(x, z, 1) || floorY(x, z) < 0.8 || abs(floorY(x, z) - me.y) > 5 || hypot(x - P.x, z - P.z) < 6) continue; run.L.push(new Raider(k, x, z, host)); return; } run.L.push(new Raider(k, me.x + sin(s.a) * 9 + i * 1.6 - 1.6, me.z + cos(s.a) * 9, host)); }); }
function hitMe(d, e) { me.hp -= d; sfx('bash', me.x, me.z); F.spark(me.x, me.y + 0.7, me.z, 8, [1, 0.8, 0.5], 6); if (me.hp <= 0 && !run.down) { me.hp = 0; run.down = 1; G.toast('小黑兵跌倒了。把前面清乾淨，他就會站起來'); sfx('thud', me.x, me.z); } }
async function won() {
  const p = Z(), n = p.n; run = null; p.n = n + 1; talking = 1; me.hp = 100; A.store(); sfx('win'); A.area(['第二排　走完了', '過河　走完了', '第七排　走完了', '底線'][n]);
  if (n < 3) { S.gold += [300, 900, 1800][n]; } await new Promise(r => setTimeout(r, 1800));
  try { if (G.mode !== 'play' || P.hp <= 0) return; await A.talk('小黑兵', DONE[n]); if (G.mode !== 'play') return; if (n < 3) { G.toast(`小黑兵把路上撿到的 ${[300, 900, 1800][n]} 金分給你`); sfx('coin'); } else choose(); } finally { talking = 0; A.store(); }
}
// ---- 升變 ----
const list = () => Object.entries(FORM).map(([k, q]) => `<button data-a="${k}" class="wr pwf"><i>${{ queen: '♛', knight: '♞', rook: '♜', bishop: '♝' }[k]}\uFE0E</i><span>${q.n}<br><small>${q.d}</small></span></button>`).join('');
function choose() { A.panel(`<h3>升變</h3><p style="text-align:center">替他選一枚棋子。之後打頭目的時候，可以叫他來幫忙，每次挑戰一次。</p>${list()}<button data-a="x" class="go">再想一下</button>`, k => { if (!FORM[k]) return A.closeP(); A.panel(`<h3>變成${FORM[k].n}？</h3><p>${FORM[k].d}</p><p>${S.test ? '測試模式可以回村裡再換。' : '選了就不能再換。'}</p><button data-a="y" class="go">就是這個</button><button data-a="n">再看看</button>`, b => { if (b !== 'y') return choose(); A.closeP(); promote(k); }); }); }
async function promote(f) {
  const p = Z(); if (p.f && !S.test) return; talking = 1; sfx('charge'); me.glow = 1.6; await new Promise(r => setTimeout(r, 1600)); p.n = 4; p.f = f; const sc = me.g.parent || scene; wear(4, f); sc.add(me.g); me.g.visible = true; me.glow = 0; key = want(); A.store(); pose(0);
  F.shatter(me.x, me.y, me.z, 1.4, 26, [[0.16, 0.12, 0.10], [0.7, 0.5, 0.2]], 1); F.flash(me.x, me.y + 1, me.z, 1.6, GOLD, 0.3); F.spark(me.x, me.y + 1, me.z, 40, GOLD, 8); sfx('win'); G.shake = max(G.shake || 0, 0.4); A.area(FORM[f].n);
  await new Promise(r => setTimeout(r, 1500)); try { if (G.mode === 'play' && P.hp > 0) { await A.talk('小黑兵', ['……變高了。看得好遠。', '圍巾還在。太好了。', '陛下，我會先回村裡。您要是碰上打不贏的傢伙，叫我一聲，多遠我都走得到。']); G.toast('頭目戰開始後，畫面上會出現呼喚他的按鈕'); } } finally { talking = 0; A.store(); }
}
const CHAT = [['大家現在都叫我「那個高的」。', '……我本來想要他們叫名字的。算了，這樣也不錯。'], ['我還是會在地上畫格子。現在是村裡的小孩跟著我走。', '他們問我，走到底以後要做什麼。我說，回來接下一個。'], ['老黑主教說，我是四十年來第一個走到底線的。', '我跟他說，不是我一個人走的。']];
async function chat() {
  const p = Z(), q = FORM[p.f]; talking = 1; try { await A.talk('小黑兵', CHAT[(p.c = ((p.c ?? -1) + 1) % CHAT.length)]); } finally { talking = 0; } if (G.mode !== 'play') return;
  A.panel(`<h3>小黑兵（${q.n}）</h3><p>${q.d}</p><button data-a="t"><span>頭目戰時可以呼喚他</span><span>${p.off ? '關' : '開'}</span></button>${S.test ? '<button data-a="c"><span>測試：換成別的棋子</span></button><button data-a="r"><span>測試：從頭再走一次支線</span></button>' : ''}<button data-a="x" class="go">離開</button>`, a => { A.closeP(); if (a === 't') { p.off = p.off ? 0 : 1; A.store(); G.toast(p.off ? '他會留在村裡' : '頭目戰開始後可以呼喚他'); } else if (a === 'c') choose(); else if (a === 'r') { S.pwn = { n: 0, m: 0, h: 0, z: 1 }; A.store(); sync(); G.toast('小黑兵又出發了：石丘山口南邊的草坡'); } });
}
// ---- 頭目戰的幫手 ----
const boss = () => { const b = G.boss; return b?.on && !b.dead ? b : null; };
const prey = () => { const b = boss(); if (!b) return null; if (b.hurt && !b.L) return b; let q = null, d = 1e9; for (const e of b.L || G.en) if (!e.dead) { const l = hypot(e.x - P.x, e.z - P.z); if (l < d) { d = l; q = e; } } return q; };
const body3 = e => { const a = e.aim; return a ? [a.x, a.y, a.z] : [e.x, (e.y || 0) + 1.5, e.z]; };
export const pawnCall = () => { const p = S.pwn; if (!p?.f || p.off || pal || used || !boss() || P.hp <= 0 || G.mode !== 'play' || P.fl) return null; return CALL; };
const CALL = { get t() { return `呼喚${FORM[S.pwn.f].n}`; }, act: call };
function spotBy(x, y, z, r0) { for (let r = r0; r > 0.8; r -= 0.8) for (let i = 0; i < 12; i++) { const a = P.yaw + PI + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * PI / 6, X = x + sin(a) * r, Z_ = z + cos(a) * r, h = gy(X, y, Z_); if (abs(h - y) < 1.3 && !wall(X, h, Z_, 0.5)) return [X, h, Z_]; } return [x, y, z]; }
const puff = (x, y, z) => { F.puff(x, y + 0.6, z, 14, { s: 1.1, c: [0.8, 0.72, 0.55] }); F.spark(x, y + 0.9, z, 22, GOLD, 6); };
function call() { const f = S.pwn.f, q = FORM[f], g = body(4, f), [x, y, z] = spotBy(P.x, P.y, P.z, 2.6); used = 1; pal = { f, q, g, x, y, z, yaw: P.yaw, want: P.yaw, k: q.t, cd: 1.1, n: 0, heal: 3, sc: D.k ? D.d.scene : scene, b: G.boss, hop: 0, air: 0, side: 1, end: 2.4 }; pal.sc.add(g); puff(x, y, z); sfx('neigh'); G.toast(`${q.n}：「陛下，我走到了！」`); }
function bye(say) { if (!pal) return; const a = pal; pal = null; a.g.removeFromParent(); G.palT = 0; G.palG = 0; if (say) { puff(a.x, a.y, a.z); G.toast(say); } }
const strike = (e, k, v, kb = 0) => { if (!e || e.dead) return; const [x, y, z] = body3(e); e.hurt(max(6, (e.mhp || 1500) * k), { x, y, z, dx: 0, dz: 0, kb, bz: 1, old: 1 }); poke(e, v); };
function bolt(a, e, k) { let x = a.x + sin(a.yaw) * 0.5, y = a.y + 1.5, z = a.z + cos(a.yaw) * 0.5, l = 1.6; sfx('charge', x, z); G.shots.push({ up: dt => { if (e.dead || (l -= dt) < 0) return false; const [X, Y, Z_] = body3(e), d = hypot(X - x, Y - y, Z_ - z) || 1, s = 27 * dt; if (d < s + (e.r || 1) * 0.6) { strike(e, k, 0.8); F.spark(x, y, z, 14, GOLD, 7); F.flash(x, y, z, 0.7, GOLD, 0.08); return false; } x += (X - x) / d * s; y += (Y - y) / d * s; z += (Z_ - z) / d * s; for (let i = 0; i < 2; i++) F.glow.add({ x: x + R(-0.06, 0.06), y: y + R(-0.06, 0.06), z: z + R(-0.06, 0.06), s: 0.34, gs: -0.6, l: 0.28, c: GOLD, k: 1 }); return true; } }); }
function walk(a, dx, dz) { const go = (x, z) => { const h = gy(x, a.y, z); if (!(abs(h - a.y) < 0.9) || wall(x, h, z, 0.45) || !D.k && !W.void && h < 0.4) return 0; a.x = x; a.y = h; a.z = z; return 1; }; return go(a.x + dx, a.z + dz) || go(a.x + dx, a.z) || go(a.x, a.z + dz); }
function stepPal(dt) {
  if (!boss()) { calm += dt; if (calm > 1.5) used = 0; } else calm = 0; const a = pal; if (!a) return;
  if (P.hp <= 0 || a.sc !== (D.k ? D.d.scene : scene)) return bye(); if (!boss() || G.boss !== a.b) { if ((a.end -= dt) < 0) return bye(a.b.dead ? `${a.q.n}：「贏了！我先回村裡。」` : '他退回去了'); } else if ((a.k -= dt) <= 0) return bye(`${a.q.n}：「我得喘口氣……剩下的交給您了。」`);
  G.palT = boss() ? a.k : 0; const e = prey(), f = a.f, D_ = hypot(P.x - a.x, P.z - a.z); if (D_ > 24 || abs(P.y - a.y) > 6 && P.ground) { puff(a.x, a.y, a.z);[a.x, a.y, a.z] = spotBy(P.x, P.y, P.z, 2.6); puff(a.x, a.y, a.z); }
  G.palG = f === 'rook' && D_ < 5 && boss() ? 1 : 0; let mx = 0, mz = 0, lean = 0;
  if (e) {
    const dx = e.x - a.x, dz = e.z - a.z, d = hypot(dx, dz) || 1, er = e.r || 1; a.want = atan2(dx, dz); a.cd -= dt; const go = (x, z, v) => { const l = hypot(x - a.x, z - a.z); if (l > 0.5) { mx = (x - a.x) / l * v; mz = (z - a.z) / l * v; } };
    if (a.dash) { // 衝上去撞、或跳起來踏
      const q = a.dash; q.u += dt / q.T; const u = min(1, q.u); if (q.w > 0) { q.w -= dt; q.u = 0; lean = -0.24; } else { const s = (q.d - er - 0.7) * dt / q.T; if (u < 0.99 && d > er + 0.8) walk(a, dx / d * max(0, s), dz / d * max(0, s)); a.air = sin(u * PI) * q.h; lean = 0.42 * sin(u * PI); if (q.u >= 1) { a.air = 0; if (d < er + 4.5) { strike(e, q.k, q.v, 3); F.spark(a.x + dx / d, a.y + 1, a.z + dz / d, 20, [1, 0.86, 0.5], 9); if (f === 'knight') { F.puff(a.x, a.y, a.z, 12, { s: 1.2, v: 4 }); sfx('thud', a.x, a.z); G.shake = max(G.shake || 0, 0.2); } else sfx('bash', a.x, a.z); } a.dash = null; a.cd = q.cd; } }
    } else if (f === 'queen') { if (d < 7.5) go(a.x - dx, a.z - dz, 5); else if (d > 13) go(e.x, e.z, 5.6); else go(a.x + dz / d * a.side * 3, a.z - dx / d * a.side * 3, 2.4); if (Math.random() < dt * 0.25) a.side *= -1; if (a.cd <= 0) { if (++a.n % 5 === 0 && d < 17) a.dash = { u: 0, T: 0.4, w: 0.45, d, h: 0.25, k: 0.010, v: 2.6, cd: 1.6 }; else { bolt(a, e, 0.0042); a.kick = 1; a.cd = 1.5; } } }
    else if (f === 'knight') { if (d > er + 6.5) go(e.x, e.z, 7.5); else go(a.x + dz / d * a.side * 3, a.z - dx / d * a.side * 3, 4.5); if (Math.random() < dt * 0.3) a.side *= -1; if (a.cd <= 0 && d < 13) a.dash = { u: 0, T: 0.55, w: 0.3, d, h: 2.6, k: 0.008, v: 6.2, cd: 2.5 }; }
    else if (f === 'rook') { const l = hypot(e.x - P.x, e.z - P.z) || 1, r = min(1.9, l * 0.4); go(P.x + (e.x - P.x) / l * r + (e.z - P.z) / l * 1.3, P.z + (e.z - P.z) / l * r - (e.x - P.x) / l * 1.3, min(9, 2 + D_ * 1.6)); if (a.cd <= 0 && d < er + 5) a.dash = { u: 0, T: 0.42, w: 0.4, d, h: 0.1, k: 0.0055, v: 3.4, cd: 2.6 }; }
    else { const l = hypot(e.x - P.x, e.z - P.z) || 1; go(P.x - (e.x - P.x) / l * 5, P.z - (e.z - P.z) / l * 5, min(8, 1.5 + D_)); if (a.cd <= 0) { bolt(a, e, 0.0038); a.kick = 1; a.cd = 2.3; } if ((a.heal -= dt) <= 0) { a.heal = 6; if (P.hp < P.mhp) { P.hp = min(P.mhp, P.hp + P.mhp * 0.05); sfx('drink'); for (let i = 0; i < 18; i++) { const b = R(6.28), r = R(0.3, 0.8); F.glow.add({ x: P.x + cos(b) * r, y: P.y + R(0, 1.2), z: P.z + sin(b) * r, vy: 1.4, s: 0.15, l: 0.8, c: [0.7, 1, 0.5], k: 1 }); } } } }
  } else a.want = atan2(P.x - a.x, P.z - a.z);
  // 走路：黏著走不動就換邊
  const sp = hypot(mx, mz); if (sp > 0.3) { const x = a.x, z = a.z; walk(a, mx * dt, mz * dt); if (hypot(a.x - x, a.z - z) < sp * dt * 0.25) { if ((a.jam = (a.jam || 0) + dt) > 0.5) { a.jam = 0; a.side *= -1; } } else a.jam = 0; a.hop += dt * (5 + sp); } else a.y = gy(a.x, a.y, a.z);
  a.kick = max(0, (a.kick || 0) - dt * 3.2); a.yaw += angd(a.yaw, a.want) * min(1, dt * 8); a.ln = damp(a.ln || 0, lean + a.kick * 0.3, 18, dt); const h = sp > 0.3 ? abs(sin(a.hop)) * 0.2 : 0, k = a.g.k; a.g.position.set(a.x, a.y + a.air + h, a.z); a.g.rotation.set(a.ln, a.yaw, sp > 0.3 ? sin(a.hop) * 0.07 : 0, 'YXZ'); a.g.scale.setScalar(k); flap(a.g, min(1, sp / 6 + (a.air ? 1 : 0)));
}
// ---- 每一幀 ----
function pose(dt) {
  me.lean = damp(me.lean || 0, me.hp <= 0 ? 1.1 : 0, 6, dt); let px = 0, pz = 0, ln = 0; if (me.atk !== undefined) { me.atk += dt / 0.5; const u = me.atk, k = u < 0.35 ? -0.25 * u / 0.35 : u < 0.55 ? -0.25 + 1.5 * (u - 0.35) / 0.2 : 1.25 * (1 - (u - 0.55) / 0.45); if (u >= 0.5 && me.e) { const e = me.e, n = Z().n; me.e = null; if (!e.dead && hypot(e.x - me.x, e.z - me.z) < 4.2 + e.r) { const l = hypot(e.x - me.x, e.z - me.z) || 1; e.hurt([12, 24, 40, 60][min(3, n)], { x: e.x, y: e.y + 0.9, z: e.z, dx: (e.x - me.x) / l, dz: (e.z - me.z) / l, kb: 5, bz: 1, old: 1 }); sfx('bash', me.x, me.z); F.spark(e.x, e.y + 0.8, e.z, 8, [1, 0.88, 0.6], 6); } } px = sin(me.yaw) * k * 0.8; pz = cos(me.yaw) * k * 0.8; ln = k * 0.4; if (u >= 1) me.atk = undefined; }
  if (me.atk === undefined || me.atk < 0.3) me.yaw += angd(me.yaw, me.want ?? me.yaw) * min(1, dt * 7); const g = me.g, k = g.k, br = me.hp > 0 ? sin(t * 2.3) * 0.014 : 0; g.position.set(me.x + px, me.y + (me.hy || 0) + 0.1 * me.lean, me.z + pz); g.rotation.set(me.lean + ln + (me.hl || 0), me.yaw, 0, 'YXZ'); g.scale.set(k * (1 - br / 2), k * (1 + br), k * (1 - br / 2)); flap(g, me.hy ? 0.5 : 0.12);
}
export function stepPawn(dt) {
  t += dt; if (!me) return; stepPal(dt); const D0 = hypot(P.x - me.x, P.z - me.z);
  // 走完一段以後，等你離開才動身；其他時候，該出現的地方一變就重新站位
  if (key !== want() && !talking && !run && (!me.here || D0 > 45 || me.night !== (D.k === 'night') || D.k || W.void)) sync();
  if (!me.here || D0 > 190 || me.night && D.k !== 'night') { if (run) sync(); return; } const s = SITE[max(0, at)];
  if (me.glow > 0) { me.glow -= dt; for (let i = 0; i < 3; i++) { const b = R(6.28), r = 0.5 + me.glow * 0.5; F.glow.add({ x: me.x + cos(b) * r, y: me.y + R(0, 0.3), z: me.z + sin(b) * r, vy: R(1.5, 3), s: 0.16, l: 0.7, c: GOLD, k: 1 }); } }
  if (at >= 0 && !me.night) for (let k = -2; k <= s.n; k += 2) { const [x, z] = cell(s, k); if (abs(x - P.x) < 18 && abs(z - P.z) < 18) W.tramp(x, z, 1.25, 1); }
  me.hy = me.hl = 0;
  if (run) {
    const r = run; if (P.hp <= 0 || D0 > 55 || abs(P.y - me.y) > 14) { sync(); return; } r.L = r.L.filter(e => !e.dead); const danger = me.night ? r.stk < 45 && r.L.some(e => e.st !== 'sleep' && hypot(e.x - me.x, e.z - me.z) < 9) : r.L.length > 0; r.stk = danger ? r.stk + dt : r.stk > 45 && r.L.length ? 46 : 0; if (danger) G.combat = max(G.combat, 1);
    me.cd -= dt; let b = null, bd = 2.9; for (const e of G.en) if (!e.dead && !(e.air > 1) && e.st !== 'sleep' && abs(e.y - me.y) < 2) { const l = hypot(e.x - me.x, e.z - me.z) - e.r; if (l < bd) { bd = l; b = e; } }
    if (me.hp <= 0) { if (!danger) { me.hp = 60; r.down = 0; r.w = 1.4; G.toast('「我沒事！還能走！」'); } }
    else if (r.mv) { r.mv = min(1, r.mv + dt / 0.5); const u = r.mv * r.mv * (3 - 2 * r.mv), [x, z] = cell(s, r.k + u); me.x = x; me.z = z; me.y = me.night ? gy(x, s.y + 0.4, z) : floorY(x, z); me.hy = sin(r.mv * PI) * 0.42; me.hl = 0.16 * sin(r.mv * PI); me.want = s.a; if (r.mv >= 1) { r.mv = 0; r.stk = 0; r.k++; r.w = 0.3; sfx('step', x, z); F.puff(x, me.y, z, 4, { s: 0.5 }); const L = s.L?.[r.k]; if (L) jump(L); } me.d.x = me.x; me.d.z = me.z; }
    else if (danger || b) { if (b) { me.want = atan2(b.x - me.x, b.z - me.z); if (me.cd <= 0) { me.cd = 1.7; me.atk = 0; me.e = b; } } else { let q = null, l = 1e9; for (const e of r.L) { const d = hypot(e.x - me.x, e.z - me.z); if (d < l) { l = d; q = e; } } if (q) me.want = atan2(q.x - me.x, q.z - me.z); } r.w = 0.7; }
    else if (r.k >= s.n) { won(); } else if ((r.w -= dt) <= 0) { if (D0 < 13) { const [x, z] = cell(s, r.k + 1); if (hypot(P.x - x, P.z - z) > 0.95) r.mv = 0.01; } else { me.want = atan2(P.x - me.x, P.z - me.z); if (!r.say) { r.say = 1; G.toast('小黑兵停下來等你'); } } } if (D0 < 9) r.say = 0;
  } else me.want = D0 < 9 ? atan2(P.x - me.x, P.z - me.z) : at >= 0 ? s.a : me.want;
  pose(dt);
}
export const pawnOpts = q => { if (me?.here && me.night && !run && !talking) q(me.x, me.y, me.z, 2.8, Z().f ? `和${FORM[Z().f].n}交談` : '和小黑兵交談', speak); };
export const pawnDbg = () => ({ me, run, pal, SITE, at, choose, promote, call, sync, used, begin });
