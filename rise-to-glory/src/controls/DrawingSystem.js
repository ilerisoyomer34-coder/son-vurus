// Parmak izini oyunun anlayacağı niyete çevirir: yön, hedef, kıvrım ve güç
import * as T from 'three';
import { camera } from '../core/Engine.js';
const V = T.Vector3, kis = (x, a, b) => Math.min(b, Math.max(a, x)), ray = new T.Raycaster(), GOAL = new T.Plane(new V(0, 0, 1), 0), YER = new T.Plane(new V(0, 1, 0), -.11), _p = new V();
export const toScreen = (x, y, z) => { _p.set(x, y, z).project(camera); return [(_p.x + 1) / 2 * innerWidth, (1 - _p.y) / 2 * innerHeight, _p.z]; };
export function toWorld(x, y) { // 2B ekran noktası -> çim ya da kale düzlemi
  camera.updateMatrixWorld(); ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera); const g = ray.ray.intersectPlane(YER, new V()), k = ray.ray.intersectPlane(GOAL, new V());
  if (camera.position.z > 0 && k && k.y > 0 && (!g || g.z < 0) && Math.abs(k.x) < 7.5) return { x: k.x, y: k.y, z: 0, goal: true }; if (g && g.z > .2) return { x: kis(g.x, -34, 34), y: 0, z: Math.min(g.z, 70) }; return k ? { x: kis(k.x, -30, 30), y: kis(k.y, 0, 5), z: 0, goal: Math.abs(k.x) < 9 } : null;
}
class OneEuro { // yavaşken titremeyi siler, hızlıyken gecikme yapmaz
  constructor(f = 1.6, b = .02) { this.f = f; this.b = b; this.v = null; } a(c, d) { const r = 6.283 * c * d; return r / (r + 1); }
  go(x, d) { if (this.v === null) { this.v = x; this.d = 0; return x; } const h = (x - this.v) / d; this.d += (h - this.d) * this.a(1, d); this.v += (x - this.v) * this.a(this.f + this.b * Math.abs(this.d), d); return this.v; }
}
export class DrawingSystem {
  constructor() { this.points = []; this.active = false; this.sens = 1; this.version = 0; }
  begin(ball, p) { // penaltıdaki gibi: ekranın her yerinden kaydırılabilir; topa yakınsa çizgi toptan başlar
    const o = Math.hypot(p.x - ball[0], p.y - ball[1]) < 46 ? ball : [p.x, p.y]; this.points = [{ x: o[0], y: o[1], t: p.t }]; this.fx = new OneEuro(); this.fy = new OneEuro(); this.fx.go(o[0], .016); this.fy.go(o[1], .016); this.start = o; this.len = 0; this.time = 0; this.active = true; this.guess = null; this.add(p); }
  add(p) { const l = this.points[this.points.length - 1], d = kis((p.t - l.t) / 1000, .001, .05), x = this.fx.go(p.x, d), y = this.fy.go(p.y, d), m = Math.hypot(x - l.x, y - l.y); this.tip = { x: p.x, y: p.y }; if (m < 2.5) return; this.points.push({ x, y, t: p.t }); this.len += m; if (m / d > 40) this.time += d; this.version++; } // duraklama süresi güce sayılmaz
  end() { this.active = false; } clear() { this.points = []; this.active = false; this.version++; }
  get cancelling() { return this.len > 60 && Math.hypot(this.tip.x - this.start[0], this.tip.y - this.start[1]) < 34; } // topa geri dönmek vazgeçmektir
  smooth(n = 5) { // ekrandaki iz: merkezcil Catmull-Rom
    const P = this.points, o = []; if (P.length < 3) return P.map(p => [p.x, p.y]); for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, h = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); o.push([h('x'), h('y')]); } } const s = P[P.length - 1]; o.push([s.x, s.y]); return o;
  }
  intent() { // kıvrım, tek noktaya değil bütün çizgiye en iyi oturan yaydan bulunur
    const P = this.points, a = P[0], b = this.tip || P[P.length - 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); if (L < 30) return null; const E = toWorld(b.x, b.y); if (!E) return null; let sw = 0, sd = 0; for (const p of P) { const u = kis(((p.x - a.x) * dx + (p.y - a.y) * dy) / (L * L), 0, 1), w = 4 * u * (1 - u), d = (-(p.x - a.x) * dy + (p.y - a.y) * dx) / L; sw += w * w; sd += w * d; }
    let c = sw ? sd / sw / L * this.sens : 0; c = Math.abs(c) < .025 ? 0 : (Math.abs(c) - .025) * Math.sign(c) * 1.08; const hiz = this.len / innerHeight / Math.max(.09, this.time), power = kis(.12 + L / innerHeight * .55 + (hiz - .3) * .34, .08, 1); return { end: E, curve: kis(c, -.5, .5), power, L };
  }
}
