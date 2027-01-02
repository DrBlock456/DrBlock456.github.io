// 裝備（身上穿戴的）、背包（撿到的全部東西）、圖鑑（還有哪些沒找到）
import { S, G } from './state.js?v=ea5849b7'; import { sfx } from './audio.js?v=ea5849b7'; import * as H from './hero.js?v=ea5849b7'; import { SK } from './arms.js?v=ea5849b7'; import * as Q from './stats.js?v=ea5849b7';
import * as AR from './armor.js?v=ea5849b7'; import { GUNS, MELS, info, isGun, has, ic, need, tool } from './kit.js?v=ea5849b7'; import { KEY_IC, KEYQ, STONE_IC } from './trove.js?v=ea5849b7'; import { VIAL_IC, VIALQ, ESS_IC, ESSQ } from './flask.js?v=ea5849b7'; import { RED_IC, BLUE_IC, GEMS } from './gems.js?v=ea5849b7'; import { KEEP, BOMB_IC, BOMBQ } from './keep.js?v=ea5849b7'; import { START, CLOTH, WORDS, WK, cloths, hasW } from './word.js?v=ea5849b7'; import { PRAY, PK, hasP, sel, pow } from './pray.js?v=ea5849b7';
const { P } = H;

const RT = { elder: [5, 2, 5], bastion: [5, 1, 4], censer: [4, 3, 4], gun9: [4, 2, 5], maul: [5, 1, 4], needle: [3, 5, 4], gun1: [4, 2, 2], gun2: [5, 1, 5], gun3: [3, 5, 1], gun4: [5, 1, 4], gun5: [3, 5, 2], gun6: [3, 3, 5], gun7: [4, 5, 4], gun8: [3, 2, 3], longsword: [2, 4, 2], knife: [1, 5, 1], dagger: [1, 5, 1], katana: [3, 4, 3], greatsword: [4, 2, 4], ultra: [5, 1, 5], hammer: [5, 1, 3], sword: [3, 4, 2], scythe: [3, 3, 3], spear: [3, 5, 4], glaive: [4, 2, 4], coffin: [5, 1, 4], lampstaff: [4, 3, 4], oath: [3, 4, 3], checker: [3, 4, 3], khopesh: [4, 3, 3], pick: [5, 1, 4] };
const RK = Object.keys(Q.RINGS), isR = k => !!Q.RINGS[k], ownR = () => RK.filter(k => S.rings.includes(k)), r_ = Math.round;
// ---- 道具：n 數量　d 效果　t 說明 ----
const ITEMS = {
  red: { n: '暖陽瓶', ic: RED_IC, q: () => P.pot, d: () => `喝下去恢復 ${r_(H.dose()[0])} 點體力`, t: '裡面裝的是曬過太陽的水。坐在營火旁就會重新裝滿，紅藍各帶幾瓶也在那裡分。', on: () => S.pot > 0 },
  blue: { n: '星辰瓶', ic: BLUE_IC, q: () => P.potB, d: () => `喝下去恢復 ${r_(H.dose()[1])} 點戰技能量`, t: '搖一搖，會看見裡面有星星在沉。坐在營火旁就會重新裝滿。', on: () => S.pot > 0 },
  vial: { n: VIALQ.n, ic: VIAL_IC, q: () => S.vial, d: () => VIALQ.d, t: '瓶子是空的，拿起來卻比裝滿時還重。' },
  ess: { n: ESSQ.n, ic: ESS_IC, q: () => S.ess, d: () => ESSQ.d, t: '一小滴夜空。滴進瓶子裡，水會慢慢亮起來。' },
  key: { n: KEYQ.n, ic: KEY_IC, q: () => S.key, d: () => KEYQ.d, t: '握在手裡是涼的，只有靠近彎月的鎖才會發熱。' },
  stone: { n: '強化石', ic: STONE_IC, q: () => S.stone, d: () => '拿給黑鐵匠，可以強化武器', t: '敲開來，裡面還是一樣的顏色。鐵匠說這種石頭記得自己被打過幾次。' },
  bomb: { n: BOMBQ.n, ic: BOMB_IC, q: () => S.fb || 0, d: () => BOMBQ.d, t: BOMBQ.t },
  box: { n: KEEP.box.n, ic: KEEP.box.ic, q: () => S.keep === 'box' ? 1 : 0, d: () => KEEP.box.d, t: KEEP.box.t },
  start: { n: START.n, ic: START.ic, one: 1, g: 1, q: () => S.man, on: () => !!S.man, d: () => START.d, t: START.t }, cloth: { n: CLOTH.n, ic: CLOTH.ic, g: 1, q: cloths, on: () => cloths() > 0, d: () => CLOTH.d, t: CLOTH.t },
};
for (const k of WK) ITEMS['w-' + k] = { n: WORDS[k].n, ic: WORDS[k].ic, one: 1, g: 1, on: () => hasW(k), d: () => WORDS[k].d, t: WORDS[k].t, q: () => 1 };
for (const k of PK) ITEMS['p-' + k] = { n: PRAY[k].n, ic: PRAY[k].ic, one: 1, g: 2, on: () => hasP(k), d: () => sel(PRAY[k]), t: PRAY[k].t, q: () => 1 };
const magic = g => Object.keys(ITEMS).filter(k => ITEMS[k].g === g), mine = g => magic(g).filter(k => ITEMS[k].on());
const items = () => Object.keys(ITEMS).filter(k => ITEMS[k].g ? 0 : ITEMS[k].on ? ITEMS[k].on() : ITEMS[k].q() > 0), hasG = k => S[k.slice(2)], gems = () => Object.keys(GEMS).filter(hasG);
const big = h => h.replace('class="ic stn', 'class="ic stn big');
// ---- 右邊的說明 ----
const bar = (t, n) => `<p class="rt"><span>${t}</span><i style="--n:${n}"></i></p>`;
// 防具：k 是件名。沒拿到的只看得到剪影
const armH = (k, h = AR.has(k)) => { const q = AR.ARM[k]; return h ? `${big(q.ic)}<b>${q.n}</b><p class="sk"><b>${AR.WT[q.w][0]}${AR.SLOT[q.slot]}　減傷 ${q.cut}%</b>${q.d ? `<br>${q.d}` : ''}<br>重量 ${q.kg}</p><p>${q.t}</p>` : `${big(q.ic).replace('ic stn', 'ic stn dk')}<b>還沒找到</b><p>？？？</p>`; };
function about(k) {
  if (!k) return '<b>空的格子</b><p>從中間挑一件換上。</p>';
  if (AR.isArm(k)) return armH(k); if (ITEMS[k]) { const q = ITEMS[k]; if (q.g && !q.on()) return `${big(q.ic).replace('ic stn', 'ic stn dk')}<b>還沒找到</b><p>？？？</p>`; return `${big(q.ic)}<b>${q.n}${q.one ? '' : `　×${q.q()}`}</b><p class="sk"><b>${q.d()}</b></p><p>${q.t}</p>`; }
  if (GEMS[k]) { const q = GEMS[k], h = hasG(k); return h ? `${big(q.ic)}<b>${q.n}</b><p class="sk"><b>${q.d}</b></p><p>${q.t}</p>` : `${big(q.ic).replace('ic stn', 'ic stn dk')}<b>還沒找到</b><p>？？？</p>`; }
  if (isR(k)) { const q = Q.RINGS[k], h = S.rings.includes(k); return `${Q.ringIcon(k, h ? 'big' : 'big dk')}<b>${h ? q.n : '還沒找到'}</b>${h ? `<p class="sk"><b>${q.d}</b></p><p>${q.t}</p>` : '<p>？？？</p>'}`; }
  const q = info(k), h = has(k), r = RT[k]; return `${ic(k, h ? 'big' : 'big dk')}<b>${h ? q.n + Q.plus(k) : '還沒找到'}</b>${h ? `<p>${q.desc}。</p><p class="sk"><b>重量　${Q.WKG[k]}</b></p>${Q.up(k) ? `<p class="sk"><b>強化 +${Q.up(k)}</b>　傷害 +${Q.up(k) * 8}%</p>` : ''}${q.lamp ? '' : `${bar('傷害', r[0])}${bar('速度', r[1])}${bar('距離', r[2])}${SK[k] ? `<p class="sk"><b>戰技　${SK[k].n}</b>（能量 ${SK[k].c}）<br>${SK[k].d}。</p>` : '<p class="sk"><b>沒有戰技</b></p>'}${isGun(k) ? '' : `<p class="sk"><b>跳躍攻擊　${q.j.nm}</b></p>`}`}` : '<p>？？？</p>'}`;
}
// ---- 中間的小格子 ----
const tileA = (k, cur) => { const q = AR.ARM[k], h = AR.has(k), o = AR.wear(q.slot) === k; return `<button data-a="${k}" class="tl ${cur === k ? 'cu' : ''} ${o ? 'eq' : ''} ${h ? '' : 'un'}">${o ? '<kbd>穿</kbd>' : ''}${h ? q.ic : q.ic.replace('ic stn', 'ic stn dk')}<span>${h ? q.n : '？？？'}</span></button>`; };
const tile = (k, cur, un) => { if (AR.isArm(k)) return tileA(k, cur); const it = ITEMS[k], g = GEMS[k], r = isR(k), h = it ? !it.g || it.on() : (g ? hasG(k) : r ? S.rings.includes(k) : has(k)), o = it ? -1 : r || g ? S.rw.indexOf(k) : S.eq.s.indexOf(k), dk = h ? '' : 'dk'; return `<button data-a="${k}" ${h && !it && !g && !r && !un ? `data-w="${k}"` : ''} class="tl ${cur === k ? 'cu' : ''} ${o >= 0 ? 'eq' : ''} ${h ? '' : 'un'}">${o >= 0 ? `<kbd>${r || g ? '戴' : o + 1}</kbd>` : ''}${it || g ? (h ? (it || g).ic : (it || g).ic.replace('ic stn', 'ic stn dk')) : r ? Q.ringIcon(k, dk) : ic(k, dk)}<span>${h ? it || g ? (it || g).n : r ? Q.RINGS[k].n : info(k).n + Q.plus(k) : '？？？'}</span>${it && !it.one && h ? `<em>${it.q()}</em>` : ''}</button>`; };
const sec = (t, L, cur, un) => L.length ? `<h4>${t}</h4><div class="gr">${L.map(k => tile(k, cur, un)).join('')}</div>` : '';
const page = (tab, body) => `<div class="tb3">${[['@e', '裝備'], ['@b', '背包'], ['@c', '圖鑑']].map(([a, n]) => `<button data-a="${a}" class="${tab === a ? 'on' : ''}">${n}</button>`).join('')}</div>${body}<button data-a="x" class="go">關閉</button>`;
let last = '@e', cat = 'all', pickB = null;
// 三頁共用：換頁、關閉。回傳 true 表示處理掉了
const nav = (a, back) => { if (drag.t && performance.now() - drag.t < 400) return true; if (a === 'x') { drag.done = null; back(); return true; } if (a[0] === '@') { last = a; open[a](back); return true; } };
export function kit(back, to) { (open[to || last] || open['@e'])(back); }
// ---- 裝備：左邊是身上的格子，中間是角色數值；點了格子，中間換成可以換上的東西 ----
const left = sel => { const e = S.eq;
  const slot = i => { const k = e.s[i]; return `<button data-a="s${i}" data-w="${k || ''}" class="sl ${sel === i ? 'on' : ''}"><kbd>${i + 1}</kbd>${k ? ic(k) : '<i class="ic no"></i>'}<span>${k ? info(k).n + Q.plus(k) : '空手'}</span></button>`; }, rs = i => { const k = S.rw[i]; return `<button data-a="r${i}" class="rl ${sel === 'r' + i ? 'on' : ''}">${k ? GEMS[k]?.ic || Q.ringIcon(k) : '<i class="ic rg no"></i>'}<span>${k ? (GEMS[k] || Q.RINGS[k]).n : '空格'}</span></button>`; };
  const sa = p => { const k = AR.wear(p); return `<button data-a="a${p}" class="rl ${sel === 'a' + p ? 'on' : ''}">${AR.ARM[k].ic}<span>${AR.ARM[k].n}</span></button>`; };
  return `<h4>武器</h4>${slot(0)}${slot(1)}<h4>防具</h4><div class="rs r3">${AR.SK3.map(sa).join('')}</div><div class="rs2"><div><h4>戒指</h4><div class="rs">${rs(0)}${rs(1)}</div></div><div><h4>寶物</h4><div class="rs">${rs(2)}</div></div></div>${S.pot ? `<h4>藥水</h4><div class="ps2"><span>${RED_IC}${P.pot}</span><span>${BLUE_IC}${P.potB}</span></div>` : ''}`;
};
const row = (t, v, c = '') => `<p class="sr" ${c && `style="--k:${c}"`}><span>${t}</span><b>${v}</b></p>`;
// 負重：現在多重／能背多重
const kg_ = v => +v.toFixed(1), ldR = () => { const h = Q.heavy(), b = Q.burden(), c = Q.cap(); return `<div class="ld h${h}" style="--v:${Math.min(100, b / c * 100)}%">${row('負重', `${kg_(b)}／${kg_(c)}　${Math.floor(b / c * 100)}%`)}<i></i>${h ? `<p>${Q.HV[h]}</p>` : ''}</div>`; };
// 換防具：右邊寫清楚換上之後總減傷和重量怎麼變
const armR = () => { const c = AR.cut(), w = AR.load(); return `${row('總減傷', c + '%')}${row('抗擊退', w.n)}${ldR()}<p class="tip">${w.d}。</p>`; };
function dress(back, sel, cur) {
  const p = sel[1], at = AR.wear(p), see = cur || at, st = tool().scroll(), L = AR.AK.filter(k => AR.ARM[k].slot === p && AR.has(k));
  tool().panel(page('@e', `<div class="eqw"><div class="eqs">${left(sel)}</div><div class="eqg">${sec(`換${AR.SLOT[p]}`, L, see)}<h4>防具合計</h4>${armR()}</div><div class="eqi">${about(see)}</div></div>`), a => {
    if (nav(a, back)) return; if (pick_(a, back, sel)) return; if (AR.isArm(a)) { don(a); return dress(back, sel, a); }
  }, 'eq'); tool().scroll(st); drag.done = null;
}
// 點左邊的格子：再點一次收起來
const pick_ = (a, back, sel) => { if (/^s\d$/.test(a)) { gear(back, sel === +a[1] ? null : +a[1]); return true; } if (/^(r\d|a[hbc])$/.test(a)) { gear(back, sel === a ? null : a); return true; } return false; };
function don(k) { if (!AR.has(k) || AR.wear(AR.ARM[k].slot) === k) return; S.garw[AR.ARM[k].slot] = k; ringOk(); }
// sel：數字是武器格、r0 r1 是戒指格、r2 是寶物格、ah ab ac 是防具格
function gear(back, sel = null, cur) {
  if (sel !== null && sel[0] === 'a') return dress(back, sel, cur);
  const e = S.eq, ring = typeof sel === 'string', at = sel === null ? null : ring ? S.rw[sel[1]] : e.s[sel], see = cur || (sel === null ? e.s[e.i] || e.s[0] || e.s[1] : at), st = tool().scroll();
  const L = left(sel);
  const bn = k => { const b = Q.val(k) - S.at[k]; return S.at[k] + (b ? `<i>+${b}</i>` : ''); };
  const M = sel === null ? `<h4>${Q.cls().i}\uFE0E ${Q.cls().n}　等級 ${Q.level()}</h4><div class="st2"><div>${Q.KEYS.map(k => row(Q.STAT[k].n, bn(k), Q.STAT[k].c)).join('')}</div><div>${row('體力', `${r_(P.hp)}／${P.mhp}`)}${row('能量', `${r_(P.en)}／${P.men}`)}${row('耐力上限', P.mst)}${row('槍械傷害', r_(Q.F_.gun(Q.val('gun')) * 100) + '%')}${row('近戰傷害', r_(Q.F_.mel(Q.val('mel')) * 100) + '%')}${row('禱言效果', r_(pow() * 100) + '%')}</div></div><div class="st2"><div>${row('總減傷', AR.cut() + '%')}</div><div>${row('抗擊退', AR.load().n)}</div></div>${ldR()}${row('持有金幣', S.gold)}<p class="tip">點左邊的格子來更換。戒指能戴兩枚，寶物能戴一件，戴著才有效。</p>`
    : ring ? (sel === 'r2' ? sec('換寶物', gems(), see) || '<h4>寶物</h4><p>還沒有寶物。</p>' : sec(`換第 ${+sel[1] + 1} 枚戒指`, ownR(), see) || '<h4>戒指</h4><p>還沒有戒指。</p>') : ldR() + sec(`換第 ${sel + 1} 把武器`, [...GUNS, ...MELS].filter(has), see);
  const off = sel !== null && at && see === at && (ring || e.s.filter(Boolean).length > 1) ? `<button data-a="off">${ring ? '拿下來' : '收起來'}</button>` : '';
  tool().panel(page('@e', `<div class="eqw"><div class="eqs">${L}</div><div class="eqg">${M}</div><div class="eqi">${about(see)}${off}</div></div>`), a => {
    if (nav(a, back) || pick_(a, back, sel)) return;
    if (a === 'off') { if (ring) { S.rw[sel[1]] = null; ringOk(); } else { e.s[sel] = null; if (e.i === sel) e.i = 1 - sel; H.sync(); tool().store(); } return gear(back, sel); }
    if (isR(a) || GEMS[a]) wear(a, sel); else put(a, sel); gear(back, sel, a);
  }, 'eq'); tool().scroll(st); drag.done = (k, i) => { put(k, i); gear(back, i, k); };
}
// ---- 背包：撿到的東西，分類看 ----
const CATS = [['all', '全部'], ['it', '道具'], ['gem', '寶物'], ['word', '真言'], ['pray', '禱言'], ['gun', '槍械'], ['mel', '近戰'], ['ring', '戒指'], ['arm', '防具']];
function bag(back, cur = pickB) {
  const by = { it: ['道具', items()], gem: ['寶物', gems()], word: ['真言', mine(1)], pray: ['禱言', mine(2)], gun: ['槍械', GUNS.filter(has)], mel: ['近戰武器', MELS.filter(has)], ring: ['戒指', ownR()], arm: ['防具', AR.AK.filter(AR.has)] }, ks = cat === 'all' ? Object.keys(by) : [cat], all = ks.flatMap(k => by[k][1]), st = tool().scroll(); if (!all.includes(cur)) cur = all[0]; pickB = cur;
  const w = cur && !ITEMS[cur], r = isR(cur) || !!GEMS[cur], on = w ? (r ? S.rw : S.eq.s).indexOf(cur) : -1, ar = AR.isArm(cur), act = !w ? '' : ar ? `<button data-a="=a" ${AR.wear(AR.ARM[cur].slot) === cur ? 'disabled>穿著' : '>穿上'}</button>` : GEMS[cur] ? `<button data-a="=2" ${on === 2 ? 'disabled>戴著' : '>戴上'}</button>` : `<div class="two">${[0, 1].map(i => `<button data-a="=${i}" ${on === i ? 'disabled' : ''}>${on === i ? (r ? '戴著' : '帶著') : `${r ? '戴' : '放'}在第 ${i + 1} 格`}</button>`).join('')}</div>`;
  tool().panel(page('@b', `<div class="ct">${CATS.map(([k, n]) => `<button data-a="#${k}" class="${cat === k ? 'on' : ''}">${n}</button>`).join('')}<span>持有 ${S.gold} 金</span></div><div class="eqw bg"><div class="eqg">${ks.map(k => sec(by[k][0], by[k][1], cur)).join('') || '<p>這裡還沒有東西。</p>'}</div><div class="eqi">${cur ? about(cur) + act : '<p>這裡還沒有東西。</p>'}</div></div>`), a => {
    if (nav(a, back)) return; if (a[0] === '#') { cat = a.slice(1); bag(back); return tool().scroll(0); } if (a[0] === '=') { ar ? don(cur) : r ? wear(cur, 'r' + a[1]) : put(cur, +a[1]); return bag(back, cur); } bag(back, a);
  }, 'eq'); tool().scroll(st); drag.done = null;
}
// ---- 圖鑑：全部的裝備，沒拿到的是問號 ----
function book(back, cur = GUNS[0]) {
  const st = tool().scroll(), n = (L, f) => `${L.filter(f).length}／${L.length}`, inR = k => S.rings.includes(k), RK_ = RK.filter(k => k !== 'signet' || inR(k)), GK = Object.keys(GEMS);
  tool().panel(page('@c', `<div class="eqw bg"><div class="eqg">${sec('槍械　' + n(GUNS, has), GUNS, cur, 1)}${sec('近戰武器　' + n(MELS, has), MELS, cur, 1)}${sec('戒指　' + n(RK_, inR), RK_, cur, 1)}${sec('寶物　' + n(GK, hasG), GK, cur, 1)}${sec('防具　' + n(AR.AK, AR.has), AR.AK, cur, 1)}${sec('真言　' + n(magic(1), k => ITEMS[k].on()), magic(1), cur, 1)}${sec('禱言　' + n(magic(2), k => ITEMS[k].on()), magic(2), cur, 1)}</div><div class="eqi">${about(cur)}</div></div>`), a => { if (nav(a, back)) return; book(back, a); }, 'eq'); tool().scroll(st); drag.done = null;
}
const open = { '@e': gear, '@b': b => bag(b), '@c': b => book(b) };
const ringOk = () => { sfx('coin'); H.calcStats(); tool().store(); };
function wear(k, sel) { if (GEMS[k] ? !hasG(k) : !S.rings.includes(k)) return; const i = GEMS[k] ? 2 : +sel[1], o = S.rw.indexOf(k); if (o === i || (i === 2) !== !!GEMS[k]) return; if (o >= 0) [S.rw[o], S.rw[i]] = [S.rw[i], k]; else S.rw[i] = k; ringOk(); }
function put(k, i) { const e = S.eq, o = e.s.indexOf(k); if (o === i) return; if (o >= 0) [e.s[o], e.s[i]] = [e.s[i], k]; else e.s[i] = k; e.i = i; need(k); sfx('slash'); H.sync(1); tool().store(); }
// 拖放：滑鼠直接拖；手指往旁邊拖（上下是捲動）
const drag = { k: null, g: null, t: 0, done: null };
addEventListener('pointerdown', e => { const b = e.target.closest?.('.card.eq [data-w]'); if (b?.dataset.w && drag.done) { drag.k = b.dataset.w; drag.x = e.clientX; drag.y = e.clientY; drag.id = e.pointerId; } });
addEventListener('pointermove', e => { if (!drag.k || e.pointerId !== drag.id) return; if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.g = document.createElement('div'); drag.g.className = 'dg'; drag.g.innerHTML = ic(drag.k); document.body.append(drag.g); } drag.g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); for (const q of document.querySelectorAll('.eqs .sl')) q.classList.toggle('dr', q === s); });
const drop = e => { if (e.pointerId !== drag.id) return; const k = drag.k, g = drag.g; drag.k = drag.g = null; if (!g) return; g.remove(); for (const q of document.querySelectorAll('.eqs .dr')) q.classList.remove('dr'); drag.t = performance.now(); const s = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('.eqs .sl'); if (s) drag.done(k, +s.dataset.a[1]); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
