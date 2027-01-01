// 防具：王冠、鎧甲（含肩甲）、披風三個部位。每件固定減傷，三件加起來決定抗打斷；重量另外算進負重（stats.js）
import { S } from './state.js?v=5f56d1f4';
export const SLOT = { h: '王冠', b: '鎧甲', c: '披風' }, SK3 = ['h', 'b', 'c'];
export const WT = { l: ['輕裝', 2], m: ['中裝', 4], w: ['重裝', 6] };
// 一件多重：王冠、鎧甲、披風
const KG = { l: [1.5, 4, 1.5], m: [3, 8, 3], w: [5, 13, 4] };
export const SETS = { old: { n: '黑王舊裝', w: 'l' }, dr: { n: '毒龍鱗甲', w: 'm' }, hunt: { n: '棋寨獵裝', w: 'l' }, star: { n: '星夜禮裝', w: 'l' }, gaol: { n: '典獄長鐵甲', w: 'w' }, white: { n: '白騎士鎧', w: 'w' } };
// 小兵 1%、精英 15%。各地掉哪一套；沒寫的地方從全部已做好的套裝裡抽
export const DROP = [0.01, 0.15], AREA = { w: 'dr', prison: 'gaol', blight: 'hunt', castle: 'white', night: 'star' };
// 大世界寶箱（編號對 main.js 的 CHESTS）裡固定有的防具
export const ARMCH = { 12: 'dr-c' };
// 關卡寶箱裡固定有的；頭目固定給的寫在 owed
export const ARMD = { prison: { 7: 'gaol-c' }, blight: { 3: 'hunt-h', 14: 'hunt-b' }, castle: { 7: 'white-h', 17: 'white-b' }, night: { 8: 'star-h' } };
// 該拿到卻沒有的（那個寶箱、頭目在防具做好以前就處理掉了）：讀檔時補給他
export const owed = s => { const L = []; if (s.stage >= 4) L.push('dr-b'); if (s.chests?.[12]) L.push('dr-c'); if (s.camps?.warden && s.dun?.prison) L.push('gaol-b'); if (s.wild?.lstar) L.push('star-b'); for (const k in ARMD) for (const i in ARMD[k]) if (s.dun?.[k]?.c?.includes(+i)) L.push(ARMD[k][i]); return L.filter(k => !s.gar.includes(k)); };
import { pic } from './icons.js?v=5f56d1f4';
// res：抗性，pois 毒、fire 火
export const ARM = {
  'old-h': { n: '舊王冠', d: '', t: '被關進大監牢時，獄卒沒有人敢把它摘下來。', ic: pic('old-h') },
  'old-b': { n: '舊王鎧', d: '', t: '黑鐵打的胸甲，邊緣的金線已經磨掉一半。穿慣了，比什麼都輕。', ic: pic('old-b') },
  'old-c': { n: '舊披風', d: '', t: '褪了色的披風，下襬還沾著逃出來那一夜的泥。', ic: pic('old-c') },
  'dr-h': { n: '龍角冠', d: '受到的火焰傷害減少 10%', res: { fire: 10 }, t: '兩支龍角一左一右。角尖離開龍頭很久了，摸起來還是溫的。', ic: pic('dr-h') },
  'dr-b': { n: '龍鱗甲', d: '受到的火焰傷害減少 15%', res: { fire: 15 }, t: '從毒龍胸口剝下來的鱗片，一片一片縫在皮甲上。它的火從來沒有燒穿過自己。', ic: pic('dr-b') },
  'dr-c': { n: '龍翼披風', d: '受到的毒素傷害減少 15%', res: { pois: 15 }, t: '半片龍翼。風大的時候，它會自己張開，像是還記得怎麼飛。', ic: pic('dr-c') },
  'hunt-h': { n: '獵人木冠', d: '集中力 +2', at: { gun: 2 }, t: '用棋寨裡最後一棵活著的樹編成。春天的時候，它偷偷長過一片葉子。', ic: pic('hunt-h') },
  'hunt-b': { n: '獵人皮甲', d: '受到的毒素傷害減少 15%', res: { pois: 15 }, t: '內襯浸過三個月的草藥，聞起來像雨後的林子。獵人說，毒蛇不咬有這種味道的人。', ic: pic('hunt-b') },
  'hunt-c': { n: '獵人斗篷', d: '受到的毒素傷害減少 15%', res: { pois: 15 }, t: '縫滿了碎布和乾葉子。站著不動的時候，連獵物都會從旁邊走過去。', ic: pic('hunt-c') },
  'star-h': { n: '星夜冠', d: '法力 +3', at: { mp: 3 }, t: '星夜主教加冕時戴的法冠。頂端那顆星會自己亮，熄燈以後還看得見它在哪裡。', ic: pic('star-h') },
  'star-b': { n: '星夜長袍', d: '戰技消耗的能量少 5%', sk: 5, t: '布料是在沒有月亮的夜裡織的。金線繡的星座，跟現在天上的對不起來。', ic: pic('star-b') },
  'star-c': { n: '星夜披風', d: '攻擊恢復的能量多 10%', reg: { en: 10 }, t: '裁自一整片夜空。偶爾會有一顆流星，從肩膀滑到下襬。', ic: pic('star-c') },
  'gaol-h': { n: '典獄長鐵冠', d: '生命 +2', at: { hp: 2 }, t: '面罩是用牢房的鐵條打的。他關了別人一輩子，最後把自己的頭也關了進去。', ic: pic('gaol-h') },
  'gaol-b': { n: '典獄長鐵甲', d: '攻擊不會被打斷', firm: 1, t: '一塊一塊用鉚釘釘死的鐵板。穿上它以後，沒有什麼東西能讓你退後半步。', ic: pic('gaol-b') },
  'gaol-c': { n: '鐵鍊披風', d: '耐力 +2', at: { st: 2 }, t: '每一節鐵鍊都鎖過一個人。走路的時候，它替他們發出聲音。', ic: pic('gaol-c') },
  'white-h': { n: '白騎士冠', d: '力氣 +2', at: { mel: 2 }, t: '頭盔上的鬃毛編得一絲不亂。白騎士出征前，會請另一個騎士替他編。', ic: pic('white-h') },
  'white-b': { n: '白騎士鎧', d: '攻擊不會被打斷', firm: 1, t: '王城御用的鎧甲，從來沒有一套送到黑棋手上過。這是第一套。', ic: pic('white-b') },
  'white-c': { n: '白騎士披風', d: '耐力恢復加快 10%', reg: { st: 10 }, t: '乾淨得不像上過戰場。內側繡著一行小字：別讓它碰到地。', ic: pic('white-c') }
};
for (const k in ARM) { const [s, p] = k.split('-'); Object.assign(ARM[k], { set: s, slot: p, w: SETS[s].w, cut: WT[SETS[s].w][1], kg: KG[SETS[s].w][SK3.indexOf(p)] }); }
export const AK = Object.keys(ARM), has = k => S.gar.includes(k), wear = p => ARM[S.garw?.[p]] ? S.garw[p] : 'old-' + p, isArm = k => !!ARM[k];
export const cut = () => SK3.reduce((a, p) => a + ARM[wear(p)].cut, 0);
// 抗擊退：減傷 6～8 低、10～14 中、16～18 高。kb 被擊退多少
export const LOAD = { l: { n: '低', d: '容易被擊退和打斷', kb: 1.25 }, m: { n: '中', d: '要很重的一擊才會被打斷', kb: 1 }, w: { n: '高', d: '不會被打斷，也很難被擊退', kb: 0.4 } };
export const tier = () => { const c = cut(); return c < 9 ? 'l' : c < 15 ? 'm' : 'w'; }, load = () => LOAD[tier()];
export const kg = () => SK3.reduce((a, p) => a + ARM[wear(p)].kg, 0);
export const resist = el => SK3.reduce((a, p) => a + (ARM[wear(p)].res?.[el] || 0), 0);
// 披風、長袍這類的加成：數值（at）、恢復快幾 %（reg）、戰技省幾 %（sk）、不會被打斷（firm）
const sum = f => SK3.reduce((a, p) => a + (f(ARM[wear(p)]) || 0), 0); export const stat = k => sum(q => q.at?.[k]), regen = k => 1 + sum(q => q.reg?.[k]) / 100, skill = () => 1 - sum(q => q.sk) / 100, firm = () => sum(q => q.firm) > 0;
// 受到的傷害要乘多少（黑鐵胸甲是寶物，另外算）
export const guard = el => (1 - cut() / 100) * (el ? 1 - resist(el) / 100 : 1);
// 打倒一個敵人時抽一次：回傳掉哪一件，沒有就是 null。已經有的不再掉
export function roll(area, elite, r = Math.random) { if (r() >= DROP[elite ? 1 : 0]) return null; const s = AREA[area], L = AK.filter(k => ARM[k].set !== 'old' && (!s || ARM[k].set === s) && !has(k)); return L.length ? L[Math.floor(r() * L.length)] : null; }
