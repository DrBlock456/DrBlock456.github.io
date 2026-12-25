// 儀式：開寶箱、坐火、點火。主角的走位、姿勢、鏡頭和寶箱的蓋子都由這裡照時間表推動
import * as T from './three.js?v=b4872b1b';
import { G, S, clamp, angd } from './state.js?v=b4872b1b';
import { W, floorY, blocked, ray } from './world.js?v=b4872b1b';
import * as F from './fx.js?v=b4872b1b';
import * as H from './hero.js?v=b4872b1b';
import { sfx } from './audio.js?v=b4872b1b';
import { OPEN } from './chest.js?v=b4872b1b';
const { P, cam } = H, V = T.Vector3, { R } = F, sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let D = null, op = null; export const bind = d => { D = d; };
const v = new V(), v2 = new V();
// 站得住人的地方嗎？(x, z) 要空、地面要跟 y 差不多高
const ok = (x, z, y) => { if (D.k) return !D.d.hitWall(x, y + 0.05, z) && Math.abs(D.d.under(x, y + 0.3, z)[0] - y) < 0.3; return !blocked(x, z, 0.36) && Math.abs(floorY(x, z) - y) < 0.45; };
const at = (x, z) => { if (D.k) { const q = D.d.P; q.x = P.x = x; q.z = P.z = z; const h = D.d.under(x, q.y + 0.4, z)[0]; if (Math.abs(h - q.y) < 0.6) { q.y = P.y = h; q.vy = 0; q.top = h; } } else { P.x = x; P.z = z; } };
// 繞著 c 走到（角度 a、距離 r）的弧線；中間有任何一點踩不下去就待在原地
function path(c, y, a, r) {
  const x = P.x - c[0], z = P.z - c[1], a0 = Math.atan2(x, z), r0 = Math.max(0.3, Math.hypot(x, z)), da = angd(a0, a), pt = k => { const q = a0 + da * k, l = r0 + (r - r0) * k; return [c[0] + Math.sin(q) * l, c[1] + Math.cos(q) * l]; };
  for (let k = 0.2; k <= 1; k += 0.1) { const [X, Q] = pt(k), n = Math.hypot(X - c[0], Q - c[1]) || 1, e = Math.max(1.25, n) / n; if (!ok(c[0] + (X - c[0]) * e, c[1] + (Q - c[1]) * e, y)) return null; }
  return { pt, t: 0.28 + Math.abs(da) * 0.16 + Math.abs(r - r0) * 0.12 };
}
const face = (x, z, dt, k = 12) => { P.yaw += angd(P.yaw, Math.atan2(x - P.x, z - P.z)) * Math.min(1, dt * k); };
const begin = o => { if (op || G.mode !== 'play' || P.hp <= 0 || !P.ground || P.skv) return false; if (P.mount) H.mount(false); P.sl = -1; P.want = 0; P.face = 0; P.dodge = 0; P.mvx = P.mvz = P.vx = P.vz = 0; G.mode = 'act'; op = { t: 0, ...o }; P.ri = { k: 0, w: 0, a: 0, hr: 0, lean: 0, R: new V(-38, 60, 30), L: new V(38, 60, 30) }; return true; };
export function clear() { if (!op) return; if (op.c) op.c.busy = 0; op = null; P.ri = P.sit = null; if (G.mode === 'act') G.mode = 'play'; }
export const busy = () => !!op;

