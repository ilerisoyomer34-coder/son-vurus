// Niyeti gerçek vuruşa çevirir. Top çizgiye yapıştırılmaz: ilk hız ve dönüş hesaplanır, gerisini fizik yapar
import * as T from 'three';
import { simulate, R } from '../physics/BallPhysics.js';
const V = T.Vector3, UP = new V(0, 1, 0), kis = (x, a, b) => Math.min(b, Math.max(a, x));
export function solve(p0, E, o, warm) { // atış yöntemi: rotayı fizikle uçur, sapmaya göre ilk hızı ve dönüşü düzelt
  const { air, goal, speed, bend, maxSpin, back, env, iter = 14 } = o, dx = E.x - p0.x, dz = E.z - p0.z, D = Math.hypot(dx, dz) || .1, u = new V(dx / D, 0, dz / D), n = new V(-u.z, 0, u.x); let vh = speed, T0 = D / (vh * .92), vy = air ? (E.y - p0.y) / T0 + 4.9 * T0 : 0, vl = 4 * bend / T0, A = 8 * bend / (T0 * T0), wy = 0, kn = 0, son;
  if (warm && Math.abs(warm.D - D) < 3 && warm.air === air && Math.abs(warm.speed - speed) < 2.5) ({ vy, vl, A } = warm); const v = new V(), w = new V();
  for (let i = 0; i < iter; i++) {
    wy = kis(A / (.0058 * vh), -maxSpin, maxSpin); kn = .0058 * vh * wy - A; if (Math.abs(kn) < .05) kn = 0; // önce gerçek falso, yetmezse yardım
    v.copy(u).multiplyScalar(vh).addScaledVector(n, vl); v.y = vy; w.copy(n).multiplyScalar(back); w.y = wy; let bul = null; const r = simulate(p0, v, w, kn, env, b => { const y = (b.p.x - p0.x) * u.x + (b.p.z - p0.z) * u.z; if (bul === null && y >= D / 2) bul = (b.p.x - p0.x) * n.x + (b.p.z - p0.z) * n.z; return y >= D || Math.hypot(b.v.x, b.v.z) < .4; }), g = (r.p.x - p0.x) * u.x + (r.p.z - p0.z) * u.z, l = (r.p.x - p0.x) * n.x + (r.p.z - p0.z) * n.z; son = { t: r.t, bul: (bul || 0) - l * .5 };
    if (g < D - .05) { vh *= 1.12; continue; } if (i === iter - 1) break; vl -= l / r.t * .95; if (air) vy += (E.y - r.p.y) / r.t * .92; if (i < iter - 3) A = kis(A + kis((bend - son.bul) * 8 / (r.t * r.t), -14, 14) * .7, -30, 30); // A: gereken yanal ivme
  }
  return { v: v.clone(), w: w.clone(), kn, time: son.t, bend: son.bul, speed: v.length(), D, warm: { D, air, speed, vy, vl, A } };
}
const line = (o, p, E) => { const dx = E.x - p.x, dz = E.z - p.z, L = dx * dx + dz * dz || 1, t = kis(((o.x - p.x) * dx + (o.z - p.z) * dz) / L, 0, 1); return [Math.hypot(o.x - p.x - dx * t, o.z - p.z - dz * t), t * Math.sqrt(L)]; };
export class ShotCalculator {
  constructor() { this.warm = {}; }
  reset() { this.warm = {}; }
  plan(it, c, final) { // c: { ball, holder, mates, foes, env, header, setPiece, stats, assist }
    const p0 = c.ball.clone(), iter = final ? 22 : 6; let E = it.end, D = Math.hypot(E.x - p0.x, E.z - p0.z), pl, kind, target = null; const s = c.stats, bend = it.bend, yav = kis(1 - (Math.abs(bend) - .8) * .1, .72, 1), pow = it.power;
    if (E.goal) {
      kind = 'shot'; const hiz = c.header ? 13.5 + pow * 4.5 : (18.5 + pow * (6.5 + s.shot * .045)) * yav, y = kis(E.y, R + .02, 5); pl = solve(p0, new V(E.x, y, 0), { air: true, goal: true, speed: hiz, bend, maxSpin: c.header ? 12 : 56 + s.curl * .6, back: hiz > 27 ? -18 : 8, env: c.env, iter }, this.warm.shot); this.warm.shot = pl.warm;
    } else {
      let en = 99; for (const m of c.mates) { const h = m.route || m, d = line(E, m, h)[0]; if (d < en) { en = d; target = m; } } const yar = 2.4 * c.assist; if (target && en < yar) { const h = target.route || target, dx = h.x - target.x, dz = h.z - target.z, L = dx * dx + dz * dz, t = L ? kis(((E.x - target.x) * dx + (E.z - target.z) * dz) / L, 0, 1) : 0, X = target.x + dx * t, Z = target.z + dz * t, w = .65 * (1 - en / yar); E = { x: E.x + (X - E.x) * w, z: E.z + (Z - E.z) * w }; D = Math.hypot(E.x - p0.x, E.z - p0.z); } // hafif pas yardımı
      if (!c.header && !c.setPiece && (en > 5 && D < 15 || !c.mates.length)) return { kind: 'dribble', E: new V(kis(E.x, -33, 33), 0, Math.max(1, E.z)), D, path: [[p0.x, .06, p0.z], [E.x, .06, E.z]], power: pow };
      const eng = c.foes.map(o => line(o, p0, E)).filter(q => q[0] < 1.15 && q[1] > 1.2 && q[1] < D - .9), kutu = E.z < 14 && Math.abs(E.x) < 12, air = c.header || eng.length > 0 || D > 31 || c.corner && D > 12; kind = air ? kutu && D > 14 ? 'cross' : 'loft' : D > 24 ? 'long' : 'pass'; const uc = new V(E.x, air ? kutu && D > 9 ? 1.95 : .3 : R, E.z), maxSpin = 52 + s.curl * .5;
      if (!air) { pl = solve(p0, uc, { air: false, speed: kis((7.5 + D * .5 + pow * 5) * yav, 7, 25), bend, maxSpin, back: -Math.min(70, (8 + D * .5) / R * .6), env: c.env, iter }, this.warm.pass); this.warm.pass = pl.warm; }
      else { let T0 = this.warm.T0 && !final ? Math.max(.5 + D / 21, this.warm.T0 - .13) : .5 + D / 21; for (let i = 0; i < (final ? 9 : 3); i++) { pl = solve(p0, uc, { air: true, speed: D / T0 * 1.1, bend, maxSpin, back: 16, env: c.env, iter }, this.warm.air); this.warm.air = pl.warm; if (!eng.length) break; const y = []; simulate(p0, pl.v, pl.w, pl.kn, c.env, b => Math.hypot(b.p.x - p0.x, b.p.z - p0.z) >= D, y); if (!eng.some(q => { const m = y.find(a => Math.hypot(a[0] - p0.x, a[2] - p0.z) >= q[1] - .35); return m && m[1] < 2.15; })) break; T0 += .13; } this.warm.T0 = T0; }
      if (en >= 4.5) target = null;
    }
    Object.assign(pl, { kind, target, power: pow, E, err: 1 }); pl.path = []; const end = simulate(p0, pl.v, pl.w, pl.kn, c.env, b => kind === 'shot' ? b.p.z < 0 : Math.hypot(b.p.x - p0.x, b.p.z - p0.z) >= D, pl.path, 5); pl.end = end.p; pl.path.push([end.p.x, end.p.y, end.p.z, end.t]);
    pl.block = pl.path.find(q => q[1] < 1.85 && c.foes.some(o => Math.hypot(o.x - q[0], o.z - q[2]) < .42)) || null; pl.wide = kind === 'shot' && (Math.abs(end.p.x) > 3.66 || end.p.y > 2.44); return pl;
  }
}
