// 寶箱內容表：數字是原本的寶箱編號（存檔用編號記，所以拿掉的也保留號碼）
// del 拿掉　stone 強化石　ring 戒指　mimic 寶箱怪；沒寫到的照舊（藥水瓶或金幣）
export const PLAN = {
  prison: { del: [0, 3, 6, 8], stone: [9], ring: { 1: 'prisoner', 10: 'chain' } },
  blight: { del: [0, 4, 13, 16], stone: [1, 6, 8, 10], ring: { 9: 'fang', 11: 'wood', 15: 'hunter' }, mimic: 5 },
  gear: { del: [0, 5, 9], stone: [1, 4, 10, 14], ring: { 8: 'cog', 11: 'forge' }, mimic: 13 },
  castle: { del: [1, 3, 4, 9, 10, 15, 23], stone: [0, 6, 11, 13, 18], ring: { 8: 'greed', 14: 'breach', 21: 'crown' }, mimic: 19 },
  mirror: { del: [0, 1, 4, 9], stone: [3, 6, 10], ring: { 5: 'star', 8: 'mirage' } },
  w: { del: [0, 2, 3, 6, 7, 10, 11, 14, 16, 18, 19, 23, 24, 27, 31, 32, 34, 35, 40, 44], stone: [5, 15, 22, 25, 28, 37, 39, 42] },
  v: { stone: [2, 4, 6] }
};
export const what = (area, i) => { const p = PLAN[area]; return !p ? null : p.del?.includes(i) ? 'del' : p.stone?.includes(i) ? 'stone' : p.ring?.[i] ? p.ring[i] : p.mimic === i ? 'mimic' : null; };
// 改版前就開過、現在換成戒指或強化石的寶箱：重新鎖上，讓人可以再開一次
export function reseal(s) {
  const c = s.chests ||= {}; for (const i of PLAN.w.stone) delete c[i]; for (const i of PLAN.v.stone) delete c['v' + i];
  for (const k in s.dun || {}) { const p = PLAN[k], d = s.dun[k]; if (p && d?.c) d.c = d.c.filter(i => !p.stone?.includes(i) && !p.ring?.[i] && p.mimic !== i); }
}
