// Kaleci: hazır duruş, kısa adımlar, güç adımı, itiş, uçuş, tek/çift el, yumruk, ayakla kurtarış, düşüş ve toparlanma
import * as T from 'three';
import { Futbolcu, POZ, karistir, ornekle, hizi, yum, RAHAT } from './AnimationController.js';
const V = T.Vector3, Q = T.Quaternion, Y = new V(0, 1, 0), Z = new V(0, 0, 1), X = new V(1, 0, 0), eks = (a, v) => new Q().setFromAxisAngle(v, a), eul = (x, y = 0, z = 0) => new Q().setFromEuler(new T.Euler(x, y, z)), kis = (x, a, b) => Math.min(b, Math.max(a, x)), aci = a => ((a + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
export class Goalkeeper extends Futbolcu {
  constructor(s) { super(s); Object.assign(this, { state: 'ready', t: 0, faz: Math.random() * 6, vx: 0, vz: 0, hazir: 0, hedefHazir: .5, yol: 0, hop: -1 }); }
  reset(x, z, yon) { Object.assign(this, { state: 'ready', t: 0, dz: null, gec: 1, caught: false, vx: 0, vz: 0, yol: 0, hop: -1, dustu: false }); this.kok.position.set(x, 0, z); this.kok.rotation.y = yon; this.hazir = this.hedefHazir; this.uygula(this.readyPose(this.ham), 0); }
  get x() { return this.kok.position.x; } get z() { return this.kok.position.z; } get yaw() { return this.kok.rotation.y; }
  toLocal(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = p.x - this.x, z = p.z - this.z; return new V((x * c - z * s) / this.boy, p.y / this.boy, (z * c + x * s) / this.boy); }
  splitStep() { this.hop = 0; } // vuruş anında küçük sıçrama: iki ayak birlikte yere basar
  move(tx, tz, yon, vmax, dt) { // ışınlanmaz: ivme ve hız sınırlı
    const k = this.kok.position, dx = tx - k.x, dz = tz - k.z, m = Math.hypot(dx, dz), v = Math.min(vmax, Math.sqrt(9 * m)), hx = m > .03 ? dx / m * v : 0, hz = m > .03 ? dz / m * v : 0, ax = hx - this.vx, az = hz - this.vz, a = Math.hypot(ax, az), l = 11 * dt; if (a > l) { this.vx += ax / a * l; this.vz += az / a * l; } else { this.vx = hx; this.vz = hz; }
    k.x += this.vx * dt; k.z += this.vz * dt; this.kok.rotation.y += aci(yon - this.yaw) * Math.min(1, dt * 7);
  }
  readyPose(out) { // adımlar gerçek yer değiştirmeye bağlı; dururken hafif yaylanma
    const e = this.hazir, c = Math.cos(this.yaw), s = Math.sin(this.yaw), lx = this.vx * c - this.vz * s, lz = this.vz * c + this.vx * s, v = Math.hypot(lx, lz), hop = this.hop >= 0 ? Math.sin(Math.min(1, this.hop / .22) * Math.PI) : 0, nef = Math.sin(this.t * 2.6 + this.faz), f = this.yol * Math.PI / .42, ad = Math.min(1, v / .5);
    const y = 80 - e * 13 + nef * 1.1 * (1 - ad) + hop * 8 + Math.abs(Math.sin(f)) * 2.5 * ad, g = eul(.2 + e * .16, 0, -lx * .035), u = eul(.3 + e * .34, 0, -lx * .05), el = k => new V(k * (45 - e * 2 + hop * 6), 90 + nef * 1.5 - e * 5 + hop * 13, 37 + e * 6), ayak = {}, tab = {};
    for (const k of [1, -1]) { const q = Math.sin(f + (k > 0 ? 0 : Math.PI)), w = Math.cos(f + (k > 0 ? 0 : Math.PI)), don = Math.sign(lx * w * 0 + 1); ayak[k > 0 ? 'L' : 'R'] = new V(k * (28 + e * 8) + ad * w * -Math.sign(lx || 1) * Math.min(13, Math.abs(lx) * 6) * don, 9.5 + Math.max(0, q) * 9 * ad + hop * 7, -3 - ad * w * lz * 5); tab[k > 0 ? 'L' : 'R'] = eks(k * .3, Y); }
    return this.poseEt({ p: new V(nef * 1.6 * (1 - ad), y, -6), g, ust: u, bas: eul(.02 - e * .06), el: { L: el(1), R: el(-1) }, ayak, diz: { L: new V(.35, 0, 1), R: new V(-.35, 0, 1) }, taban: tab, basik: 1 - hop * .4, avuc: new V(0, .25, 1), avucW: .55 + e * .35 }, out);
  }
  /* h: yerel hedef (metre), S: topun varış süresi, mod: 'el' | 'yumruk' | 'ayak' */
  dive(h, S, mod = 'el') {
    S = Math.max(.24, S); const H = new V(h.x * 100, Math.max(13, h.y * 100), 24 + kis(h.z * 100 - 24, -10, 25)), bx = this.poz[0], dx = H.x - bx, y = Math.sign(dx) || 1, w = yum(50, 118, Math.abs(dx) + Math.max(0, H.y - 190) * .3), adim = w > .5 && Math.abs(dx) > 135 && S > .5 ? Math.min(.24, S - .34) : 0, yolA = adim ? kis((Math.abs(dx) - 120) * .55, 14, 52) * y : 0;
    const A = new V(bx + yolA, 70, -4), S2 = S - adim, hz = kis(S2 * .4, .11, .2), P0 = new V(A.x + y * 25 * w, 64 - (H.y < 60 ? 10 : 0), 0), dd = H.clone().sub(P0); dd.z = 0; const u = dd.clone().normalize(), L = dd.length(), Pf = P0.clone().addScaledVector(u, Math.max(0, L - 126)); Pf.y = Math.max(24, Pf.y + (H.y < 70 ? 2 : 11) * w); const e = H.clone().sub(Pf); e.z = 0; e.normalize();
    const T_ = S2 - hz, vx = (Pf.x - P0.x) / T_, vy = (Pf.y - P0.y + 490 * T_ * T_) / T_, yer = 20, tL = hz + (vy + Math.sqrt(Math.max(0, vy * vy + 1960 * Math.max(0, P0.y - yer)))) / 980;
    Object.assign(this, { state: 'dive', t: 0, dz: null, gec: 1, dustu: false, mod, ilk: new Float32Array(this.poz), u: { h: H, A, P0, u: e, w, y, hz, vx, vy, tL, yer, uzak: yum(55, 130, L - 126), S: S2, S0: S, adim, bx, ax: yolA } });
  }
  stepPose(t, out) { // güç adımı: topa yakın ayak açılır, kalça önden gider, eller toplanır
    const { bx, ax, adim, y } = this.u, q = yum(0, adim, t), k1 = yum(0, adim * .75, t), k2 = yum(adim * .35, adim, t), el = {}, ayak = {}, tab = {}; for (const s of 'LR') { const k = s === 'L' ? 1 : -1, on = k === y, r = on ? k1 : k2; ayak[s] = new V(bx + k * 35 + ax * r * (on ? 1.15 : .8), 9.5 + Math.sin(r * Math.PI) * (on ? 9 : 6), -3); el[s] = new V(bx + ax * q * 1.1 + k * (41 - q * 5), 86 - 12 * Math.sin(q * Math.PI), 42); tab[s] = eks(k * .3 + y * .25 * q, Y); }
    this.poseEt({ p: new V(bx + ax * q * 1.12, 68 - Math.sin(q * Math.PI) * 6, -5), g: eul(.34, 0, -y * .2 * q), ust: eul(.62, 0, -y * .1 * q), bas: eul(-.04), el, ayak, diz: { L: new V(.35, 0, 1), R: new V(-.35, 0, 1) }, taban: tab, basik: 1, avuc: Z, avucW: .9 }, out); const g = yum(0, .09, t); if (g < 1) karistir(this.ilk, out, g, out); this.ara = null; return out;
  }
  flyPose(t, out) {
    const { h, A, P0, u, w, y, hz, vx, vy, tL, yer, uzak, S } = this.u; if (w < .5) return this.standPose(t, out);
    const yuk = yum(0, hz, t), f = kis((t - hz) / (S - hz), 0, 1), in_ = Math.max(0, t - tL), kay = a => vx * .24 * (1 - Math.exp(-(a - S) * 4)), X_ = a => a < S ? P0.x + vx * (a - hz) : P0.x + vx * (S - hz) + kay(a), p = new V();
    if (t < hz) { p.copy(A).lerp(P0, yuk); p.y -= Math.sin(yuk * Math.PI) * 9; } else if (t < tL) { const q = t - hz; p.set(X_(t), P0.y + vy * q - 490 * q * q, 0); } else p.set(X_(t), yer + Math.max(0, Math.sin(in_ * 14)) * 7 * Math.exp(-in_ * 9), 0); p.y = Math.max(yer, p.y);
    const tam = new Q().setFromUnitVectors(Y, u), yan = eks(-y * 1.6, Z), r = new Q().slerp(tam, Math.min(1, yum(hz * .25, S * .96, t))); r.slerp(yan, yum(S * .92, tL + .05, t));
    const yuvar = yum(tL, tL + .22, t) * (1 - .55 * yum(tL + .25, tL + .7, t)), ac = y * (.46 * yum(hz * .5, S, t) - (this.caught ? 1.0 : .85) * yuvar), g = r.clone().multiply(eks(ac, Y)), yay = Math.sin(Math.min(1, f) * Math.PI), kivril = yum(tL - .02, tL + .35, t) * (this.caught ? 1.25 : 1), yanE = y * (-.32 * yuk * (1 - f) + .17 * yay * w);
    const ust = r.clone().multiply(eks(y * (.26 * f - .34 * yuvar), Y)).multiply(eks(-yanE, Z)).multiply(eks(.5 * (1 - yum(hz * .6, S * .8, t)) - .26 * yay + .44 * kivril, X)), up = Y.clone().applyQuaternion(g), on = Z.clone().applyQuaternion(g), sag = X.clone().applyQuaternion(g), uUp = Y.clone().applyQuaternion(ust), uOn = Z.clone().applyQuaternion(ust), uSag = X.clone().applyQuaternion(ust), el = {}, ayak = {}, diz = {}, tab = {}, gogus = p.clone().addScaledVector(uUp, 40), tek = this.mod === 'el' ? yum(.35, .8, uzak) : 0;
    for (const s of 'LR') {
      const k = s === 'L' ? 1 : -1, on_ = k === y, hz0 = new V(A.x + k * 36, 80, 42), sal = hz0.clone().add(new V(-y * 18, -30, -20)).lerp(hz0, 1 - Math.sin(yuk * Math.PI)); // kollar önce geriye salınır
      const vz = h.clone().addScaledVector(uSag, k * (10 + uzak * 3)).addScaledVector(u, 5 * uzak); if (on_) vz.lerp(p.clone().addScaledVector(uUp, 74).addScaledVector(uSag, k * 34).addScaledVector(uOn, 26), tek); // uzak topta üst el tek başına uzanır, alt el dengeler
      const ul = yum(hz * (on_ ? .5 : .72), S * .97, t), e = sal.lerp(vz, ul); e.y += Math.sin(ul * Math.PI) * (on_ ? 4 : 18);
      if (t > S) { const q = t - S, tas = new V(kay(t), 0, 0); if (this.caught) { e.copy(h).add(tas).addScaledVector(uSag, k * 11); e.y = Math.max(13, h.y - 490 * q * q); e.lerp(gogus.clone().addScaledVector(uOn, 25).addScaledVector(uSag, k * 13).addScaledVector(uUp, 2), yum(.04, .34, q)); } else { const tep = Math.sin(Math.min(1, q * 5.5) * Math.PI); e.add(tas); e.y -= 440 * q * q; e.addScaledVector(u, -13 * tep); e.z -= 9 * tep; const yere = p.clone().addScaledVector(uUp, on_ ? 92 : 58).addScaledVector(uOn, on_ ? 8 : 40); yere.y = 8; e.lerp(yere, yum(tL - S - .07, tL - S + .2, q)); } }
      e.y = Math.max(7, e.y); el[s] = e;
      const kalca = p.clone().addScaledVector(sag, k * 9), yere = new V(A.x + k * 36, 9.5, -3); let a;
      if (on_) { const ad = yere.clone().add(new V(y * 24 * w, 0, 5)), at = yum(0, hz * .7, t); a = yere.lerp(ad, at); a.y += Math.sin(at * Math.PI) * 8; const uc = kalca.clone().addScaledVector(up, -83 + 6 * f).addScaledVector(on, -8 - 15 * yay); a.lerp(uc, yum(hz * 1.04, hz + (S - hz) * .42, t)); }
      else { const cek = kalca.clone().addScaledVector(up, -38).addScaledVector(on, 27), uz = kalca.clone().addScaledVector(up, -74).addScaledVector(on, -6).add(new V(0, 17 * yay + 4, 0)); a = yere; a.lerp(cek, yum(hz * .5, hz + (S - hz) * .3, t)); a.lerp(uz, yum(hz + (S - hz) * .4, S * 1.02, t)); }
      if (t > tL - .12) { const q = yum(tL - .12, tL + .3, t), sk = Math.max(0, Math.sin((t - tL) * 9)) * 17 * Math.exp(-Math.max(0, t - tL) * 4.5), son = this.caught ? kalca.clone().addScaledVector(up, on_ ? -56 : -44).addScaledVector(on, on_ ? 16 : 36) : kalca.clone().addScaledVector(up, on_ ? -68 : -58).addScaledVector(on, on_ ? -14 : 26); son.y = 10 + (on_ ? 0 : 5); a.lerp(son, q); a.y += sk * (on_ ? .5 : 1); }
      a.y = Math.max(9, a.y); ayak[s] = a; diz[s] = new V(k * .35, 0, 1).lerp(on.clone().add(new V(0, on_ ? -.1 : .55, 0)), yum(hz * .4, hz * 1.3, t)).normalize(); tab[s] = eks(k * .3, Y);
    }
    const bak = (this.bak || h).clone().sub(p.clone().addScaledVector(uUp, 72)).normalize(), bas = ust.clone().slerp(new Q().setFromUnitVectors(Z, bak).multiply(eks(-y * .5 * f, Z)), .6 * (1 - .55 * kivril));
    this.poseEt({ p, g, ust, bas, el, ayak, diz, taban: tab, basik: 1 - yum(hz * .8, hz * 1.5, t), avuc: this.caught && t > S ? { L: new V(-1, 0, 0).applyQuaternion(ust), R: new V(1, 0, 0).applyQuaternion(ust) } : Z.clone().lerp(new V(0, -1, .2), yum(tL - .05, tL + .1, t)), avucW: yum(hz * .3, hz * 1.4, t) * (this.mod === 'yumruk' ? .3 : 1) }, out);
    this.ara ||= new Float32Array(this.poz); const gz = yum(0, Math.min(.1, hz * .7), t); if (gz < 1) karistir(this.ara, out, gz, out); return out;
  }
  standPose(t, out) { // gövdeye gelen top: çök, göğüste topla, yukarı sıçra ya da ayakla kapat
    const { h, A, S, y } = this.u, q = yum(0, S * .9, t), alcak = h.y < 62, yuk = Math.max(0, h.y - 178), gec = Math.max(0, t - S), kx = (h.x - A.x) * .8, zip = yuk ? Math.max(0, Math.sin(Math.min(1, t / (S * 1.9)) * Math.PI)) * (yuk * .9 + 10) : 0, ayk = this.mod === 'ayak', p = new V(A.x + kx * q, alcak ? 70 - (ayk ? 30 : 25) * q : 74 + 4 * q - Math.sin(yum(0, S * .5, t) * Math.PI) * 9 + zip, alcak ? -8 * q : -5);
    const g = eul(.3 + (alcak ? .3 : -.2) * q * (ayk ? .2 : 1), 0, -(h.x - A.x) * .006 * q), ust = eul(.5 + (alcak ? .5 : yuk ? -.55 : -.1) * q * (ayk ? .2 : 1), 0, -(h.x - A.x) * .008 * q), uUp = Y.clone().applyQuaternion(ust), uOn = Z.clone().applyQuaternion(ust), sar = this.caught ? yum(0, .3, gec) : 0, el = {}, ayak = {}, diz = {}, tab = {};
    for (const s of 'LR') { const k = s === 'L' ? 1 : -1, ar = alcak && k !== y && !ayk; el[s] = new V(A.x + k * 41, 82, 42).lerp(ayk ? p.clone().add(new V(k * 62, 18, 14)) : h.clone().add(new V(k * 11, 0, 12)), q).lerp(p.clone().addScaledVector(uUp, 38).addScaledVector(uOn, 26).add(new V(k * 12, 0, 0)), sar); if (!this.caught && gec > 0) el[s].z -= 10 * Math.sin(Math.min(1, gec * 5) * Math.PI); el[s].y = Math.max(8, el[s].y); ayak[s] = new V(A.x + k * (33 - (alcak ? 13 : 5) * q) + kx * .7 * q, 9.5 + zip * .85, ar ? -3 - 36 * q : -3 + (alcak ? 10 * q : 0)); if (ayk && k === y) ayak[s].lerp(new V(h.x, Math.max(10, h.y), 18), q); if (yuk && k === y) ayak[s].add(new V(0, zip * .5, -zip * .3)); diz[s] = new V(k * (ar ? .05 : .35), ar ? -.7 * q : 0, 1).normalize(); tab[s] = eks(k * .3, Y); }
    this.poseEt({ p, g, ust, bas: ust.clone().slerp(eks(alcak ? .6 * q : -.1 * q, X), .6), el, ayak, diz, taban: tab, basik: 1 - Math.min(1, zip / 12), avuc: this.caught && gec > .05 ? { L: new V(-1, 0, -.2), R: new V(1, 0, -.2) } : new V(0, alcak ? .5 : .1, 1), avucW: q }, out); const gz = yum(0, .1, t); if (gz < 1) karistir(this.ilk, out, gz, out); return out;
  }
  adim(dt) {
    this.t += dt; this.yol += Math.hypot(this.vx, this.vz) * dt; if (this.hop >= 0 && (this.hop += dt) > .22) this.hop = -1; this.hazir += (this.hedefHazir - this.hazir) * Math.min(1, dt * 6); this.kilit = this.state !== 'dive' || !!this.dz; this.elR = this.dz ? RAHAT : this.state === 'dive' ? this.caught ? [.2, .42, .42, .44, .46] : this.mod === 'yumruk' ? [.9, 1, 1, 1, 1] : [0, .12, .08, .12, .16] : [.05, .2, .2, .24, .28];
    if (this.dz) return this.dizAdim(dt);
    if (this.state === 'dive') {
      const { u } = this, t = this.t - u.adim; if (this.bak && !this.caught && t > u.S - .17 && t < u.S + .01) { const b = this.bak, m = Math.hypot(b.x - u.h.x, b.y - u.h.y); if (m < 26 && b.z > -20) { const k = 1 - Math.exp(-dt * 13); u.h.x += (b.x - u.h.x) * k; u.h.y += (Math.max(13, b.y) - u.h.y) * k; } } // eller son anda topa düzeltilir
      this.uygula(t < 0 ? this.stepPose(this.t, this.ham) : this.flyPose(t, this.ham), dt); if (!this.dustu && u.w > .5 && t > u.tL) { this.dustu = true; this.onLand?.(this); }
    } else if (this.state === 'run') { const v = Math.hypot(this.vx, this.vz), kd = v > 2.4 ? 'kos' : v > .3 ? 'yuru' : 'bekle'; if (kd !== this.kd) { this.kd = kd; this.gecis(.25); } this.ft = (this.ft || 0) + (kd === 'bekle' ? dt : dt * v / (hizi(kd) * this.boy)); ornekle(kd, this.ft, this.ham, true); this.ham[0] = this.ham[2] = 0; this.uygula(this.ham, dt); }
    else this.uygula(this.readyPose(this.ham), dt);
  }
  setState(s) { if (s !== this.state) { this.state = s; this.kd = ''; this.gecis(.28); } }
  recover(sonra) { const y = this.state === 'dive' && this.u.w > .5 ? this.u.y : 0; this.dizi([...(y ? [{ k: y > 0 ? 'kalkS' : 'kalkD', hiz: 1.55, s: 3.5, gec: .5 }] : []), ...sonra], false); }
  capsules() { // [a, b, yarıçap, tür]
    const y = n => this.yer('Bip01_' + n), r = [], el = {}; for (const s of 'LR') { const f = y(s + '_Forearm'), h = y(s + '_Hand'), u = h.clone().addScaledVector(h.clone().sub(f).normalize(), .1); el[s] = u; r.push([h, u, .1, 'el'], [f, h, .065, 'kol'], [y(s + '_UpperArm'), f, .07, 'kol'], [y(s + '_Thigh'), y(s + '_Calf'), .09, 'bacak'], [y(s + '_Calf'), y(s + '_Foot'), .075, 'bacak'], [y(s + '_Foot'), y(s + '_Toe0'), .06, 'bacak']); }
    if (el.L.distanceTo(el.R) < .34) r.push([el.L, el.R, .08, 'el']); r.push([y('Spine'), y('Neck'), .17, 'govde'], [y('Head'), y('Head').add(new V(0, .1, 0)), .11, 'kafa']); return r;
  }
}
