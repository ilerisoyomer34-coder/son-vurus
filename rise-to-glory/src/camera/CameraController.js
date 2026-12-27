// Yayın kamerası: yaylı takip, dinamik görüş açısı, hedefleri kadraja sığdırma. Çizim sırasında tamamen sabit
import * as T from 'three';
import { camera } from '../core/Engine.js';
import { aci } from '../players/Player.js';
const V = T.Vector3, kis = (x, a, b) => Math.min(b, Math.max(a, x)), _k = new V();
const yay = (x, h, v, w, dt) => { const d = x.clone().sub(h), e = Math.exp(-w * dt), t = v.clone().addScaledVector(d, w).multiplyScalar(dt); v.addScaledVector(t, -w).multiplyScalar(e); return h.clone().add(d.add(t).multiplyScalar(e)); };
export const portrait = () => innerWidth < innerHeight; export const VIEWS = ['broadcast', 'behind', 'top'];
export class CameraController {
  constructor() { Object.assign(this, { p: new V(0, 3, 20), l: new V(0, 1, 0), hp: new V(), hl: new V(), vp: new V(), vl: new V(), w: 5, fov: 40, fovS: 40, mode: 'menu', t: 0, shake: 0, locked: false, view: 0 }); }
  set(mode, cut, o = {}) { this.mode = mode; this.yan = 0; this.odak = null; this.t = 0; this.locked = false; Object.assign(this, o); if (cut) { this.goal(0); this.p.copy(this.hp); this.l.copy(this.hl); this.vp.set(0, 0, 0); this.vl.set(0, 0, 0); this.fovS = this.fov; } }
  goal(dt) {
    this.t += dt; const m = this.match, t = this.t, d = portrait(), p = m?.ball.p || _k.set(0, 0, 11); let en = 15, enaz = 28; this.w = 4.5; const { hp, hl } = this;
    if (this.mode === 'menu') { const o = this.who?.f.yer('Bip01_Neck', _k) || _k.set(0, 1.5, 8), a = Math.sin(t * .22) * .28, yan = d ? 0 : this.panel ? .8 : -.75; hp.set(o.x + Math.sin(a) * 3.5 + yan, 1.25, o.z + Math.cos(a) * 3.5); hl.set(o.x + yan, d ? this.panel ? .2 : .98 : 1, o.z); en = d ? this.panel ? 12 : 13.5 : 17; enaz = d ? 30 : 32; }
    else if (this.mode === 'play' || this.mode === 'intro') {
      const ad = m.phase.name, dec = ad !== 'live' && ad !== 'over', B = this.base;
      if (dec) this.sek = false; else if (m.ball.touch && m.ball.v.z > 0 && p.z > 4) this.sek = true; // seken top takip edilir
      if (!dec && m.phase.kind === 'shot' && B && !this.sek) { // şut: vuruş yerinin arkasında kal, kaleye doğru yavaşça ilerle; asla dönme
        const k = this.kay = Math.max(this.kay || 0, kis(1 - p.z / B.z, 0, 1)), e = k * k * (3 - 2 * k), dx = -B.x, dz = -B.z, L = Math.hypot(dx, dz) || 1, il = Math.min(L * .42, 8) * e; this.w = 3.4; hp.set(B.p.x + dx / L * il, B.p.y + (Math.max(2.3, B.p.y * .72) - B.p.y) * e, B.p.z + dz / L * il); hl.copy(B.l).lerp(_k.set(kis(p.x, -5, 5) * .45, 1.2 + Math.min(1, p.y * .15), 0), e * .92); en = B.en + (Math.min(B.en, d ? 13 : 21) - B.en) * e; enaz = 24;
      } else {
        const Y = kis(Math.atan2(-p.x, Math.max(10, p.z)), -1.1, 1.1), ax = Math.sin(Y), az = -Math.cos(Y), L = Math.max(11, Math.hypot(p.x, p.z)), vw = this.view; let g = 7.2 + L * .12, h = 2.35 + L * .13; if (d) { h *= 1.5; g *= .95; } if (vw === 1) { g *= .75; h *= .75; } if (vw === 2) { g *= .85; h = h * 1.7 + 2; }
        const il = Math.min(L, 6 + L * .42) * (vw === 2 ? .75 : 1), N = [[p.x, p.z]]; if (dec) { N.push([-4, 0], [4, 0]); for (const o of m.mates) if (o !== m.holder && Math.hypot(o.x, o.z) < L + 4) N.push([o.x, o.z]); } else for (const o of m.mates) if (o === m.phase.target) N.push([o.x, o.z]);
        let gg = g, mn, mx; const enC = d ? 20 : 33; for (let i = 0; i < 10; i++) { const cx = p.x - ax * gg, cz = p.z - az * gg; mn = 9; mx = -9; for (const q of N) { const a = aci(Math.atan2(q[0] - cx, q[1] - cz) - Math.atan2(ax, az)); mn = Math.min(mn, a); mx = Math.max(mx, a); } if ((mx - mn) * 28.65 + 2.5 < enC) break; gg += 1.4; }
        const lim = Math.max(d ? 13 : 20, Math.min(enC + 1, (mx - mn) * 28.65 + 2.5)) * .0175 * .78, o = Math.atan2(ax, az) + kis((mn + mx) / 2, -lim, lim), u = gg + il; hp.set(p.x - ax * gg, h + (gg - g) * .28, p.z - az * gg); hl.set(hp.x + Math.sin(o) * u, .7 + Math.min(1, p.y * .15), hp.z + Math.cos(o) * u); en = Math.max(d ? 13.5 + Math.min(4, L * .1) : 23, Math.min(enC + 1, (mx - mn) * 28.65 + 2.5)); this.w = dec ? 4 : this.sek ? 2.6 : 4.6; this.kay = 0;
      }
    }
    else if (this.mode === 'joy') { const k = this.who.f.yer('Bip01', _k), y = this.side || 1, q = this.odak ||= new V(this.who.x, 1.15, this.who.z), e = dt && Math.hypot(k.x - q.x, k.z - q.z) < 2.5 ? 1 - Math.exp(-11 * dt) : 0, a = y * (this.style ? .7 - Math.min(1, t / 3.6) * .9 : .3 - Math.min(1, t / 3.6) * .45), r = 8 - Math.min(2, t * .7); q.x += (k.x - q.x) * e; q.z += (k.z - q.z) * e; en = 12; enaz = 34; hl.copy(q); hp.set(q.x + Math.sin(a) * r, 1.45, q.z + Math.cos(a) * r); this.w = 12; }
    else if (this.mode === 'save') { const q = m.keeper.yer('Bip01_Spine1', _k); hp.set(q.x * .7 + 1.4, 1.1, q.z + 4.6); hl.set(q.x, kis(q.y * .6 + .4, .6, 1.4), q.z); en = 12; enaz = 34; }
    else if (this.mode === 'replay') { const v = this.angle || 0, Y = kis(Math.atan2(-p.x, Math.max(9, p.z)), -.6, .6); if (v === 0) { const y = this.yan ||= p.x > 0 ? -1 : 1; hp.set(y * 13, 2.4, kis(p.z * .5 + 5, 6, 26)); hl.copy(p).lerp(_k.set(0, 1, 1), .3); en = 17; this.w = 3.2; } else if (v === 1) { hp.set(3.1, 2.1, -4.6); hl.copy(p).lerp(_k.set(0, 1, 6), .3); en = 19; enaz = 46; } else if (v === 2) { hp.set(p.x - Math.sin(Y) * 4.4, Math.max(1.3, p.y + .8), p.z + Math.cos(Y) * 4.4); hl.set(p.x * .75, p.y * .7 + .4, p.z - 6); en = 15; enaz = 42; this.w = 6; } else { const f = this.free ||= { a: .6, b: .35, r: 9 }; hp.set(p.x * .5 + Math.sin(f.a) * Math.cos(f.b) * f.r, 1 + Math.sin(f.b) * f.r, p.z * .5 + Math.cos(f.a) * Math.cos(f.b) * f.r); hl.set(p.x * .5, 1, p.z * .5); en = 18; this.w = 12; } }
    this.fov = kis(2 * Math.atan(Math.tan(en * Math.PI / 180) / camera.aspect) * 180 / Math.PI, enaz, 84);
    const oyun = this.mode === 'play' || this.mode === 'intro', dec = oyun && m.phase.name !== 'live' && m.phase.name !== 'over'; if (oyun && !d && (dec || m.phase.kind !== 'shot' || this.sek)) { // yatay ekran: top altta, kale üstte, ikisi de hep kadrajda
      const D = 180 / Math.PI, a = Math.atan2(hp.y - Math.min(p.y, 1), Math.hypot(hp.x - p.x, hp.z - p.z)) * D, b = Math.atan2(hp.y - 3.6, Math.hypot(hp.x, hp.z)) * D, dar = innerHeight < 540, f = dar ? .5 : .6, hv = Math.max(this.fov / 2, (a - b) / ((dar ? .72 : .9) + f)); this.fov = Math.min(84, hv * 2); en = Math.atan(Math.tan(hv / D) * camera.aspect) * D; hl.y = hp.y - Math.tan((a - f * hv) / D) * Math.hypot(hl.x - hp.x, hl.z - hp.z); }
    if (dec) this.base = { p: hp.clone(), l: hl.clone(), x: p.x, z: Math.max(4, p.z), en };
    if (this.mode === 'intro') { const g = 1 - kis(t / (this.dur || 2), 0, 1), e = g * g * (3 - 2 * g); hp.y += e * 6; hp.z += e * 7; } // karar kadrajına yumuşak iniş
    if (m?.level && this.mode !== 'menu') { hp.x = kis(hp.x, -37, 37); hp.z = this.mode === 'replay' && this.angle === 1 ? hp.z : Math.max(3.5, hp.z); } // tribüne girme
  }
  update(dt) { // locked: oyuncu çizerken kamera kımıldamaz
    if (!this.locked) { this.goal(dt); if (dt) { this.p = yay(this.p, this.hp, this.vp, this.w, dt); this.l = yay(this.l, this.hl, this.vl, this.w * 1.15, dt); this.fovS += (this.fov - this.fovS) * (1 - Math.exp(-this.w * dt)); } } this.shake *= Math.exp(-5 * dt);
    camera.position.copy(this.p); camera.position.y = Math.max(.35, camera.position.y); if (this.match?.level && !(this.mode === 'replay' && this.angle === 3)) for (const o of this.match.all) { const q = Math.hypot(o.x - this.p.x, o.z - this.p.z); if (q < 2) camera.position.y = Math.max(camera.position.y, 2.4 * Math.min(1, 2 - q)); } if (this.shake > .002) { const t = performance.now() * .03; camera.position.x += Math.sin(t * 1.7) * this.shake * .05; camera.position.y += Math.sin(t * 2.3) * this.shake * .04; } camera.lookAt(this.l); if (Math.abs(camera.fov - this.fovS) > .01) { camera.fov = this.fovS; camera.updateProjectionMatrix(); }
    const m = this.match; if (dt && !this.locked && this.mode === 'play' && m && (m.ball.live || m.phase.name === 'control') && !m.ball.crossed) { camera.updateMatrixWorld(); const q = _k.copy(m.ball.p).project(camera), f = Math.max(Math.abs(q.x), Math.abs(q.y)); if (f > .7) { this.l.lerp(_k.copy(m.ball.p), Math.min(1, dt * (this.sek ? 7 : 13) * Math.min(1, (f - .7) * 3.5))); camera.lookAt(this.l); } } // top kadrajdan çıkamaz
  }
}
