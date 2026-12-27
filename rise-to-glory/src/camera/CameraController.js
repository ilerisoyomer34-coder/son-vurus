// Yayın kamerası: yaylı takip, dinamik görüş açısı, hedefleri kadraja sığdırma. Çizim sırasında tamamen sabit
import * as T from 'three';
import { camera } from '../core/Engine.js';
import { aci } from '../players/Player.js';
const V = T.Vector3, kis = (x, a, b) => Math.min(b, Math.max(a, x)), _k = new V();
const yay = (x, h, v, w, dt) => { const d = x.clone().sub(h), e = Math.exp(-w * dt), t = v.clone().addScaledVector(d, w).multiplyScalar(dt); v.addScaledVector(t, -w).multiplyScalar(e); return h.clone().add(d.add(t).multiplyScalar(e)); };
export const portrait = () => innerWidth < innerHeight; export const VIEWS = ['broadcast', 'behind', 'top'];
export class CameraController {
  constructor() { Object.assign(this, { p: new V(0, 3, 20), l: new V(0, 1, 0), hp: new V(), hl: new V(), vp: new V(), vl: new V(), w: 5, fov: 40, fovS: 40, mode: 'menu', t: 0, shake: 0, locked: false, view: 0 }); }
  set(mode, cut, o = {}) { this.mode = mode; this.t = 0; this.locked = false; Object.assign(this, o); if (cut) { this.goal(0); this.p.copy(this.hp); this.l.copy(this.hl); this.vp.set(0, 0, 0); this.vl.set(0, 0, 0); this.fovS = this.fov; } }
  goal(dt) {
    this.t += dt; const m = this.match, t = this.t, d = portrait(), p = m?.ball.p || _k.set(0, 0, 11); let en = 15, enaz = 28; this.w = 4.5; const { hp, hl } = this;
    if (this.mode === 'menu') { const o = this.who?.f.yer('Bip01_Neck', _k) || _k.set(0, 1.5, 8), a = Math.sin(t * .22) * .28, yan = d ? 0 : this.panel ? .8 : -.75; hp.set(o.x + Math.sin(a) * 3.5 + yan, 1.25, o.z + Math.cos(a) * 3.5); hl.set(o.x + yan, d ? this.panel ? .2 : .98 : 1, o.z); en = d ? this.panel ? 12 : 13.5 : 17; enaz = d ? 30 : 32; }
    else if (this.mode === 'play') {
      const L = Math.hypot(p.x, p.z) || 1, dec = m.phase.name === 'decide' || m.phase.name === 'intro' || m.phase.name === 'aim', shot = m.phase.kind === 'shot' && !dec; let ax = -p.x / L, az = -p.z / L;
      if (m.level?.setPiece === 'corner' && Math.abs(p.x) > 24) { ax = -p.x; az = 9 - p.z; const u = Math.hypot(ax, az); ax /= u; az /= u; hp.set(p.x - ax * 3.1, 3.9, p.z - az * 3.1 + .6); hl.set(p.x + ax * 9.6, 0, p.z + az * 9.6); en = d ? 23 : 34; }
      else {
        const vw = this.view; let g = (dec ? 7.4 : 8) + L * .12, h = 2.35 + L * .13; if (d && dec) { h *= 1.55; g *= .94; } if (vw === 1) { g *= .72; h *= .72; } if (vw === 2) { g *= .85; h = h * 2.3 + 3; } const il = Math.min(L, 6 + L * .42) * (vw === 2 ? .7 : 1); hp.set(p.x - ax * g, h + (d ? .6 : 0), p.z - az * g); hl.set(p.x + ax * il, .7 + Math.min(1.2, p.y * .2), p.z + az * il); en = d ? 13.5 + Math.min(5, L * .11) : 23;
        if (dec) { const N = [[-4.2, 0], [4.2, 0], [p.x, p.z]]; for (const o of m.mates) if (o !== m.holder && Math.hypot(o.x, o.z) < L + 3) { N.push([o.x, o.z]); if (o.route) N.push([o.route.x, o.route.z]); } let gg = g, mn, mx; const y0 = Math.atan2(ax, az), enC = d ? 21 : 34; for (let i = 0; i < 12; i++) { const cx = p.x - ax * gg, cz = p.z - az * gg; mn = 9; mx = -9; for (const q of N) { const a = aci(Math.atan2(q[0] - cx, q[1] - cz) - y0); mn = Math.min(mn, a); mx = Math.max(mx, a); } if ((mx - mn) * 28.65 + 2.5 < enC) break; gg += 1.6; } const o = y0 + (mn + mx) / 2, cx = p.x - ax * gg, cz = p.z - az * gg, u = gg + il; hp.set(cx, h + (d ? .6 : 0) + (gg - g) * .28, cz); hl.set(cx + Math.sin(o) * u, .7, cz + Math.cos(o) * u); en = Math.max(en, Math.min(enC + 1, (mx - mn) * 28.65 + 2.5)); }
        if (shot) { this.w = 3.6; const q = kis(1 - p.z / 16, 0, 1); hp.lerp(_k.set(p.x * .55, 2.1, Math.max(7.5, p.z + 7)), q * .55); hl.lerp(_k.set(p.x * .5, 1.1, 0), q * .8); en -= 2 * q; }
      }
    } else if (this.mode === 'intro') { const g = 1 - kis(t / (this.dur || 2), 0, 1), e = g * g * (3 - 2 * g), L = Math.hypot(p.x, p.z) || 1; hp.set(p.x + p.x / L * (8 + e * 9) + e * 11, 3.4 + L * .13 + e * 9, p.z + p.z / L * (8 + e * 9)); hl.set(p.x * .6, 1, p.z * .5); en = 17; }
    else if (this.mode === 'joy') { const q = this.who.f.yer('Bip01_Spine1', _k), y = this.side || 1, g = Math.min(1, t / 3.2); en = 11; enaz = 34; hl.set(q.x, kis(q.y * .6 + .45, .75, 1.5), q.z); if (this.style) { const a = y * (.9 - 1.2 * g); hp.set(q.x + Math.sin(a) * 4.5, .6 + .4 * g, q.z + Math.cos(a) * 4.5); } else hp.set(q.x + y * (1.2 - Math.min(1, t * .3) * 1.6), 1.25, q.z + 4.8 - Math.min(.8, t * .2)); }
    else if (this.mode === 'save') { const q = m.keeper.yer('Bip01_Spine1', _k); hp.set(q.x * .7 + 1.4, 1.1, q.z + 4.6); hl.set(q.x, kis(q.y * .6 + .4, .6, 1.4), q.z); en = 12; enaz = 34; }
    else if (this.mode === 'replay') { const v = this.angle || 0, L = Math.hypot(p.x, p.z) || 1; if (v === 0) { const y = p.x < 0 ? -1 : 1; hp.set(y * 10.5, 1.7, Math.max(3.5, p.z * .55 + 2)); hl.copy(p).lerp(_k.set(0, 1, 1), .25); en = 17; } else if (v === 1) { hp.set(3.1, 2.1, -4.6); hl.copy(p).lerp(_k.set(0, 1, 6), .3); en = 19; enaz = 46; } else if (v === 2) { hp.set(p.x + p.x / L * 3.4 + .6, p.y + .75, p.z + 3.6); hl.set(p.x * .7, p.y * .7 + .4, p.z - 6); en = 15; enaz = 42; this.w = 8; } else { const f = this.free ||= { a: .6, b: .35, r: 9 }; hp.set(p.x * .5 + Math.sin(f.a) * Math.cos(f.b) * f.r, 1 + Math.sin(f.b) * f.r, p.z * .5 + Math.cos(f.a) * Math.cos(f.b) * f.r); hl.set(p.x * .5, 1, p.z * .5); en = 18; this.w = 12; } }
    this.fov = kis(2 * Math.atan(Math.tan(en * Math.PI / 180) / camera.aspect) * 180 / Math.PI, enaz, 84);
    if (this.mode === 'play' && !d && (m.phase.name === 'decide' || m.phase.name === 'aim')) { // yatay ekran: top altta, kale üstte, ikisi de hep kadrajda
      const D = 180 / Math.PI, a = Math.atan2(hp.y - .1, Math.hypot(hp.x - p.x, hp.z - p.z)) * D, b = Math.atan2(hp.y - 3.6, Math.hypot(hp.x, hp.z)) * D, dar = innerHeight < 540, f = dar ? .5 : .6, hv = Math.max(this.fov / 2, (a - b) / ((dar ? .72 : .9) + f)); this.fov = Math.min(84, hv * 2); hl.y = hp.y - Math.tan((a - f * hv) / D) * Math.hypot(hl.x - hp.x, hl.z - hp.z); }
  }
  update(dt) { // locked: oyuncu çizerken kamera kımıldamaz
    if (!this.locked) { this.goal(dt); if (dt) { this.p = yay(this.p, this.hp, this.vp, this.w, dt); this.l = yay(this.l, this.hl, this.vl, this.w * 1.15, dt); this.fovS += (this.fov - this.fovS) * (1 - Math.exp(-this.w * dt)); } } this.shake *= Math.exp(-5 * dt);
    camera.position.copy(this.p); camera.position.y = Math.max(.35, camera.position.y); if (this.shake > .002) { const t = performance.now() * .03; camera.position.x += Math.sin(t * 1.7) * this.shake * .05; camera.position.y += Math.sin(t * 2.3) * this.shake * .04; } camera.lookAt(this.l); if (Math.abs(camera.fov - this.fovS) > .01) { camera.fov = this.fovS; camera.updateProjectionMatrix(); }
  }
}
