// Üç yıldız: ana görev, teknik hedef, zorlayıcı ek görev
import { t } from '../systems/Localization.js';
const G = { heroGoal: s => !!s.heroGoal, corner: s => Math.abs(s.gx) > 2.45, top: s => s.gy > 1.6, curl: s => s.bend > .65, header: s => !!s.header, lofted: s => !!s.lofted, outside: s => s.dist > 16.5, power: (s, n) => s.kmh >= n, dribble: s => !!s.dribble, low: s => s.gy < .5, chip: s => !!s.chip, clean: s => !s.rewinds, direct: s => s.moves === 1, moves: (s, n) => s.moves <= n, assist: s => !!s.heroAssist };
export const check = (g, s) => { const [k, n] = g.split(':'); return !!G[k]?.(s, +n); };
export const label = g => { const [k, n] = g.split(':'); return t('goal.' + k, { n }); };
export const stars = (lv, s) => 1 | (check(lv.goals[0], s) ? 2 : 0) | (check(lv.goals[1], s) ? 4 : 0);