// 開寶箱。q：{ x, y, z, a 正面朝向, c 寶箱, done 拿到東西 }
export function openChest(q) {
  if (q.c.mimic) return bite(q);
  const p = path([q.x, q.z], q.y, q.a, 0.98), m = p ? p.t : 0.3; if (!begin({ ty: 'chest', ...q, p, m })) return false; q.c.busy = 1; return true;
}
function chest(o, dt) {
  const r = P.ri, t = o.t - o.m, c = o.c; if (o.p && t < 0.05) at(...o.p.pt(sm(0, o.m, o.t))); face(o.x, o.z, dt);
  r.w = sm(-0.1, 0.28, t) * (1 - sm(1.95, 2.3, t)); r.hr = sm(0.2, 0.42, t) * (1 - sm(1.85, 2.0, t)); r.a = sm(0.22, 0.5, t) * (1 - sm(1.8, 2.15, t)); r.k = 0.52 * sm(0, 0.38, t) * (1 - sm(1.75, 2.25, t)) - 0.2 * sm(0.75, 1.3, t) * (1 - sm(1.75, 2.25, t)); r.lean = 0.16 * sm(0.1, 0.45, t) - 0.24 * sm(0.75, 1.25, t) + 0.08 * sm(1.7, 2.2, t);
  // 蓋子：先頂一下、卡一下，再整個掀開，到底時彈回來一點
  const u = clamp((t - 0.72) / 0.62, 0, 1), e = u * u * (3 - 2 * u), b = t > 1.34 ? Math.sin((t - 1.34) * 17) * Math.exp(-(t - 1.34) * 7) * 0.12 : 0; c.li.rotation.x = -0.05 * Math.sin(clamp((t - 0.48) / 0.2, 0, 1) * Math.PI) + OPEN * e + b; c.loot.visible = t > 0.45 && c.loot.scale.y > 0.03; c.loot.scale.y = 1 - 0.98 * sm(1.35, 1.8, t);
  // 雙手扶著蓋緣往上推，推到頂就攤開
  const g = c.g; g.updateWorldMatrix(true, true); for (const s of [0, 1]) { const x = s ? -0.36 : 0.36; v.set(x, 0.045, 0.90); c.li.localToWorld(v); if (e > 0.45) { v2.set(x * 1.9, 1.15, 0.72); g.localToWorld(v2); v.lerp(v2, sm(0.45, 0.95, e)); } const w = g.worldToLocal(v2.set(P.x, P.y, P.z)).z < 0.2; if (w) v.set(P.x + Math.sin(P.yaw) * 0.5 + Math.cos(P.yaw) * (s ? 0.3 : -0.3), P.y + 0.8, P.z + Math.cos(P.yaw) * 0.5 - Math.sin(P.yaw) * (s ? 0.3 : -0.3)); H.bodyLocal(v); (v.x < 0 ? r.R : r.L).copy(v); }
  const y = o.y + 0.75; if (t > 0.46 && !o.s1) { o.s1 = 1; sfx('latch'); F.spark(o.x + Math.sin(o.a) * 0.5, o.y + 0.5, o.z + Math.cos(o.a) * 0.5, 9, [1, 0.8, 0.35], 2.6); } if (t > 0.74 && !o.s2) { o.s2 = 1; sfx('chest'); }
  const gl = sm(0.74, 1.1, t) * (1 - sm(1.7, 2.3, t)); if (gl > 0.02) { H.lit(v2.set(o.x + Math.sin(o.a) * 0.15, y + 0.35, o.z + Math.cos(o.a) * 0.15), o.ring || 0xffc254, (o.ring ? 16 : 8) * gl); if (Math.random() < dt * 46 * gl) F.glow.add({ x: o.x + R(-0.45, 0.45), y: y - 0.1, z: o.z + R(-0.3, 0.3), vx: R(-0.25, 0.25), vy: R(0.7, 2.1), vz: R(-0.25, 0.25), s: R(0.04, 0.10), gs: -0.03, l: R(0.6, 1.2), c: [1, 0.86, 0.42], c2: [0.9, 0.45, 0.08], a: 0.9 }); }
  if (t > 1.24 && !o.got && o.ring) { o.got = 1; o.done(); }
  if (t > 1.24 && !o.got) { o.got = 1; F.flash(o.x, y + 0.1, o.z, 0.5, [0.34, 0.24, 0.08], 0.22); F.spark(o.x, y, o.z, 40, [1, 0.85, 0.4], 6); o.done(); }
  if (o.p && t > 1.8) at(...((k) => [o.x + Math.sin(o.a) * (0.98 + 0.2 * k), o.z + Math.cos(o.a) * (0.98 + 0.2 * k)])(sm(1.8, 2.3, t)));
  if (t > 2.32) { c.busy = 0; c.loot.visible = false; end(); }
}
// 打開寶箱怪：手剛搭上蓋子，箱子自己張開嘴，一口吞下去
function bite(q) { const p = path([q.x, q.z], q.y, q.a, 0.98), m = p ? p.t : 0.3; return begin({ ty: 'bite', ...q, p, m, M: q.c.mimic }); }
function biteStep(o, dt) {
  const r = P.ri, t = o.t - o.m, M = o.M, s = Math.sin(o.a), c = Math.cos(o.a); if (o.p && t < 0.05) at(...o.p.pt(sm(0, o.m, o.t))); face(o.x, o.z, dt); r.w = sm(-0.1, 0.28, t); r.hr = sm(0.2, 0.42, t); r.a = sm(0.22, 0.5, t); r.k = 0.52 * sm(0, 0.38, t); r.lean = 0.16 * sm(0.1, 0.45, t) - 0.5 * sm(0.62, 0.8, t);
  for (const i of [0, 1]) { v.set(i ? -0.36 : 0.36, 0.045, 0.90); M.C.g.updateWorldMatrix(true, true); M.C.li.localToWorld(v); if (t > 0.62) v.set(P.x + s * -0.1 + (i ? -0.5 : 0.5) * c, P.y + 1.5, P.z - c * 0.1 - (i ? -0.5 : 0.5) * s); H.bodyLocal(v); (v.x < 0 ? r.R : r.L).copy(v); }
  if (t > 0.45 && !o.s1) { o.s1 = 1; sfx('latch'); } if (t > 0.62 && !o.s2) { o.s2 = 1; M.on = 1; M.m.up.visible = M.m.dn.visible = true; sfx('roar'); G.shake = 0.7; F.spark(o.x, o.y + 0.7, o.z, 26, [1, 0.35, 0.15], 6); }
  const lu = sm(0.98, 1.16, t), back = sm(1.5, 2.0, t); M.jaw = t < 0.62 ? 0.08 * sm(0.45, 0.6, t) : 1.75 * sm(0.62, 0.74, t) * (1 - sm(1.08, 1.2, t)) + (t > 1.24 ? 0.16 * Math.abs(Math.sin((t - 1.24) * 13)) * (1 - back) : 0); M.x = M.x0 + s * 0.95 * (lu - back); M.z = M.z0 + c * 0.95 * (lu - back); M.y = M.y0 + 0.55 * Math.sin(Math.PI * lu) * (t < 1.16 ? 1 : 0); M.lean = -0.25 * sm(0.62, 0.8, t) + 0.6 * lu * (1 - back); M.u += dt; M.pose(); M.lean *= 1;
  if (t > 1.14 && !o.got) { o.got = 1; sfx('bash'); sfx('shatter'); G.shake = 1.3; F.shatter(P.x, P.y + 0.4, P.z, 1.6, 18, [[0.16, 0.12, 0.10], [0.7, 0.5, 0.2]], 1); P.eaten = 1; }
  if (t > 2.05) { M.reset(); end(); o.done(); }
}
const end = () => { op = null; P.ri = P.sit = null; if (G.mode === 'act') G.mode = 'play'; };

