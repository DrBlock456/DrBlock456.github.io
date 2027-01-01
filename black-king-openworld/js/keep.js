// 信物：新的旅程開始時帶在身上的一樣東西；以及獄中火藥包
import { ringIcon } from './stats.js?v=a3b2e58e'; import { STONE_IC, KEY_IC } from './trove.js?v=a3b2e58e'; import { ESS_IC } from './flask.js?v=a3b2e58e';
const I = b => `<i class="ic stn"><svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#241610" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg></i>`;
const coin = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="4" fill="#e9b949"/><ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.9" fill="none" stroke="#9a6a1c" stroke-width="1.3"/>`;
const PURSE = I(`<path d="M17 15c-7 5-11 12-11 19 0 7 7 10 18 10s18-3 18-10c0-7-4-14-11-19z" fill="#8a5a32"/><path d="M31 15c7 5 11 12 11 19 0 7-7 10-18 10 9-5 12-17 7-29z" fill="#6a4122" stroke="none"/><path d="M17 15c-3-3-4-7-4-10 4 2 7 1 11-1 4 2 7 3 11 1 0 3-1 7-4 10z" fill="#a06c3d"/><path d="M15.500 15.500h17" stroke="#d9a441" stroke-width="3.4"/><path d="M13 30c1-4 3-7 6-9" fill="none" stroke="#c08a56" stroke-width="2"/>${coin(17, 41)}${coin(29, 42)}${coin(23, 38)}`);
export const BOMB_IC = I('<path d="M18 17c-7 3-11 9-11 15 0 8 7 12 17 12s17-4 17-12c0-6-4-12-11-15z" fill="#7a5433"/><path d="M30 17c7 3 11 9 11 15 0 8-7 12-17 12 8-5 10-17 6-27z" fill="#553721" stroke="none"/><path d="M8 29c9 5 23 5 32 0M12 39c7-4 17-4 24 0" fill="none" stroke="#c9a36a" stroke-width="2.2"/><path d="M17 17c1-3 4-4 7-4s6 1 7 4c-4 2-10 2-14 0z" fill="#9a6d44"/><path d="M25 13c0-5 3-7 8-7" fill="none" stroke="#d8c8a0" stroke-width="2.6"/><path d="M35 1.500l1.4 3 3.200-.8-1.700 2.800 2.600 2-3.300.5.200 3.300-2.400-2.300-2.700 1.900.8-3.200-3-1.300 3.100-1.100z" fill="#ffcf4a" stroke="#d8501c" stroke-width="1.2"/>');
const BOX = I('<path d="M7 21 24 27 41 21v17L24 45 7 38z" fill="#6b4526"/><path d="M24 27l17-6v17l-17 7z" fill="#4c2f19" stroke="none"/><path d="M7 21 24 15l17 6-17 6z" fill="#170d08"/><path d="M7 21 24 15 21 4 4 11z" fill="#8a5c34"/><path d="M8.500 12.500 19.500 8l1.500 5.500L10.500 17.500z" fill="none" stroke="#c39a48" stroke-width="1.6"/><path d="M7 21 24 27 41 21M24 27v18M7 38l17 7 17-7V21M7 21v17" fill="none"/><path d="M21 30.500v6l3 1.200 3-1.200v-6" fill="#c39a48" stroke-width="1.5"/>');
export const KEEP = {
  signet: { n: '褪色的王室徽戒', ic: ringIcon('signet'), d: '戒指，戴著時生命 +3', t: '戒面上的王室徽章已經磨平了。只有你還認得出來，那是一匹低著頭的馬。', f(s) { s.rings.push('signet'); s.rw[0] = 'signet'; } },
  purse: { n: '老獄卒的錢袋', ic: PURSE, d: '500 金', t: '他每天數一次，數了三十年，打算攢夠了就離開這座監牢。政變那晚，他把錢袋塞進你手裡，什麼也沒說。', f(s) { s.gold += 500; } },
  stone: { n: '裂開的強化石', ic: STONE_IC, d: '強化石 2 顆，夠把一把武器強化到 +2', t: '原本是同一顆。裂成兩半以後，兩邊都還記得自己被打過幾次。', f(s) { s.stone += 2; } },
  ess: { n: '宇宙精華', ic: ESS_IC, d: '1 份。坐在營火旁使用，紅藍藥水的恢復量永遠增加 10%', t: '某個晚上，它從牢房唯一的小窗掉進來。你把它藏在掌心，亮了一整夜。', f(s) { s.ess++; } },
  key: { n: '黑夜鑰匙', ic: KEY_IC, d: '1 把，能打開刻著彎月的鎖', t: '獄卒搜走了你身上每一把鑰匙，除了這一把。他們說沒有看見它。', f(s) { s.key++; } },
  bomb: { n: '獄中火藥包', ic: BOMB_IC, d: '5 個，可以丟出去炸傷一小片敵人，用完就沒有了', t: '隔壁牢房的礦工花了兩年，一撮一撮攢起來的。他說他已經不想出去了，你比較用得上。', f(s) { s.fb = 5; } },
  box: { n: '空盒子', ic: BOX, d: '什麼都沒有', t: '裡面本來裝著什麼，你想不起來了。', f() { } },
};
export const KEEPS = Object.keys(KEEP), BOMBQ = { n: KEEP.bomb.n, d: '按火藥包的按鈕（鍵盤 3）丟出去，炸傷一小片敵人。用完就沒有了', t: KEEP.bomb.t };
// 新旅程套用：只呼叫一次
export const give = (s, k) => { if (!KEEP[k]) return; s.keep = k; KEEP[k].f(s); };
// 帶走一份精華的人，這個箱子裡只剩金幣：全遊戲仍然是 8 份
export const SPARE = 13, spared = (s, key) => s.keep === 'ess' && key === SPARE;
