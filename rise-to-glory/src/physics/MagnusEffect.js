// Havadaki top: hıza bağlı sürüklenme (kritik Reynolds geçişi), Magnus kuvveti, dönüşsüz sert şutun titremesi
import * as T from 'three';
const _s = new T.Vector3(), _r = new T.Vector3();
export function aeroAccel(v, w, env, kn, t, out) {
  _r.copy(v).sub(env.wind); const s = _r.length() || 1, u = Math.min(1, Math.max(0, (s - 8) / 8)), cd = .42 - .23 * u * u * (3 - 2 * u);
  out.copy(_r).multiplyScalar(-.0535 * cd * s); _s.crossVectors(w, _r); const m = _s.length();
  if (m > 1e-4) out.addScaledVector(_s, Math.min(.0058, .0235 * s * s / m)); // kaldırma katsayısı doyar
  if (kn) { out.x += kn * Math.sin(t * 17); out.y += kn * .5 * Math.sin(t * 13 + 1); }
  out.y -= 9.81; return out;
}
