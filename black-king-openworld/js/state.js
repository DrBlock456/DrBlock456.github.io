export const G = { p: null, en: [], shots: [], inter: [], cam: null, time: 0, slow: 1, shake: 0, mode: 'title', boss: null, combat: 0 };
export const HARD = 3; // 敵人和頭目的血量、傷害倍率
export let KEY = 'bk-openworld-2'; export const testKey = v => { KEY = v ? 'bk-openworld-test' : 'bk-openworld-2'; }; const OLD = 'bk-openworld-1'; // 新地圖用新的存檔，舊的那份不動
export const newSave = () => ({ v: 1, gold: 0, lv: { hp: 0, atk: 0, st: 0 }, pot: 3, weapons: ['gun1'], mel: [], eq: { s: ['gun1', null, null, null], i: 0 }, sword: false, armor: false, core: false, rose: false, cloak: false, moon: false, crown: false, revive: false, blaze: false, swift: false, god: false, wreck: null, fires: {}, chests: {}, cages: {}, camps: {}, elites: {}, stage: 0, cp: 'shore', day: 0.35, time: 0, kills: 0, deaths: 0, lost: null, fog: '', talk: {}, mv: 2, pz: {}, dun: {} });
// 地圖改版：等級、武器、金幣、寶物留著，地圖進度重新走
const REDO = () => ({ mv: 2, stage: 0, cp: 'shore', fires: {}, camps: {}, elites: {}, wreck: null, lost: null, fog: '', talk: {}, pz: {}, dun: {} });
export let S = newSave();
export const setSave = s => { S = Object.assign(newSave(), s); arms(S, s.eq); };
// 快捷欄：四格隨便放，手上一次只拿一把（i 是手上那格）。舊存檔照原本帶的武器排
function arms(s, had) {
  if (s.sword && !s.mel.includes('sword')) s.mel.push('sword'); const w = s.weapons, own = k => w.includes(k) || s.mel.includes(k), e = had || { g: w.slice(0, 3), m: s.sword ? 'sword' : null };
  const L = (e.s || [...(e.g || []), e.m]).map(k => own(k) ? k : null), q = []; for (const k of L) q.push(k && !q.includes(k) ? k : null); if (!e.s) q.sort((a, b) => !a - !b); while (q.length < 4) q.push(null); q.length = 4; if (!q.some(Boolean)) q[0] = w[0]; let n = e.i || 0; if (!q[n]) n = q.findIndex(Boolean); s.eq = { s: q, i: n };
}
export const OPT = { snd: 1, mus: 1, shake: 1, sens: 1, inv: 0, q: 'auto' };
try { Object.assign(OPT, JSON.parse(localStorage.getItem(OLD + '-opt') || '{}')); } catch { }
export const saveOpt = () => { try { localStorage.setItem(OLD + '-opt', JSON.stringify(OPT)); } catch { } };
export const hasSave = () => { try { return !!(localStorage.getItem(KEY) || localStorage.getItem(OLD)); } catch { return false; } };
export const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD)); if (s && s.v === 1) { if (s.mv !== 2) Object.assign(s, REDO(), { moved: 1 }); if (!s.camps?.ring && s.stage < 2) { for (const k of ['canyonmouth', 'river', 'gateroad', 'eastcape']) delete s.fires[k]; if (['canyonmouth', 'river', 'gateroad', 'eastcape'].includes(s.cp)) s.cp = 'shore'; if (s.lost && !s.lost.dun && s.lost.x > -140) s.lost = null; } { const c = s.camps ||= {}, p = s.pz ||= {}; if (s.stage > 6) c.gear = p.queen = 1; else if (!c.gear) { if (s.stage === 6) s.stage = 5; if (s.fires) delete s.fires.citygate; if (s.cp === 'citygate') s.cp = 'northbank'; if (s.lost && !s.lost.dun && s.lost.z < -330 && s.lost.x < 2000) s.lost = null; } } { const p = s.pz; if (s.stage > 8 && !p.mate) { p.mate = 1; (s.talk ||= {}).dawn = 1; if (s.stage < 11) { s.stage = 9; s.talk.dawn = 0; s.moved = 2; (s.fires ||= {}).citygate = 1; if (['courtyard', 'hallroad', 'moonpath', 'thronestep'].includes(s.cp)) s.cp = 'citygate'; } } } /* 以前王城是露天的，現在要從城門走進去 */ setSave(s); return true; } } catch { } return false; };
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const angd = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
