// 體力條下方的狀態圖示：只顯示正在作用的效果。會倒數的，外框會慢慢退掉
import { P } from './hero.js?v=5f56d1f4'; import { G } from './state.js?v=5f56d1f4'; import * as Q from './stats.js?v=5f56d1f4';
const SW = 'M19 3 9.5 12.5M19 3l-1 4.5-7.5 7L8 12l7-7.5zM6 12l6 6M8.5 15.5 5 19', MO = 'M15.5 4.2A8.2 8.2 0 1 0 19.8 15 6.6 6.6 0 0 1 15.5 4.2z';
// 名稱、顏色、圖案、右下角的字
export const ICONS = {
  nova: ['傷害提高 30%', '#ffcf5e', `<path d="${SW}"/>`, '▲'],
  oldking: ['初王指環', '#b9a2ff', '<path d="M4 18h16M4.5 15 3.5 7.5l4.7 3.4L12 5l3.8 5.9 4.7-3.4-1 7.5z"/>', '▲'],
  newmoon: ['新月指環', '#a9a0ff', `<path d="${MO}"/>`, '▲'],
  fullmoon: ['滿月指環', '#ffe2ae', '<circle class="f" cx="12" cy="12" r="7"/><path d="M12 1.8v1.6M12 20.6v1.6M1.8 12h1.6M20.6 12h1.6"/>', '▲'],
  watch: ['守夜指環', '#8fc4ff', '<path d="M12 3l7.5 2.6v5.6c0 4.8-3.2 8-7.5 9.8-4.3-1.8-7.5-5-7.5-9.8V5.600zM12 7v9.5"/>', '▲'],
  vow: ['不退之徽', '#d9b46a', '<circle cx="12" cy="6.500" r="3"/><path d="M10 9.500c0 4-1.500 5.500-3 7h10c-1.500-1.500-3-3-3-7M5.500 20h13"/>', '▲'],
  bell: ['鐘聲', '#e2b26a', '<path d="M12 3.500c4 0 5.2 3 5.2 6.5 0 4 1 5 2.3 6.500h-15C5.8 15 6.8 14 6.8 10c0-3.5 1.2-6.5 5.2-6.500zM10 19.500a2.2 2.2 0 0 0 4 0"/>', ''],
  storm: ['雷暴領域', '#7fd0ff', '<path d="M13.5 2.5 5.5 13.500h5.500l-1.5 8 9-11.500h-6z"/>', ''],
  robe: ['白袍指環', '#efe8d4', '<path d="M12 3.500 7.500 6 5 20.500h14L16.500 6zM12 3.500v17M9.300 5.200 12 9l2.700-3.800"/>', '▲'],
  pal: ['同伴助陣', '#e8a58c', '<circle cx="12" cy="6.200" r="3.2"/><path d="M8.500 11h7M10.300 11c0 3.500-1.300 5-3.300 7h10c-2-2-3.300-3.500-3.300-7M5.500 21h13"/>', '▲'],
  load: ['負重過重', '#e8a24a', '<path d="M7 9h10l3 11.500H4zM9.500 9a2.800 2.800 0 1 1 5 0M9 15h6"/>', '▼'],
  over: ['超過負重', '#ff5a3c', '<path d="M7 9h10l3 11.500H4zM9.500 9a2.800 2.800 0 1 1 5 0M9.700 12.700l4.600 4.600M14.300 12.700l-4.600 4.600"/>', '▼'],
  psn: ['中毒', '#9be05a', '<path d="M12 3c3.6 4.7 5.8 7.7 5.8 11a5.8 5.8 0 0 1-11.6 0c0-3.3 2.2-6.3 5.8-11zM9.6 14.500h.01M14.4 14.500h.01M10 18h4"/>', '▼'],
};
let row = null, open = 0; const N = {}, top = {}, was = {};
const cell = k => { const [n, c, p] = ICONS[k], b = document.createElement('div'); b.className = 'bf' + (ICONS[k][3] === '▼' ? ' bad' : ''); b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.innerHTML = `<svg viewBox="0 0 24 24">${p}</svg><em></em>`; b.hidden = true; row.appendChild(b); return N[k] = { b, m: b.lastChild, on: false, v: -1, s: null }; };
// 現在有哪些：剩幾秒（1e9＝條件還在就一直有）
const now = {}, FOR = 1e9;
export function buffs(dt, S, t, psn) {
  if (!row) { row = document.createElement('div'); row.id = 'buf'; const g = document.querySelector('#gold'); g.parentElement.insertBefore(row, g); for (const k in ICONS) cell(k); }
  const a = P.hp > 0, W = Q.worn;
  now.nova = a ? P.nova || 0 : 0; now.oldking = a && W('oldking') && P.hp < P.mhp * 0.5 ? FOR : 0; now.newmoon = a && W('newmoon') ? Math.max(0, P.nm || 0) : 0; now.fullmoon = a && W('fullmoon') && P.hp >= P.mhp - 0.5 ? FOR : 0; now.watch = a && W('watch') && P.hp < P.mhp * 0.3 ? FOR : 0;
  now.vow = a && Q.gem('vow') && Q.crowdN() > 2 ? FOR : 0; now.bell = a && P.mh === 'maul' && P.bell > 0 ? Math.max(0, 6 - (t - (P.bellT ?? -9))) : 0; now.storm = a ? Math.max(0, (P.stormT ?? -9) - t) : 0; now.robe = a && W('robe') ? Math.max(0, P.robT || 0) : 0; now.pal = a ? Math.max(0, G.palT || 0) : 0; { const h = a ? Q.heavy() : 0; now.load = h === 1 ? FOR : 0; now.over = h > 1 ? FOR : 0; } now.psn = a ? Math.max(0, psn || 0) : 0;
  let any = 0;
  for (const k in ICONS) {
    const o = N[k], r = now[k], on = r > 0; if (on) any = 1;
    if (on && (!o.on || r > was[k] + 0.05)) top[k] = r; was[k] = r;
    if (o.on !== on) { o.on = on; o.b.hidden = !on; }
    if (!on) continue; const v = r === FOR ? 100 : Math.ceil(r / top[k] * 50) * 2; if (o.v !== v) { o.v = v; o.b.style.setProperty('--v', v + '%'); }
    const s = k === 'bell' ? String(P.bell) : ICONS[k][3]; if (o.s !== s) { o.s = s; o.m.textContent = s; }
  }
  // 圖示那一排：都沒有了過一陣子才收起來，金幣才不會一直上下跳
  if (any) open = 6; else if (open > 0) open -= dt; row.classList.toggle('on', open > 0); row.parentElement.classList.toggle('bfo', open > 0);
}
