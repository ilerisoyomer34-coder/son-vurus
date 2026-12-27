// Kaleci zekâsı: açı daraltma, öne çıkma, rota tahmini (falsoya geç kanar), tepki süresi ve uzanma sınırı
import * as T from 'three';
import { simulate } from '../physics/BallPhysics.js';
const V = T.Vector3, kis = (x, a, b) => Math.min(b, Math.max(a, x)), gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
export class GoalkeeperAI {
  constructor(gk) { this.gk = gk; this.skill = .5; this.plan = null; this.mode = 'auto'; }
  position(ball, m) { // topla kale ortası arasındaki doğru üzerinde dur; bire birde öne çık
    const p = ball.p, D = Math.hypot(p.x, p.z) || 1; let cik = this.mode === 'line' ? .15 : kis(.7 + (18 - D) * .05, .5, 1.5); if (m?.oneOnOne && D < 20 && this.mode !== 'line') cik = kis(D * .3, 1.2, 4.6); if (D > 26) cik = 2.2; const a = Math.min(.95, cik / D); return [kis(p.x * a, -3.2, 3.2), Math.max(.12, p.z * a)];
  }
  update(dt, ball, m) {
    const g = this.gk; if (g.dz || g.state === 'dive') return; const p = ball.p, yon = Math.atan2(p.x - g.x, p.z - g.z);
    if (this.lob) { const l = this.lob; g.setState('run'); g.move(l.x * .9, .25, Math.atan2(l.x - g.x, -.2 - g.z), 5.2, dt); if (ball.t > l.t - .42 && ball.live) { this.lob = null; g.setState('ready'); g.kok.rotation.y = Math.atan2(p.x - g.x, Math.max(.5, p.z - g.z)); } return; }
    const [x, z] = this.position(ball, m); g.hedefHazir = p.z < 32 ? .95 : .35; g.move(x, z, yon, m?.oneOnOne ? 4.4 : 3, dt);
    if (this.plan && ball.live && ball.t >= this.plan.react) { const q = this.plan; this.plan = null; this.commit(q, ball); }
  }
  read(ball, env, bodies) { // vuruş anı: topun nereye geleceğini fizikle tahmin et
    this.plan = this.lob = null; const g = this.gk; if (g.state === 'dive' || g.dz) return; g.splitStep(); const s = this.skill, D = ball.p.distanceTo(g.kok.position), n = new V(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    const kes = spin => { let onc = null, r = null; const w = ball.w.clone(); w.y *= spin; simulate(ball.p, ball.v, w, ball.kn * spin, env, b => { const d = (b.p.x - g.x) * n.x + (b.p.z - g.z) * n.z - .24; if (onc !== null && d <= 0 && onc > 0) { r = { p: b.p.clone(), t: b.t }; return true; } onc = d; return b.p.z < -1 || Math.abs(b.p.x) > 30; }, null, 8, 3); return r; }, ger = kes(1), duz = kes(0); if (!ger) return;
    let gol = null; simulate(ball.p, ball.v, ball.w, ball.kn, env, b => { if (b.p.z <= 0) { gol = { x: b.p.x, y: b.p.y, t: b.t }; return true; } return Math.abs(b.p.x) > 30; }, null, 8, 3.4); const tehlike = gol && Math.abs(gol.x) < 4.3 && gol.y < 3;
    if (tehlike && ger.p.y > 2.75 && g.z > 1.4) { this.lob = gol; return; } if (!tehlike && Math.hypot(ger.p.x - g.x, ger.p.z - g.z) > 1.7) return;
    const oku = .5 + s * .42, h = duz ? duz.p.lerp(ger.p, oku) : ger.p; h.y = ger.p.y; const orten = bodies.filter(o => { const t = ((o.x - ball.p.x) * (g.x - ball.p.x) + (o.z - ball.p.z) * (g.z - ball.p.z)) / (D * D); return t > .05 && t < .9 && Math.hypot(o.x - ball.p.x - (g.x - ball.p.x) * t, o.z - ball.p.z - (g.z - ball.p.z) * t) < .5; }).length;
    const denge = Math.max(0, -Math.sign(h.x - g.x) * (g.vx || 0)) * .025, react = .29 - s * .13 + Math.min(.12, orten * .05) + denge; this.plan = { h, t: ger.t, react: Math.min(react, Math.max(.05, ger.t - .12)), v: ball.v.length() };
  }
  commit(q, ball) { // erişebildiği kadar uzanır; yetişemezse yetişemez
    const g = this.gk, S = q.t - ball.t; if (S < .06) return; const l = g.toLocal(q.h); l.x += gauss() * (.24 - this.skill * .14); l.y = kis(l.y + gauss() * (.18 - this.skill * .1), .12, 2.75); const x0 = g.poz[0] / 100, dx = l.x - x0, dy = l.y - .85, D = Math.hypot(dx, dy), izin = 1.02 + Math.max(.02, S - .1) * (4.5 + this.skill * 1.7); if (D > izin) { const k = izin / D; l.x = x0 + dx * k; l.y = .85 + dy * k; }
    g.dive(l, S, Math.abs(dx) < .75 && l.y < .5 && S < .34 ? 'ayak' : q.v > 27 && Math.abs(dx) < 1.4 && l.y > .9 ? 'yumruk' : 'el'); this.last = { x: l.x, y: l.y, izin, D, S };
  }
  catches(tur, v) { const u = this.gk.u; if (tur === 'govde') return v < 20 && Math.random() < .75; if (tur !== 'el' || this.gk.mod !== 'el') return false; return Math.random() < kis(1.25 - v / 26 + this.skill * .2 - (u ? u.uzak * .55 : 0), .03, .95); }
}
