// 職業的頭：把黑棋的頭裝到主角身上。城堡是箭塔、騎士是馬頭、主教是法冠；君王用原本的王冠
import * as T from './three.js?v=ea5849b7';
import { gm, lam } from './world.js?v=ea5849b7';
import { outline } from './foes.js?v=ea5849b7';
import { CLS } from './stats.js?v=ea5849b7'; import { bake } from './garb.js?v=ea5849b7';
const cut = (g, keep) => { const p = g.attributes.position, ix = g.index, o = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2), x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; if (keep(x, y, z, Math.hypot(x, z))) o.push(a, b, c); } return o; };
// m 模型、keep 留下哪一段、s 大小、y 往上移多少、z 前後、tone 染色
const HEAD = {
  rook: { m: 'rook', keep: (x, y, z, r) => y > 74 && (Math.abs(x) < 37 || y > 98), s: 0.80, y0: 74, y: 141, z: 0, tone: 0x5c5866 },
  knight: { m: 'knightB', keep: (x, y, z, r) => y > 47, s: 0.98, y0: 47, y: 140, z: -3 },
  bishop: { m: 'bishopB', keep: (x, y, z, r) => y > 82 && x < 19, s: 1.28, y0: 82, y: 141, z: 0 },
  queen: { m: 'queen', keep: (x, y, z, r) => y > 100, s: 0.95, y0: 100, y: 141, z: 0, dark: 1 },
  pawn: { m: 'pawnB', keep: (x, y, z, r) => y > 62, s: 1.5, y0: 62, y: 141, z: 0 }
};
const NECK = (x, y, z, r) => !(y > 150 && r < 34 || y > 141 && r < 13);
let b, geo, geo0, full, bare, face, now = '', heads = {}, maps = {}, body;
export function initCrest(root, g, m) { b = root; geo = g; geo0 = g.clone(); full = g.index; body = m; bare = new T.BufferAttribute(new Uint32Array(cut(g, NECK)), 1); }
function head(k) {
  const q = HEAD[k], g0 = gm(q.m), g = g0.clone(), w = new T.Group(); g.setIndex(cut(g0, q.keep)); g.translate(0, -q.y0, 0); g.scale(q.s, q.s, q.s); g.computeBoundingSphere();
  const mt = q.dark ? new T.MeshLambertMaterial({ map: black(lam(q.m).map) }) : q.tone ? new T.MeshLambertMaterial({ map: lam(q.m).map, color: q.tone }) : lam(q.m), m = new T.Mesh(g, mt); m.castShadow = true; w.add(m, outline(g, 0.8)); w.position.set(0, q.y, q.z); b.add(w); return w;
}
// 白棋染成黑棋：只壓暗沒有顏色的石頭，金邊和寶石保持原樣
function black(o) {
  const im = o.image, W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const m = Math.max(a[i], a[i + 1], a[i + 2]), s = m ? 1 - Math.min(a[i], a[i + 1], a[i + 2]) / m : 0, k = 0.24 + 0.76 * Math.min(1, Math.max(0, (s - 0.38) / 0.2)); a[i] *= k; a[i + 1] *= k; a[i + 2] *= k * 1.02; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = o.colorSpace; t.flipY = o.flipY; t.anisotropy = o.anisotropy; t.wrapS = o.wrapS; t.wrapT = o.wrapT; return t;
}
// 前襟的紅布換成職業的顏色：只動紅色的像素，金邊和黑甲不變
function dye(h) {
  const o = maps.king, im = o.image, W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H), a = d.data, C = new T.Color(), h_ = {};
  for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], e = a[i + 2]; if (r < 40 || r < g * 1.9 || r < e * 1.7) continue; C.setRGB(r / 255, g / 255, e / 255).getHSL(h_); C.setHSL(h, h_.s * 0.62, h_.l * 0.92); a[i] = C.r * 255; a[i + 1] = C.g * 255; a[i + 2] = C.b * 255; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = o.colorSpace; t.flipY = o.flipY; t.anisotropy = o.anisotropy; t.wrapS = o.wrapS; t.wrapT = o.wrapT; return t;
}
// h、a：身上的王冠和鎧甲（armor.js）。戴頭盔時拿掉職業的頭和原本的王冠，露出面甲
export function crest(k, h = 'old-h', a = 'old-b') {
  if (k + h + a === now || !CLS[k]) return false; now = k + h + a; for (const q in heads) heads[q].visible = false; const own = h === 'old-h'; if (!own) face ??= new T.BufferAttribute(new Uint32Array(cut(geo0, (x, y, z, r) => !(y > 188 && r < 40))), 1); geo.index = own ? k === 'king' ? full : bare : face; if (own && k !== 'king') { heads[k] ??= head(k); heads[k].visible = true; }
  const u = CLS[k].hue; maps.king ??= body.material.map; maps[k] ??= u === null ? maps.king : dye(u); body.material.map = a === 'old-b' ? maps[k] : maps[a] ??= bake(geo0, maps.king, a.split('-')[0]); return true;
}