// 這個角度的鏡頭背後有多少空間：地面上用射線量，關卡裡直接借關卡的鏡頭試擺一次
const open = (X, Q, y) => { const o = H.sitOff(), e = new V(-Math.cos(y), 0, Math.sin(y)), p = new V(X, P.y + 1.6, Q), w = ray(p, e, o + 0.2), c = p.clone().addScaledVector(e, Math.max(0, w - 0.2)); return Math.min(ray(c, new V(-Math.sin(y), 0.17, -Math.cos(y)).normalize(), 4.6), 4.6) - Math.max(0, o - w + 0.2) * 1.5; };
const room = (X, Q, y) => { const d = D.d, q = d.P, h = D.H, k = [q.x, q.z, d.cd, h.o2, h.off, h.camD], o = H.sitOff(); Object.assign(h, { o2: undefined, off: o, camD: 4.4 }); q.x = X; q.z = Q; d.yaw = y; d.pit = 0.17; d.cd = 4.4; d.view(1); const c = d.cam.position, dx = c.x - X, dz = c.z - Q, l = Math.hypot(dx, dz) || 1; let r = d.cd - (o - h.o2) * 1.5; for (const [x, z, Y] of d.TORCH) { const u = clamp(((x - X) * dx + (z - Q) * dz) / l, 0, l + 0.6); if (Math.abs(Y + 1.5 - c.y) < 2 && Math.hypot(x - X - dx / l * u, z - Q - dz / l * u) < 0.6) r -= 3; } [q.x, q.z, d.cd, h.o2, h.off, h.camD] = k; return r; };
// 鏡頭從哪一側看過去：先試靠近現在視角的那側，背後要有空間，不然就換一側
const pick = q => { const l = Math.hypot(P.x - q.x, P.z - q.z) || 1, b = Math.atan2(q.x - P.x, q.z - P.z), s = angd(b, cam.yaw) < 0 ? -1 : 1, X = q.x + (P.x - q.x) / l * 1.75, Q = q.z + (P.z - q.z) / l * 1.75; let best = b, bd = -1; for (const a of [0.72 * s, -0.72 * s, 0.35 * s, -0.35 * s, 1.25 * s, -1.25 * s, 0, 1.9 * s, -1.9 * s, 2.5 * s, -2.5 * s]) { const y = b + a, d = D.k ? room(X, Q, y) : open(X, Q, y); if (d > bd + 0.3) { bd = d; best = y; } if (d > 4.3) break; } return best; };
// 坐到火邊。q：{ x, y, z, done 坐定之後（休息、打開選單） }；第一次點火只蹲下來伸手，點著就起身
export function sit(q) { const x = P.x - q.x, z = P.z - q.z, a = Math.atan2(x, z), l = Math.hypot(x, z); let p = null; for (const r of q.light ? [1.35, 1.6] : [1.75, 1.95, 1.55]) if (p = Math.abs(l - r) < 0.03 ? { pt: () => [P.x, P.z], t: 0.2 } : path([q.x, q.z], q.y, a, r)) break; if (!begin({ ty: q.light ? 'light' : 'sit', ...q, p, m: p ? p.t : 0.25 })) return false; if (!q.light) { P.sit = { x: q.x, z: q.z, k: 0 }; op.cy = pick(q); } return true; }
function light(o, dt) {
  const r = P.ri, t = o.t - o.m; if (o.p && t < 0) at(...o.p.pt(sm(0, o.m, o.t))); face(o.x, o.z, dt); const k = sm(-0.05, 0.5, t) * (1 - sm(1.15, 1.7, t)); r.k = 0.5 * k; r.lean = 0.12 * k; r.w = sm(-0.1, 0.3, t) * (1 - sm(1.3, 1.65, t)); r.hr = sm(0.2, 0.42, t) * (1 - sm(1.2, 1.36, t)); r.a = sm(0.25, 0.55, t) * (1 - sm(1.15, 1.6, t));
  v.set(o.x, o.y + 0.75, o.z); H.bodyLocal(v); r.R.set(clamp(v.x - 6, -24, 6), v.y, v.z); r.L.set(34, 62, 24); if (t > 0.35 && !o.got && Math.random() < dt * 30) F.glow.add({ x: o.x + R(-0.2, 0.2), y: o.y + 0.7, z: o.z + R(-0.2, 0.2), vy: R(0.4, 1.2), s: 0.07, l: 0.4, c: [1, 0.7, 0.25] });
  if (t > 0.78 && !o.got) { o.got = 1; o.done(); } if (t > 1.72) end();
}
function rest(o, dt) {
  const r = P.ri, s = P.sit; if (!o.up) {
    const t = o.t - o.m; if (o.p && t < 0) at(...o.p.pt(sm(0, o.m, o.t))); face(o.x, o.z, dt); if (t > 0.3 && !o.s1) { o.s1 = 1; sfx('sit'); F.puff(P.x, P.y, P.z, 4, { s: 0.7, a: 0.3 }); }
    s.k = sm(0, 1, t); r.k = sm(0.18, 1.0, t); r.w = sm(-0.05, 0.42, t); r.hr = sm(0.42, 0.72, t); r.a = sm(0.42, 0.95, t); r.lean = 0.20 * sm(0.1, 0.5, t) - 0.10 * sm(0.55, 1.1, t); if (t > 1.1 && !o.got) { o.got = 1; o.done(); }
    if (o.got && G.mode === 'play') { G.mode = 'act'; o.up = 1; o.t = 0; sfx('sit'); }
  } else { const t = o.t; s.k = 1 - sm(0.1, 0.9, t); r.lean = 0.10 + 0.12 * sm(0, 0.3, t) - 0.22 * sm(0.4, 0.9, t); r.k = 1 - sm(0.15, 0.85, t); r.hr = 1 - sm(0.3, 0.5, t); r.w = 1 - sm(0.5, 0.88, t); r.a = 1 - sm(0.35, 0.8, t); if (t > 0.92) return end(); }
  // 坐著：一手搭膝，一手偶爾伸向火堆取暖；呼吸
  const b = Math.sin(W.t * 1.5), h = sm(0.1, 0.7, Math.sin(W.t * 0.42 + 0.5)); r.breathe = b * 0.9 * r.k; r.R.set(-34 + 10 * h, 88 + b * 0.7 + 14 * h, 34 + 20 * h); r.L.set(35, 87 + b * 0.7, 36);
  cam.yaw += angd(cam.yaw, op.cy) * Math.min(1, dt * 2.6) * s.k; cam.pit += (0.17 - cam.pit) * Math.min(1, dt * 3) * s.k;
}
export function step(dt) { if (!op) return; if (P.hp <= 0) { clear(); return; } op.t += dt; P.face = 0; P.cd = Math.max(P.cd, 0); ({ chest, sit: rest, light, bite: biteStep })[op.ty](op, dt); }
