// Topun direk, file, pano, kaleci ve oyuncularla çarpışması. Adım içi ara örnekleme (CCD) hızlı topun içinden geçmesini önler
import * as T from 'three';
import { R, H, impact, friction } from './BallPhysics.js';
import { KALE, fileSinir, tavanSinir, fileDalga, fileSars } from './NetPhysics.js';
import { checkLine } from './GoalDetection.js';
const V = T.Vector3, _c = new V(), _d = new V(), _e = new V(), _o = new V();
export const POSTS = [[new V(-3.72, 0, 0), new V(-3.72, 2.5, 0)], [new V(3.72, 0, 0), new V(3.72, 2.5, 0)], [new V(-3.72, 2.5, 0), new V(3.72, 2.5, 0)]];
export const closest = (p, a, b, c) => { _d.subVectors(b, a); const t = Math.min(1, Math.max(0, _e.subVectors(p, a).dot(_d) / (_d.lengthSq() || 1))); return c.copy(a).addScaledVector(_d, t); };
function sweep(b, a, c, r) { // top bu adımda kapsüle değdi mi? değdiyse temas noktasına çek
  _o.copy(b.p); const n = Math.min(6, Math.ceil(b.prev.distanceTo(b.p) / .045)) || 1; for (let i = 1; i <= n; i++) { b.p.lerpVectors(b.prev, _o, i / n); closest(b.p, a, c, _c); _d.subVectors(b.p, _c); const m = _d.length(); if (m < R + r) { _d.divideScalar(m || 1); b.p.copy(_c).addScaledVector(_d, R + r); return true; } } b.p.copy(_o); return false;
}
export function collide(b, env, ctx) {
  const { p, v } = b;
  for (const [a, c] of POSTS) if (sweep(b, a, c, KALE.r)) { const q = impact(b, _d, .64, .3); if (q > 0) b.deform(_d, q); if (q > 1.5) { fileSars(q / 22); b.post = a.y > 1 ? 2 : 1; b.postT = b.t; ctx.onPost?.(q); } }
  if (ctx.keeperCaps) for (const [a, c, r, tur] of ctx.keeperCaps) if (sweep(b, a, c, r)) { // kaleci
    const q = v.dot(_d), ilk = b.t - b.touchT > .25; if (ilk) { b.touch = 'keeper'; b.touchT = b.t; if (ctx.onKeeper?.(tur, v.length()) === 'catch') { b.held = true; return false; } }
    if (q < 0) { b.deform(_d, -q); friction(b, _d, -q * .5); v.addScaledVector(_d, -(tur === 'el' ? 1.3 : 1.45) * q); v.multiplyScalar(tur === 'el' ? .52 : .72); if (ilk) { v.y += .4 + Math.random() * 1.8; b.w.x += (Math.random() - .5) * 28; b.w.z += (Math.random() - .5) * 28; } } break; }
  for (const o of ctx.bodies || []) { // saha oyuncuları: gövde ve bacak silindiri
    const dx = p.x - o.x, dz = p.z - o.z; if (dx * dx + dz * dz > 1 || p.y > 1.95) continue; _c.set(o.x, .25, o.z); _e.set(o.x, 1.62, o.z); const A = _c.clone(), B = _e.clone(); if (sweep(b, A, B, .2)) { const q = impact(b, _d, .25, .4); if (q > 1.5) { v.multiplyScalar(.7); v.y += .5 + Math.random() * 2; b.touch = 'body'; b.touchT = b.t; b.kn = 0; ctx.onBody?.(o, q); } } }
  const l = checkLine(b); if (l) ctx.onLine?.(l);
  if (b.goal) { // file: gerildikçe sertleşir, enerjiyi yutar; top süzülüp düşer
    let t = 0; const ag = (d, x, y, z) => { t = 1; const hn = v.x * x + v.y * y + v.z * z, k = 190 * d + 760 * d * d, e = (k - hn * (hn > 0 ? 15 : 4.5)) * H; v.x += x * e; v.y += y * e; v.z += z * e; }, zs = -fileSinir() + .06;
    if (p.z < zs) ag(zs - p.z, 0, 0, 1); const xs = KALE.en - .07; if (Math.abs(p.x) > xs) ag(Math.abs(p.x) - xs, -Math.sign(p.x), 0, 0); const tv = tavanSinir(p.x, p.z) - .07; if (p.y > tv) ag(p.y - tv, 0, -1, 0);
    if (t) { const f = Math.exp(-2.6 * H); v.x *= f; v.y *= v.y > 0 ? Math.exp(-7 * H) : Math.exp(-1.2 * H); b.w.multiplyScalar(Math.exp(-5 * H)); if (!b.net) { b.net = true; fileDalga(p, _d.set(v.x, v.y, Math.min(v.z, -(b.crossed?.v || 8)))); ctx.onNet?.(); } } if (p.z > -.28 && v.z > 0) v.z *= -.15;
  } else {
    if (p.z < -3.75 && p.y < 1.45 && Math.abs(p.x) < 24 && v.z < 0) { p.z = -3.75; v.z *= -.45; ctx.onBoard?.(); } if (p.z < -9 && v.z < 0) v.z *= -.3; // reklam panosu ve tribün
    if (p.z < -.1 && p.z > -fileSinir() - .12 && Math.abs(p.x) > 3.55 && Math.abs(p.x) < 3.95 && p.y < 2.45) { v.x += Math.sign(p.x) * 60 * H; fileSars(.1); } // dıştan yan ağ
  }
}
