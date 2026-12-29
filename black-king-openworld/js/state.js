import { reseal, rekey } from './loot.js?v=9f01ff2f';
export const G = { p: null, en: [], shots: [], inter: [], cam: null, time: 0, slow: 1, shake: 0, mode: 'title', boss: null, combat: 0 };
export const HARD = 3; // 敵人和頭目的血量、傷害倍率
export const BHP = HARD * 2 / 3; // 頭目血量倍率（典獄長除外）
export let KEY = 'bk-openworld-2'; export const testKey = v => { KEY = v ? 'bk-openworld-test' : 'bk-openworld-2'; }; const OLD = 'bk-openworld-1'; // 新地圖用新的存檔，舊的那份不動
export const newSave = () => ({ v: 1, gold: 0, cls: null, at: { hp: 10, mp: 8, st: 10, gun: 10, mel: 10 }, rings: [], rw: [null, null], stone: 0, key: 0, kb: 0, wild: {}, up: {}, mim: {}, ice: 0, pot: 0, pb: 0, jl: 1, weapons: [], mel: ['knife'], eq: { s: ['knife', null], i: 0 }, sword: false, armor: false, core: false, rose: false, cloak: false, moon: false, crown: false, revive: false, blaze: false, swift: false, god: false, wreck: null, fires: {}, chests: {}, cages: {}, camps: {}, elites: {}, stage: 0, cp: 'prison:0', day: 0.35, time: 0, kills: 0, deaths: 0, lost: null, fog: '', talk: {}, mv: 2, pz: {}, dun: {} });
// 地圖改版：等級、武器、金幣、寶物留著，地圖進度重新走
const REDO = () => ({ mv: 2, stage: 0, cp: 'shore', fires: {}, camps: {}, elites: {}, wreck: null, lost: null, fog: '', talk: {}, pz: {}, dun: {} });
export let S = newSave();
export const setSave = s => { S = Object.assign(newSave(), s); blade(S); arms(S, s.eq && S.eq); };
// 拿掉的武器：從舊存檔收走，強化用掉的石頭退還。twin 是它更早的名字，跟雙子指環（戒指）無關
const GONE = ['twinblade', 'twin'];
function blade(s) { s.mel = s.mel.filter(k => !GONE.includes(k)); if (s.eq) { const f = k => GONE.includes(k) ? null : k; s.eq = { ...s.eq, ...(s.eq.s && { s: s.eq.s.map(f) }), ...(s.eq.m && { m: f(s.eq.m) }) }; } if (s.up) { s.up = { ...s.up }; for (const k of GONE) { for (let i = 0; i < (s.up[k] || 0); i++) s.stone += [1, 1, 2, 3, 3][i] || 0; delete s.up[k]; } } }
// 快捷欄：兩格隨便放，手上一次只拿一把（i 是手上那格）。以前四格的存檔留下手上那把和另一把，其餘收回裝備欄
function arms(s, had) {
  if (s.sword && !s.mel.includes('sword')) s.mel.push('sword'); const w = s.weapons, own = k => w.includes(k) || s.mel.includes(k), e = had || { g: w.slice(0, 3), m: s.sword ? 'sword' : null };
  const L = (e.s || [...(e.g || []), e.m]).map(k => own(k) ? k : null), q = []; for (const k of L) q.push(k && !q.includes(k) ? k : null); if (!e.s) q.sort((a, b) => !a - !b); while (q.length < 2) q.push(null); if (!q.some(Boolean)) q[0] = w[0] || s.mel[0]; let n = e.i || 0; if (!q[n]) n = q.findIndex(Boolean); if (q.length > 2) { const h = q[n], o = q.filter((k, i) => k && i !== n)[0] || null, f = n > 0 && o && q.indexOf(o) < n; q.splice(0, 9, ...(f ? [o, h] : [h, o])); n = f ? 1 : 0; } s.eq = { s: q, i: n };
}
export const OPT = { snd: 1, mus: 1, shake: 1, sens: 1, inv: 0, q: 'auto' };
try { Object.assign(OPT, JSON.parse(localStorage.getItem(OLD + '-opt') || '{}')); } catch { }
export const saveOpt = () => { try { localStorage.setItem(OLD + '-opt', JSON.stringify(OPT)); } catch { } };
export const hasSave = () => { try { return !!(localStorage.getItem(KEY) || localStorage.getItem(OLD)); } catch { return false; } };
// 五項數值以前的存檔：花在升級的金幣全部退還，下次開始時重新選職業
function renew(s) { let g = 0; for (const k in s.lv || {}) for (let i = 0; i < s.lv[k]; i++) g += Math.round(80 * (1 + i * 0.75) + i * i * 12); s.gold = (s.gold || 0) + g; delete s.lv; s.cls = null; s.back = g; reseal(s); }
export const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD)); if (s && s.v === 1) { if (!s.at) renew(s); if (s.key === undefined) rekey(s); s.pb ??= 1; /* 老黑兵送瓶子以前的存檔：本來就有瓶子 */ if (!s.jl) { s.jl = 1; s.free = 1; } /* 大監牢做好以前的存檔：當作已經出獄 */ if (s.mv !== 2) Object.assign(s, REDO(), { moved: 1 }); if (!s.camps?.ring && s.stage < 2) { for (const k of ['canyonmouth', 'river', 'gateroad', 'eastcape']) delete s.fires[k]; if (['canyonmouth', 'river', 'gateroad', 'eastcape'].includes(s.cp)) s.cp = 'shore'; if (s.lost && !s.lost.dun && s.lost.x > -140) s.lost = null; } { const c = s.camps ||= {}, p = s.pz ||= {}; if (s.stage > 6) c.gear = p.queen = 1; else if (!c.gear) { if (s.stage === 6) s.stage = 5; if (s.fires) delete s.fires.citygate; if (s.cp === 'citygate') s.cp = 'northbank'; if (s.lost && !s.lost.dun && s.lost.z < -330 && s.lost.x < 2000) s.lost = null; } } { const p = s.pz; if (s.stage > 8 && !p.mate) { p.mate = 1; (s.talk ||= {}).dawn = 1; if (s.stage < 11) { s.stage = 9; s.talk.dawn = 0; s.moved = 2; (s.fires ||= {}).citygate = 1; if (['courtyard', 'hallroad', 'moonpath', 'thronestep'].includes(s.cp)) s.cp = 'citygate'; } } } /* 以前王城是露天的，現在要從城門走進去 */ { const p = s.pz; if (s.stage > 11 && !p.mirror) { p.mirror = 1; (s.dun ||= {}).mirror = { ...s.dun.mirror, solved: 1 }; (s.fires ||= {})['mirror:5'] = 1; } } /* 以前裂鏡直接通往虛界，現在要從鏡廊盡頭的影子之門過去 */ if (s.free) { delete s.free; (s.camps ||= {}).warden = 1; (s.mel ||= []).includes('knife') || s.mel.push('knife'); (s.dun ||= {}).prison = { s: [0, 1, 2], g: [0, 1, 2, 3, 5] }; } setSave(s); return true; } } catch { } return false; };
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const angd = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
