// 六項數值、職業、戒指、武器強化
import { S, G, clamp } from './state.js?v=ea5849b7'; import { stat, kg } from './armor.js?v=ea5849b7';
import { pic } from './icons.js?v=ea5849b7';
export const CAP = 99, KEYS = ['hp', 'mp', 'st', 'gun', 'mel', 'fai'];
export const STAT = {
  hp: { n: '生命', d: '體力上限（紅條）', c: '#b3261e' }, mp: { n: '法力', d: '戰技能量上限（藍條）', c: '#2f62b8' }, st: { n: '耐力', d: '耐力上限（綠條）與負重', c: '#4f8a3a' },
  gun: { n: '集中力', d: '槍械與槍械戰技的傷害', c: '#8a5a17' }, mel: { n: '力氣', d: '近戰武器與近戰戰技的傷害', c: '#6a2f7a' },
  fai: { n: '靈性', d: '禱言的傷害與恢復量，並減少禱言的法力消耗', c: '#a8862a' }
};
export const CLS = {
  king: { n: '君王', i: '♚', at: [10, 8, 10, 10, 10, 8], w: ['gun1', 'longsword'], t: '槍和劍都會一點，沒有短處', hue: null },
  rook: { n: '城堡', i: '♜', at: [14, 5, 10, 5, 14, 7], w: ['hammer'], t: '體力最厚、力氣最大，出手沉重', hue: 0.595, cape: ['#142338', '#24405f', '#0e1a2b'] },
  knight: { n: '騎士', i: '♞', at: [9, 7, 14, 7, 11, 7], w: ['katana'], t: '耐力最長，靠閃避和快刀取勝', hue: 0.40, cape: ['#123022', '#1f5238', '#0c2318'] },
  bishop: { n: '主教', i: '♝', at: [7, 14, 7, 13, 7, 14], w: ['gun1', 'dagger'], t: '法力最深、槍法最準，但身子單薄', hue: 0.78, cape: ['#2a1540', '#4a2668', '#1c0d2c'] },
  queen: { n: '皇后', i: '♛', at: [5, 9, 8, 12, 14, 9], w: ['greatsword'], t: '出手最狠，血也最少。挨不了幾下', hue: 0.91, cape: ['#4a1030', '#7c2150', '#360b23'] },
  pawn: { n: '小兵', i: '♟', at: [6, 6, 6, 6, 6, 6], w: [], t: '什麼都不會，什麼都沒有。留給高手的考驗', hue: 0.07, cape: ['#33302b', '#4d4840', '#26231f'] }
};
export const base = k => Object.fromEntries(KEYS.map((q, i) => [q, CLS[k].at[i]]));
export const cls = () => CLS[S.cls] || CLS.king;
// 四十點以前每點都很有感，四十到六十減半，六十以後只剩一點點
const soft = (v, a, b, c, lo = 0) => Math.min(v, 40) * a + clamp(v - 40, 0, 20) * b + Math.max(0, v - 60) * c + lo;
export const F_ = {
  hp: v => Math.round(soft(v, 6.6, 3, 1.1, 34)), mp: v => Math.round(soft(v, 5, 2.5, 0.8, 60)), st: v => Math.round(soft(v, 4.5, 2, 0.6, 55)),
  gun: v => soft(v, 0.037, 0.019, 0.0065, 0.63), mel: v => soft(v, 0.037, 0.019, 0.0065, 0.63), fai: v => soft(v, 0.037, 0.019, 0.0065, 0.63)
};
// ---- 戒指 ----
export const RINGS = {
  signet: { n: '褪色的王室徽戒', d: '生命 +3', at: { hp: 3 }, c: '#9c5f5a', w: '從一開始就在你身上', t: '戒面上的王室徽章已經磨平了。只有你還認得出來，那是一匹低著頭的馬。' },
  prisoner: { n: '囚徒指環', d: '生命 +5', at: { hp: 5 }, c: '#c0392b', w: '南境大監牢', t: '用斷掉的鐐銬磨成。戴過它的人都活得比獄卒久。' }, chain: { n: '鐵鍊指環', d: '耐力 +5', at: { st: 5 }, c: '#7f8c8d', w: '南境大監牢', t: '一節鐵鍊首尾相咬，怎麼拉也拉不斷。' },
  wood: { n: '腐木指環', d: '從高處摔下的傷害減少 50%', c: '#8a6a3a', w: '腐木棋寨', t: '朽木又軟又輕，掉到井底也不會碎。' }, hunter: { n: '獵人指環', d: '集中力 +5', at: { gun: 5 }, c: '#d98e2b', w: '腐木棋寨', t: '獵人把它套在扣扳機的手指上。' }, fang: { n: '毒牙指環', d: '不會中毒', c: '#7dbb2c', w: '腐木棋寨', t: '毒蛇從來不會被自己的牙毒死。' },
  cog: { n: '齒輪指環', d: '耐力恢復加快 50%', c: '#b08a3c', w: '齒輪古城', t: '古城停了三百年，只有這枚小齒輪還在轉。' }, forge: { n: '鍛爐指環', d: '力氣 +5', at: { mel: 5 }, c: '#e2571e', w: '齒輪古城', t: '貼著皮膚的那一面，永遠是熱的。' },
  crown: { n: '王冠指環', d: '六項數值各 +2', at: { hp: 2, mp: 2, st: 2, gun: 2, mel: 2, fai: 2 }, c: '#ffd24a', w: '王城', t: '加冕那天，王冠上缺了一小塊金子。原來在這裡。' }, greed: { n: '貪婪指環', d: '得到的金幣多 20%', c: '#f2b32e', w: '王城', t: '稅務官臨死前還緊緊握著它。' }, breach: { n: '破城指環', d: '削韌效果提高 30%', c: '#8e9aa8', w: '王城', t: '攻破城門的那支撞鎚，鎚頭上的鐵打成的。' },
  twin: { n: '雙子指環', d: '喝一種藥水，另一種也會恢復 30%', c: '#d9a6ff', w: '北岸溪谷', t: '一枚戒指，兩道刻痕。戴上它的人總覺得身邊還站著一個人。' },
  newmoon: { n: '新月指環', d: '閃避之後的兩秒內，攻擊力提高 15%', c: '#8f86ff', w: '東岸土丘', t: '新月的夜裡什麼都看不見。正適合從暗處出手。' }, fullmoon: { n: '滿月指環', d: '生命全滿時，攻擊力提高 10%', c: '#ffd9a0', w: '北方高地', t: '月亮一缺，它就冷下來。' },
  star: { n: '星辰指環', d: '法力 +5', at: { mp: 5 }, c: '#6ea8ff', w: '蒼月鏡廊', t: '把它舉到月光下，裡面有一片會流動的夜空。' }, mirage: { n: '鏡影指環', d: '戰技消耗的能量少 20%', c: '#b9c8ff', w: '蒼月鏡廊', t: '鏡子裡的那隻手，也戴著一枚一樣的。' },
  grave: { n: '守墓指環', d: '增加戰技傷害', c: '#8fd0c4', w: '沉沒的棋墓', t: '每一位守墓人下葬時都戴著它。墓滿了，戒指只剩下一枚。' },
  tide: { n: '潮汐指環', d: '閃避與跳躍消耗的體力少 30%', c: '#3fc7b8', w: '淹水的水道', t: '水閘守衛數了一輩子的漲潮和退潮。戴上它，腳步會跟著水走。' }, pale: { n: '白王指環', d: '倒下時，身上的金幣只會掉 50%', c: '#e9e2d0', w: '白棋墓穴', t: '國王下葬時該有的東西都有，只少了一塊王冠。沒有人敢問是誰拿走的。' },
  rock: { n: '石王指環', d: '出招時被打中不會被擊退，但閃避多耗 35% 的體力', c: '#9aa6c4', w: '永夜之都', t: '從石王像的手指上敲下來的一圈石頭。戴上它，腳就像生了根。' }, fallen: { n: '墜星指環', d: '跳躍攻擊的傷害多 20%', c: '#5fa8ff', w: '永夜之都', t: '一顆落進城裡的星星，被鐘匠磨成了戒面。它還是一直想往下掉。' }, watch: { n: '守夜指環', d: '生命低於 30% 時，受到的傷害少 25%', c: '#c9d2e6', w: '永夜之都', t: '守夜人換班時交接的戒指。最後一個戴著它的人，沒有等到天亮。' },
  oldking: { n: '初王指環', d: '生命低於 50% 時，攻擊力提高 20%', c: '#8d86d8', w: '永夜之都', t: '第一位黑王一直戴著它。後來的每一位國王都以為，王冠才是最重要的那一件。' },
  robe: { n: '白袍指環', get d() { return S.robe?.e === 2 ? '喝藥水的恢復量多 20%' : '擊倒敵人後的 8 秒內，攻擊力提高 15%'; }, c: '#e9e4d6', w: '溪谷小路', get t() { return S.robe?.e === 2 ? '藥師配藥時戴了三十年的戒指，內側磨得發亮，還留著淡淡的苦味。' : '從白袍底下撿起來的戒指。怎麼擦，縫裡都還有一點爐灰。'; } }
};
// 身上三格：前兩格是戒指，第三格是寶物。寶物在格子裡記成 'g-名字'
export const gem = k => S.rw.includes('g-' + k);
export const gemOn = k => { if (gem(k)) return '已經戴上了。'; if (!S.rw[2]) { S.rw[2] = 'g-' + k; return '已經戴上了。'; } return '寶物一次只能戴一件，到裝備頁可以更換。戴著才有效。'; };
export const worn = k => S.rw.includes(k), val = k => S.at[k] + S.rw.reduce((a, r) => a + (RINGS[r]?.at?.[k] || 0), 0) + stat(k);
export const ringIcon = pic;
// ---- 負重：帶在身上的兩把武器＋三件防具。到七成翻滾變慢、多耗體力；滿了就不能翻滾、不能跑 ----
export const WKG = { gun1: 5, gun2: 8, gun3: 7, gun4: 12, gun5: 7, gun6: 8, gun7: 18, gun8: 9, gun9: 4, knife: 1, longsword: 4, dagger: 1.5, katana: 5.5, greatsword: 11, ultra: 19, hammer: 14, sword: 6, scythe: 8, spear: 7, glaive: 11, coffin: 15, lampstaff: 7, oath: 4.5, checker: 5.5, khopesh: 4, pick: 10, maul: 18, needle: 3.5, censer: 9, bastion: 17, elder: 16, lantern: 2 };
export const capOf = v => soft(v, 1.6, 0.9, 0.3, 28), cap = () => capOf(val('st')), burden = () => (S.eq.s.reduce((a, k) => a + (WKG[k] || 0), 0) + kg()) * (G.p.mt.feather > 0 ? 0.5 : 1), heavy = () => { const r = burden() / cap(); return r >= 1 ? 2 : r >= 0.7 ? 1 : 0; };
export const HV = ['', '過重：翻滾速度剩 60%，多耗 60% 體力', '超重：不能翻滾，也不能跑步'];
// ---- 強化 ----
export const UPMAX = 5, NEED = [1, 1, 2, 3, 3], up = k => S.up[k] || 0, upk = k => 1 + 0.08 * up(k), plus = k => up(k) ? ` +${up(k)}` : '';
// ---- 傷害與等級 ----
export const CUT = 0.85;   // 小刀以外所有傷害的倍率
export const power = (isGun, w) => F_[isGun ? 'gun' : 'mel'](val(isGun ? 'gun' : 'mel')) * (w ? upk(w) : 1), best = () => Math.max(power(1), power(0));
export const level = () => KEYS.reduce((a, k) => a + S.at[k], 0) - cls().at.reduce((a, b) => a + b) + 1;            // 剛開局是 1 級
export const cost = () => { const l = level() - 1; return Math.round(25 + 2.2 * l + 0.045 * l * l); };
// 身邊有幾個敵人（徽章用），四分之一秒數一次
let cT = -9, cN = 0; export const crowdN = () => { if (Math.abs(G.time - cT) > 0.25) { cT = G.time; cN = 0; for (const e of G.en) if (!e.dead && e.st !== 'sleep' && Math.hypot(e.x - G.p.x, e.z - G.p.z) - (e.r || 0) < 8 && Math.abs((e.y || 0) - G.p.y) < 4) cN++; } return cN; };
