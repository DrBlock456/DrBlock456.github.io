// 鎖定敵人：鏡頭跟著牠、主角面向牠；左右快速一撥就換下一個
import * as T from './three.js?v=8e88a9e7';
import { G, clamp, angd } from './state.js?v=8e88a9e7';
import { W, ray } from './world.js?v=8e88a9e7';
import { P, cam, WP } from './hero.js?v=8e88a9e7'; import { sfx } from './audio.js?v=8e88a9e7';
const V = T.Vector3, v = new V(), o = new V(), s = new V(), HOLD = 2.2; let fl = 0, cd = 0, hid = 0, tk = 0, rec = 0, nxt = 0, vp = 0.16, dot, last; // vp：鎖定時鏡頭的俯角，跟平常走路時一樣
// 還沒現身的敵人不能鎖：睡著的、躲在水裡的、裝死還沒起身的、假裝成寶箱的
const ok = e => !e.dead && !e.mute && e.st !== 'sleep' && e.st !== 'spawn' && e.on !== false && !(e.e?.nk === 'sham' && !e.e.wk);
const big = e => e.dragon || e.t?.king, far = e => (big(e) ? 80 : 30) + (e.r || 0), dist = e => Math.hypot(e.x - P.x, e.z - P.z);
function see(e) { o.set(P.x, P.y + 1.8, P.z); v.copy(e.aim).sub(o); const l = v.length(); return l < 1.5 || ray(o, v.divideScalar(l), l) >= l - e.r - 1; }
// 畫面上的位置；在背後或畫面外就不算
function scr(e, m = 1) { s.copy(e.aim).applyMatrix4(G.cam.matrixWorldInverse); if (s.z > -0.5) return null; s.applyMatrix4(G.cam.projectionMatrix); return Math.abs(s.x) < m && Math.abs(s.y) < m * 1.4 ? [s.x, s.y] : null; }
function pick(dir = 0, max = 0) {
  const cur = P.lk, x0 = cur && scr(cur, 9)?.[0] || 0; let b = null, bs = 1e9;
  for (const e of G.en) { if (e === cur || !ok(e)) continue; const l = dist(e); if (l > (max || far(e) - 3) || !W.dun && Math.abs(e.y - P.y) > 26 || W.dun && Math.abs(e.y - P.y) > 9) continue; const q = scr(e, dir ? 1.3 : max ? 0.6 : 1.02); if (!q) continue; // 打倒目標後只接著鎖眼前的，不會把鏡頭甩到旁邊或背後
    let k; if (dir) { const dx = (q[0] - x0) * dir; if (dx < 0.02) continue; k = dx + l * 0.012; } else k = (q ? Math.abs(q[0]) * 1.1 + Math.abs(q[1]) * 0.3 : 1.5) + l * 0.045 - (big(e) ? 0.6 : 0); if (k < bs && see(e)) { bs = k; b = e; } }
  return b;
}
const set = e => { if (e && !P.lk) vp = clamp(cam.pit, 0.12, 0.34); P.lk = e; P.lp = 0; hid = fl = nxt = 0; for (const b of document.querySelectorAll('[data-k=lock]')) b.classList.toggle('lk', !!e); };
export const free = () => { if (P.lk) set(null); };
// 按一下鎖定，再按一下解除；附近沒有敵人就把鏡頭轉到主角背後
export function toggle() { if (P.lk) { free(); return; } const e = pick(); if (e) { set(e); cd = 0.25; sfx('ui'); } else rec = 0.35; }
// 鎖定時轉視角：左右撥動換目標；拿槍時上下可以微調準心，用來打頭
export function look(dx, dy) { if (!P.lk) { rec = 0; return false; } fl += dx; if (!P.mh && P.aiming) P.lp = clamp(P.lp + dy * 0.6, -0.30, 0.22); else vp = clamp(vp + dy, -0.25, 0.75); if (cd <= 0 && Math.abs(fl) > 0.2) { const e = pick(Math.sign(fl)); fl = 0; cd = 0.38; if (e) { set(e); sfx('ui'); } } return true; }
export function step(dt) {
  cd -= dt; fl *= Math.exp(-6 * dt); if (rec > 0) { rec -= dt; const k = 1 - Math.exp(-14 * dt); cam.yaw += angd(cam.yaw, P.yaw) * k; cam.pit += (0.14 - cam.pit) * k; }
  const e = P.lk; if (!e) return; if (P.hp <= 0 || P.fl || last && last.out !== !W.dun || !G.en.includes(e) && !e.dead) { free(); return; }
  if (!ok(e)) { nxt += dt; if (nxt > 0.4) { set(pick(0, 18)); if (P.lk) sfx('ui'); } if (!P.lk || e.dead) return; } else nxt = 0;
  const l = dist(e); if (l > far(e) + 5) { free(); return; } if ((tk -= dt) < 0) { tk = 0.2; hid = see(e) ? 0 : hid + 0.2; } if (hid > HOLD) { free(); return; }
  const a = e.aim, off = cam.off ?? 0.62, h = P.y + (cam.up || 0) + (P.mount ? 3.3 : 1.95), rx = -Math.cos(cam.yaw) * off, rz = Math.sin(cam.yaw) * off, dx = a.x - P.x - rx, dz = a.z - P.z - rz, d = Math.hypot(dx, dz), gun = !P.mh && P.aiming;
  // 貼得很近時目標角度變化太快，跟慢一點，畫面才不會甩
  const k = 1 - Math.exp(-dt * (P.aiming ? 18 : 11) * clamp(d / 2.2, 0.25, 1)), y = Math.atan2(dx, dz), q = -Math.atan2(a.y - h, Math.max(d, gun ? 1 : 3.2)), p = gun ? clamp(q + P.lp, -0.62, 0.8) : clamp(vp, Math.min(0.75, q - 0.30), Math.max(P.mh ? -0.10 : -0.4, q + 0.46)); // 沒瞄準時維持平常的角度，敵人快超出畫面才稍微抬頭或低頭
  cam.yaw += clamp(angd(cam.yaw, y) * k, -6 * dt, 6 * dt); cam.pit += (p - cam.pit) * k;
}
export function mark(w, h) {
  dot ??= document.querySelector('#lk'); last = { out: !W.dun }; const e = P.lk; let on = false; if (e && !e.dead && G.mode === 'play') { s.copy(e.aim).project(G.cam); if (s.z < 1) { on = true; dot.style.transform = `translate(${((s.x + 1) / 2 * w).toFixed(1)}px,${((1 - s.y) / 2 * h).toFixed(1)}px)`; } } if (dot.hidden === on) dot.hidden = !on;
}
export const hidden = () => hid > 0;
