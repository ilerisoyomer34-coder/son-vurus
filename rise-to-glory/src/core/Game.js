// Oyunun yöneticisi: yükleme, ekranlar, bölüm akışı ve ana kare
import * as T from 'three';
import { scene, camera, renderer, shared, resize, setQuality, quality } from './Engine.js';
import { GameLoop } from './GameLoop.js';
import { json, track, progress } from './AssetManager.js';
import { measure, perf } from './PerformanceManager.js';
import { bus } from './EventBus.js';
import { Match } from './Match.js';
import { shadowFocus } from '../world/Lighting.js';
import { grassFocus } from '../world/Pitch.js';
import { stadyumYukle, stadiumStep, flagColors, ledYaz } from '../world/Stadium.js';
import { taraftarYukle, tribun, crowdColors } from '../world/Crowd.js';
import { setWeather } from '../world/Weather.js';
import { setVenue } from '../world/Environment.js';
import { effectsStep } from '../world/Effects.js';
import { loadBall, drawBall } from '../world/BallView.js';
import { fileAdim } from '../physics/NetPhysics.js';
import { POSTS } from '../physics/CollisionSystem.js';
import { oyuncuYukle, bedenAyar } from '../players/AnimationController.js';
import { Player, fullStats } from '../players/Player.js';
import { SEVINC } from '../players/Celebrations.js';
import { creator, SKIN } from '../players/CharacterCreator.js';
import { CameraController, VIEWS } from '../camera/CameraController.js';
import { PointerController } from '../controls/PointerController.js';
import { DrawingSystem, toScreen } from '../controls/DrawingSystem.js';
import { TrajectoryPreview } from '../controls/TrajectoryPreview.js';
import { LevelManager } from '../levels/LevelManager.js';
import { loadSeasons } from '../levels/LevelLoader.js';
import { stars } from '../levels/ObjectiveSystem.js';
import { rating, levelOf, gain, cost } from '../career/Progression.js';
import * as saves from '../systems/SaveSystem.js';
import * as audio from '../systems/AudioManager.js';
import { t, loc, setLang } from '../systems/Localization.js';
import { mainMenu } from '../ui/MainMenu.js';
import { levelsUI, playerUI, statsUI } from '../ui/CareerUI.js';
import { settingsUI } from '../ui/SettingsUI.js';
import { MatchHUD } from '../ui/MatchHUD.js';
import { failed, paused, result, talk, replayBar } from '../ui/ResultScreen.js';
import { $, screen } from '../ui/dom.js';
const VARS = { lang: (navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en', gfx: 'auto', sens: 1, assist: 1, music: .5, sfx: .9, voice: 1 };
export class Game {
  async start() {
    document.body.replaceChild(renderer.domElement, $('#c')); renderer.domElement.id = 'c'; progress.on = k => $('#bar i').style.width = k * 100 + '%'; const d = await saves.load(); this.settings = Object.assign({}, VARS, d.settings); d.settings = this.settings; await setLang(this.settings.lang); $('#loadT').textContent = t('loading');
    const [tm, sz] = await track([json('data/teams/teams.json'), loadSeasons(), stadyumYukle(), taraftarYukle(), oyuncuYukle(), loadBall(), Promise.race([document.fonts.load('800 40px "Saira Condensed"', 'ĞŞİ'), new Promise(r => setTimeout(r, 2500))]).catch(() => { })]); this.teams = Object.fromEntries(tm.map(q => [q.id, q])); this.levels = new LevelManager(sz); bedenAyar.engel = POSTS.map(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z, .06]);
    this.cam = new CameraController(); this.match = new Match(this.cam); this.draw = new DrawingSystem(); this.ribbon = new TrajectoryPreview(); this.hud = new MatchHUD(this); this.model = new Player(); this.free = null; this.token = 0; this.stopped = false; this.controls(); const boy = () => { resize(); this.hud.resize(); this.ribbon.resize(); this.cam.goal(0); if (this.cam.locked || this.match.phase.name === 'decide') { this.cam.locked = false; this.cam.set('play', true); } }; addEventListener('resize', boy); await this.applySettings('gfx'); boy();
    addEventListener('pointerdown', () => { audio.start().then(() => { if (!this.match.level) audio.loop('menu', .7, 'music'); }); }, { once: true }); document.addEventListener('visibilitychange', () => { if (document.hidden && this.match.level && !document.querySelector('.screen.on')) this.pause(); }); bus.on('move', () => { this.data.stats.moves++; }); this.menu(); this.frame(.016); this.loop = new GameLoop(g => this.frame(g)); this.loop.start(); $('#load')?.classList.add('off'); setTimeout(() => $('#load')?.remove(), 600);
  }
  get data() { return saves.data; } save() { this.data.settings = this.settings; saves.save(); } tap() { audio.start(); audio.tick(); }
  async applySettings(k) { const s = this.settings; if (k === 'lang') await setLang(s.lang); if (k === 'gfx') { quality.auto = s.gfx === 'auto'; quality.ratio = 1; setQuality(quality.auto ? matchMedia('(pointer:coarse)').matches ? 1 : 2 : s.gfx); } this.draw.sens = s.sens; this.match.assist = s.assist; Object.assign(audio.vol, { music: s.music, sfx: s.sfx, voice: s.voice }); audio.volumes(); this.save(); }
  rating() { return rating(this.data.hero.stats); } level() { return levelOf(this.data.xp).l; } xpPct() { return levelOf(this.data.xp).pct; } upgrade(a) { const d = this.data, v = d.hero.stats[a], c = cost(v); if (d.points < c || v >= 99) return; d.points -= c; d.hero.stats[a] = Math.min(99, v + 2); this.save(); }
  look(team, i, gk) { const m2 = i.face === 9 || i.face === undefined; return { model: m2 ? 2 : 1, yuz: 0, kafa: m2 ? 0 : i.face, ten: SKIN[i.skin || 0], a: gk ? team.gkKit.a : team.kit.a, b: gk ? team.gkKit.b : team.kit.b, desen: gk ? '' : team.kit.pattern, no: i.no, ad: (i.surname || i.name.split(' ').pop()).toLocaleUpperCase('tr'), kisa: team.short, kaleci: !!gk, ters: !gk && i.foot === 'L', boy: i.height || 180 }; }
  heroInfo(h = this.data.hero) { return { ...h, name: `${h.name} ${h.surname}`, hero: true, stats: fullStats(h.stats || {}, 50) }; }
  home() { const b = this.teams['gök'], h = this.heroInfo(); return { ...b, players: [...b.players.filter(p => p.pos === 'GK' || p.pos !== h.pos && p.no !== h.no || p.no !== h.no && p.pos !== h.pos).map(p => ({ ...p, stats: fullStats(p.stats) })), h] }; } away(id) { const b = this.teams[id]; return { ...b, players: b.players.map(p => ({ ...p, stats: fullStats(p.stats) })) }; }
  /* --- ekranlar --- */
  showcase(h, panel = false) { const tm = this.teams['gök'], i = h ? this.heroInfo({ stats: {}, ...h }) : { ...tm.players[9], stats: fullStats(tm.players[9].stats) }, m = this.model; setVenue('arena'); setWeather('night'); crowdColors(tm, this.teams.kzl); flagColors(tm, this.teams.kzl); if (!this.led) { this.led = true; ledYaz([['RISE TO GLORY', '#0b1a35', '#ffc53d'], [tm.name.toLocaleUpperCase('tr'), tm.kit.a, tm.kit.b], ['RISE TO GLORY', '#2f8bff', '#ffffff']]); } m.spawn(0, i, this.look(tm, i), 0, 8, .12); this.match.ball.place(new T.Vector3(.62, .11, 8.45)); this.cam.set('menu', this.cam.mode !== 'menu', { who: m, panel }); }
  preview(h) { this.showcase(h, true); } showJoy(k) { const m = this.model; m.spawn(0, m.info, this.look(this.teams['gök'], m.info), 0, 6, 0); m.act([...SEVINC[k](0), { k: 'bekle', s: 99, gec: .4, yon: 0 }]); this.cam.set('joy', false, { who: m, side: 1, style: 0 }); }
  menu() { this.token++; this.stopped = false; this.match.clear(); this.hud.close(); this.ribbon.hide(); this.draw.clear(); $('#replay').classList.remove('on'); $('#talk').classList.remove('on'); tribun.coskuA.value = tribun.coskuB.value = 0; for (const n of ['mars1', 'mars2', 'yagmur']) audio.stop(n); audio.loop('ugultu', .3); audio.loop('menu', .7, 'music'); this.showcase(this.data.hero); mainMenu(this); }
  levelsUI() { levelsUI(this); } playerUI() { this.showcase(this.data.hero, true); playerUI(this); } statsUI() { statsUI(this); } settingsUI(g) { settingsUI(this, g); } create(done) { creator(this, done); }
  /* --- bölüm akışı --- */
  playLevel(i, o) { const l = this.levels.get(i); return this.run(l, { i, ...o }); } playMode(m, n) { return this.run(this.levels.mode(m, n), { m, n }); }
  wait(s) { const k = this.token; return new Promise(r => { this.waits ||= []; this.waits.push({ s, r: () => k === this.token && r() }); }); } once(e) { const k = this.token; return new Promise(r => { const off = bus.on(e, v => { off(); if (k === this.token) r(v); }); }); }
  async run(l, o) {
    const tk = ++this.token, M = this.match, on = () => tk === this.token; this.waits = []; this.model.hide(); screen(''); this.stopped = false; M.clear(); const home = this.home(), away = this.away(l.rival); M.load(l, { home, away, look: (a, i, g) => this.look(a, i, g) }); this.hud.open(l, home, away); $('#big').className = ''; this.ribbon.hide(); audio.stop('menu'); audio.loop('mars1', .35); audio.tension(.4); l.weather === 'rain' ? audio.loop('yagmur', .5) : audio.stop('yagmur'); this.cam.set('intro', true, { dur: o.quick ? .5 : 2.2 }); tribun.coskuA.value = .3;
    if (!o.quick && l.talk) await talk(l.talk, l.seasonData.people); if (!on()) return; await this.wait(o.quick ? .5 : l.mode ? .7 : 1.4); tribun.coskuA.value = 0; if (!l.mode) audio.play('duduk', .4); if (!o.quick && !this.data.stats.matches) this.data.stats.matches = 0; this.data.stats.matches++; M.decide(false); if (l.hint && !o.quick) this.hud.hint(loc(l.hint), 6);
    for (; ;) {
      const s = await this.once('over'); if (!on()) return; this.hud.state(false); if (s.goal) { await this.scored(l, o, s.stats, on); return; } const w = s.why; audio.play('ooh', .9); audio.hush(); audio.say({ caught: 'save', saved: 'save', post: M.ball.post === 2 ? 'bar' : 'post', wide: 'wide', over: 'over' }[w]); if (w === 'caught' || w === 'saved') { M.keeperJoy(); this.cam.set('save'); } if (l.mode) { this.hud.big(t('streakEnd'), `${l.streak}`); await this.wait(1.6); if (!on()) return; const c = await failed(this, w, M.why, 1); if (!on()) return; screen(''); if (c === 'undo') { this.undo(); continue; } return c === 'restart' ? this.playMode(l.mode, 0) : this.menu(); }
      await this.wait(1.25); if (!on()) return; const c = await failed(this, w, M.why, M.rewind.stack.length); if (!on()) return; screen(''); if (c === 'undo' || c === 'undo2') { this.undo(c === 'undo2' ? 1 : 0); continue; } return c === 'restart' ? this.run(l, { ...o, quick: true }) : this.menu();
    }
  }
  async scored(l, o, s, on) {
    const M = this.match, d = this.data, top = Math.abs(s.gx) > 2.4 && s.gy > 1.6, by = s.by?.info.name || ''; this.hud.goal(l); this.hud.big(t('goalBig'), by, 'gold'); audio.play('gol', 1.2); audio.say(s.chip ? 'chip' : top ? 'top' : 'goal'); try { navigator.vibrate?.([40, 60, 90]); } catch { } d.stats.goals += s.heroGoal ? 1 : 0; d.stats.assists += s.heroAssist ? 1 : 0; d.stats.headers += s.header ? 1 : 0; d.stats.curlers += s.bend > .65 ? 1 : 0; let m = 1, g = { xp: l.reward.xp, up: 0, points: 0 }; if (l.mode) { d.best[l.mode] = Math.max(d.best[l.mode] || 0, l.streak + 1); g = gain(d, l.reward.xp); } else { m = stars(l, s); const e = d.stars[l.id] || 0, y = m & ~e; d.stars[l.id] = e | m; d.unlocked = Math.max(d.unlocked, o.i + 1); g = y ? gain(d, Math.round(l.reward.xp * [0, .5, .75, 1][(y & 1) + (y >> 1 & 1) + (y >> 2 & 1)])) : { xp: 0, up: 0, points: 0 }; } this.save();
    await this.wait(.75); if (!on()) return; M.replay.stop(); M.celebrate(d.hero.joy); await Promise.race([this.wait(4.4), new Promise(r => this.skip = r)]); this.skip = null; if (!on()) return; await this.showReplay(on); if (!on()) return;
    for (; ;) { audio.reward(); const last = !l.mode && o.i >= this.levels.list.length - 1, c = await result(this, l, m, s, g, last); if (!on()) return; screen(''); if (c === 'replay') { await this.showReplay(on); if (!on()) return; continue; } if (c === 'next') return l.mode ? this.playMode(l.mode, l.streak + 1) : this.playLevel(o.i + 1); if (c === 'restart') return this.run(l, { ...o, quick: true }); return this.menu(); }
  }
  async showReplay(on) { const M = this.match; if (!M.replay.open()) return; const kok = M.all.map(o => [o.f.kok.position.clone(), o.f.kok.rotation.y]); M.replay.step(M, .001); this.cam.set('replay', true, { angle: M.stats.dist > 17 ? 0 : 1 }); document.body.classList.add('rep'); await replayBar(this); M.replay.play = null; document.body.classList.remove('rep'); if (!on()) return; M.all.forEach((o, i) => { o.f.kok.position.copy(kok[i][0]); o.f.kok.rotation.y = kok[i][1]; }); M.ball.live = false; if (M.joy) this.cam.set('joy', true, { who: M.joy, side: 1, style: 0 }); }
  undo(b = 0) { if (!this.match.level || this.match.phase.name === 'intro') return; const f = this.match.phase.name === 'decide' && this.match.rewind.stack.length > 1 ? 1 : b; if (this.match.undo(f)) { this.data.stats.rewinds++; this.ribbon.hide(); this.draw.clear(); this.plan = null; audio.hush(); audio.tick(420, .12); this.hud.state(true, true); } }
  nextView() { this.cam.view = (this.cam.view + 1) % VIEWS.length; if (this.match.phase.name === 'decide') this.cam.set('play'); this.hud.hint(t('view.' + VIEWS[this.cam.view]), 1.2); }
  async pause() { if (this.stopped || !this.match.level || this.match.phase.name === 'over' || document.querySelector('.screen.on')) return; this.stopped = true; this.draw.clear(); this.ribbon.hide(); const l = this.match.level, k = this.token, c = await paused(this, this.match.rewind.stack.length && this.match.phase.name !== 'decide'); if (k !== this.token) return; if (c === 'settings') { this.stopped = false; return settingsUI(this, () => { this.pauseBack(); }); } screen(''); this.stopped = false; if (c === 'undo') this.undo(); if (c === 'restart') l.mode ? this.playMode(l.mode, 0) : this.playLevel(this.levels.list.findIndex(q => q.id === l.id), { quick: true }); if (c === 'quit') this.menu(); } pauseBack() { screen(''); this.pause(); }
  /* --- çizim --- */
  controls() {
    const M = this.match, D = this.draw; let cek = null; new PointerController(renderer.domElement, {
      down: p => { if (M.replay.play) { cek = p; return true; } if (this.skip) { this.skip(); return false; } if (talk.skip) { talk.skip(); return false; } if (M.phase.name !== 'decide' || this.stopped) return false; const b = toScreen(M.ball.p.x, M.ball.p.y, M.ball.p.z); D.begin(b, p); this.cam.p.copy(this.cam.hp); this.cam.l.copy(this.cam.hl); this.cam.vp.set(0, 0, 0); this.cam.vl.set(0, 0, 0); this.cam.fovS = this.cam.fov; this.cam.update(0); this.cam.locked = true; this.hud.hint(''); this.ver = -1; this.plan = null; try { navigator.vibrate?.(8); } catch { } },
      move: p => { if (cek) { const f = this.cam.free ||= { a: .6, b: .35, r: 9 }; f.a -= (p.x - cek.x) * .008; f.b = Math.min(1.3, Math.max(.02, f.b + (p.y - cek.y) * .006)); cek = p; return; } if (D.active) D.add(p); },
      up: () => { if (cek) { cek = null; return; } this.cam.locked = false; if (!D.active) return; const it = D.cancelling ? null : D.intent(); D.clear(); this.ribbon.hide(); this.plan = null; if (it) { const pl = M.plan(it, true); this.hud.state(false); M.commit(pl); } }, cancel: () => { cek = null; this.cam.locked = false; D.clear(); this.ribbon.hide(); this.plan = null; } }); bus.on('decide', () => { this.plan = null; D.clear(); this.hud.state(true, M.rewind.stack.length > 1); });
  }
  frame(g) {
    if (quality.lost) return; const M = this.match, D = this.draw; if (!this.stopped) { for (const w of [...this.waits || []]) if ((w.s -= g) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.r(); } } shared.time.value += g; let akt = 0;
    if (M.replay.play) { M.replay.step(M, g); replayBar.sync?.(); akt = M.replay.play.paused ? 0 : g * M.replay.play.speed; } else if (M.level) { if (!this.stopped) { M.step(g); M.tick(); akt = M.phase.name === 'decide' || M.phase.name === 'aim' ? 0 : g * M.scale; } } else { this.model.step(g, this.eye ||= { p: camera.position }); akt = g; }
    if (M.phase.name === 'decide' && D.active && D.version !== this.ver && !D.cancelling) { this.ver = D.version; const it = D.intent(); this.plan = it ? M.plan(it) : null; if (this.plan) { const v = this.plan.v || this.plan.E.clone().sub(M.ball.p); if (M.holder.state === 'hold') M.holder.aim = Math.atan2(v.x, v.z); } } if (D.active && this.plan && !D.cancelling) this.ribbon.show(this.plan); else this.ribbon.hide();
    drawBall(M.ball); fileAdim(Math.min(1 / 60, akt || .0005), M.ball.p); if (akt) effectsStep(akt); stadiumStep(g, tribun.coskuA.value); tribun.mars.value = M.level && !tribun.coskuA.value ? .8 : .35; const b = M.ball.p, f = M.level ? b : this.model; shadowFocus(M.level ? b.x * .6 : 0, M.level ? Math.max(2, b.z - 6) : 7, M.level ? 15 : 6); grassFocus(f.x, f.z); if (!this.stopped) this.cam.update(g); this.hud.draw(M, D, this.plan); measure(g); if (!window.__nr) renderer.render(scene, camera);
  }
}
