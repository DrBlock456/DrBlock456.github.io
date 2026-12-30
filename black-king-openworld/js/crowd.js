// 讓怪變密集：地城照原本的配置，在每隻怪附近多站一兩隻（原本的怪位置不變，小頭目和精英不補；腐木棋寨本來就擠，不補）
import * as T from './three.js?v=104230d5';
import { CRUSH as GC, DROP as GD } from './dun/gear_level.js?v=104230d5'; import { DROP as CD, GATE as CG } from './dun/castle_level.js?v=104230d5'; import { GATE as PG } from './dun/prison_level.js?v=104230d5'; import { GATE as MG } from './dun/mirror_level.js?v=104230d5';
const { hypot, abs, sin, cos, PI, floor } = Math, none = () => 0;
// n：每隻怪平均多幾隻　to：補什麼（沒寫就補同一種，空的不補；p k a 是原本的白兵、騎士、毒箭兵）
const HOW = {
  prison: { n: 1, to: { lamp: 'p', chain: 'p', k: 'p', a: 'p' } },
  gear: { n: 1, to: { magnet: 'spring', wheel: 'spring', k: 'p', a: 'p' }, bad: (x, y, z) => near4(GD, x, y, z) || GC.some(c => abs(c[4] - y) < 1.5 && abs(c[0] - x) < 3) || hypot(x, z) < 5.5 && abs(y) < 1 },
  castle: { n: 0.9, to: { shield: 'p', xbow: '', lurk: '', a: 'p' }, bad: (x, y, z) => near4(CD, x, y, z) || CG.some(g => hypot(g[0] - x, g[1] - z) < 3) || abs(z - 57) < 2.4 && y < -12 }, mirror: { n: 1, to: { shard: 'p', moonk: 'k', dopp: 'p', a: 'p' }, bad: (x, y, z) => MG.some(g => hypot(g[0] - x, g[1] - z) < 3) },
  tomb: { n: 1, to: { monk: 'digger', headless: 'digger' } }, mine: { n: 1, to: { blast: 'miner' } }, sluice: { n: 1, to: { monk: 'drown' } }, crypt: { n: 1, to: { monk: 'digger', headless: 'sham' } },
  night: { n: 1.35, to: { archer: 'watch', cap: 'watch', garg: 'tear', spin: 'tear', hollow: 'watch', bell: '', exec: '', star: '' }, alt: { watch: 'hollow', tear: 'spin' } }
};
HOW.prison.bad = (x, y, z) => PG.some(g => abs(g[4] - y) < 4.5 && hypot(g[0] - x, g[1] - z) < 2.6);
const near4 = (D, x, y, z) => D.some(q => abs(q[3] - y) < 1 && hypot(q[0] + q[4] * 1.8 - x, q[1] + q[5] * 1.8 - z) < 1.8);
const kind = e => e.nk || e.ty, hash = (e, i) => { const v = sin(e.x0 * 17.17 + e.z0 * 41.73 + e.y0 * 5.3 + i * 9.7) * 24634.6345; return v - floor(v); };
export function crowd(d, k) {
  const W = HOW[k]; if (!W) return; const base = d.foes.filter(e => e.ty !== 'e'), src = {}; for (const e of base) if (!e.amb0 && !e.wy) src[kind(e)] ??= e; const five = !!d.floors.length, bad = W.bad || none, S0 = d.START, FR = five ? 8 : 7;
  const at = (e, x, z, y) => d.hAt(five ? e.f0 || e.f : { y }, x, z);
  // 站得下：地是平的、旁邊不是懸崖、不貼牆、離營火寶箱和別的怪夠遠
  const spot = (e, x, z, y) => {
    const h = at(e, x, z, y); if (h === null || abs(h - y) > 0.7 || d.hitWall(x, h + 0.1, z, 0.5)) return null; for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = at(e, x + sin(a) * 0.6, z + cos(a) * 0.6, h); if (q === null || abs(q - h) > 0.45) return null; }
    if (d.FIRE.some(q => abs(q[2] - h) < 3 && hypot(q[0] - x, q[1] - z) < FR) || d.chests.some(c => abs(c.y - h) < 1.5 && hypot(c.x - x, c.z - z) < 1.5) || S0 && abs(S0[2] - h) < 3 && hypot(S0[0] - x, S0[1] - z) < 9 || d.foes.some(o => abs(o.y0 - h) < 2 && hypot(o.x0 - x, o.z0 - z) < 1.7) || bad(x, h, z)) return null; return h;
  };
  // 從原本那隻走得過去才算數
  const way = (e, x, z) => { const l = hypot(x - e.x0, z - e.z0), n = Math.ceil(l / 0.35); let y = e.y0; for (let i = 1; i <= n; i++) { const X = e.x0 + (x - e.x0) * i / n, Z = e.z0 + (z - e.z0) * i / n, h = at(e, X, Z, y); if (h === null || abs(h - y) > 0.4 || i > 1 && d.hitWall(X, h + 0.1, Z, 0.3)) return null; y = h; } return y; };
  let owe = 0; base.forEach(e => {
    let nk = W.to[kind(e)] ?? kind(e); if (!nk || e.elite) return; owe += W.n; for (let c = 0; owe >= 1 && c < 2; c++) {
      owe--; const w = c || hash(e, 7) < 0.3 ? W.alt?.[nk] || nk : nk, s = src[w] || src[nk]; if (!s) return;
      for (let i = 0; i < 40; i++) {
        const a = hash(e, 1 + c) * 7 + i * 2.4, r = 2.4 + i * 0.1, x = e.x0 + sin(a) * r, z = e.z0 + cos(a) * r, y = way(e, x, z); if (y === null) continue; const h = spot(e, x, z, y); if (h === null) continue;
        const g = new T.Group(); g.rotation.order = 'YXZ'; d.scene.add(g); const o = { ...s, g, x0: x, y0: h, z0: z, amb0: e.amb0, wy: e.wy, more: 1 }; if (o.wy === undefined) delete o.wy; if (o.amb0 === undefined) delete o.amb0;
        if (s.b === s.g) o.b = o.e1 = o.e2 = g; else for (const n of ['b', 'e1', 'e2']) { o[n] = new T.Mesh(s[n].geometry, s[n].material); o[n].visible = false; g.add(o[n]); }
        if (five) { o.f = o.f0 = e.f0 || e.f; o.W = d.walls.filter(q => q.y1 - q.y0 > 0.5 && q.y0 < h + 5 && q.y1 > h - 5 && hypot(q.x - x, q.z - z) < 24); } else { o.f = { ...e.f, y: h }; o.W = []; }
        if (s.sh) { o.sh = s.sh.clone(); d.scene.add(o.sh); } if (s.yaw0 !== undefined) o.yaw0 = (e.yaw0 || 0) + (hash(e, 5 + c) - 0.5) * 1.6;
        if ('p2' in s) { o.p2 = null; if (e.p2 && w === 'watch') { const X = e.p2[0] + x - e.x0, Z = e.p2[1] + z - e.z0; if (way(o, X, Z) !== null && !d.hitWall(X, h + 0.1, Z, 0.5)) o.p2 = [X, Z]; } }
        d.reset(o); d.foes.push(o); break;
      }
    }
  });
}
