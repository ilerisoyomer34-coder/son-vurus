// Topun fizikle hesaplanan yolu sahada ışıklı bir şerit olarak görünür; güce göre renk alır
import * as T from 'three';
import { scene, shared } from '../core/Engine.js';
const N = 72, RENK = { soft: new T.Color(0x18c98a), mid: new T.Color(0x2f8bff), hard: new T.Color(0xffc53d), bad: new T.Color(0xff4d5a), drib: new T.Color(0xffffff) }, c = new T.Color();
function serit(px, golge) {
  const g = new T.BufferGeometry(), a = n => { const b = new T.BufferAttribute(new Float32Array(N * 2 * n), n); b.setUsage(T.DynamicDrawUsage); return b; }; g.setAttribute('position', a(3)); g.setAttribute('ileri', a(3)); g.setAttribute('q', a(2)); const ix = []; for (let i = 0; i < N - 1; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(ix);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !golge, side: T.DoubleSide, uniforms: { px: { value: px }, ek: { value: new T.Vector2(1, 1) }, renk: { value: new T.Color(1, 1, 1) }, zaman: shared.time, al: { value: 1 }, akis: { value: golge ? 0 : 1 } },
    vertexShader: 'attribute vec3 ileri;attribute vec2 q;uniform float px;uniform vec2 ek;varying vec2 u;void main(){u=q;vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(ileri,1.);vec2 d=(b.xy/b.w-a.xy/a.w)*ek;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);float w=px*(.75+.25*smoothstep(0.,.12,q.x))*mix(1.,.55,q.x);a.xy+=vec2(-d.y,d.x)*q.y*w/ek*2.*a.w;gl_Position=a;}',
    fragmentShader: 'uniform vec3 renk;uniform float zaman,al,akis;varying vec2 u;void main(){float e=abs(u.y),k=smoothstep(1.,.72,e);float s=fract(u.x*9.-zaman*1.7-abs(u.y)*.35);float ok=smoothstep(.0,.12,s)*smoothstep(.62,.45,s);vec3 c=mix(renk,vec3(1.),akis*(.65*ok+.25*smoothstep(.45,0.,e)));float a=al*k*mix(.92,1.,ok)*smoothstep(0.,.03,u.x);gl_FragColor=vec4(c,a);}' });
  m.toneMapped = false; const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return o;
}
export class TrajectoryPreview {
  constructor() {
    this.arka = serit(7, true); this.golge = serit(6, true); this.on = serit(8.5, false); this.golge.material.uniforms.renk.value.set(0x000000); this.golge.renderOrder = 6; this.arka.renderOrder = 7; this.on.renderOrder = 8; this.arka.material.uniforms.al.value = .38; this.golge.material.uniforms.al.value = .34;
    const h = (a, b, n) => new T.Mesh(new T.RingGeometry(a, b, n), new T.MeshBasicMaterial({ transparent: true, depthTest: false, side: T.DoubleSide, toneMapped: false })); this.nisan = new T.Group(); this.nisan.add(h(.2, .26, 40), h(0, .055, 20)); this.yer = new T.Group(); this.yer.add(h(.62, .74, 48), h(.2, .26, 32)); this.yer.rotation.x = -Math.PI / 2; for (const g of [this.nisan, this.yer]) { g.visible = false; g.traverse(o => o.renderOrder = 9); scene.add(g); }
  }
  resize() { for (const s of [this.arka, this.golge, this.on]) s.material.uniforms.ek.value.set(innerWidth, innerHeight); }
  yaz(s, P, yerde) { const g = s.geometry.attributes, L = P.length - 1, al = u => { const f = u * L, i = Math.min(L - 1, f | 0), k = f - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * k, yerde ? .03 : a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }; for (let i = 0; i < N; i++) { const u = i / (N - 1), p = al(u), q = al(Math.min(1, u + .012)), e = u > .985 ? (() => { const r = al(u - .012); return [2 * p[0] - r[0], 2 * p[1] - r[1], 2 * p[2] - r[2]]; })() : q; for (const k of [0, 1]) { const j = i * 2 + k; g.position.setXYZ(j, ...p); g.ileri.setXYZ(j, ...e); g.q.setXY(j, u, k ? 1 : -1); } } for (const k in g) g[k].needsUpdate = true; s.visible = true; }
  show(pl) {
    if (!pl || pl.path.length < 2) return this.hide(); const r = pl.block ? RENK.bad : pl.kind === 'dribble' ? RENK.drib : pl.power < .5 ? c.copy(RENK.soft).lerp(RENK.mid, pl.power * 2) : c.copy(RENK.mid).lerp(RENK.hard, pl.power * 2 - 1); this.yaz(this.on, pl.path); this.yaz(this.arka, pl.path); if (pl.kind !== 'dribble') this.yaz(this.golge, pl.path, true); else this.golge.visible = false; for (const s of [this.on, this.arka]) s.material.uniforms.renk.value.copy(r);
    const e = pl.path[pl.path.length - 1], t = shared.time.value, n = 1 + Math.sin(t * 7) * .06; this.nisan.visible = pl.kind === 'shot'; this.yer.visible = !this.nisan.visible; if (this.nisan.visible) { this.nisan.position.set(e[0], e[1], .06); this.nisan.scale.setScalar(n); } else { this.yer.position.set(e[0], .04, e[2]); this.yer.scale.setScalar(n); } for (const o of (this.nisan.visible ? this.nisan : this.yer).children) o.material.color.copy(pl.block || pl.wide ? RENK.bad : r);
  }
  hide() { for (const o of [this.on, this.arka, this.golge, this.nisan, this.yer]) o.visible = false; }
}
