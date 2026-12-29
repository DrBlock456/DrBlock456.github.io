// 武器的取得與裝備欄：鐵匠鋪、插在石堆上的名器、兩格快捷欄
import * as T from './three.js?v=3dd79154';
import { scene, W, M, DYN, gm, lam, floorY, blocked } from './world.js?v=3dd79154';
import { loadModel } from './model.js?v=3dd79154'; import { RELIC } from './relic.js?v=3dd79154';
import { G, S } from './state.js?v=3dd79154';
import { olMesh } from './foes.js?v=3dd79154';
import * as F from './fx.js?v=3dd79154'; import { sfx } from './audio.js?v=3dd79154'; import * as H from './hero.js?v=3dd79154'; import { MW, SK } from './arms.js?v=3dd79154'; import * as Q from './stats.js?v=3dd79154'; import { KEY_IC, KEYQ, STONE_IC } from './trove.js?v=3dd79154';
const { P } = H, V = T.Vector3, { R } = F;
export const info = k => H.WP[k] || MW[k], isGun = k => !!H.WP[k], has = k => isGun(k) ? S.weapons.includes(k) : S.mel.includes(k);
export const ic = (k, c = '') => `<i class="ic i-${k} ${c}"></i>`;
let A; // main.js 給的工具：panel, closeP, talk, store, area, freeSpot, ELITES, X, Z
// ---- 得到武器 ----
// 先入袋，之後才演出：中途離開也不會弄丟
export function grant(k) { if (has(k)) return false; (isGun(k) ? S.weapons : S.mel).push(k); if (k === 'sword') S.sword = true; if (isGun(k)) P.ammo[k] = H.WP[k].mag; A.store(); need(k); return true; }
export async function gain(k, say, got) {
  if (!grant(k) && !got) return; sfx('win'); const q = info(k), e = S.eq;
  await A.talk(q.n, [...(say || []), q.desc + '。', ...(SK[k] ? [`戰技「${SK[k].n}」：${SK[k].d}。${G.touch ? '按發光的戰技鍵施放' : '按 T 施放'}，要消耗能量。`] : [])]);
  let i = e.s.indexOf(k); if (i < 0) i = e.s.indexOf(null); if (i >= 0) { e.s[i] = k; e.i = i; H.sync(); A.store(); return; }
  await new Promise(ok => A.panel(`<h3>帶上${q.n}？</h3><p style="text-align:center">快捷欄滿了，要換下哪一把？換下的會收進裝備欄，隨時可以換回來。</p>${e.s.map((o, i) => `<button data-a="${i}" class="wr">${ic(o)}<span>換下${info(o).n}</span></button>`).join('')}<button data-a="x" class="go">先收著</button>`, a => { if (a !== 'x') { e.s[+a] = k; e.i = +a; H.sync(); } A.store(); A.closeP(); ok(); }));
}
// ---- 裝備欄：左邊兩格快捷欄，中間所有武器，右邊說明。點一下或拖過去就換 ----
const GUNS = ['gun1', 'gun2', 'gun3', 'gun4', 'gun5', 'gun6', 'gun7', 'gun8', 'gun9'], MELS = ['knife', 'longsword', 'dagger', 'katana', 'greatsword', 'ultra', 'hammer', 'sword', 'scythe', 'spear', 'glaive', 'coffin', 'lampstaff', 'oath', 'khopesh', 'pick', 'maul', 'needle', 'censer', 'bastion', 'elder'];
const RT = { elder: [5, 2, 5], bastion: [5, 1, 4], censer: [4, 3, 4], gun9: [4, 2, 5], maul: [5, 1, 4], needle: [3, 5, 4], gun1: [4, 2, 2], gun2: [5, 1, 5], gun3: [3, 5, 1], gun4: [5, 1, 4], gun5: [3, 5, 2], gun6: [3, 3, 5], gun7: [4, 5, 4], gun8: [3, 2, 3], longsword: [2, 4, 2], knife: [1, 5, 1], dagger: [1, 5, 1], katana: [3, 4, 3], greatsword: [4, 2, 4], ultra: [5, 1, 5], hammer: [5, 1, 3], sword: [3, 4, 2], scythe: [3, 3, 3], spear: [3, 5, 4], glaive: [4, 2, 4], coffin: [5, 1, 4], lampstaff: [4, 3, 4], oath: [3, 4, 3], khopesh: [4, 3, 3], pick: [5, 1, 4] };
const isR = k => !!Q.RINGS[k];
// 裝備欄共用的格子：左邊兩把武器、兩枚戒指；中間是全部的武器和戒指
const LEFT = (e, sel) => [0, 1].map(i => { const k = e.s[i]; return `<button data-a="s${i}" data-w="${k || ''}" class="sl ${sel === i ? 'on' : ''}"><kbd>${i + 1}</kbd>${k ? ic(k) : '<i class="ic no"></i>'}<span>${k ? info(k).n + Q.plus(k) : '空格'}</span></button>`; }).join('') + `<div class="rs">${[0, 1].map(i => { const k = S.rw[i]; return `<button data-a="r${i}" class="rl ${sel === 'r' + i ? 'on' : ''}">${k ? Q.ringIcon(k) : '<i class="ic rg no"></i>'}<span>${k ? Q.RINGS[k].n : '戒指'}</span></button>`; }).join('')}</div>`;
const GRID = (e, cur) => { const tile = k => { const o = e.s.indexOf(k), h = has(k); return `<button data-a="${k}" ${h ? `data-w="${k}"` : ''} class="tl ${cur === k ? 'cu' : ''} ${o >= 0 ? 'eq' : ''} ${h ? '' : 'un'}">${o >= 0 ? `<kbd>${o + 1}</kbd>` : ''}${ic(k, h ? '' : 'dk')}<span>${h ? info(k).n + Q.plus(k) : '？？？'}</span></button>`; }, rt = k => { const h = S.rings.includes(k); return `<button data-a="${k}" class="tl ${cur === k ? 'cu' : ''} ${Q.worn(k) ? 'eq' : ''} ${h ? '' : 'un'}">${Q.ringIcon(k, h ? '' : 'dk')}<span>${h ? Q.RINGS[k].n : '？？？'}</span></button>`; };
  return `<h4>槍械</h4><div class="gr">${GUNS.map(tile).join('')}</div><h4>近戰武器</h4><div class="gr">${MELS.map(tile).join('')}</div><h4>戒指　${S.rings.length}／${Object.keys(Q.RINGS).length}</h4><div class="gr">${Object.keys(Q.RINGS).map(rt).join('')}</div><h4>道具</h4><p class="lo">${KEY_IC}<span><b>${KEYQ.n}　×${S.key}</b><br>${KEYQ.d}</span></p>`; };
