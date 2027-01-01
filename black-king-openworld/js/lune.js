// 彎月的形狀：鑰匙、石門、月刃都用同一個
import * as T from './three.js?v=4dbbba9e';
export const crescent = (r, h, b = 0.12) => { const s = new T.Shape(), o = 0.42 * r, q = 0.8 * r, a = Math.acos((r * r + o * o - q * q) / (2 * r * o)), i = Math.atan2(r * Math.sin(a), r * Math.cos(a) - o); s.absarc(0, 0, r, a, Math.PI * 2 - a, false); s.absarc(o, 0, q, -i, i, true); return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: b * r * 0.5, bevelThickness: b * r * 0.5, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, -h / 2); };
