// Parmak izini oyunun anlayacağı niyete çevirir: yön, hedef, kavis (metre) ve güç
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
  begin(ball, p) { // her yerden kaydırılabilir; çizgi yine de toptan çıkıp parmağın ucunda biter
    const o = Math.hypot(p.x - ball[0], p.y - ball[1]) < 46 ? ball : [p.x, p.y]; this.points = [{ x: o[0], y: o[1], t: p.t }]; this.fx = new OneEuro(); this.fy = new OneEuro(); this.fx.go(o[0], .016); this.fy.go(o[1], .016); this.start = o; this.ball = ball; this.len = 0; this.time = 0; this.active = true; this.guess = null; this.add(p); }
  add(p) { const l = this.points[this.points.length - 1], d = kis((p.t - l.t) / 1000, .001, .05), x = this.fx.go(p.x, d), y = this.fy.go(p.y, d), m = Math.hypot(x - l.x, y - l.y); this.tip = { x: p.x, y: p.y }; if (m < 2.5) return; this.points.push({ x, y, t: p.t }); this.len += m; if (m / d > 40) this.time += d; this.version++; } // duraklama süresi güce sayılmaz
  end() { this.active = false; } clear() { this.points = []; this.active = false; this.version++; }
  get cancelling() { return this.len > 60 && Math.hypot(this.tip.x - this.start[0], this.tip.y - this.start[1]) < 34; } // topa geri dönmek vazgeçmektir
  line() { // başlangıç farkı çizgi boyunca eritilir: ilk nokta top, son nokta parmak
    const P = this.points, dx = this.ball[0] - this.start[0], dy = this.ball[1] - this.start[1]; let s = 0; const o = P.map((p, i) => { if (i) s += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); return [p.x, p.y, s]; }), son = o[o.length - 1]; if (this.tip && Math.hypot(this.tip.x - son[0], this.tip.y - son[1]) > 1) { s += Math.hypot(this.tip.x - son[0], this.tip.y - son[1]); o.push([this.tip.x, this.tip.y, s]); } return o.map(([x, y, q]) => { const k = 1 - q / (s || 1); return [x + dx * k, y + dy * k]; });
  }
  smooth(n = 6) { // eşit aralığa indir, yumuşat, Catmull-Rom ile doldur: köşesiz ve titremesiz çizgi
    const H = this.line(); if (H.length < 3) return H; let L = 0; const S = [0]; for (let i = 1; i < H.length; i++) S.push(L += Math.hypot(H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1])); const m = kis(Math.round(L / 16), 3, 48); let P = [], j = 0; for (let i = 0; i <= m; i++) { const q = L * i / m; while (j < S.length - 2 && S[j + 1] < q) j++; const t = (q - S[j]) / (S[j + 1] - S[j] || 1); P.push([H[j][0] + (H[j + 1][0] - H[j][0]) * t, H[j][1] + (H[j + 1][1] - H[j][1]) * t]); }
    for (let r = 0; r < 2; r++) P = P.map((p, i) => i && i < m ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p); const o = []; for (let i = 0; i < m; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, h = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); o.push([h(0), h(1)]); } } o.push(P[m]); return o;
  }
  world(p0) { // çizgiyi top ile hedefi birleştiren eğik düzleme düşür: perspektif düzelir, kavis metre olur
    const L = this.smooth(), b = L[L.length - 1], E = b && toWorld(b[0], b[1]); if (!E) return null; const u = new V(E.x - p0.x, E.goal ? E.y - p0.y : 0, E.z - p0.z), D = Math.hypot(u.x, u.z) || .1, n = new V(-u.z / D, 0, u.x / D), pl = new T.Plane().setFromNormalAndCoplanarPoint(u.clone().cross(n).normalize(), p0), P = []; camera.updateMatrixWorld(); for (const [x, y] of L) { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera); const q = ray.ray.intersectPlane(pl, new V()); if (q && q.distanceTo(p0) < D * 1.6 + 4) P.push(q); }
    let sw = 0, sd = 0; for (const q of P) { const dx = q.x - p0.x, dz = q.z - p0.z, k = kis((dx * u.x + dz * u.z) / (D * D), 0, 1), w = 4 * k * (1 - k); sw += w * w; sd += w * (dx * n.x + dz * n.z); } return { E, P, bend: sw ? sd / sw : 0 };
  }
  intent(p0) {
    const a = this.ball, b = this.tip; if (!b || this.len < 14) return null; const L = Math.hypot(b.x - a[0], b.y - a[1]); if (L < 26) return null; const w = this.world(p0); if (!w) return null; const c = Math.abs(w.bend) < .12 ? 0 : w.bend * this.sens, hiz = this.len / innerHeight / Math.max(.09, this.time); return { end: w.E, bend: kis(c, -9, 9), power: kis(.12 + L / innerHeight * .55 + (hiz - .3) * .34, .08, 1), L, trail: w.P };
  }
}
