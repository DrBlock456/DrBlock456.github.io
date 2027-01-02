// 信物：新的旅程開始時帶在身上的一樣東西；以及獄中火藥包
import { ringIcon } from './stats.js?v=ea5849b7'; import { STONE_IC, KEY_IC } from './trove.js?v=ea5849b7'; import { ESS_IC } from './flask.js?v=ea5849b7';
import { pic } from './icons.js?v=ea5849b7';
export const BOMB_IC = pic('bomb');
export const KEEP = {
  signet: { n: '褪色的王室徽戒', ic: ringIcon('signet'), d: '戒指，戴著時生命 +3', t: '戒面上的王室徽章已經磨平了。只有你還認得出來，那是一匹低著頭的馬。', f(s) { s.rings.push('signet'); s.rw[0] = 'signet'; } },
  purse: { n: '老獄卒的錢袋', ic: pic('purse'), d: '500 金', t: '他每天數一次，數了三十年，打算攢夠了就離開這座監牢。政變那晚，他把錢袋塞進你手裡，什麼也沒說。', f(s) { s.gold += 500; } },
  stone: { n: '裂開的強化石', ic: STONE_IC, d: '強化石 2 顆，夠把一把武器強化到 +2', t: '原本是同一顆。裂成兩半以後，兩邊都還記得自己被打過幾次。', f(s) { s.stone += 2; } },
  ess: { n: '宇宙精華', ic: ESS_IC, d: '1 份。坐在營火旁使用，紅藍藥水的恢復量永遠增加 10%', t: '某個晚上，它從牢房唯一的小窗掉進來。你把它藏在掌心，亮了一整夜。', f(s) { s.ess++; } },
  key: { n: '黑夜鑰匙', ic: KEY_IC, d: '1 把，能打開刻著彎月的鎖', t: '獄卒搜走了你身上每一把鑰匙，除了這一把。他們說沒有看見它。', f(s) { s.key++; } },
  bomb: { n: '獄中火藥包', ic: BOMB_IC, d: '5 個，可以丟出去炸傷一小片敵人，用完就沒有了', t: '隔壁牢房的礦工花了兩年，一撮一撮攢起來的。他說他已經不想出去了，你比較用得上。', f(s) { s.fb = 5; } },
  box: { n: '空盒子', ic: pic('box'), d: '什麼都沒有', t: '裡面本來裝著什麼，你想不起來了。', f() { } },
};
export const KEEPS = Object.keys(KEEP), BOMBQ = { n: KEEP.bomb.n, d: '按火藥包的按鈕（鍵盤 3）丟出去，炸傷一小片敵人。用完就沒有了', t: KEEP.bomb.t };
// 新旅程套用：只呼叫一次
export const give = (s, k) => { if (!KEEP[k]) return; s.keep = k; KEEP[k].f(s); };
// 帶走一份精華的人，這個箱子裡只剩金幣：全遊戲仍然是 8 份
export const SPARE = 13, spared = (s, key) => s.keep === 'ess' && key === SPARE;
