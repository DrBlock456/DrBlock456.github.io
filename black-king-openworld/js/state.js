export const G = { p: null, en: [], shots: [], inter: [], cam: null, time: 0, slow: 1, shake: 0, mode: 'title', boss: null, combat: 0 };
export const KEY = 'bk-openworld-1';
export const newSave = () => ({ v: 1, gold: 0, lv: { hp: 0, atk: 0, st: 0 }, pot: 3, weapons: ['gun1'], sword: false, armor: false, core: false, rose: false, cloak: false, moon: false, crown: false, revive: false, blaze: false, swift: false, god: false, wreck: null, fires: {}, chests: {}, cages: {}, camps: {}, elites: {}, stage: 0, cp: 'shore', day: 0.35, time: 0, kills: 0, deaths: 0, lost: null, fog: '', talk: {} });
export let S = newSave();
export const setSave = s => { S = Object.assign(newSave(), s); };
export const OPT = { snd: 1, mus: 1, shake: 1, sens: 1, inv: 0, q: 'auto' };
try { Object.assign(OPT, JSON.parse(localStorage.getItem(KEY + '-opt') || '{}')); } catch { }
export const saveOpt = () => { try { localStorage.setItem(KEY + '-opt', JSON.stringify(OPT)); } catch { } };
export const hasSave = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { setSave(s); return true; } } catch { } return false; };
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const angd = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
