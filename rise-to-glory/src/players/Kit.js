// Forma, numara, isim, arma ve ten: gövde dokusuna çizilir
import * as T from 'three';
const koyu = h => { const c = new T.Color(h); return c.r * .3 + c.g * .6 + c.b * .1 < .28; };
const rgb = h => '#' + new T.Color(h).getHexString();
export function formaCiz(m, s, kafalar) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.drawImage(m.bc, 0, 0, 1024, 1024);
  g.globalCompositeOperation = 'multiply'; { const c = new T.Color(s.ten), k = s.kafa && kafalar[s.kafa - 1]; if (k) { const h = c.clone().convertLinearToSRGB(), y = [h.r * k.oran[0], h.g * k.oran[1], h.b * k.oran[2]].map(x => Math.min(255, x * 255 | 0)); g.fillStyle = `rgb(${y})`; } else g.fillStyle = s.ten; } g.fillRect(0, 0, 1024, 1024); g.globalCompositeOperation = 'source-over';
  const { a, b, desen, kaleci } = s, R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, iki = (x, y, w, h, f) => { R(x, y, w, h, f); R(1024 - x - w, y, w, h, f); };
  const alt = i => i === 2 ? 934 : 868, son = alt(s.model);
  // gövde
  g.save(); g.beginPath(); g.rect(334, 12, 358, son - 12); g.clip(); R(334, 12, 358, 930, a);
  if (desen === 'cubuk') for (let i = 0; i < 4; i++) R(352 + i * 92, 12, 46, 930, b);
  if (desen === 'bant') { R(334, 206, 358, 62, b); R(334, 622, 358, 62, b); }
  if (desen === 'capraz') { g.strokeStyle = b; g.lineWidth = 60; for (const [y0, y1] of [[640, 900], [340, 70]]) { g.beginPath(); g.moveTo(320, y0); g.lineTo(704, y1); g.stroke(); } }
  if (desen === 'yarim') { R(513, 480, 180, 460, b); R(334, 12, 179, 468, b); }
  if (desen === 'ince') for (let i = 0; i < 12; i++) R(340 + i * 31, 12, 4, 930, b);
  if (desen === 'omuz') { g.fillStyle = b; g.fillRect(334, 390, 358, 190); }
  if (desen === 'zikzak') { g.strokeStyle = b; g.lineWidth = 12; for (let k = 0; k < 13; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo'](334 + i * 30, 20 + k * 78 + (i % 2) * 24); g.stroke(); } }
  g.restore();
  // kollar, şort, çorap
  const kol = desen === 'cubuk' || desen === 'omuz' || desen === 'yarim' ? b : a, kolB = kol === a ? b : a;
  iki(256, 292, 156, 350, kol); iki(256, 292, 20, 350, kolB); iki(286, 292, 6, 350, kolB);
  g.fillStyle = kolB; g.beginPath(); g.ellipse(512, 484, 58, 46, 0, 0, 7); g.fill();
  const sort = s.sort || (kaleci ? a : koyu(a) ? a : b), sortB = sort === a ? b : a, corap = kaleci ? a : a;
  iki(0, 0, 296, 211, sort); iki(0, 192, 296, 19, sortB); iki(262, 0, 12, 211, sortB);
  iki(0, 316, 274, 268, corap); iki(0, 330, 274, 26, b); iki(0, 366, 274, 9, b);
  if (kaleci) { iki(0, 598, 312, 262, a); iki(0, 836, 312, 14, b); iki(0, 850, 214, 174, '#f3f3ef'); iki(0, 850, 214, 26, '#1b1b1f'); iki(0, 930, 214, 12, b); }
  // kumaş dokusu
  const d = g.getImageData(0, 0, 1024, 640); for (let i = 0; i < d.data.length; i += 4) { const n = ((i >> 2) % 2 ^ (i >> 12) % 2) * 5 - 3; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0);
  if (s.bant) R(612, 520, 156, 58, s.bant);
  // isim, numara, arma
  const yazi = kaleci ? (koyu(a) ? '#fff' : '#15161a') : desen === 'cubuk' || desen === 'yarim' ? (koyu(a) === koyu(b) ? '#fff' : koyu(a) ? '#fff' : '#15161a') : koyu(a) ? (b === '#ffffff' ? '#fff' : b) : (koyu(b) ? b : '#15161a');
  const kenar = koyu(yazi) ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.6)', ay = s.ters ? -1 : 1;
  const yaz = (t, x, y, px, don, w = 999, k = 0) => { g.save(); g.translate(x, y); g.rotate(don); g.scale(ay, 1); g.font = `800 ${px}px "Saira Condensed","Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (k) { g.lineWidth = k; g.lineJoin = 'round'; g.strokeStyle = kenar; g.strokeText(t, 0, 0, w); } g.fillStyle = yazi; g.fillText(t, 0, 0, w); g.restore(); };
  if (s.no != null) { yaz(String(s.no), 512, 268, 200, Math.PI, 260, 12); yaz(s.ad, 512, 396, 40, Math.PI, 250, desen ? 7 : 0); yaz(String(s.no), 178, 128, 58, 0, 90, 5); }
  const arma = (x, y) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-24, -26); g.lineTo(24, -26); g.lineTo(24, 4); g.quadraticCurveTo(22, 24, 0, 34); g.quadraticCurveTo(-22, 24, -24, 4); g.closePath(); g.fillStyle = b; g.fill(); g.lineWidth = 4; g.strokeStyle = koyu(b) ? '#fff' : '#15161a'; g.stroke(); g.scale(ay, 1); g.fillStyle = koyu(b) ? '#fff' : '#15161a'; g.font = '800 20px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.kisa || '', 0, 1); g.restore(); };
  if (s.kisa) arma(560, 596); if (s.no != null && !kaleci) yaz(String(s.no), 470, 596, 48, 0, 60, 5);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