const TIP = '<p class="tip">一次帶兩把武器、戴兩枚戒指。先點左邊的格子，再點想換上的東西；武器也可以直接拖過去。</p><button data-a="x" class="go">關閉</button>';
// 選到戒指時的畫面。sel 是 'r0' 或 'r1'
function ringKit(back, sel, cur) {
  const e = S.eq, q = Q.RINGS[cur], h = q && S.rings.includes(cur), w = S.rw.indexOf(cur), st = A.scroll();
  A.panel(`<h3>裝備欄</h3><div class="eqw"><div class="eqs">${LEFT(e, sel)}</div><div class="eqg">${GRID(e, cur)}</div><div class="eqi">${q ? `${Q.ringIcon(cur, h ? 'big' : 'big dk')}<b>${h ? q.n : '還沒找到'}</b>${h ? `<p class="sk"><b>${q.d}</b></p><p>${q.t}</p>` : '<p>？？？</p>'}${w >= 0 ? '<button data-a="roff">拿下來</button>' : ''}` : '<b>空的戒指格</b><p>點一枚戒指，就會戴在這一格。</p>'}</div></div>${TIP}`, a => {
    if (drag.t && performance.now() - drag.t < 400) return; if (a === 'x') return back(); if (/^s\d$/.test(a)) return kit(back, +a[1]); if (/^r\d$/.test(a)) return ringKit(back, a, S.rw[a[1]]); if (a === 'roff') { S.rw[w] = null; ringOk(); return ringKit(back, sel, cur); }
    if (!isR(a)) { if (has(a)) put(a, e.i); return kit(back, e.i, a); } wear(a, sel); ringKit(back, sel, a);
  }, 'eq'); A.scroll(st); drag.done = (k, i) => { put(k, i); kit(back, i, k); };
}
const ringOk = () => { sfx('coin'); H.calcStats(); A.store(); };
function wear(k, sel) { if (!S.rings.includes(k)) return; const i = +sel[1], o = S.rw.indexOf(k); if (o === i) return; if (o >= 0) [S.rw[o], S.rw[i]] = [S.rw[i], k]; else S.rw[i] = k; ringOk(); }
export function kit(back, sel = S.eq.i, cur = S.eq.s[sel] || S.eq.s[S.eq.i]) {
  if (isR(cur) || typeof sel === 'string') return ringKit(back, sel, cur);
  const e = S.eq, bar = (t, n) => `<p class="rt"><span>${t}</span><i style="--n:${n}"></i></p>`, st = A.scroll();
  const q = info(cur), h = has(cur), r = RT[cur], on = e.s.indexOf(cur);
  A.panel(`<h3>裝備欄</h3><div class="eqw"><div class="eqs">${LEFT(e, sel)}</div><div class="eqg">${GRID(e, cur)}</div><div class="eqi">${ic(cur, h ? 'big' : 'big dk')}<b>${h ? q.n + Q.plus(cur) : '還沒找到'}</b>${h ? `<p>${q.desc}。</p>${Q.up(cur) ? `<p class="sk"><b>強化 +${Q.up(cur)}</b>　傷害 +${Q.up(cur) * 8}%</p>` : ''}${bar('傷害', r[0])}${bar('速度', r[1])}${bar('距離', r[2])}${SK[cur] ? `<p class="sk"><b>戰技　${SK[cur].n}</b>（能量 ${SK[cur].c}）<br>${SK[cur].d}。</p>` : '<p class="sk"><b>沒有戰技</b></p>'}<p class="sk"><b>跳躍攻擊　${isGun(cur) ? '槍托墜擊' : q.j.nm}</b>${isGun(cur) ? '（跳起來按槍托）' : ''}</p>` : '<p>？？？</p>'}${on >= 0 && e.s.filter(Boolean).length > 1 ? '<button data-a="off">收起來</button>' : ''}</div></div>${TIP}`, a => {
    if (drag.t && performance.now() - drag.t < 400) return; if (a === 'x') return back(); if (/^s\d$/.test(a)) return kit(back, +a[1], e.s[+a[1]] || cur); if (/^r\d$/.test(a)) { ringKit(back, a, S.rw[a[1]]); return A.scroll(9999); } if (isR(a)) { const i = S.rw.indexOf(a), z = i >= 0 ? i : Math.max(0, S.rw.indexOf(null)); wear(a, 'r' + z); return ringKit(back, 'r' + z, a); } if (a === 'off') { e.s[on] = null; H.sync(); A.store(); return kit(back, sel, cur); }
    if (!has(a)) return kit(back, sel, a); put(a, sel); kit(back, sel, a);
  }, 'eq'); A.scroll(st);
  drag.done = (k, i) => { put(k, i); kit(back, i, k); };
}
function put(k, i) { const e = S.eq, o = e.s.indexOf(k); if (o === i) return; if (o >= 0) [e.s[o], e.s[i]] = [e.s[i], k]; else e.s[i] = k; e.i = i; need(k); sfx('slash'); H.sync(1); A.store(); }
// 拖放：滑鼠直接拖；手指往旁邊拖（上下是捲動）
const drag = { k: null, g: null, t: 0, done: null };
addEventListener('pointerdown', e => { const b = e.target.closest?.('.card.eq [data-w]'); if (b?.dataset.w && drag.done) { drag.k = b.dataset.w; drag.x = e.clientX; drag.y = e.clientY; drag.id = e.pointerId; } });
addEventListener('pointermove', e => { if (!drag.k || e.pointerId !== drag.id) return; if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.g = document.createElement('div'); drag.g.className = 'dg'; drag.g.innerHTML = ic(drag.k); document.body.append(drag.g); } drag.g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); for (const q of document.querySelectorAll('.eqs .sl')) q.classList.toggle('dr', q === s); });
const drop = e => { if (e.pointerId !== drag.id) return; const k = drag.k, g = drag.g; drag.k = drag.g = null; if (!g) return; g.remove(); drag.t = performance.now(); const s = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); if (s) drag.done(k, +s.dataset.a[1]); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
// ---- 模型在背景慢慢下載 ----
const LIST = ['smith', 'cairn', 'longsword', 'dagger', 'katana', 'greatsword', 'ultra', 'hammer', 'gun6', 'scythe', 'spear', 'glaive', 'gun7b', 'gun7', 'gun8', 'coffin', 'lampstaff', 'oath', 'khopesh', 'pick', 'gun9', 'maul', 'needle', 'censer', 'bastion', 'elder'], P_ = {}, wait = [];
export const need = k => P_[k] ??= (async () => { if (k === 'gun7') await need('gun7b'); if (!M[k] && LIST.includes(k)) M[k] = RELIC[k] ? RELIC[k]() : await loadModel(k); if (info(k)) H.addGuns([k]); else if (!M[k]) return; })().catch(() => { delete P_[k]; });
export async function loadArms() { for (const k of [...(S.eq?.s || []), ...LIST]) if (LIST.includes(k)) { await need(k); if (M[k]) for (let i = wait.length - 1; i >= 0; i--) if (wait[i].n.every(q => M[q])) wait.splice(i, 1)[0].f(); } }
const when = (n, f) => { if (n.every(q => M[q])) f(); else wait.push({ n, f }); };
// ---- 鐵匠鋪 ----
const SHOP = { gun1: 120, dagger: 150, longsword: 200, katana: 450, greatsword: 550, hammer: 800, ultra: 950, gun6: 1200 }, LORE = { sword: ['冰晶聖劍'], scythe: ['血鐮刀'], spear: ['龍膽亮銀槍'], glaive: ['鬼龍斬月刀'], gun8: ['毒龍涎'], coffin: ['裂棺巨斧'], lampstaff: ['送葬燈杖'], oath: ['斷誓軍刀'], khopesh: ['殘月彎刀'], pick: ['開山鎬'], gun9: ['墜星弓'], maul: ['鐘匠巨槌'], needle: ['星針'], censer: ['星爐'], bastion: ['雙城'], elder: ['初王大劍'], gun7: ['蜂王加特林'] };
async function smith() {
  if (!S.talk.sm) { S.talk.sm = 1; await A.talk('黑鐵匠', ['陛下！爐子還熱著，我一直等您回來。', '架上的都是我打的，從匕首到特大劍都有，付得起就拿走。', '更好的武器我打不出來。牠們散在各地，我把聽到的傳聞都記在牆上了。']); A.store(); } shop();
}
const KEYS = 2, KEYC = 3000; // 黑夜鑰匙：只賣兩把
function shop(keep) {
  const st = keep ? A.scroll() : 0, rows = Object.entries(SHOP).filter(([k]) => k !== 'gun1' || !has(k)).map(([k, c]) => `<button data-a="${k}" class="wr" ${has(k) || S.gold < c ? 'disabled' : ''}>${ic(k)}<span>${info(k).n}<br><small>${info(k).desc}</small><br><small class="sk">戰技　${SK[k].n}：${SK[k].d}</small></span><span>${has(k) ? '已有' : c + ' 金'}</span></button>`).join('');
  A.panel(`<h3>黑鐵匠</h3><p style="text-align:center">持有 ${S.gold} 金　強化石 ${S.stone} 顆</p><button data-a="up" class="go">強化武器</button><h4>架上的武器</h4>${rows}<h4>道具</h4><button data-a="key" class="wr" ${S.kb >= KEYS || S.gold < KEYC ? 'disabled' : ''}>${KEY_IC}<span>${KEYQ.n}<br><small>${KEYQ.d}</small><br><small class="sk">剩 ${KEYS - S.kb} 把　持有 ${S.key} 把</small></span><span>${S.kb >= KEYS ? '賣完了' : KEYC + ' 金'}</span></button><h4>傳說中的武器</h4>${Object.entries(LORE).map(([k, [n]]) => `<p class="lo">${ic(k, has(k) ? '' : 'dk')}<span><b>${n}</b>${has(k) ? '　已取得' : '<br>？？？'}</span></p>`).join('')}<button data-a="x" class="go">離開</button>`, async a => { if (a === 'up') return forge(); if (a === 'key') { if (S.kb >= KEYS || S.gold < KEYC) return; S.gold -= KEYC; S.kb++; S.key++; sfx('coin'); G.toast(`黑夜鑰匙 +1（共 ${S.key} 把）`); A.store(); return shop(1); } A.closeP(); if (!SHOP[a] || has(a) || S.gold < SHOP[a]) return; S.gold -= SHOP[a]; sfx('coin'); await gain(a); }); if (st) A.scroll(st);
}
// 用強化石強化武器：每級傷害 +8%，最高 +5
function forge(st = 0) {
  const L = [...GUNS, ...MELS].filter(has).sort((a, b) => S.eq.s.includes(b) - S.eq.s.includes(a));
  A.panel(`<h3>強化武器</h3><div class="stl">${STONE_IC}<span>強化石 <b>${S.stone}</b> 顆</span></div><p style="text-align:center">每強化一次，傷害 +8%，最高 +${Q.UPMAX}。強化石藏在各地的寶箱裡。</p>${L.map(k => { const u = Q.up(k), n = Q.NEED[u], m = u >= Q.UPMAX; return `<button data-a="${k}" class="wr" ${m || S.stone < n ? 'disabled' : ''}>${ic(k)}<span>${info(k).n}${Q.plus(k)}<br><small class="pips">${Array.from({ length: Q.UPMAX }, (_, i) => `<i class="${i < u ? 'on' : ''}"></i>`).join('')}</small></span><span>${m ? '已滿' : `要 ${n} 顆`}</span></button>`; }).join('')}<button data-a="x" class="go">返回</button>`, a => {
    if (a === 'x') return shop(); const n = Q.NEED[Q.up(a)]; if (!has(a) || Q.up(a) >= Q.UPMAX || S.stone < n) return; const y = A.scroll(); S.stone -= n; S.up[a] = Q.up(a) + 1; sfx('anvil'); sfx('win'); G.toast(`${info(a).n}${Q.plus(a)}　傷害 +${S.up[a] * 8}%`); A.store(); forge(y);
  }); if (st) A.scroll(st);
}
// 找一塊放得下鋪子的平地，正面朝向 (cx,cz)
function site(cx, cz, r0, r1) {
  let b = null, bs = 1e9; for (let r = r0; r <= r1; r += 1) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, dx = cx - x, dz = cz - z, q = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : dz > 0 ? 0 : 2; let lo = 1e9, hi = -1e9, bad = 0; for (let u = -4.4; u <= 4.4 && !bad; u += 1.1) for (let v = -3.4; v <= 5.6; v += 1.0) { const [X, Z] = rot(q, u, v), y = floorY(x + X, z + Z); if (y < 0.6 || blocked(x + X, z + Z, 0.55)) { bad = 1; break; } if (v < 3.2 && Math.abs(u) < 3.6) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } if (bad) continue; for (const o of G.inter) if (Math.hypot(o.x - x, o.z - z) < 6.5) bad = 1; if (bad) continue; const s = (hi - lo) * 12 + r * 0.12; if (s < bs) { bs = s; b = { x, z, q, y: lo, d: hi - lo }; } } return b;
}
const rot = (q, u, v) => q === 0 ? [u, v] : q === 1 ? [v, -u] : q === 2 ? [-u, -v] : [-v, u];
function stall(cx, cz, on, r0) {
  const s = site(cx, cz, r0, r0 + 24); if (!s) return null; const g = new T.Group(), m = new T.Mesh(gm('smith'), new T.MeshLambertMaterial({ map: lam('smith').map, emissive: 0x4a3a2a, emissiveMap: lam('smith').map })); m.castShadow = m.receiveShadow = true; g.add(m, olMesh('smith', 0.7)); g.scale.setScalar(0.1); g.position.set(s.x, s.y + 0.02, s.z); g.rotation.y = s.q * Math.PI / 2; scene.add(g);
  const D = [], box = (u, v, hu, hv, h) => { const [X, Z] = rot(s.q, u, v), o = s.q & 1 ? { hx: hv, hz: hu } : { hx: hu, hz: hv }; D.push({ x: s.x + X, z: s.z + Z, r: Math.hypot(hu, hv), h: s.y + h, on: true, ...o }); }; box(-1.4, -1.0, 1.35, 0.95, 5.8); for (const a of [-2.8, 2.8]) { box(a, 1.6, 0.2, 0.2, 3.1); box(a, -1.7, 0.2, 0.2, 4.1); } box(0.6, 0.6, 0.5, 0.45, 1.3); box(1.6, 0.8, 0.42, 0.42, 0.75); box(1.5, -1.2, 1.15, 0.35, 2.1); box(2.4, 0.5, 0.26, 0.3, 0.45); DYN.push(...D);
  const [nx, nz] = rot(s.q, 0.55, 1.75), n = new T.Group(), nm = new T.MeshLambertMaterial({ map: lam('rook').map, color: 0x5a5560 }), b = new T.Mesh(gm('rook'), nm); b.castShadow = true; n.add(b, olMesh('rook', 0.8)); n.scale.setScalar(0.0155); const x = s.x + nx, z = s.z + nz; n.position.set(x, floorY(x, z), z); n.rotation.y = g.rotation.y; scene.add(n); const nd = { x, z, r: 0.5, h: 99, on: true }; DYN.push(nd);
  const [fx, fz] = rot(s.q, -1.4, 0.3), L = { x: s.x + fx, y: s.y + 0.75, z: s.z + fz }; G.inter.push({ x, z, r: 3.4, on, t: '和黑鐵匠交談', act: smith });
  // 遠遠就認得出來：手上的鎚子、棚頂的劍與鎚招牌、煙囪
  const w3 = (u, v, h) => { const [X, Z] = rot(s.q, u, v); return { x: s.x + X, y: s.y + h, z: s.z + Z }; }, arm = (k, sc) => { const a = new T.Group(), q = new T.Mesh(gm(k), lam(k)); q.castShadow = true; a.add(q, olMesh(k, 0.8)); a.scale.setScalar(sc); return a; };
  const hand = new T.Group(), hm = arm('hammer', 0.0078 / 0.0155); hm.position.z = 0.34 / 0.0155; hand.add(hm); hand.position.set(-46, 68, 14); n.add(hand);
  const sg = new T.Group(), bd = new T.Mesh(new T.CylinderGeometry(0.98, 0.98, 0.14, 28).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: 0x8c241c })), rim = new T.Mesh(new T.TorusGeometry(0.98, 0.09, 8, 36), new T.MeshLambertMaterial({ color: 0xc8963a, emissive: 0x3a2408 })), ln = new T.Mesh(new T.TorusGeometry(0.98, 0.13, 6, 36), new T.MeshBasicMaterial({ color: 0x0c0806, side: T.BackSide })); bd.castShadow = true; sg.add(bd, rim, ln);
  for (const [k, sc, d, mid] of [['longsword', 0.0195, -1, 43], ['hammer', 0.0125, 1, 10]]) { const p = new T.Group(), a = arm(k, sc); a.rotation.x = -Math.PI / 2; a.position.y = -mid * sc; p.add(a); p.rotation.z = d * 0.72; p.position.z = d < 0 ? 0.22 : 0.5; sg.add(p); }
  const sp = w3(0, 2.2, 4.15); sg.position.set(sp.x, sp.y, sp.z); sg.rotation.y = g.rotation.y; scene.add(sg); sg.userData.x = s.x; sg.userData.z = s.z;
  const o = { g, n, s, L, x, z, on, hand, ch: w3(-1.05, -0.95, 5.95), av: w3(0.6, 0.6, 1.12), back: g.rotation.y + Math.PI, u: 0, hit: 0 }; ST.push(o); g.userData.x = n.userData.x = s.x; g.userData.z = n.userData.z = s.z; return o;
}
const ST = [], PK = []; export const spots = { ST, PK };
// ---- 插在石堆上的名器 ----
function relic(k, at, ok, no, say) {
  const [x, z] = A.freeSpot(...at, 1.5), g = new T.Group(), c = new T.Mesh(gm('cairn'), lam('cairn')), w = new T.Group(), gun = isGun(k), y = floorY(x, z); c.scale.setScalar(0.055); c.castShadow = c.receiveShadow = true; const a = new T.Mesh(gm(k), lam(k)); a.castShadow = true; w.add(a, olMesh(k, 0.8)); if (k === 'gun7') { const b = new T.Mesh(gm('gun7b'), lam('gun7b')); b.position.set(0, 2, 20); const l = olMesh('gun7b', 0.8); l.position.copy(b.position); w.add(b, l); }
  const s = gun ? 0.0105 : 0.0092; w.scale.setScalar(s); w.rotation.set(-Math.PI / 2 + 0.10, 0.6, 0, 'YXZ'); const lo = gm(k).boundingBox.min.z; w.position.y = 0.42 - lo * s - (gun ? 0.22 : 0.42); g.add(c, w); g.position.set(x, y + 0.02, z); scene.add(g); g.userData.x = x; g.userData.z = z; DYN.push({ x, z, r: 0.8, h: y + 0.5, on: true }); const o = { k, x, y, z, w, ok, top: y + w.position.y + gm(k).boundingBox.max.z * s }; PK.push(o);
  G.inter.push({ x, z, r: 2.8, on: () => !has(k), get t() { return ok() ? `拔起${info(k).n}` : info(k).n; }, async act() { if (!ok()) return G.toast(no); w.visible = false; sfx('chest'); F.spark(x, y + 1.4, z, 50, C[k], 8, { s: 1.6 }); F.arc({ x, y: y + 0.5, z, full: 1, s0: 0.5, s1: 4, l: 0.6, c: C[k] }); G.shake = 0.4; await gain(k, say); } });
}
const C = { scythe: [1, 0.12, 0.16], spear: [0.7, 0.88, 1], glaive: [0.25, 1, 0.58], gun8: [0.5, 1, 0.2], gun7: [1, 0.72, 0.25] };
export function buildKit(api) {
  A = api; const { X, Z, ELITES: E } = A, el = (k, dx, dz) => [X(E[k].c[0]) + dx, Z(E[k].c[1]) + dz];
  when(['smith', 'longsword', 'hammer'], () => { stall(...W.P.village, () => true, 11); stall(X(970), Z(1001), () => !!S.camps.town, 19); });
  when(['cairn', 'scythe'], () => relic('scythe', el('east', 0, 5), () => !!S.elites.east, '東岬白后還守著它', ['你握住刀柄，刀刃上的血像是剛染上去的。']));
  when(['cairn', 'spear'], () => relic('spear', el('west', 0, 6), () => !!S.elites.west, '海崖白后還守著它', ['槍身冰涼，紅纓在海風裡翻飛。']));
  when(['cairn', 'glaive'], () => relic('glaive', el('moor', 0, 6), () => !!S.elites.moor, '荒原白后還守著它', ['刀面上的青龍睜開了眼睛。']));
  when(['cairn', 'gun8'], () => relic('gun8', [W.lair[0] + 9, W.lair[1] + 9], () => S.stage >= 4, '毒龍還在這裡', ['龍爪還緊緊抓著那顆毒珠。']));
  when(['cairn', 'gun7', 'gun7b'], () => relic('gun7', [X(880) + 16, Z(752) + 10], () => S.stage >= 8, '機甲還在城門前', ['機甲的右手摔斷在這裡，六根槍管還是燙的。']));
}
let ft = 0; export function updateKit(dt) {
  for (const o of ST) { const far = Math.hypot(o.s.x - P.x, o.s.z - P.z); if (far > 190 || !o.on()) continue;
    // 爐煙：很遠就看得到的一道煙柱
    if (Math.random() < dt * 6) { const g = R(0.58, 0.72) * (Math.abs(W.day % 1 - 0.5) > 0.27 ? 0.5 : 1); F.dust.add({ x: o.ch.x + R(-0.15, 0.15), y: o.ch.y, z: o.ch.z + R(-0.15, 0.15), vx: R(0.25, 0.6), vy: R(1.2, 1.7), vz: R(-0.15, 0.2), s: R(0.45, 0.6), gs: 0.40, l: R(6, 8.5), c: [g, g * 0.95, g * 0.9], a: 0.62, vr: R(-0.4, 0.4), dr: 0.06 }); }
    if (far > 60) continue; const near = Math.hypot(P.x - o.x, P.z - o.z) < 6;
    // 爐口的火光
    if ((o.fk = (o.fk || 0) - dt) < 0) { o.fk = 0.07; F.glow.add({ x: o.L.x, y: o.L.y + 0.25, z: o.L.z, s: R(1.15, 1.5), l: 0.16, c: [0.8, 0.34, 0.08], a: 0.42 }); F.glow.add({ x: o.L.x, y: o.L.y + 0.1, z: o.L.z, s: R(0.5, 0.7), l: 0.14, c: [1, 0.62, 0.22], a: 0.5 }); }
    // 打鐵：連敲四下，停一會兒；陛下走近就放下鎚子轉過身來
    if (near) { o.u = 0; o.hit = 0; } else { o.u += dt; const T4 = 0.78, c = o.u % 5.4, i = Math.floor(c / T4), q = c / T4 - i; o.sw = i < 4 ? (q < 0.62 ? -1.25 * Math.sin(q / 0.62 * Math.PI / 2) : q < 0.78 ? -1.25 * (1 - (q - 0.62) / 0.16) + 0.1 * (q - 0.62) / 0.16 : 0.1 * (1 - (q - 0.78) / 0.22)) : 0; const k = Math.floor(o.u / 5.4) * 4 + Math.min(4, i + (q > 0.78 ? 1 : 0)); if (k > o.hit) { o.hit = k; F.spark(o.av.x, o.av.y, o.av.z, 16, [1, 0.72, 0.25], 4.2, { s: 1.1 }); F.flash(o.av.x, o.av.y, o.av.z, 0.42, [1, 0.6, 0.2], 0.09); if (far < 38) sfx(far < 15 ? 'anvil' : 'anvilf'); } }
    o.hand.rotation.x += ((near ? 0.75 : o.sw || 0) - o.hand.rotation.x) * (near ? Math.min(1, dt * 6) : 1); o.hand.position.y = 66 + 26 * Math.max(0, -o.hand.rotation.x / 1.25); if (!near) { let q = (o.back - o.n.rotation.y) % 6.2832; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; o.n.rotation.y += q * Math.min(1, dt * 4); }
    if (Math.random() < dt * 9) F.glow.add({ x: o.L.x + R(-0.4, 0.4), y: o.L.y - 0.1, z: o.L.z + R(-0.25, 0.25), vy: R(0.6, 1.4), s: R(0.08, 0.2), gs: 0.1, l: 0.6, c: [1, 0.66, 0.24], c2: [0.8, 0.15, 0.02], k: 1, a: 0.6 }); const d = Math.atan2(P.x - o.x, P.z - o.z), n = o.n.rotation; if (Math.hypot(P.x - o.x, P.z - o.z) < 6) { let q = (d - n.y) % 6.2832; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; n.y += q * Math.min(1, dt * 5); } }
  for (const o of PK) { const v = !has(o.k); if (o.w.visible !== v && (v || G.mode === 'play')) o.w.visible = v; if (v && Math.hypot(o.x - P.x, o.z - P.z) < 70 && Math.random() < dt * (o.ok() ? 14 : 4)) { const c = C[o.k]; F.glow.add({ x: o.x + R(-0.35, 0.35), y: o.y + R(0.4, o.top - o.y), z: o.z + R(-0.35, 0.35), vy: R(0.3, 0.9), s: R(0.05, 0.11), l: 1.1, c, fi: 1 }); } }
}
