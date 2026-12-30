// 寶箱內容表：數字是原本的寶箱編號（存檔用編號記，所以拿掉的也保留號碼）
// del 拿掉　stone 強化石　ring 戒指　mimic 寶箱怪　key 黑夜鑰匙；沒寫到的照舊（藥水瓶或金幣）
export const PLAN = {
  prison: { del: [0, 3, 6, 8], stone: [9], ring: { 1: 'prisoner', 10: 'chain' } },
  blight: { del: [0, 4, 13, 16], stone: [1, 6, 8, 10], ring: { 9: 'fang', 11: 'wood', 15: 'hunter' }, mimic: 5 },
  gear: { del: [0, 5, 9], stone: [1, 4, 10, 14], ring: { 8: 'cog', 11: 'forge' }, mimic: 13, key: [3, 6] },
  castle: { del: [1, 3, 4, 9, 10, 15, 23], stone: [0, 6, 11, 13, 18], ring: { 8: 'greed', 14: 'breach', 21: 'crown' }, mimic: 19, key: [5, 16, 20] },
  mirror: { del: [0, 1, 4, 9], stone: [3, 6, 10], ring: { 5: 'star', 8: 'mirage' }, key: [11] },
  tomb: { stone: [1, 4, 7, 10, 12], ring: { 8: 'grave' } },
  mine: { stone: [0, 2] }, sluice: { stone: [0, 1], ring: { 3: 'tide' } }, crypt: { stone: [1, 2], ring: { 3: 'pale' } },
  night: { stone: [3, 7, 9, 13], ring: { 1: 'watch', 2: 'fallen', 5: 'rock' } },
  vault: { stone: [0, 3], ring: { 1: 'newmoon', 4: 'fullmoon' } },
  w: { del: [0, 2, 3, 6, 7, 10, 11, 14, 16, 18, 19, 23, 24, 27, 31, 32, 34, 35, 40, 44], stone: [5, 15, 22, 25, 28, 37, 39, 42], key: [20, 30, 41, 43] },
  v: { stone: [2, 4, 6] }
};
// 藥水瓶全遊戲共 12 個（老黑兵的直接能喝，其他是星辰空瓶）：老黑兵 3、救黑兵每 8 個 1（共 2）、寶箱 7（磨坊的 mill 另外寫在 main.js）
// 宇宙精華全遊戲共 8 份；v 是虛界
export const ESS = { w: [13, 29], v: [7], gear: [12], castle: [22], mirror: [2], tomb: [2], night: [10] };
export const essCount = s => { let n = 0; for (const k in ESS) for (const i of ESS[k]) if (k === 'w' ? s.chests?.[i] : k === 'v' ? s.chests?.['v' + i] : s.dun?.[k]?.c?.includes(i)) n++; return n; };
export const MAXPOT = 12, CAGEPOT = 8, POT = { w: [9, 21, 36], blight: [7], castle: [12], night: [12] };
// 照開過的箱子重算有幾瓶：減量以前的存檔用
export const potCount = s => { const c = s.chests || {}, has = i => c[i] ? 1 : 0; let n = (s.pb ? 3 : 0) + has('mill') + Math.floor(Object.keys(s.cages || {}).length / CAGEPOT); for (const i of POT.w) n += has(i); for (const k in POT) if (k !== 'w') for (const i of POT[k]) if (s.dun?.[k]?.c?.includes(i)) n++; return Math.min(MAXPOT, n); };
export const what = (area, i) => { const p = PLAN[area]; return !p ? null : p.del?.includes(i) ? 'del' : p.stone?.includes(i) ? 'stone' : p.ring?.[i] ? p.ring[i] : p.mimic === i ? 'mimic' : p.key?.includes(i) ? 'key' : null; };
// 有黑夜鑰匙以前的存檔：裝鑰匙的箱子重新鎖上；已經進過棋墓的，地窖當作開著
export function rekey(s) {
  s.key = 0; for (const k in PLAN) for (const i of PLAN[k].key || []) { if (k === 'w') delete s.chests?.[i]; else { const d = s.dun?.[k]; if (d?.c) d.c = d.c.filter(q => q !== i); } }
  if (s.dun?.tomb) (s.pz ||= {}).cellar = 1;
}
// 改版前就開過、現在換成戒指或強化石的寶箱：重新鎖上，讓人可以再開一次
export function reseal(s) {
  const c = s.chests ||= {}; for (const i of PLAN.w.stone) delete c[i]; for (const i of PLAN.v.stone) delete c['v' + i];
  for (const k in s.dun || {}) { const p = PLAN[k], d = s.dun[k]; if (p && d?.c) d.c = d.c.filter(i => !p.stone?.includes(i) && !p.ring?.[i] && p.mimic !== i); }
}
