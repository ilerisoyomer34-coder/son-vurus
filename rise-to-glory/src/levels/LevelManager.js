// Hikâye bölümleri ve kurala göre üretilen sonsuz modlar
const rnd = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.random() * l.length | 0], ay = () => Math.random() < .5 ? -1 : 1;
export class LevelManager {
  constructor(s) { this.seasons = s; this.list = s.flatMap(q => q.levels.map(l => ({ ...l, seasonData: q }))); }
  get(i) { return this.list[i]; }
  mode(m, n) { // her turda biraz zorlaşır
    const d = Math.min(1, .18 + n * .07), B = { id: m + n, mode: m, streak: n, stadium: 'arena', weather: sec(['night', 'rain', 'day', 'sunset']), wind: [0, 0], minute: 60 + n % 30, score: [0, 0], rival: sec(['dmk', 'ova', 'kzl']), difficulty: d, hero: 0, name: { tr: '', en: '' }, reward: { xp: 15 } };
    if (m === 'penalty') return { ...B, ball: [0, 11], mates: [{ at: [0, 11] }], foes: [], setPiece: 'penalty', keeper: 'line', goals: ['corner', 'top'] };
    if (m === 'keeper') { const x = rnd(-7, 7), z = rnd(15, 22); return { ...B, ball: [x, z], mates: [{ at: [x, z] }], foes: [[x + ay() * 3, z + 3.5]], oneOnOne: true, goals: ['corner', 'chip'] }; }
    const x = rnd(3, 11) * ay(), z = rnd(18, 25), L = Math.hypot(x, z), k = Math.min(5, 3 + (n / 3 | 0)), tx = x > 0 ? 1.6 : -1.6, ux = (tx - x) / L, uz = -z / L, foes = []; for (let i = 0; i < k; i++) foes.push([x + ux * 9.2 + (i - (k - 1) / 2) * .68 * -uz, z + uz * 9.2 + (i - (k - 1) / 2) * .68 * ux]); return { ...B, ball: [x, z], mates: [{ at: [x, z] }, { at: [-x * .6, z - 3], runs: [[-x * .3, 8]] }], foes, setPiece: 'freekick', goals: ['curl', 'corner'] };
  }
}
