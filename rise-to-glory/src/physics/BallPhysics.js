// Futbol topu: 0,11 m yarıçap, 0,43 kg, içi boş küre. Sabit 1/240 s adım; oyun da rota tahmini de aynı kodu kullanır
import * as T from 'three';
import { aeroAccel } from './MagnusEffect.js';
export const R = .11, H = 1 / 240, MASS = .43;
const V = T.Vector3, _a = new V(), _r = new V(), _t = new V(), UP = new V(0, 1, 0);
export function friction(b, n, limit) { // yüzey sürtünmesi kaymayı dönüşe çevirir
  _r.copy(n).multiplyScalar(-R); _t.crossVectors(b.w, _r).add(b.v); _t.addScaledVector(n, -_t.dot(n)); const m = _t.length(); if (m < 1e-5) return;
  const j = -Math.min(limit, .4 * m) / m; _t.multiplyScalar(j); b.v.add(_t); b.w.add(_r.cross(_t).multiplyScalar(1.5 / (R * R)));
}
export function impact(b, n, e, mu) { const q = b.v.dot(n); if (q >= 0) return 0; const j = -(1 + e) * q; b.v.addScaledVector(n, j); friction(b, n, mu * j); return -q; }
export function integrate(b, env, h = H) { // hava + zemin; dönen değer yere vuruş hızı
  aeroAccel(b.v, b.w, env, b.ground ? 0 : b.kn, b.t, _a); b.v.addScaledVector(_a, h); b.p.addScaledVector(b.v, h); b.w.multiplyScalar(1 - .25 * h); b.t += h; let g = 0;
  if (b.p.y < R) {
    b.p.y = R; g = -b.v.y;
    if (g > .55) { b.ground = true; impact(b, UP, env.bounce(g), env.mu); }
    else { if (b.v.y < 0) b.v.y = 0; friction(b, UP, env.mu * 9.81 * h); const m = Math.hypot(b.v.x, b.v.z), y = Math.max(0, m - env.roll * h - m * .16 * h); if (m > 0) { b.v.x *= y / m; b.v.z *= y / m; } if (y < .02) b.w.multiplyScalar(.9); g = 0; }
    b.w.y *= 1 - 2.2 * h;
  }
  return g;
}
export const makeState = (p, v, w, kn = 0) => ({ p: p.clone(), v: v.clone(), w: w.clone(), kn, t: 0, ground: false });
export function simulate(p, v, w, kn, env, stop, path, every = 8, max = 4.2) { // önizleme ve yapay zekâ için ileri sarma
  const b = makeState(p, v, w, kn); let n = 0; path?.push([b.p.x, b.p.y, b.p.z, 0]); while (b.t < max) { integrate(b, env); if (path && ++n % every === 0) path.push([b.p.x, b.p.y, b.p.z, b.t]); if (stop(b)) break; } return b;
}
export class Ball {
  constructor() { Object.assign(this, { p: new V(0, R, 11), v: new V(), w: new V(), prev: new V(0, R, 11), q: new T.Quaternion(), kn: 0, t: 0, ground: false, acc: 0, live: false, held: false, squash: 0, squashT: 0, squashN: new V(0, 0, 1) }); }
  place(p) { this.p.copy(p); this.prev.copy(p); this.v.set(0, 0, 0); this.w.set(0, 0, 0); Object.assign(this, { live: false, held: false, kn: 0, t: 0, ground: false, acc: 0, squash: 0, goal: null, crossed: null, out: false, net: false, post: 0, postT: -9, touch: null, touchT: -9 }); }
  kick(plan) { this.prev.copy(this.p); this.v.copy(plan.v); this.w.copy(plan.w); Object.assign(this, { kn: plan.kn || 0, t: 0, ground: false, acc: 0, live: true, held: false, goal: null, crossed: null, out: false, net: false, post: 0, postT: -9, touch: null, touchT: -9 }); this.deform(_t.copy(plan.v).normalize(), plan.v.length() * .95); }
  deform(n, g) { const e = Math.min(.3, g * .011); if (e > this.squash * .8) { this.squash = e; this.squashT = 0; this.squashN.copy(n); } }
  step(dt, env, collide) { this.squashT += dt; if (!this.live || this.held) { this.spin(dt); return; } for (this.acc += dt; this.acc >= H; this.acc -= H) { this.prev.copy(this.p); const g = integrate(this, env); if (g > 2) { this.deform(UP, g * .8); this.onBounce?.(g); } if (collide(this) === false) { this.acc = 0; break; } } this.spin(dt); }
  spin(dt) { const s = this.w.length(); if (s > .05) this.q.premultiply(_q.setFromAxisAngle(_a.copy(this.w).divideScalar(s), Math.min(s, 95) * dt)).normalize(); }
  roll(dx, dz) { const m = Math.hypot(dx, dz); if (m > 1e-5) this.q.premultiply(_q.setFromAxisAngle(_a.set(dz / m, 0, -dx / m), m / R)); }
  render(out) { return this.live && !this.held ? out.copy(this.prev).lerp(this.p, this.acc / H) : out.copy(this.p); }
}
const _q = new T.Quaternion();
