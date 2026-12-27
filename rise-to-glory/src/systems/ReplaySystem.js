// Son hamlenin kaydı; kareler arası yumuşak geçişle 1x, 0.5x, 0.25x oynatma, durdurma ve sarma
import * as T from 'three';
import { POZ, karistir } from '../players/AnimationController.js';
import { aci } from '../players/Player.js';
export class ReplaySystem {
  constructor() { this.f = []; this.pool = []; this.on = false; this.play = null; this.b = []; } start() { this.pool.push(...this.f); this.f = []; this.on = true; } stop() { this.on = false; }
  record(m, dt) { if (!this.on || this.f.length > 480) return; const k = this.pool.pop() || { p: [], k: [], gp: new Float32Array(POZ), gk: [0, 0, 0], t: new T.Vector3(), q: new T.Quaternion() }; m.all.forEach((o, i) => { (k.p[i] ||= new Float32Array(POZ)).set(o.f.poz); const c = o.f.kok; k.k[i] = [c.position.x, c.position.z, c.rotation.y]; }); k.gp.set(m.keeper.poz); const c = m.keeper.kok; k.gk = [c.position.x, c.position.z, c.rotation.y]; k.t.copy(m.ball.p); k.q.copy(m.ball.q); k.dt = dt; this.f.push(k); }
  get length() { return this.f.reduce((a, k) => a + k.dt, 0); }
  open() { const L = this.length; this.play = { t: Math.max(0, L - 4), L, speed: .5, paused: false }; return L > .4; }
  step(m, dt) { // dt gerçek süre
    const y = this.play, f = this.f; if (!y.paused) y.t = Math.min(y.L, y.t + dt * y.speed); let t = y.t, i = 0; while (i < f.length - 1 && t >= f[i + 1].dt) t -= f[++i].dt; const a = f[i], b = f[Math.min(i + 1, f.length - 1)], k = i < f.length - 1 ? Math.min(1, t / b.dt) : 0;
    const koy = (kok, A, B) => { kok.position.set(A[0] + (B[0] - A[0]) * k, 0, A[1] + (B[1] - A[1]) * k); kok.rotation.y = A[2] + aci(B[2] - A[2]) * k; return Math.hypot(B[0] - A[0], B[1] - A[1]) > .4 ? 0 : k; }; m.all.forEach((o, j) => { if (a.p[j] && b.p[j]) { const w = koy(o.f.kok, a.k[j], b.k[j]); o.f.yaz(karistir(a.p[j], b.p[j], w, this.b[j] ||= new Float32Array(POZ))); } }); koy(m.keeper.kok, a.gk, b.gk); m.keeper.yaz(karistir(a.gp, b.gp, k, this.b[99] ||= new Float32Array(POZ))); m.ball.p.copy(a.t).lerp(b.t, k); m.ball.prev.copy(m.ball.p); m.ball.q.copy(a.q).slerp(b.q, k); return y.t >= y.L - .001;
  }
}
