// 裝備（身上穿戴的）、背包（撿到的全部東西）、圖鑑（還有哪些沒找到）
import { S, G } from './state.js?v=e0859b3e'; import { sfx } from './audio.js?v=e0859b3e'; import * as H from './hero.js?v=e0859b3e'; import { SK } from './arms.js?v=e0859b3e'; import * as Q from './stats.js?v=e0859b3e';
import { info, isGun, has, ic, need, tool } from './kit.js?v=e0859b3e'; import { KEY_IC, KEYQ, STONE_IC } from './trove.js?v=e0859b3e'; import { VIAL_IC, VIALQ, ESS_IC, ESSQ } from './flask.js?v=e0859b3e'; import { RED_IC, BLUE_IC, GEMS } from './gems.js?v=e0859b3e';
const { P } = H;
const GUNS = ['gun1', 'gun2', 'gun3', 'gun4', 'gun5', 'gun6', 'gun7', 'gun8', 'gun9'], MELS = ['knife', 'longsword', 'dagger', 'katana', 'greatsword', 'ultra', 'hammer', 'sword', 'scythe', 'spear', 'glaive', 'coffin', 'lampstaff', 'oath', 'khopesh', 'pick', 'maul', 'needle', 'censer', 'bastion', 'elder'];
const RT = { elder: [5, 2, 5], bastion: [5, 1, 4], censer: [4, 3, 4], gun9: [4, 2, 5], maul: [5, 1, 4], needle: [3, 5, 4], gun1: [4, 2, 2], gun2: [5, 1, 5], gun3: [3, 5, 1], gun4: [5, 1, 4], gun5: [3, 5, 2], gun6: [3, 3, 5], gun7: [4, 5, 4], gun8: [3, 2, 3], longsword: [2, 4, 2], knife: [1, 5, 1], dagger: [1, 5, 1], katana: [3, 4, 3], greatsword: [4, 2, 4], ultra: [5, 1, 5], hammer: [5, 1, 3], sword: [3, 4, 2], scythe: [3, 3, 3], spear: [3, 5, 4], glaive: [4, 2, 4], coffin: [5, 1, 4], lampstaff: [4, 3, 4], oath: [3, 4, 3], khopesh: [4, 3, 3], pick: [5, 1, 4] };
const RK = Object.keys(Q.RINGS), isR = k => !!Q.RINGS[k], ownR = () => RK.filter(k => S.rings.includes(k)), r_ = Math.round;
// ---- 道具：n 數量　d 效果　t 說明 ----
const ITEMS = {
  red: { n: '暖陽瓶', ic: RED_IC, q: () => P.pot, d: () => `喝下去恢復 ${r_(H.dose()[0])} 點體力`, t: '裡面裝的是曬過太陽的水。坐在營火旁就會重新裝滿，紅藍各帶幾瓶也在那裡分。', on: () => S.pot > 0 },
  blue: { n: '星辰瓶', ic: BLUE_IC, q: () => P.potB, d: () => `喝下去恢復 ${r_(H.dose()[1])} 點戰技能量`, t: '搖一搖，會看見裡面有星星在沉。坐在營火旁就會重新裝滿。', on: () => S.pot > 0 },
  vial: { n: VIALQ.n, ic: VIAL_IC, q: () => S.vial, d: () => VIALQ.d, t: '瓶子是空的，拿起來卻比裝滿時還重。' },
  ess: { n: ESSQ.n, ic: ESS_IC, q: () => S.ess, d: () => ESSQ.d, t: '一小滴夜空。滴進瓶子裡，水會慢慢亮起來。' },
  key: { n: KEYQ.n, ic: KEY_IC, q: () => S.key, d: () => KEYQ.d, t: '握在手裡是涼的，只有靠近彎月的鎖才會發熱。' },
  stone: { n: '強化石', ic: STONE_IC, q: () => S.stone, d: () => '拿給黑鐵匠，可以強化武器', t: '敲開來，裡面還是一樣的顏色。鐵匠說這種石頭記得自己被打過幾次。' },
};
const items = () => Object.keys(ITEMS).filter(k => ITEMS[k].on ? ITEMS[k].on() : ITEMS[k].q() > 0), hasG = k => S[k.slice(2)], gems = () => Object.keys(GEMS).filter(hasG);
const big = h => h.replace('class="ic stn', 'class="ic stn big');
// ---- 右邊的說明 ----
const bar = (t, n) => `<p class="rt"><span>${t}</span><i style="--n:${n}"></i></p>`;
function about(k) {
  if (!k) return '<b>空的格子</b><p>從中間挑一件換上。</p>';
  if (ITEMS[k]) { const q = ITEMS[k]; return `${big(q.ic)}<b>${q.n}　×${q.q()}</b><p class="sk"><b>${q.d()}</b></p><p>${q.t}</p>`; }
  if (GEMS[k]) { const q = GEMS[k], h = hasG(k); return h ? `${big(q.ic)}<b>${q.n}</b><p class="sk"><b>${q.d}</b></p><p>${q.t}</p>` : `${big(q.ic).replace('ic stn', 'ic stn dk')}<b>還沒找到</b><p>？？？</p>`; }
  if (isR(k)) { const q = Q.RINGS[k], h = S.rings.includes(k); return `${Q.ringIcon(k, h ? 'big' : 'big dk')}<b>${h ? q.n : '還沒找到'}</b>${h ? `<p class="sk"><b>${q.d}</b></p><p>${q.t}</p>` : '<p>？？？</p>'}`; }
  const q = info(k), h = has(k), r = RT[k]; return `${ic(k, h ? 'big' : 'big dk')}<b>${h ? q.n + Q.plus(k) : '還沒找到'}</b>${h ? `<p>${q.desc}。</p>${Q.up(k) ? `<p class="sk"><b>強化 +${Q.up(k)}</b>　傷害 +${Q.up(k) * 8}%</p>` : ''}${bar('傷害', r[0])}${bar('速度', r[1])}${bar('距離', r[2])}${SK[k] ? `<p class="sk"><b>戰技　${SK[k].n}</b>（能量 ${SK[k].c}）<br>${SK[k].d}。</p>` : '<p class="sk"><b>沒有戰技</b></p>'}<p class="sk"><b>跳躍攻擊　${isGun(k) ? '槍托墜擊' : q.j.nm}</b>${isGun(k) ? '（跳起來按槍托）' : ''}</p>` : '<p>？？？</p>'}`;
}
// ---- 中間的小格子 ----
const tile = (k, cur, un) => { const it = ITEMS[k], g = GEMS[k], r = isR(k), h = it || (g ? hasG(k) : r ? S.rings.includes(k) : has(k)), o = it ? -1 : r || g ? S.rw.indexOf(k) : S.eq.s.indexOf(k), dk = h ? '' : 'dk'; return `<button data-a="${k}" ${h && !it && !g && !r && !un ? `data-w="${k}"` : ''} class="tl ${cur === k ? 'cu' : ''} ${o >= 0 ? 'eq' : ''} ${h ? '' : 'un'}">${o >= 0 ? `<kbd>${r || g ? '戴' : o + 1}</kbd>` : ''}${it || g ? (h ? (it || g).ic : (it || g).ic.replace('ic stn', 'ic stn dk')) : r ? Q.ringIcon(k, dk) : ic(k, dk)}<span>${h ? it || g ? (it || g).n : r ? Q.RINGS[k].n : info(k).n + Q.plus(k) : '？？？'}</span>${it ? `<em>${it.q()}</em>` : ''}</button>`; };
const sec = (t, L, cur, un) => L.length ? `<h4>${t}</h4><div class="gr">${L.map(k => tile(k, cur, un)).join('')}</div>` : '';
const page = (tab, body) => `<div class="tb3">${[['@e', '裝備'], ['@b', '背包'], ['@c', '圖鑑']].map(([a, n]) => `<button data-a="${a}" class="${tab === a ? 'on' : ''}">${n}</button>`).join('')}</div>${body}<button data-a="x" class="go">關閉</button>`;
let last = '@e', cat = 'all', pickB = null;
// 三頁共用：換頁、關閉。回傳 true 表示處理掉了
const nav = (a, back) => { if (drag.t && performance.now() - drag.t < 400) return true; if (a === 'x') { drag.done = null; back(); return true; } if (a[0] === '@') { last = a; open[a](back); return true; } };
export function kit(back, to) { (open[to || last] || open['@e'])(back); }
// ---- 裝備：左邊是身上的格子，中間是角色數值；點了格子，中間換成可以換上的東西 ----
function gear(back, sel = null, cur) {
  const e = S.eq, ring = typeof sel === 'string', at = sel === null ? null : ring ? S.rw[sel[1]] : e.s[sel], see = cur || (sel === null ? e.s[e.i] || e.s[0] || e.s[1] : at), st = tool().scroll();
  const slot = i => { const k = e.s[i]; return `<button data-a="s${i}" data-w="${k || ''}" class="sl ${sel === i ? 'on' : ''}"><kbd>${i + 1}</kbd>${k ? ic(k) : '<i class="ic no"></i>'}<span>${k ? info(k).n + Q.plus(k) : '空手'}</span></button>`; }, rs = i => { const k = S.rw[i]; return `<button data-a="r${i}" class="rl ${sel === 'r' + i ? 'on' : ''}">${k ? GEMS[k]?.ic || Q.ringIcon(k) : '<i class="ic rg no"></i>'}<span>${k ? (GEMS[k] || Q.RINGS[k]).n : '空格'}</span></button>`; };
  const L = `<h4>武器</h4>${slot(0)}${slot(1)}<h4>戒指與寶物</h4><div class="rs">${rs(0)}${rs(1)}</div>${S.pot ? `<h4>藥水</h4><div class="ps2"><span>${RED_IC}${P.pot}</span><span>${BLUE_IC}${P.potB}</span></div>` : ''}`;
  const row = (t, v, c = '') => `<p class="sr" ${c && `style="--k:${c}"`}><span>${t}</span><b>${v}</b></p>`, bn = k => { const b = Q.val(k) - S.at[k]; return S.at[k] + (b ? `<i>+${b}</i>` : ''); };
  const M = sel === null ? `<h4>${Q.cls().i}\uFE0E ${Q.cls().n}　等級 ${Q.level()}</h4><div class="st2"><div>${Q.KEYS.map(k => row(Q.STAT[k].n, bn(k), Q.STAT[k].c)).join('')}</div><div>${row('體力', `${r_(P.hp)}／${P.mhp}`)}${row('能量', `${r_(P.en)}／${P.men}`)}${row('耐力上限', P.mst)}${row('槍械傷害', r_(Q.F_.gun(Q.val('gun')) * 100) + '%')}${row('近戰傷害', r_(Q.F_.mel(Q.val('mel')) * 100) + '%')}</div></div>${row('持有金幣', S.gold)}<p class="tip">點左邊的格子來更換。戒指和寶物一共只能戴兩個，戴著才有效。</p>`
    : ring ? (sec(`換第 ${+sel[1] + 1} 格：戒指`, ownR(), see) + sec(ownR().length ? '寶物' : `換第 ${+sel[1] + 1} 格：寶物`, gems(), see) || '<h4>戒指與寶物</h4><p>還沒有戒指或寶物。</p>') : sec(`換第 ${sel + 1} 把武器`, [...GUNS, ...MELS].filter(has), see);
  const off = sel !== null && at && see === at && (ring || e.s.filter(Boolean).length > 1) ? `<button data-a="off">${ring ? '拿下來' : '收起來'}</button>` : '';
  tool().panel(page('@e', `<div class="eqw"><div class="eqs">${L}</div><div class="eqg">${M}</div><div class="eqi">${about(see)}${off}</div></div>`), a => {
    if (nav(a, back)) return; if (/^s\d$/.test(a)) return gear(back, sel === +a[1] ? null : +a[1]); if (/^r\d$/.test(a)) return gear(back, sel === a ? null : a);
    if (a === 'off') { if (ring) { S.rw[sel[1]] = null; ringOk(); } else { e.s[sel] = null; if (e.i === sel) e.i = 1 - sel; H.sync(); tool().store(); } return gear(back, sel); }
    if (isR(a) || GEMS[a]) wear(a, sel); else put(a, sel); gear(back, sel, a);
  }, 'eq'); tool().scroll(st); drag.done = (k, i) => { put(k, i); gear(back, i, k); };
}
// ---- 背包：撿到的東西，分類看 ----
const CATS = [['all', '全部'], ['it', '道具'], ['gem', '寶物'], ['gun', '槍械'], ['mel', '近戰'], ['ring', '戒指']];
function bag(back, cur = pickB) {
  const by = { it: ['道具', items()], gem: ['寶物', gems()], gun: ['槍械', GUNS.filter(has)], mel: ['近戰武器', MELS.filter(has)], ring: ['戒指', ownR()] }, ks = cat === 'all' ? Object.keys(by) : [cat], all = ks.flatMap(k => by[k][1]), st = tool().scroll(); if (!all.includes(cur)) cur = all[0]; pickB = cur;
  const w = cur && !ITEMS[cur], r = isR(cur) || !!GEMS[cur], on = w ? (r ? S.rw : S.eq.s).indexOf(cur) : -1, act = !w ? '' : `<div class="two">${[0, 1].map(i => `<button data-a="=${i}" ${on === i ? 'disabled' : ''}>${on === i ? (r ? '戴著' : '帶著') : `${r ? '戴' : '放'}在第 ${i + 1} 格`}</button>`).join('')}</div>`;
  tool().panel(page('@b', `<div class="ct">${CATS.map(([k, n]) => `<button data-a="#${k}" class="${cat === k ? 'on' : ''}">${n}</button>`).join('')}<span>持有 ${S.gold} 金</span></div><div class="eqw bg"><div class="eqg">${ks.map(k => sec(by[k][0], by[k][1], cur)).join('') || '<p>這裡還沒有東西。</p>'}</div><div class="eqi">${cur ? about(cur) + act : '<p>這裡還沒有東西。</p>'}</div></div>`), a => {
    if (nav(a, back)) return; if (a[0] === '#') { cat = a.slice(1); bag(back); return tool().scroll(0); } if (a[0] === '=') { r ? wear(cur, 'r' + a[1]) : put(cur, +a[1]); return bag(back, cur); } bag(back, a);
  }, 'eq'); tool().scroll(st); drag.done = null;
}
// ---- 圖鑑：全部的裝備，沒拿到的是問號 ----
function book(back, cur = GUNS[0]) {
  const st = tool().scroll(), n = (L, f) => `${L.filter(f).length}／${L.length}`, inR = k => S.rings.includes(k), GK = Object.keys(GEMS);
  tool().panel(page('@c', `<div class="eqw bg"><div class="eqg">${sec('槍械　' + n(GUNS, has), GUNS, cur, 1)}${sec('近戰武器　' + n(MELS, has), MELS, cur, 1)}${sec('戒指　' + n(RK, inR), RK, cur, 1)}${sec('寶物　' + n(GK, hasG), GK, cur, 1)}</div><div class="eqi">${about(cur)}</div></div>`), a => { if (nav(a, back)) return; book(back, a); }, 'eq'); tool().scroll(st); drag.done = null;
}
const open = { '@e': gear, '@b': b => bag(b), '@c': b => book(b) };
const ringOk = () => { sfx('coin'); H.calcStats(); tool().store(); };
function wear(k, sel) { if (GEMS[k] ? !hasG(k) : !S.rings.includes(k)) return; const i = +sel[1], o = S.rw.indexOf(k); if (o === i) return; if (o >= 0) [S.rw[o], S.rw[i]] = [S.rw[i], k]; else S.rw[i] = k; ringOk(); }
function put(k, i) { const e = S.eq, o = e.s.indexOf(k); if (o === i) return; if (o >= 0) [e.s[o], e.s[i]] = [e.s[i], k]; else e.s[i] = k; e.i = i; need(k); sfx('slash'); H.sync(1); tool().store(); }
// 拖放：滑鼠直接拖；手指往旁邊拖（上下是捲動）
const drag = { k: null, g: null, t: 0, done: null };
addEventListener('pointerdown', e => { const b = e.target.closest?.('.card.eq [data-w]'); if (b?.dataset.w && drag.done) { drag.k = b.dataset.w; drag.x = e.clientX; drag.y = e.clientY; drag.id = e.pointerId; } });
addEventListener('pointermove', e => { if (!drag.k || e.pointerId !== drag.id) return; if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.g = document.createElement('div'); drag.g.className = 'dg'; drag.g.innerHTML = ic(drag.k); document.body.append(drag.g); } drag.g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); for (const q of document.querySelectorAll('.eqs .sl')) q.classList.toggle('dr', q === s); });
const drop = e => { if (e.pointerId !== drag.id) return; const k = drag.k, g = drag.g; drag.k = drag.g = null; if (!g) return; g.remove(); drag.t = performance.now(); const s = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); if (s) drag.done(k, +s.dataset.a[1]); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
