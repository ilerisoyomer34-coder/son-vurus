// Kare döngüsü: süre sınırlanır, sekme gizliyken durur; fizik kendi sabit adımında çalışır
export class GameLoop {
  constructor(f) { this.f = f; this.son = 0; this.run = false; }
  start() { if (this.run) return; this.run = true; const t = n => { requestAnimationFrame(t); if (window.__manual) return; const g = Math.min(.05, (n - this.son) / 1000 || .016); this.son = n; if (!document.hidden) this.f(g); }; requestAnimationFrame(t); }
}
