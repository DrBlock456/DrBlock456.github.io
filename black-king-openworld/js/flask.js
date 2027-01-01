// 星辰空瓶（多一瓶藥水）與宇宙精華（每瓶恢復更多）：撿到先收著，坐在營火旁才能用
import * as T from './three.js?v=5f56d1f4'; import { pic } from './icons.js?v=5f56d1f4';
export const VIALQ = { n: '星辰空瓶', c: 0x7fb4ff, d: '坐在營火旁使用，藥水瓶永遠多 1 瓶' }, ESSQ = { n: '宇宙精華', c: 0xa67bff, d: '坐在營火旁使用，紅藍藥水的恢復量永遠增加 10%' };
export const MAXESS = 8, brew = n => 1 + 0.1 * (n || 0);
export const VIAL_IC = pic('vial'), ESS_IC = pic('ess');
// ---- 從箱子裡升起來的模型 ----
let vm = null; export function vialMesh() {
  if (!vm) { const L = a => new T.LatheGeometry(a.map(q => new T.Vector2(...q)), 28), gold = new T.MeshPhongMaterial({ color: 0xd9a030, specular: 0xfff0b0, shininess: 60, emissive: 0x3a2606 }), glass = new T.MeshPhongMaterial({ color: 0x86b2ee, specular: 0xffffff, shininess: 120, emissive: 0x1d4488, transparent: true, opacity: 0.68, side: T.DoubleSide, depthWrite: false });
    const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i & 1 ? 0.021 : 0.05; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    vm = [[L([[0, -0.15], [0.07, -0.15], [0.105, -0.125], [0.118, -0.075], [0.108, -0.02], [0.075, 0.025], [0.04, 0.05], [0.034, 0.1]]), glass], [L([[0.034, 0.072], [0.046, 0.076], [0.046, 0.092], [0.038, 0.098], [0.038, 0.11], [0.048, 0.116], [0.044, 0.13], [0, 0.134]]), gold], [L([[0, -0.162], [0.06, -0.162], [0.082, -0.156], [0.078, -0.144], [0.05, -0.14]]), gold], [new T.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 }).translate(0, 0.182, -0.008), gold], [new T.OctahedronGeometry(0.018, 0), new T.MeshBasicMaterial({ color: 0xe8f2ff })]]; }
  const g = new T.Group(); vm.forEach(([a, m], i) => { if (i < 4) g.add(new T.Mesh(a, m)); else for (const [x, y, z, k] of [[0.03, -0.09, 0.02, 1], [-0.045, -0.06, -0.01, 0.65], [0.005, -0.03, -0.035, 0.5], [-0.02, -0.12, 0.035, 0.45]]) { const e = new T.Mesh(a, m); e.position.set(x, y, z); e.scale.setScalar(k); g.add(e); } }); return g;
}
let em = null; export function essMesh() {
  if (!em) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 128; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = '#0b0828'; g.fillRect(0, 0, 256, 128); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) { const t = i / 90, x = t * 256, y = 64 + Math.sin(t * 12.566) * 24 + (r() - 0.5) * 26, q = 10 + r() * 20, h = ['110,50,190', '50,70,190', '190,70,160', '40,130,190'][r() * 4 | 0]; for (const o of [-256, 0, 256]) { const G = g.createRadialGradient(x + o, y, 0, x + o, y, q); G.addColorStop(0, `rgba(${h},.34)`); G.addColorStop(1, `rgba(${h},0)`); g.fillStyle = G; g.fillRect(x + o - q, y - q, q * 2, q * 2); } }
    for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(255,${225 + r() * 30 | 0},255,${0.35 + r() * 0.65})`; const q = r() < 0.12 ? 1.5 : 0.7; g.beginPath(); g.arc(r() * 256, r() * 128, q, 0, 7); g.fill(); }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; em = [[new T.SphereGeometry(0.108, 32, 20), new T.MeshBasicMaterial({ map: tx })], [new T.SphereGeometry(0.118, 32, 20), new T.MeshPhongMaterial({ color: 0x8f7cff, specular: 0xffffff, shininess: 110, transparent: true, opacity: 0.2, depthWrite: false })], [new T.TorusGeometry(0.17, 0.0075, 8, 56), new T.MeshPhongMaterial({ color: 0xd9a030, specular: 0xfff0b0, shininess: 60, emissive: 0x3a2606 })], [new T.SphereGeometry(0.02, 12, 8), new T.MeshBasicMaterial({ color: 0xffe9b8 })]]; }
  const g = new T.Group(); em.forEach(([a, m], i) => { const e = new T.Mesh(a, m); if (i === 2) e.rotation.set(1.25, 0.3, 0); if (i === 3) { const p = new T.Group(); p.rotation.set(1.25, 0.3, 0); e.position.x = 0.17; p.add(e); g.add(p); } else g.add(e); }); return g;
}
