// 內城接到遊戲裡的部分：地下墓室的鐵柵、從王城吊到市集的升降機、王座廳的門
import * as T from './three.js?v=82787c85';
import { G, S } from './state.js?v=82787c85'; import * as F from './vfx.js?v=82787c85'; import { sfx } from './audio.js?v=82787c85';
import * as Hero from './hero.js?v=82787c85'; import { mesh } from './wild.js?v=82787c85'; import { leaf } from './nightchurch.js?v=82787c85';
import { CH } from './dun/night_church.js?v=82787c85'; import { HT } from './dun/night_crypt.js?v=82787c85'; import { IN } from './dun/night_inner.js?v=82787c85'; import { solid } from './dun/night_kit.js?v=82787c85';
const { P } = Hero, { sin, cos, min, max, abs, hypot, sqrt, sign, PI } = Math, R = F.R;
// ---- 升降機的路：先順著鐵索橫越整座城，到市集上空再垂直放下來 ----
const [ax, ay, az] = IN.dock, [bx, by, bz] = IN.low, LH = hypot(bx - ax, bz - az), RC = 8, SAG = 3, sagA = t => SAG * 4 * t * (1 - t), H1 = LH - RC, Y1 = ay - sagA(H1 / LH), DOWN = Y1 - RC - by, LEN = H1 + RC * PI / 2 + DOWN;
export const track = s => { let h = s, y; if (s < H1) y = ay - sagA(s / LH); else if (s < H1 + RC * PI / 2) { const a = (s - H1) / RC; h = H1 + RC * sin(a); y = Y1 - RC * (1 - cos(a)); } else { h = LH; y = max(by, Y1 - RC - (s - H1 - RC * PI / 2)); } const t = min(1, h / LH); return [ax + (bx - ax) * t, y, az + (bz - az) * t, t]; };
export const LFT2 = { len: LEN };
export function inner(d, D, can) {
  const sc = d.scene, M = d.w.mats, got = d.got, tk = g => { if (!g.attributes.color) g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.9), 3)); return g; }, ms = (g, m, p, ...a) => { const q = mesh(tk(g), m, p, ...a); q.receiveShadow = true; return q; };
  // ---- 教堂西翼的鐵柵：兩片往上掀 ----
  const zc = (HT.z0 + HT.z1) / 2, Lz = HT.z1 - HT.z0, w = (HT.x1 - HT.x0) / 2, lv = []; for (const e of [-1, 1]) { const h = new T.Group(); h.position.set(e < 0 ? HT.x0 : HT.x1, HT.y + 0.03, zc); for (let i = 0; i <= 4; i++) ms(new T.BoxGeometry(0.05, 0.06, Lz - 0.04), M.iron, h, -e * (0.04 + i * (w - 0.08) / 4), 0, 0); for (let i = 0; i <= 8; i++) ms(new T.BoxGeometry(w - 0.02, 0.05, 0.05), M.iron, h, -e * w / 2, 0, -Lz / 2 + 0.06 + i * (Lz - 0.12) / 8); sc.add(h); lv.push([h, e]); }
  const lid = solid(HT.x0, HT.x1, HT.y - 0.1, HT.y + 0.06, HT.z0, HT.z1), LT = [lid.t, lid.b], sides = [-1, 1].map(e => { const x = e < 0 ? HT.x0 : HT.x1; return solid(x - 0.06, x + 0.06, HT.y, HT.y + 1.05, HT.z0, HT.z1); }), ST = sides.map(q => [q.t, q.b]); let hk = 0; const hset = () => { const e = hk * hk * (3 - 2 * hk), o = hk > 0.4; for (const [h, s] of lv) h.rotation.z = -s * e * 1.62; lid.t = o ? -99 : LT[0]; lid.b = o ? -99 : LT[1]; sides.forEach((q, i) => { q.t = o ? ST[i][0] : -99; q.b = o ? ST[i][1] : -99; }); }; hk = got.khatch ? 1 : 0; hset(); let hon = 0;
  // ---- 石盤、四條吊鍊、鐵索上的滑車 ----
  const car = new T.Group(), rope = ms(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), M.iron, sc), cab = new T.Group(); sc.add(car, cab); ms(new T.CylinderGeometry(2.1, 2.1, 0.26, 40), M.trim, car, 0, -0.13, 0); ms(new T.CylinderGeometry(1.9, 0.7, 0.7, 24), M.trim, car, 0, -0.6, 0); for (const r of [1.98, 1.25]) ms(new T.TorusGeometry(r, 0.05, 8, 48), M.gold, car, 0, 0.0, 0, PI / 2); { const s = new T.Shape(); for (let i = 0; i < 16; i++) { const t = i * PI / 8, r = i % 2 ? 0.34 : i % 4 ? 0.8 : 1.2; i ? s.lineTo(sin(t) * r, cos(t) * r) : s.moveTo(0, r); } ms(new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), M.gold, car, 0, 0.0, 0, -PI / 2); }
  const RY = 4.3, lg = tk(new T.TorusGeometry(0.075, 0.022, 6, 10).scale(1, 1.55, 1)), n = 24, li = new T.InstancedMesh(lg, M.iron, n * 4), o = new T.Object3D(); for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2, x = sin(a) * 1.86, z = cos(a) * 1.86; ms(new T.CylinderGeometry(0.09, 0.12, 0.2, 8), M.iron, car, x, 0.08, z); const A = new T.Vector3(x, 0.15, z), B = new T.Vector3(0, RY, 0), u = B.clone().sub(A).normalize(); for (let i = 0; i < n; i++) { o.position.copy(A).lerp(B, (i + 0.5) / n); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u); o.rotateY(i % 2 ? PI / 2 : 0); o.updateMatrix(); li.setMatrixAt(k * n + i, o.matrix); } } li.frustumCulled = false; car.add(li); ms(new T.TorusGeometry(0.2, 0.05, 8, 20), M.gold, car, 0, RY + 0.1, 0);
  { const pl = [-1, 1].map(e => ms(new T.CylinderGeometry(0.34, 0.34, 0.14, 18).rotateZ(PI / 2), M.iron, cab, 0, 0, e * 0.55)); void pl; for (const e of [-1, 1]) ms(new T.BoxGeometry(0.06, 0.9, 1.5), M.iron, cab, e * 0.16, -0.25, 0); ms(new T.BoxGeometry(0.5, 0.18, 0.5), M.gold, cab, 0, -0.72, 0); cab.rotation.y = Math.atan2(bx - ax, bz - az); }
  const CY = IN.beam + 1.71; { const pts = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return new T.Vector3(ax + (bx - ax) * t, CY - sagA(t), az + (bz - az) * t); }); const m = ms(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.06, 6), M.iron, sc); m.frustumCulled = false; }
  // 碰撞：一塊會跟著走的圓盤（路上每一格都先登記好）
  const plate = solid(min(ax, bx) - 2.2, max(ax, bx) + 2.2, 0, 0, min(az, bz) - 2.2, max(az, bz) + 2.2, { r: 2.1, cx: ax, cz: az });
  const L = { s: got.kend ? LEN : 0, v: 0, dir: 0, tk: 0 }; LFT2.L = L; const place = () => { const [x, y, z, t] = track(L.s), c = CY - sagA(t); car.position.set(x, y, z); cab.position.set(x, c + 0.34, z); rope.position.set(x, y + RY + 0.2, z); rope.scale.y = max(0.1, c - 0.5 - y - RY); Object.assign(plate, { t: y, b: y - 0.9, cx: x, cz: z, x0: x - 2.1, x1: x + 2.1, z0: z - 2.1, z1: z + 2.1 }); return [x, y, z]; }; place();
  const on = () => hypot(P.x - plate.cx, P.z - plate.cz) < 2.25 && abs(P.y - plate.t) < 0.9;
  const go = dir => { if (G.combat > 0 && on()) return G.toast('附近還有敵人'); L.dir = dir; got.kend = dir > 0 ? 1 : 0; sfx('gate2'); G.shake = max(G.shake || 0, 0.3); D.save(); };
  return {
    L, enter() { if (L.dir) { L.s = L.dir > 0 ? LEN : 0; L.dir = 0; L.v = 0; } hk = got.khatch ? 1 : 0; hset(); place(); },
    opts(q) {
      if (!got.khatch) { if (P.y > HT.y - 0.6) q(CH.hatch[0], HT.y, CH.hatch[1], 3, '查看地上的鐵柵', () => { sfx('no'); G.toast('鐵柵從下面鎖著。很深的地方有水聲'); }); else q(CH.hatch[0], 13.9, HT.z0 + 1, 2.4, '推開頭頂的鐵柵', () => { if (!can() && !got.gate) { sfx('no'); return G.toast('鐵柵的鎖跟主城大門是同一副，還沒有鬆開'); } got.khatch = 1; hon = 1; sfx('gate2'); D.save(); }); }
      if (!L.dir) { const top = L.s < 1, k = on(); if (k && (top || got.klift)) q(plate.cx, plate.t, plate.cz, 2.3, top ? '啟動升降機　往市集廣場' : '啟動升降機　往王城', () => { got.klift = 1; go(top ? 1 : -1); }); else if (P.y > 55) { if (!top) q(ax, ay, az, 4.6, '拉動鐵索，叫升降機上來', () => go(-1)); } else if (top) q(bx, by, bz, 4, got.klift ? '拉動鐵索，叫升降機下來' : '查看垂下來的鐵索', () => { if (got.klift) return go(1); sfx('no'); G.toast('鐵索拉不動。王城那一頭鎖住了'); }); }
    },
    step(dt) {
      if (got.khatch && hk < 1) { hk = hon ? min(1, hk + dt / 1.7) : 1; hset(); }
      // 鐵柵還關著：頭頂到了就上不去
      if (hk < 0.4) { const q = d.P, z = HT.z0 + 3.04; if (q.x > HT.x0 && q.x < HT.x1 && q.y > 12.5 && q.y < 16.9 && q.z > z && q.z < HT.z1 + 0.5) { q.z = P.z = z; q.y = P.y = min(q.y, 15.2); } }
      if (L.dir) {
        const to = L.dir > 0 ? LEN : 0, left = abs(to - L.s), vm = min(11, sqrt(2 * 2.8 * left) + 0.2), r = on(); L.v += max(-12 * dt, min(3.6 * dt, L.dir * vm - L.v)); if (abs(L.v) > vm) L.v = sign(L.v) * vm; let ds = L.v * dt; if (abs(ds) >= left - 0.003) ds = to - L.s; const a = [plate.cx, plate.t, plate.cz]; L.s += ds; const b = place();
        if (r) { const q = d.P, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; for (const p of [q, P]) { p.x += dx; p.y += dy; p.z += dz; } if (q.g !== false) q.top = q.y; else q.top += dy; D.H.py += dy; Hero.capeMove(dx * 0.97, dy * 0.97, dz * 0.97); }
        if ((L.tk -= dt) < 0) { L.tk = 1.1; if (r || hypot(P.x - b[0], P.z - b[2]) < 24) sfx('latch', b[0], b[2]); }
        if (L.s === to) { L.dir = 0; L.v = 0; sfx('gate2'); G.shake = max(G.shake || 0, r ? 0.35 : 0); if (abs(P.x - b[0]) + abs(P.z - b[2]) < 40) for (let i = 0; i < 10; i++) { const A = R(0, 7); F.puff(b[0] + sin(A) * 2.2, b[1] + 0.1, b[2] + cos(A) * 2.2, 1, { s: 0.6, a: 0.3, c: [0.42, 0.44, 0.50] }); } }
      }
    }
  };
}
void S;
