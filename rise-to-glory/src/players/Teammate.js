// Golü atana koşup sarılan oyuncu davranışı
import * as T from 'three';
import { Futbolcu, ornekle, hizi, yum, RAHAT, KOSU } from './AnimationController.js';
import { KOL, iki } from './Celebrations.js';
const V = T.Vector3;
/* ---- golü atana koşan takım arkadaşı ---- */
export class Teammate extends Futbolcu {
  gel(x, z, gecik, yan) { this.kok.position.set(x, 0, z); Object.assign(this, { bekleme: gecik, yan, hal: 'kos', t: Math.random(), aktif: true, dz: null, gec: 1 }); this.kok.visible = false; }
  birak() { this.aktif = false; this.kok.visible = false; }
  adimAt(dt, hedef) {
    this.bakHedef = (this.bh ||= new V()).copy(hedef).setY(1.6); this.bakW = .7; if (!this.aktif) return; if ((this.bekleme -= dt) > 0) return; this.kok.visible = true; this.t += dt; const k = this.kok, hx = hedef.x + this.yan * .74, hz = hedef.z - .12, dx = hx - k.position.x, dz = hz - k.position.z, m = Math.hypot(dx, dz);
    const don = a => { k.rotation.y += (((a - k.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 9); };
    if (this.hal === 'kos') { const v = Math.min(5.2, 1.2 + m * 2.6); k.position.x += dx / m * Math.min(m, v * dt); k.position.z += dz / m * Math.min(m, v * dt); don(Math.atan2(dx, dz)); this.elR = KOSU; this.ft = (this.ft || this.t) + dt * v / (hizi('kos') * k.scale.y); ornekle('kos', this.ft, this.ham, true); this.ham[0] = this.ham[2] = 0; if (m < 1.6) iki('acik', .01)(this.ham, 1, 0, this); this.uygula(this.ham, dt); if (m < .12) { this.hal = 'sarıl'; this.t = 0; this.gecis(.25); this.klip = Math.random() < .5 ? 'sevinc4' : 'sevinc2'; } }
    else { this.elR = RAHAT; don(-this.yan * .55); ornekle(this.klip, this.t, this.ham, true); this.ham[0] = this.ham[2] = 0; this.ham[1] += Math.abs(Math.sin(this.t * 6.2 + this.yan)) * 7; const w = yum(0, .3, this.t); this.kol(this.ham, this.yan > 0 ? 'R' : 'L', ...KOL.omuz, w * .95); this.uygula(this.ham, dt); if (m > 1.1) { this.hal = 'kos'; this.gecis(.2); } else { k.position.x += dx * Math.min(1, dt * 4); k.position.z += dz * Math.min(1, dt * 4); } }
  }
}
