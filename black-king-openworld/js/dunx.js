// 各關卡專屬的內容：出入口、謎題、結尾
import * as T from './three.js?v=ea65960b';
import { gm, lam } from './world.js?v=ea65960b';
import { G, S, clamp } from './state.js?v=ea65960b';
import * as F from './fx.js?v=ea65960b';
import { P } from './hero.js?v=ea65960b';
import { sfx } from './audio.js?v=ea65960b';
import { iceRoom } from './ice.js?v=ea65960b';
export const EXTRA = {};
// ---- 腐木棋寨：小卒升變 ----
// 五個毒池排成一列，石卒從東邊往西走。三道水閘各自牽動幾個池；池號從石卒那頭數起
const CN = ['一', '二', '三', '四', '五'], VAL = [[4, 5], [1, 2], [2, 3, 4]], WET0 = [2, 3, 5];
EXTRA.blight = (d, D) => {
  const X = i => -13.5 + (2.5 - i) * 1.45, Z = 9, sc = d.scene, st = { at: 0, x: 0, wet: new Set(WET0), n: 0, solved: !!S.pz.pawn, k: 0 }, wm = new T.MeshBasicMaterial({ color: 0x4f7a16, transparent: true, opacity: 0.62, depthWrite: false }), pools = [];
  for (let i = 1; i <= 5; i++) { const m = new T.Mesh(new T.BoxGeometry(1.36, 1, 6.9), wm); m.position.set(X(i), 1.1, Z); m.scale.y = 0.04; sc.add(m); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#2a2016'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffd98a'; g.font = '900 44px serif'; g.textAlign = 'center'; g.fillText(CN[i - 1], 32, 48); const s = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.1), new T.MeshBasicMaterial({ map: Object.assign(new T.CanvasTexture(c), { colorSpace: T.SRGBColorSpace }), fog: false })); s.position.set(X(i), 1.75, Z - 4.0); sc.add(s); pools.push(m); }
  const wood = new T.MeshLambertMaterial({ color: 0x6b4a2a }), iron = new T.MeshLambertMaterial({ color: 0xb8542c }), vs = [[-16.6, 13], [-13.2, 13], [-9.8, 13]].map(([x, z], i) => { const g = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 1.1, 8), wood), w = new T.Group(); p.position.y = 0.55; w.add(new T.Mesh(new T.TorusGeometry(0.42, 0.07, 6, 18), iron)); for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(0.84, 0.07, 0.07), iron); b.rotation.z = k * 1.047; w.add(b); } w.position.y = 1.25; g.add(p, w); g.position.set(x, 1, z); g.rotation.y = Math.PI; sc.add(g); return { x, z, w, t: 0 }; });
  const board = new T.Mesh(new T.BoxGeometry(1.5, 1, 0.12), wood), post = new T.Mesh(new T.BoxGeometry(0.14, 1.6, 0.14), wood); board.position.set(-8.6, 2.3, 12.6); board.rotation.y = -2.3; post.position.set(-8.6, 1.6, 12.7); sc.add(board, post);
  const { pawn, gateG: gate, gateW: wall } = d.H; let queen = null;
  const sync = () => { if (st.solved) { gate.visible = false; wall.y0 = wall.y1 = -999; if (pawn) pawn.visible = false; } }; sync();
  const reset = () => { st.at = 0; st.wet = new Set(WET0); st.n = 0; };
  const win = () => { st.k = 0.01; sfx('charge'); G.toast('石卒走到底線：升變！'); };
  const sign = () => D.api.sign('小卒升變', ['把石卒往西推過五個毒池，走到底線就能升變成皇后。', '石卒要浮著才推得動：<b>腳下的池</b>和<b>前面的池</b>都要有水。起點是石地，不用水。', ...VAL.map((v, i) => `水閘${CN[i]}：切換第 ${v.map(k => CN[k - 1]).join('、')} 池的水`)], 'pawn', '一、二、三，推兩次；二、三，推兩次；一、三，推最後一次。（先按「重新排水」）');
  return {
    enter() { reset(); sync(); },
    end() { if (st.solved) return; G.toast('鐵閘上刻著皇后的紋章。讓石卒走到底線，也許打得開'); },
    opts(add) {
      if (st.solved) return; if (st.k) return;
      add(-8.6, 1, 12.6, 1.5, '看木牌', sign);
      vs.forEach((v, i) => add(v.x, 1, v.z, 1.5, `轉動水閘${CN[i]}`, () => { for (const k of VAL[i]) st.wet.has(k) ? st.wet.delete(k) : st.wet.add(k); v.t += Math.PI; st.n++; sfx('pump'); sfx('splash'); }));
      const a = st.at; if (a < 5) { const can = st.wet.has(a + 1) && (a === 0 || st.wet.has(a)); add(X(a) + 1, 1, Z, 1.9, '往西推石卒', () => { if (Math.abs(st.x - st.at) > 0.05) return; if (!can) { sfx('no'); D.api.fail('pawn'); return G.toast(st.wet.has(a + 1) ? '石卒擱淺了，腳下的池沒有水' : `第${CN[a]}池沒有水，石卒推不過去`); } st.at++; sfx('gate2'); if (st.at === 5) setTimeout(win, 900); }); }
      add(-5.6, 1, 8, 1.4, '重新排水（石卒回到起點）', () => { reset(); sfx('gate2'); });
    },
    step(dt) {
      st.x += clamp(st.at - st.x, -dt * 1.6, dt * 1.6); if (pawn) { const u = Math.max(1, Math.round(st.x)), w = pools[u - 1].scale.y; pawn.position.set(X(st.x), 1.08 + (st.x > 0.5 ? w * 0.7 : 0), Z); }
      pools.forEach((m, i) => { const t = st.wet.has(i + 1) ? 0.55 : 0.04; m.scale.y += (t - m.scale.y) * Math.min(1, dt * 3); m.position.y = 1.08 + m.scale.y / 2; }); for (const v of vs) v.w.rotation.z += (v.t - v.w.rotation.z) * Math.min(1, dt * 5);
      if (st.k && !st.solved) { st.k += dt; const x = X(5); if (st.k < 1.6) { F.spark(x, 1.5 + st.k, Z, 4, [1, 0.85, 0.4], 5); } else if (!queen) { queen = new T.Group(); const m = new T.Mesh(gm('queen'), lam('queen', { k: 'B', m: { color: 0x86709a, emissive: 0x1a0a24 } })); queen.add(m); queen.scale.setScalar(0.03); queen.rotation.y = -Math.PI / 2; sc.add(queen); if (pawn) pawn.visible = false; F.flash(x, 2.5, Z, 5, [1, 0.9, 0.6], 0.4, 2); sfx('win'); G.shake = 0.6; } if (queen) { const u = clamp((st.k - 2.6) / 0.7, 0, 1); queen.position.set(x - u * u * 5.2, 1.05, Z); if (u >= 1) { st.solved = true; S.pz.pawn = 1; sync(); F.shatter(-21.4, 1, Z, 4, 60, [[0.33, 0.31, 0.29], [0.5, 0.45, 0.4]], 1.8); F.boom(-21.4, 1.4, Z, 4); sfx('boom'); G.shake = 1; D.save(); D.api.store(); G.toast('皇后撞開了王門，後面有一座升降機'); } } }
      else if (queen && queen.visible) { st.k += dt; if (st.k > 6) { F.flash(queen.position.x, 3, Z, 3, [0.8, 0.6, 1], 0.3); queen.visible = false; } }
    }
  };
};
// ---- 蒼月鏡廊：兩位白后、影子之門 ----
EXTRA.mirror = (d, D) => {
  const q = d.foes.filter(e => e.ty === 'e'), seal = d.gates.find(g => g.ty === 'seal'); let lock = 0;
  const sign = () => D.api.sign('影子之門', ['三座燈籠各拿著王冠的一片，影子落在盡頭的白牆上。', '<b>轉動燈籠</b>，影子就會移動、傾斜。讓三片影子在牆中央拼成一頂王冠。', '影子越接近正確的位置，邊緣就越亮。'], 'crown', '從左到右，照現在的樣子各轉：' + d.lanterns.map(l => `<b>${(6 - l.k) % 6}</b> 次`).join('、') + '。');
  return {
    end() { D.save(); D.api.void(); },
    opts(add) { if (!d.solved) add(9.5, 24, -226, 1.9, '看石碑', sign); },
    step(dt) {
      // 兩位白后落下來之後門會關上，打倒她們或倒下才會再打開
      const alive = q.filter(e => !e.dead), on = alive.some(e => !['wait', 'jump'].includes(e.st)) && P.hp > 0 && P.z < -171.5 && P.z > -212;
      if (alive.length && on && seal.open) { d.shutGate(seal); lock = 1; sfx('gate2'); } else if (lock && (!alive.length || P.hp <= 0 || P.z > -166)) { d.openGate(seal); lock = 0; }
      if (!alive.length && q.length && !S.camps.queens) { S.camps.queens = 1; D.save(); D.api.store(); G.toast('兩位白后倒下了，鏡廳盡頭的門可以打開了'); }
    }
  };
};
// ---- 南境大監牢：牢門、三座絞盤、典獄長 ----
EXTRA.prison = (d, D) => {
  const hall = d.gates.find(g => g.ty === 'hall'), exit = d.gates.find(g => g.ty === 'exit'); d.openGate(hall); hall.u = 1; D.api.wmake(d); const FL = ['地下二層', '地下一層', '守衛大廳'];
  return {
    gate(g, n) {
      if (g.ty === 'cell') { d.openGate(g); sfx('cage'); D.save(); D.api.store(); return D.api.cell(); }
      if (g.ty === 'exit') { if (!S.camps.warden) { sfx('no'); return G.toast('大門要用典獄長的鑰匙才打得開。他在最上層'); } d.openGate(g); sfx('gate'); D.save(); D.api.store(); return; }
      sfx('no'); G.toast('鐵柵從這裡抬不起來，要轉動同一層的絞盤');
    },
    winch(i, n) { G.toast(`通往${FL[i]}的鐵柵升起來了${n === 3 ? '。中央的升降機也能用了' : ''}`); },
    opts(add) { add(-9.6, 1.2, -15, 2.2, '和老黑兵說話', () => D.api.inmate()); },
    step(dt) {
      const b = G.boss?.cls === 'wd' && G.boss.on; if (!b && !hall.open) d.openGate(hall); if (b && hall.open) { d.shutGate(hall); sfx('gate2'); }
      if (!S.camps.warden && !G.boss && P.hp > 0 && G.mode === 'play' && P.y > 35 && P.z < 5.4 && P.z > -18) D.api.warden();
      D.api.wstand(dt, !S.camps.warden && P.y > 30);
    }
  };
};
// ---- 王城：王座廳的門與王座後的門 ----
EXTRA.castle = (d, D) => {
  const hall = d.gates.find(g => g.ty === 'hall'), king = d.gates.find(g => g.ty === 'king'), ice = iceRoom(d, D);
  return {
    enter: ice.enter, opts: ice.opts,
    step(dt) {
      ice.step(dt);
      const b = G.boss?.cls === 'sv' && G.boss.on; if (S.stage > 10) { if (!king.open) d.openGate(king); }
      if (!b && !hall.open) d.openGate(hall); if (b && hall.open) { d.shutGate(hall); sfx('gate2'); }
      if (S.stage === 9 && !G.boss && P.hp > 0 && G.mode === 'play' && P.y > 5 && P.y < 9 && P.z < -40 && P.z > -98 && Math.abs(P.x) < 33) D.api.king();
      D.api.stand(dt, S.stage < 11 && P.z < 40 && P.y > 4 && P.y < 12);
    }
  };
};
