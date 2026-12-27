// Dinamik çözünürlük ve otomatik kalite: kare hızı düşünce önce çözünürlük, sonra kalite iner
import { quality, resize, setQuality } from './Engine.js';
let s = 0, n = 0, iyi = 0; export const perf = { fps: 60 };
export function measure(dt) { s += dt; if (++n < 60) return; perf.fps = n / s; s = n = 0; if (!quality.auto) return; if (perf.fps < 42) { iyi = 0; if (quality.ratio > .66) { quality.ratio = Math.max(.6, quality.ratio - .12); resize(); } else if (quality.level > 0) { quality.ratio = .85; setQuality(quality.level - 1); } } else if (perf.fps > 56 && ++iyi > 6 && quality.ratio < 1) { iyi = 0; quality.ratio = Math.min(1, quality.ratio + .08); resize(); } }
