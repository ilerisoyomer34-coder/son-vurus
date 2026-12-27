// Dokunma, fare ve kalem tek yerde: tarayıcının topladığı ara noktalar da alınır, çizgi daha hızlı ve pürüzsüz olur
export class PointerController {
  constructor(el, h) {
    this.id = null; const nokta = e => ({ x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now() });
    el.addEventListener('pointerdown', e => { if (e.button === 2 || this.id !== null) { if (this.id !== null) { this.id = null; h.cancel(); } return; } if (h.down(nokta(e), e) === false) return; this.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch { } });
    el.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) h.move(nokta(q)); h.predict?.(e.getPredictedEvents?.().map(nokta).slice(-1)[0]); });
    el.addEventListener('pointerup', e => { if (e.pointerId === this.id) { this.id = null; h.up(nokta(e)); } });
    el.addEventListener('pointercancel', e => { if (e.pointerId === this.id) { this.id = null; h.cancel(); } }); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (e.key === 'Escape' && this.id !== null) { this.id = null; h.cancel(); } });
  }
}
