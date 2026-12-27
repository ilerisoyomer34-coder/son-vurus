// Gol, topun TAMAMI çizgiyi geçince verilir
import { R } from './BallPhysics.js';
import { KALE } from './NetPhysics.js';
export function checkLine(b) { // çizgi geçişi iki adım arasında tam yerinde hesaplanır
  const L = -R - .02; if (b.crossed || b.prev.z < L || b.p.z >= L) return null; const k = (b.prev.z - L) / (b.prev.z - b.p.z || 1), x = b.prev.x + (b.p.x - b.prev.x) * k, y = b.prev.y + (b.p.y - b.prev.y) * k;
  b.crossed = { x, y, t: b.t, v: b.v.length() }; if (Math.abs(x) < KALE.en && y < KALE.boy) { b.goal = true; return 'goal'; } b.out = true; return 'out';
}
