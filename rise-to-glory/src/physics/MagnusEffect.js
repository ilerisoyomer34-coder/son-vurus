// Havadaki top: hıza bağlı sürüklenme (kritik Reynolds geçişi), Magnus kuvveti, çizilen kavise yardım (kn)
import * as T from 'three';
const _s = new T.Vector3(), _r = new T.Vector3();
export function aeroAccel(v, w, env, kn, t, out) {
  _r.copy(v).sub(env.wind); const s = _r.length() || 1, u = Math.min(1, Math.max(0, (s - 8) / 8)), cd = .42 - .23 * u * u * (3 - 2 * u);
  out.copy(_r).multiplyScalar(-.0535 * cd * s); _s.crossVectors(w, _r); const m = _s.length();
  if (m > 1e-4) out.addScaledVector(_s, Math.min(.0058, .0235 * s * s / m)); // kaldırma katsayısı doyar
  if (kn && t < 1.7) { const h = Math.hypot(v.x, v.z) || 1; out.x -= kn * v.z / h; out.z += kn * v.x / h; } // falso doyunca kalan kavis: yana sabit ivme, hız kazandırmaz
  out.y -= 9.81; return out;
}
