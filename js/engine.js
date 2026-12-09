// ===== engine.js : canvas, input, audio, world, dialogue, encounters =====
'use strict';
// ---------- languages ----------
let LANG = (() => { try { return localStorage.getItem('houma_lang') || 'en'; } catch (e) { return 'en'; } })();
const I18N = { fr: window.I18N_FR || {}, ar: window.I18N_AR || {} };
const COLLECT = new Set();
function setLang(l) { LANG = l; try { localStorage.setItem('houma_lang', l); } catch (e) { } }
const RTL = () => LANG === 'ar';
function T(s) {
  if (s == null || s === '') return s; s = String(s);
  if (LANG === 'en' && !window.__COLLECT) return s;
  const nums = []; const key = s.replace(/\d+/g, m => { nums.push(m); return '{n}'; });
  if (window.__COLLECT && /[a-zA-Z]{2}/.test(key)) COLLECT.add(key);
  if (LANG === 'en') return s;
  const tr = (I18N[LANG] || {})[key]; if (tr == null) { if (/[a-zA-Z]{2}/.test(key)) (window.__MISS = window.__MISS || new Set()).add(key); return s; }
  let i = 0; return tr.replace(/\{n\}/g, () => nums[i++] ?? '');
}
const W = 320, H = 180, TS = 16;
const cvs = document.getElementById('c');
const ctx = cvs.getContext('2d'); const CTXMAIN = ctx;
let S = 3, DPR = 1;
function resize() {
  DPR = window.devicePixelRatio || 1;
  const pad = matchMedia('(pointer:coarse)').matches ? 190 : 20;
  const avW = window.innerWidth - 16, avH = window.innerHeight - pad;
  const fit = Math.min(avW / W, avH / H);
  let s = Math.max(1, Math.min(6, Math.floor(fit * DPR))); // cap the backing store (1920 px wide) to keep the GPU load modest
  S = s; cvs.width = W * s; cvs.height = H * s;
  cvs.style.width = (W * s / DPR) + 'px'; cvs.style.height = (H * s / DPR) + 'px';
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize); resize();

// ---------- input ----------
const K = { up: 0, down: 0, left: 0, right: 0, ok: 0, back: 0, pause: 0 };
const KP = {}; // pressed this frame
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyE: 'ok', KeyX: 'back', Escape: 'pause', KeyP: 'pause', Backspace: 'back', ShiftLeft: 'back' };
function press(k) { if (!K[k]) KP[k] = 1; K[k] = 1; Audio_.unlock(); }
window.addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (e.code === 'KeyM') { Audio_.toggle(); return; } if (k) { e.preventDefault(); press(k); } });
window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) K[k] = 0; });
document.querySelectorAll('#pad b').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); press(k); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => K[k] = 0));
});
cvs.addEventListener('pointerdown', () => { cvs.focus(); Audio_.unlock(); });
function hit(k) { if (KP[k]) { KP[k] = 0; return true; } return false; }
function clearKP() { for (const k in KP) KP[k] = 0; }

// ---------- audio (original chiptune in a Hijaz-flavoured scale) ----------
const Audio_ = (() => {
  let ac = null, master, musicGain, sfxGain, on = true, song = null, step = 0, nextT = 0, timer = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function unlock() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = .32; musicGain.connect(master); sfxGain = ac.createGain(); sfxGain.gain.value = .5; sfxGain.connect(master);
      if (song) startLoop(); if (pendingAmb) ambient(pendingAmb); } catch (e) { ac = null; } }
  function tone(f, t, d, type, g, dest) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v); v.connect(dest); o.start(t); o.stop(t + d + .02); }
  let nbuf = null;
  function noise(t, d, g, hp) { if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(); s.buffer = nbuf; const f = ac.createBiquadFilter(); f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp ? 3000 : 400; const v = ac.createGain();
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(v); v.connect(musicGain); s.start(t); s.stop(t + d); }
  function startLoop() { if (!ac || timer) return; nextT = ac.currentTime + .05; step = 0; timer = setInterval(sched, 25); }
  function stopLoop() { clearInterval(timer); timer = null; }
  function sched() { if (!ac || !song || !on) return; const dt = 60 / song.bpm / 2;
    while (nextT < ac.currentTime + .12) {
      const L = song.lead, B = song.bass, D = song.drum; const n = L[step % L.length], b = B[step % B.length], d = D[step % D.length];
      if (n) tone(mtof(n + (song.tr || 0)), nextT, dt * 1.6, song.wave || 'square', .09, musicGain);
      if (b) tone(mtof(b + (song.tr || 0)), nextT, dt * 1.8, 'triangle', .22, musicGain);
      if (d === 'D') { tone(90, nextT, .12, 'sine', .5, musicGain); }
      if (d === 't') noise(nextT, .05, .18, true);
      if (d === 'k') { noise(nextT, .08, .25, false); }
      nextT += dt; step++; }
  }
  function play(name) { const s = SONGS[name]; if (!s || song === s) return; song = s; step = 0; if (ac) { stopLoop(); startLoop(); } }
  function stop() { song = null; stopLoop(); }
  function sfx(kind) { if (!ac || !on) return; const t = ac.currentTime;
    if (kind === 'blip') tone(880 + Math.random() * 60, t, .03, 'square', .04, sfxGain);
    if (kind === 'move') tone(660, t, .05, 'square', .08, sfxGain);
    if (kind === 'ok') { tone(988, t, .06, 'square', .1, sfxGain); tone(1318, t + .06, .1, 'square', .1, sfxGain); }
    if (kind === 'bad') { tone(220, t, .15, 'sawtooth', .12, sfxGain); tone(160, t + .12, .25, 'sawtooth', .12, sfxGain); }
    if (kind === 'good') { [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .07, .14, 'square', .1, sfxGain)); }
    if (kind === 'coin') { tone(1318, t, .05, 'square', .09, sfxGain); tone(1760, t + .05, .12, 'square', .09, sfxGain); }
    if (kind === 'enc') { for (let i = 0; i < 8; i++) tone(200 + i * 90, t + i * .04, .06, 'square', .09, sfxGain); }
    if (kind === 'baa') { const o = ac.createOscillator(), v = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 330; l.frequency.value = 22; lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency); v.gain.setValueAtTime(.0, t); v.gain.linearRampToValueAtTime(.12, t + .05); v.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(v); v.connect(sfxGain); o.start(t); l.start(t); o.stop(t + .65); l.stop(t + .65); }
    if (kind === 'kick') { noise(t, .1, .4, false); tone(140, t, .1, 'sine', .4, sfxGain); }
    if (kind === 'door') { tone(300, t, .08, 'square', .08, sfxGain); tone(200, t + .08, .1, 'square', .08, sfxGain); }
    if (kind === 'step') { sn(t, .035, .05, 900, 'bandpass'); }
    if (kind === 'stepSoft') { sn(t, .05, .04, 500, 'lowpass'); }
    if (kind === 'phone') { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) tone(i % 2 ? 1320 : 1760, t + r * .5 + i * .05, .05, 'square', .06, sfxGain); }
    if (kind === 'whistle') { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1800, t); o.frequency.linearRampToValueAtTime(2600, t + .25); o.frequency.linearRampToValueAtTime(2000, t + .35); o.frequency.linearRampToValueAtTime(2900, t + .8);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.16, t + .03); v.gain.setValueAtTime(.16, t + .7); v.gain.exponentialRampToValueAtTime(.001, t + .95); o.connect(v); v.connect(sfxGain); o.start(t); o.stop(t + 1); }
    if (kind === 'splash') { sn(t, .5, .35, 1200, 'lowpass'); sn(t + .05, .3, .15, 4000, 'highpass'); }
    if (kind === 'cluck') { [0, .12, .2].forEach((d, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(700 + i * 80, t + d); o.frequency.exponentialRampToValueAtTime(400, t + d + .08); v.gain.setValueAtTime(.07, t + d); v.gain.exponentialRampToValueAtTime(.001, t + d + .09); o.connect(v); v.connect(sfxGain); o.start(t + d); o.stop(t + d + .1); }); }
    if (kind === 'gull') { [0, .3].forEach(d => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1500, t + d); o.frequency.linearRampToValueAtTime(2200, t + d + .08); o.frequency.linearRampToValueAtTime(1300, t + d + .22); v.gain.setValueAtTime(.06, t + d); v.gain.exponentialRampToValueAtTime(.001, t + d + .25); o.connect(v); v.connect(sfxGain); o.start(t + d); o.stop(t + d + .26); }); }
    if (kind === 'cheer') { sn(t, 1.2, .22, 1500, 'bandpass'); [523, 659, 784].forEach((f, i) => tone(f, t + i * .08, .2, 'square', .06, sfxGain)); }
    if (kind === 'slap') { sn(t, .12, .5, 2500, 'highpass'); tone(120, t, .1, 'sine', .3, sfxGain); }
    if (kind === 'thud') { tone(70, t, .2, 'sine', .5, sfxGain); sn(t, .15, .3, 300, 'lowpass'); }
    if (kind === 'wind') { const s2 = ac.createBufferSource(); s2.buffer = nb(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1400, t + .6); f.frequency.linearRampToValueAtTime(400, t + 1.3); const v = ac.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.4, t + .4); v.gain.linearRampToValueAtTime(0, t + 1.4); s2.loop = true; s2.connect(f); f.connect(v); v.connect(sfxGain); s2.start(t); s2.stop(t + 1.5); }
    if (kind === 'pour') { for (let i = 0; i < 10; i++) tone(500 + Math.random() * 500, t + i * .04, .05, 'sine', .05, sfxGain); sn(t, .5, .08, 2000, 'bandpass'); }
    if (kind === 'clang') { [880, 1250, 1690].forEach(f => tone(f, t, .4, 'triangle', .08, sfxGain)); }
    if (kind === 'register') { tone(2000, t, .05, 'square', .06, sfxGain); tone(2600, t + .08, .3, 'triangle', .1, sfxGain); }
    if (kind === 'sip') { sn(t, .25, .06, 3000, 'highpass'); }
    if (kind === 'engine') { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(50, t); o.frequency.linearRampToValueAtTime(110, t + .8); o.frequency.linearRampToValueAtTime(80, t + 1.6); v.gain.setValueAtTime(.08, t); v.gain.linearRampToValueAtTime(0, t + 1.8); o.connect(v); v.connect(sfxGain); o.start(t); o.stop(t + 1.8); }
    if (kind === 'swoosh') { const s2 = ac.createBufferSource(); s2.buffer = nb(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(4000, t + .2); const v = ac.createGain(); v.gain.setValueAtTime(.25, t); v.gain.exponentialRampToValueAtTime(.001, t + .25); s2.connect(f); f.connect(v); v.connect(sfxGain); s2.start(t); s2.stop(t + .3); }
    if (kind === 'laugh') { for (let i = 0; i < 5; i++) tone(300 - i * 20, t + i * .11, .08, 'square', .07, sfxGain); }
    if (kind === 'boing') { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(800, t + .15); o.frequency.exponentialRampToValueAtTime(300, t + .3); v.gain.setValueAtTime(.08, t); v.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(v); v.connect(sfxGain); o.start(t); o.stop(t + .36); }
  }
  // speaking "voices": each character gets their own blip pitch and timbre
  function voice(name) { if (!ac || !on) return; const t = ac.currentTime; const v = VOICES[name] || (name ? [520 + (hash(name) % 400), 'square'] : [760, 'triangle']);
    tone(v[0] * (0.94 + Math.random() * 0.12), t, .045, v[1], .045, sfxGain); }
  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  // ambient loops (sea, wind) under the music
  let amb = null;
  function ambient(kind) { if (!ac) { pendingAmb = kind; return; } if (amb) { try { amb.v.gain.linearRampToValueAtTime(0, ac.currentTime + .4); const a = amb; setTimeout(() => a.s.stop(), 500); } catch (e) { } amb = null; } if (!kind) return;
    const s2 = ac.createBufferSource(); s2.buffer = nb(); s2.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'sea' ? 700 : kind === 'crowd' ? 900 : 400;
    const v = ac.createGain(); v.gain.value = 0; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = kind === 'sea' ? .12 : .3; lg.gain.value = kind === 'sea' ? .05 : .015; lfo.connect(lg); lg.connect(v.gain);
    v.gain.linearRampToValueAtTime(kind === 'sea' ? .07 : kind === 'crowd' ? .035 : .03, ac.currentTime + 1);
    s2.connect(f); f.connect(v); v.connect(master); s2.start(); lfo.start(); amb = { s: s2, v }; }
  let pendingAmb = null;
  function nb() { if (!nbuf || nbuf.duration < 2) { nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } return nbuf; }
  function sn(t, d, g, fq, type) { const s2 = ac.createBufferSource(); s2.buffer = nb(); const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = fq; const v = ac.createGain(); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); s2.connect(f); f.connect(v); v.connect(sfxGain); s2.start(t, Math.random()); s2.stop(t + d + .02); }
  function toggle() { on = !on; if (master) master.gain.value = on ? .5 : 0; toast(on ? 'Sound on' : 'Sound off (M)'); }
  return { unlock, play, stop, sfx, toggle, voice, ambient, get on() { return on; } };
})();
const _ = 0;
const VOICES = { 'Yanis': [620, 'square'], 'Leyla': [880, 'square'], 'Leyla (phone)': [900, 'sawtooth'], 'Mama': [700, 'triangle'], 'Mani': [520, 'triangle'], 'Rayan': [660, 'square'], 'Ammi Said': [300, 'square'], 'Hadj Tahar': [260, 'triangle'], 'Fofo': [560, 'sawtooth'], 'Nassim': [760, 'square'],
  'Khalti Wassila': [740, 'triangle'], 'Ammi Kamel': [320, 'square'], 'Khalti Ouarda': [680, 'triangle'], 'Rachid (taxi)': [340, 'sawtooth'], 'Kader': [720, 'square'], 'Ammi Rabah': [280, 'triangle'], 'Zero': [220, 'sawtooth'], 'Zero (loudspeaker)': [200, 'sawtooth'],
  'Dib': [420, 'sawtooth'], 'Dob': [440, 'sawtooth'], 'Bouhmid': [180, 'square'], 'Khalti Zohra': [600, 'triangle'], 'Bouzid': [400, 'sawtooth'], 'Pigeon': [1200, 'sine'], 'Cat': [1000, 'sine'], 'Granny': [640, 'triangle'] };
const SONGS = {
  title: { bpm: 104, wave: 'square', lead: [74, _, 72, 70, 69, _, 70, 69, 66, _, 67, 69, 70, _, _, _, 69, _, 67, 66, 67, _, 66, 63, 62, _, _, _, _, _, _, _], bass: [50, _, _, 57, _, _, 50, _, 48, _, _, 55, _, _, 48, _, 46, _, _, 53, _, _, 46, _, 45, _, _, 52, _, _, 45, _], drum: ['D', _, _, 't', 'D', _, 't', _] },
  houma: { bpm: 128, wave: 'square', lead: [62, _, 66, 67, 69, _, 67, 66, 67, 69, 70, _, 69, _, _, _, 70, 69, 67, 69, 66, _, 63, _, 62, _, 66, _, 62, _, _, _, 74, _, 72, 70, 69, _, 70, 72, 70, 69, 67, _, 66, _, _, _, 67, 66, 63, 66, 62, _, _, _, 62, 63, 66, 67, 62, _, _, _], bass: [38, _, 45, _, 38, _, 45, 47, 38, _, 45, _, 36, _, 43, _], drum: ['D', _, 't', _, 'D', 't', 't', _] },
  souk: { bpm: 140, wave: 'square', tr: 2, lead: [69, 70, 69, 66, 67, 66, 63, 62, 66, _, 67, _, 69, _, _, _, 72, 70, 69, 70, 69, 67, 66, 67, 69, _, _, _, 62, _, _, _], bass: [38, _, 38, 45, _, 45, 38, _], drum: ['D', 't', 't', 'D', 'D', 't', 'k', 't'] },
  port: { bpm: 116, wave: 'triangle', lead: [67, _, 71, _, 74, _, 72, 71, 69, _, 71, _, 67, _, _, _, 64, _, 67, _, 71, _, 69, 67, 66, _, 67, _, 69, _, _, _], bass: [43, _, _, 50, _, _, 43, _, 40, _, _, 47, _, _, 38, _], drum: ['D', _, 't', _, 'k', _, 't', _] },
  beach: { bpm: 100, wave: 'triangle', lead: [76, _, _, 74, 72, _, 74, _, 76, _, 79, _, 76, _, _, _, 74, _, _, 72, 71, _, 72, _, 74, _, 72, _, 67, _, _, _], bass: [48, _, 55, _, 52, _, 55, _, 43, _, 50, _, 47, _, 50, _], drum: ['D', _, _, 't', _, _, 'k', _] },
  battle: { bpm: 156, wave: 'sawtooth', lead: [62, 63, 66, 63, 67, 66, 63, 62, 69, _, 70, 69, 66, _, 63, _, 74, 72, 70, 69, 70, 69, 67, 66, 67, 66, 63, 66, 62, _, _, _], bass: [38, 38, 50, 38, 37, 37, 49, 37], drum: ['D', 't', 'k', 't', 'D', 'D', 'k', 't'] },
  zero: { bpm: 120, wave: 'square', lead: [62, _, 62, 65, _, 67, 68, 67, 65, _, 62, _, 60, 62, _, _, 62, _, 62, 65, _, 67, 70, 69, 67, _, 65, 67, 62, _, _, _], bass: [38, _, 50, _, 38, 50, 36, 48], drum: ['D', _, 'k', 't', 'D', 'D', 'k', _] },
  home: { bpm: 92, wave: 'triangle', lead: [67, _, 69, _, 70, _, 69, 67, 66, _, 67, _, 62, _, _, _, 67, _, 69, _, 70, _, 72, 70, 69, _, 67, _, 69, _, _, _], bass: [43, _, _, 50, 46, _, _, 50, 45, _, _, 50, 43, _, _, 50], drum: ['D', _, _, _, 't', _, _, _] },
  win: { bpm: 132, wave: 'square', lead: [67, 71, 74, 79, _, 74, 79, _, 76, 79, 83, _, 79, _, _, _], bass: [43, _, 50, _, 48, _, 55, _], drum: ['D', 't', 'k', 't'] }
};

// ---------- game state ----------
const G = {
  scene: 'title', map: null, player: null, cam: { x: 0, y: 0 }, t: 0, lock: 0, fade: 0, fadeTarget: 0,
  dlg: null, menu: null, toastT: 0, toastS: '', banner: null, battle: null, flags: {}, L: {}, chapter: 0, money: 0, items: [],
  shake: 0, onUpdate: null, startTime: 0, party: [], trail: [], lastP: null
};
function toast(s) { G.toastS = s; G.toastT = 150; }
function logL(concept, phase, data) { G.L[concept] = G.L[concept] || {}; G.L[concept][phase] = Object.assign(G.L[concept][phase] || {}, data); }

// ---------- entities ----------
function Ent(o) {
  return Object.assign({ x: 0, y: 0, dir: 'd', frame: 0, anim: 0, moving: false, speed: 1.2, sheet: null, solid: true, name: '', talk: null, w: 10, h: 6, hidden: false, emote: null, emoteT: 0, kind: 'char' }, o);
}
const DIRI = { d: 0, u: 1, l: 2, r: 3 };
function drawEnt(e, ox, oy) {
  if (e.hidden) return;
  const sx = Math.round(e.x - ox), sy = Math.round(e.y - oy);
  // shadow
  ctx.fillStyle = 'rgba(20,10,30,.28)'; ctx.beginPath(); ctx.ellipse(sx, sy, e.kind === 'sheep' ? 9 : 6, 2.5, 0, 0, 7); ctx.fill();
  if (e.kind === 'char') {
    const f = e.moving ? (Math.floor(e.anim / 8) % 2 ? 1 : 2) : 0;
    ctx.drawImage(e.sheet, f * 16, DIRI[e.dir] * 24, 16, 24, sx - 8, sy - 23, 16, 24);
  } else if (e.kind === 'sheep') {
    const fr = SPR.sheep[e.moving ? Math.floor(e.anim / 6) % 2 : 0];
    ctx.save(); if (e.dir === 'l') { ctx.translate(sx, 0); ctx.scale(-1, 1); ctx.drawImage(fr, -12, sy - 17); } else ctx.drawImage(fr, sx - 12, sy - 17); ctx.restore();
  } else if (e.img) {
    const fr = Array.isArray(e.img) ? e.img[Math.floor(G.t / 20) % e.img.length] : e.img;
    ctx.save(); if (e.dir === 'l') { ctx.translate(sx, 0); ctx.scale(-1, 1); ctx.drawImage(fr, -fr.width / 2, sy - fr.height); } else ctx.drawImage(fr, sx - fr.width / 2, sy - fr.height); ctx.restore();
  }
  if (e.emote && e.emoteT > 0) {
    const by = sy - 36 - Math.max(0, (e.emoteT - 40) / 4);
    ctx.fillStyle = OL; ctx.fillRect(sx - 6, by - 1, 12, 12); ctx.fillStyle = '#fff'; ctx.fillRect(sx - 5, by, 10, 10);
    ctx.fillStyle = e.emote === '!' ? '#d02a3a' : e.emote === '♥' ? '#e0406a' : '#2d6fb7';
    ctx.font = '700 9px "Pixelify Sans",monospace'; ctx.textAlign = 'center'; ctx.fillText(e.emote, sx, by + 8); ctx.textAlign = 'left';
  }
  if (e.marker && !G.lock && Math.floor(G.t / 30) % 2) { ctx.fillStyle = '#ffd35c'; ctx.fillRect(sx - 2, sy - 31, 4, 4); ctx.fillStyle = OL; ctx.fillRect(sx - 1, sy - 30, 2, 2); }
}

// ---------- maps ----------
const MAPS = {};
function defMap(name, fn) { MAPS[name] = fn; }
function newMap(w, h, fill) {
  const m = { w, h, g: [], solid: [], props: [], npcs: [], exits: [], triggers: [], music: 'houma', title: '' };
  for (let y = 0; y < h; y++) { m.g.push(new Array(w).fill(fill)); m.solid.push(new Array(w).fill(0)); }
  return m;
}
function fillR(m, x, y, w, h, t, solid) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (j >= 0 && i >= 0 && j < m.h && i < m.w) { if (t) m.g[j][i] = t; if (solid != null) m.solid[j][i] = solid; } }
// place a prop: x,y = top-left in px; base = collision height in px from bottom
function addProp(m, img, x, y, opt = {}) {
  const p = { img, x, y, w: img.width, h: img.height, sortY: y + img.height - (opt.sortOff || 0), col: null, flat: !!opt.flat };
  if (opt.col !== false) { const ch = opt.colH != null ? opt.colH : Math.min(12, img.height); const inset = opt.inset || 0;
    p.col = { x: x + inset, y: y + img.height - ch - (opt.colUp || 0), w: img.width - inset * 2, h: ch }; }
  if (opt.anim) p.anim = opt.anim;
  m.props.push(p); return p;
}
function addNPC(m, o) { const e = Ent(o); m.npcs.push(e); return e; }

function solidAt(px, py, self) {
  const m = G.map; const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
  if (m.solid[ty][tx]) return true;
  for (const p of m.props) if (p.col && px >= p.col.x && px < p.col.x + p.col.w && py >= p.col.y && py < p.col.y + p.col.h) return true;
  return false;
}
function boxFree(e, nx, ny) {
  const hw = e.w / 2;
  for (const [px, py] of [[nx - hw, ny - e.h], [nx + hw, ny - e.h], [nx - hw, ny], [nx + hw, ny], [nx, ny - e.h], [nx, ny]]) if (solidAt(px, py, e)) return false;
  const ents = G.map.npcs.concat(G.player ? [G.player] : []);
  for (const o of ents) { if (o === e || !o.solid || o.hidden || !e.solid) continue; if (Math.abs(o.x - nx) < (o.w + e.w) / 2 - 1 && Math.abs(o.y - ny) < 6) { if (!(Math.abs(o.x - e.x) < (o.w + e.w) / 2 - 1 && Math.abs(o.y - e.y) < 6)) return false; } }
  return true;
}

async function goMap(name, tx, ty, dir, noFade) {
  G.lock++;
  if (!noFade) await fadeTo(1);
  G.map = MAPS[name](); G.mapName = name;
  G.player.x = tx * TS + 8; G.player.y = ty * TS + 12; if (dir) G.player.dir = dir; G.player.moving = false;
  G.trail = []; G.lastP = null; G.party.forEach(f => { f.x = G.player.x; f.y = G.player.y - 1; f.dir = G.player.dir; });
  snapCam(); Audio_.play(G.map.music); Audio_.ambient(G.map.amb || null); if (G.map.onEnter) G.map.onEnter();
  if (name in CH_MAP && (G.flags.progStage ?? -1) < CH_MAP[name]) { if (G.fade < .99) await fadeTo(1); await progressCut(CH_MAP[name]); }
  if (!noFade) await fadeTo(0);
  G.lock--;
  if (G.map.title && !G.seenTitle?.[name]) { G.seenTitle = G.seenTitle || {}; G.seenTitle[name] = 1; G.banner = { s: G.map.title, t: 170 }; }
  if (G.map.onArrive) runScript(G.map.onArrive);
}
function snapCam() { const p = G.player, m = G.map; G.cam.x = Math.max(0, Math.min(m.w * TS - W, p.x - W / 2)); G.cam.y = Math.max(0, Math.min(m.h * TS - H, p.y - H / 2 - 8)); if (m.w * TS < W) G.cam.x = (m.w * TS - W) / 2; if (m.h * TS < H) G.cam.y = (m.h * TS - H) / 2; }

// ---------- scripting helpers ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
const frames = n => new Promise(r => { const tgt = G.t + n; const f = () => G.t >= tgt ? r() : requestAnimationFrame(f); f(); });
function fadeTo(v) { G.fadeTarget = v; return new Promise(r => { const f = () => Math.abs(G.fade - v) < .01 ? (G.fade = v, r()) : requestAnimationFrame(f); f(); }); }
async function runScript(fn) { G.lock++; try { await fn(); } catch (e) { if (e === GAMEOVER) setTimeout(() => window.restartChapter && restartChapter(), 0); else console.error(e); } finally { G.lock = Math.max(0, G.lock - 1); clearKP(); } }
// ---------- hearts: every lost game costs one; lose them all and the chapter starts over ----------
const MAXH = 5, GAMEOVER = { gameover: true };
window.addEventListener('unhandledrejection', e => { if (e.reason === GAMEOVER) { e.preventDefault(); setTimeout(() => window.restartChapter && restartChapter(), 0); } });
async function loseHeart() {
  G.hearts = Math.max(0, (G.hearts ?? MAXH) - 1); G.heartHit = 50; G.shake = 6; Audio_.sfx('thud'); Audio_.sfx('bad');
  if (G.hearts > 0) { await say('', G.hearts === 1 ? 'Ouch! You lost a heart. Only 1 left, be careful!' : 'Ouch! You lost a heart. ' + G.hearts + ' left.'); return; }
  Audio_.play(null); await say('', 'Out of hearts! Bouzid gets away... Back to the very beginning.');
  throw GAMEOVER;
}
function drawHearts(x, y, alignRight) {
  const n = G.hearts ?? MAXH, hit = G.heartHit > 0 ? G.heartHit-- : 0;
  for (let i = 0; i < MAXH; i++) {
    const hx = alignRight ? x - (MAXH - i) * 11 : x + i * 11, full = i < n, blink = hit && i === n && Math.floor(hit / 4) % 2;
    const c = full ? '#ff4a6a' : blink ? '#fff' : '#3a2f55', hy = y + (hit && i === n ? -2 : 0);
    ctx.fillStyle = OL; ctx.fillRect(hx, hy + 1, 10, 6); ctx.fillRect(hx + 1, hy, 3, 8); ctx.fillRect(hx + 6, hy, 3, 8); ctx.fillRect(hx + 2, hy + 7, 6, 2); ctx.fillRect(hx + 4, hy + 9, 2, 1);
    ctx.fillStyle = c; ctx.fillRect(hx + 1, hy + 2, 8, 4); ctx.fillRect(hx + 2, hy + 1, 2, 6); ctx.fillRect(hx + 6, hy + 1, 2, 6); ctx.fillRect(hx + 3, hy + 6, 4, 2); ctx.fillRect(hx + 4, hy + 8, 2, 1);
    if (full) { ctx.fillStyle = '#ffb0c0'; ctx.fillRect(hx + 2, hy + 2, 1, 1); }
  }
}

// dialogue: say(name, text, {portrait, voice})
function say(name, text, opt = {}) {
  return new Promise(res => {
    const pages = paginate(T(text));
    G.dlg = { name: T(name), voice: name, pages, page: 0, shown: 0, res, opt, face: opt.face || null };
  });
}
function paginate(text) {
  ctx.save(); ctx.font = FONT(9.5); ctx.direction = RTL() ? 'rtl' : 'ltr'; const maxW = 286; const lines = [];
  for (const para of text.split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } lines.push(line); }
  ctx.restore(); const pages = []; for (let i = 0; i < lines.length; i += 3) pages.push(lines.slice(i, i + 3)); return pages;
}
function choose(opts, opt = {}) {
  return new Promise(res => { G.menu = { opts, i: opt.def || 0, res, cancel: opt.cancel, title: opt.title || null, wide: opt.wide, center: opt.center }; });
}
// ask: say + choose together (question stays on screen)
async function ask(name, text, opts, opt = {}) {
  await new Promise(res => { const pages = paginate(T(text)); G.dlg = { name: T(name), voice: name, pages, page: pages.length - 1, shown: 999, res: null, opt: {}, keep: true }; res(); });
  const r = await choose(opts, opt); G.dlg = null; return r;
}
function emote(e, s, t = 60) { e.emote = s; e.emoteT = t; if (s === '!') Audio_.sfx('move'); return frames(t > 40 ? 40 : t); }
async function walkTo(e, tx, ty, spd) { // tx,ty in px (feet)
  const sp = spd || e.speed; e.moving = true;
  while (true) {
    const dx = tx - e.x, dy = ty - e.y; const d = Math.hypot(dx, dy); if (d < sp) { e.x = tx; e.y = ty; break; }
    if (Math.abs(dx) > Math.abs(dy)) e.dir = dx > 0 ? 'r' : 'l'; else e.dir = dy > 0 ? 'd' : 'u';
    e.x += dx / d * sp; e.y += dy / d * sp; e.anim++; await frames(1);
  }
  e.moving = false;
}
async function walkPath(e, pts, spd) { for (const [x, y] of pts) await walkTo(e, x * TS + 8, y * TS + 12, spd); }
function face(a, b) { const dx = b.x - a.x, dy = b.y - a.y; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); }
function banner(s, t = 170) { G.banner = { s, t }; return frames(t); }

// ---------- encounters (menu-based dilemma battles) ----------
const BGS = {
  // two palettes + pattern style; each encounter gets its own trippy backdrop
  souk: { c: ['#ff9f1c', '#e4572e', '#ffd35c', '#8a1d4b'], st: 0 },
  cafe: { c: ['#2d6fb7', '#5ab0e8', '#f4efe2', '#173d6b'], st: 1 },
  sea: { c: ['#1fa3a3', '#5ad1ff', '#0b5c7a', '#bff3ff'], st: 2 },
  houma: { c: ['#3aa35b', '#a8e070', '#1e5a36', '#ffd35c'], st: 0 },
  zero: { c: ['#8a1dc9', '#ff3caa', '#2b0b4a', '#ffd35c'], st: 1 },
  gold: { c: ['#c98a1d', '#ffe27a', '#6b3a0b', '#fff3c4'], st: 2 }
};
let bgPat = {};
function makePattern(key) {
  if (bgPat[key]) return bgPat[key]; const b = BGS[key]; const [c, x] = cv(64, 64);
  for (let y = 0; y < 64; y++) for (let i = 0; i < 64; i++) {
    let v; if (b.st === 0) v = ((i >> 3) + (y >> 3)) % 4; else if (b.st === 1) v = Math.floor((Math.sin(i / 5) + Math.cos(y / 6) + 2) * 1.99) % 4; else v = Math.floor(((i - 32) ** 2 + (y - 32) ** 2) ** .5 / 5) % 4;
    x.fillStyle = b.c[v]; x.fillRect(i, y, 1, 1);
  }
  return bgPat[key] = c;
}
let BGC = null;
function drawBattleBG(key, t) { // drawn on a small CPU canvas, then one scaled blit: much lighter on the graphics card
  if (!BGC) BGC = cv(W, H); const [bgc, ctx] = BGC;
  const pat = makePattern(key);
  for (let y = 0; y < H; y += 2) {
    const off = Math.sin(y / 14 + t / 22) * 16 + Math.sin(y / 5 + t / 40) * 4 + t * .4;
    const sy = ((y + Math.floor(t / 2)) % 64 + 64) % 64;
    for (let x = -64; x < W + 64; x += 64) ctx.drawImage(pat, 0, sy, 64, 2, Math.round(x + (off % 64)), y, 64, 2);
  }
  ctx.globalAlpha = .35;
  for (let y = 0; y < H; y += 3) { const off = -Math.sin(y / 9 + t / 15) * 22 - t * .7; const sy = ((y * 2 + t) % 64 + 64) % 64; for (let x = -64; x < W + 64; x += 64) ctx.drawImage(pat, 0, sy, 64, 3, Math.round(x + (off % 64)), y, 64, 3); }
  ctx.globalAlpha = 1;
  CTXMAIN.drawImage(bgc, 0, 0);
}
// opts: {title, foe:{sheet|img|kind}, bg, music, hud(ctx,t)}
async function encounter(opts, fn) {
  G.lock++; Audio_.sfx('enc');
  const prevMusic = G.map && G.map.music;
  for (let i = 0; i < 6; i++) { G.flash = i % 2; await frames(4); } G.flash = 0;
  G.battle = Object.assign({ t: 0, foeShake: 0, hud: null, bg: 'houma' }, opts);
  G.scene = 'battle'; G.toastT = 0; Audio_.play(opts.music || 'battle'); Audio_.ambient(null);
  if (opts.title) await say('', opts.title);
  const r = await fn(G.battle); // a GAMEOVER throw skips the clean-up: the chapter restart resets everything
  await fadeTo(1); G.battle = null; G.scene = 'world'; Audio_.play(prevMusic || 'houma'); Audio_.ambient(G.map && G.map.amb || null); await fadeTo(0); G.lock--;
  return r;
}

// ---------- drawing UI ----------
// Display lettering (titles, banners) keeps the pixel font; everything you read uses a clear rounded sans.
const isDisplay = (px, wgt) => wgt >= 700 && px >= 11;
let FLOOR = true;
const FONT = (px, wgt = 500) => RTL() ? `${wgt >= 600 ? 800 : 700} ${FLOOR ? Math.max(8.5, px + 1.5) : px + 1.5}px "Cairo", "Noto Sans Arabic", Tahoma, sans-serif` : isDisplay(px, wgt) ? `700 ${px}px "Pixelify Sans", ui-monospace, monospace` : `${wgt >= 600 ? 800 : 700} ${Math.max(8, px + 1)}px "Nunito", "Segoe UI", system-ui, sans-serif`;
function box(x, y, w, h, fill = '#141028') {
  ctx.fillStyle = '#f4efe2'; roundRect(x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = OL; roundRect(x + 1, y + 1, w - 2, h - 2, 3); ctx.fill();
  ctx.fillStyle = fill; roundRect(x + 2, y + 2, w - 4, h - 4, 3); ctx.fill();
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function text(s, x, y, col = '#f4efe2', size = 8, align = 'left', wgt = 500, raw, maxW) { if (!raw) s = T(s); ctx.font = FONT(size, wgt); ctx.direction = RTL() ? 'rtl' : 'ltr'; ctx.textAlign = align; if (isDisplay(size, wgt)) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + 1, y + 1, maxW); } ctx.fillStyle = col; ctx.fillText(s, x, y, maxW); ctx.textAlign = 'left'; }
function drawDialog() {
  const d = G.dlg; if (!d) return;
  const bx = 6, by = 122, bw = 308, bh = 54;
  box(bx, by, bw, bh);
  if (d.name) { ctx.font = FONT(8.5, 700); const nw = ctx.measureText(d.name).width + 14; const nx = RTL() ? bx + bw - 6 - nw : bx + 6; box(nx, by - 12, nw, 15, '#2d6fb7'); text(d.name, nx + nw / 2, by - 1.5, '#fff', 8.5, 'center', 700, true); }
  const lines = d.pages[d.page]; let left = Math.floor(d.shown);
  lines.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, left)); left -= ln.length; text(s, RTL() ? bx + bw - 10 : bx + 10, by + 16 + i * 13.5, '#f4efe2', 9.5, RTL() ? 'right' : 'left', 500, true); });
  const total = lines.join('').length;
  if (!d.keep && d.shown >= total && Math.floor(G.t / 20) % 2) { ctx.fillStyle = '#ffd35c'; ctx.beginPath(); ctx.moveTo(bx + bw - 15, by + bh - 10); ctx.lineTo(bx + bw - 7, by + bh - 10); ctx.lineTo(bx + bw - 11, by + bh - 5); ctx.fill(); }
}
function updDialog() {
  const d = G.dlg; if (!d || d.keep) return;
  const total = d.pages[d.page].join('').length;
  if (d.shown < total) { const prev = Math.floor(d.shown); d.shown += (K.ok || K.back) ? 3 : 1.1; if (Math.floor(d.shown) > prev && prev % 3 === 0) Audio_.voice(d.voice); if (hit('ok')) d.shown = total; }
  else if (hit('ok') || hit('back')) { Audio_.sfx('move'); if (d.page < d.pages.length - 1) { d.page++; d.shown = 0; } else { G.dlg = null; d.res && d.res(); } }
}
function drawMenu() {
  const m = G.menu; if (!m) return;
  const OP = m.opts.map(o => T(o)); ctx.font = FONT(9); const wMax = Math.max(...OP.map(o => ctx.measureText(o).width)) + 26;
  const RH = 13; const w = Math.min(308, Math.max(90, wMax)), h = m.opts.length * RH + 9 + (m.title ? 13 : 0);
  const x = m.center ? 160 - w / 2 : m.wide ? 6 : 314 - w, y = m.center ? 100 : (G.dlg ? 107 : 174) - h;
  box(x, y, w, h);
  const rtl = RTL(); let oy = y + 14; if (m.title) { text(m.title, rtl ? x + w - 8 : x + 8, oy, '#ffd35c', 9, rtl ? 'right' : 'left', 700); oy += 13; }
  OP.forEach((o, i) => { const sel = i === m.i; if (sel) { ctx.fillStyle = '#2d6fb7'; ctx.fillRect(x + 4, oy - 9.5, w - 8, 13); }
    text(o, rtl ? x + w - 16 : x + 16, oy, sel ? '#fff' : '#ddd6f2', 9, rtl ? 'right' : 'left', 500, true);
    if (sel) { ctx.fillStyle = '#ffd35c'; ctx.beginPath(); if (rtl) { ctx.moveTo(x + w - 8, oy - 7); ctx.lineTo(x + w - 12, oy - 4); ctx.lineTo(x + w - 8, oy - 1); } else { ctx.moveTo(x + 8, oy - 7); ctx.lineTo(x + 12, oy - 4); ctx.lineTo(x + 8, oy - 1); } ctx.fill(); } oy += RH; });
}
function updMenu() {
  const m = G.menu; if (!m) return;
  if (hit('up')) { m.i = (m.i + m.opts.length - 1) % m.opts.length; Audio_.sfx('move'); }
  if (hit('down')) { m.i = (m.i + 1) % m.opts.length; Audio_.sfx('move'); }
  if (hit('ok')) { Audio_.sfx('ok'); G.menu = null; m.res(m.i); }
  else if (m.cancel != null && hit('back')) { Audio_.sfx('move'); G.menu = null; m.res(m.cancel); }
}

// ---------- world update/draw ----------
// safety net: if a cutscene left someone inside a wall or prop, move them to the nearest free spot
function unstick(e) { for (let r = 2; r < 64; r += 2) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, nx = e.x + Math.cos(a) * r, ny = e.y + Math.sin(a) * r; if (boxFree(e, nx, ny)) { e.x = nx; e.y = ny; return; } } }
function updWorld() {
  const m = G.map, p = G.player;
  for (const e of m.npcs) { if (e.emoteT > 0) e.emoteT--; if (e.update) e.update(e); }
  if (p.emoteT > 0) p.emoteT--;
  if (!G.lock && !G.dlg && !G.menu && !boxFree(p, p.x, p.y)) unstick(p);
  if (!G.lock && !G.dlg && !G.menu) {
    let dx = (K.right ? 1 : 0) - (K.left ? 1 : 0), dy = (K.down ? 1 : 0) - (K.up ? 1 : 0);
    const sp = K.back ? 2.1 : 1.35;
    p.moving = !!(dx || dy);
    if (p.moving) {
      if (dx && dy) { dx *= .72; dy *= .72; }
      if (Math.abs(dx) > Math.abs(dy) || (dx && !dy)) p.dir = dx > 0 ? 'r' : 'l'; else if (dy) p.dir = dy > 0 ? 'd' : 'u';
      const nx = p.x + dx * sp, ny = p.y + dy * sp;
      if (boxFree(p, nx, p.y)) p.x = nx; else if (!dy) { // slide around corners
        if (boxFree(p, nx, p.y - 2)) p.y -= 1; else if (boxFree(p, nx, p.y + 2)) p.y += 1; }
      if (boxFree(p, p.x, ny)) p.y = ny; else if (!dx) { if (boxFree(p, p.x - 2, ny)) p.x -= 1; else if (boxFree(p, p.x + 2, ny)) p.x += 1; }
      p.anim++; if (p.anim % 16 === 1) Audio_.sfx(G.map.soft ? 'stepSoft' : 'step');
    }
    // exits & triggers
    for (const ex of m.exits) if (p.x >= ex.x && p.x < ex.x + ex.w && p.y >= ex.y && p.y < ex.y + ex.h) {
      if (ex.cond && !ex.cond()) { if (ex.deny) { runScript(ex.deny); } break; }
      if (ex.to) { Audio_.sfx('door'); goMap(ex.to, ex.tx, ex.ty, ex.dir); } else if (ex.run) runScript(ex.run);
      break;
    }
    for (const tr of m.triggers) if (!tr.done && (!tr.cond || tr.cond()) && p.x >= tr.x && p.x < tr.x + tr.w && p.y >= tr.y && p.y < tr.y + tr.h) { if (tr.once !== false) tr.done = 1; runScript(tr.run); break; }
    // interact
    if (hit('ok')) {
      const fx = p.x + (p.dir === 'r' ? 12 : p.dir === 'l' ? -12 : 0), fy = p.y - 3 + (p.dir === 'd' ? 12 : p.dir === 'u' ? -12 : 0);
      let best = null, bd = 16;
      for (const e of m.npcs) { if (e.hidden || !e.talk) continue; const d = Math.hypot(e.x - fx, (e.y - 3) - fy); if (d < bd) { bd = d; best = e; } }
      if (best) { if (best.kind === 'char' && !best.noTurn) face(best, p); const b = best; runScript(() => b.talk(b)); }
      else for (const s of (m.signs || [])) if (fx >= s.x && fx < s.x + s.w && fy >= s.y && fy < s.y + s.h) { runScript(s.run); break; }
    }
  }
  // party followers trail (EarthBound-style)
  if (G.lastP && (G.lastP.x !== p.x || G.lastP.y !== p.y)) { G.trail.unshift({ x: p.x, y: p.y, dir: p.dir }); if (G.trail.length > 80) G.trail.pop(); }
  G.lastP = { x: p.x, y: p.y };
  G.party.forEach((f, i) => { const s = G.trail[Math.min(G.trail.length - 1, (i + 1) * 14)]; if (s) { const mv = f.x !== s.x || f.y !== s.y; f.x = s.x; f.y = s.y; f.dir = s.dir; f.moving = mv; if (mv) f.anim++; } else f.moving = false; });
  // camera
  const tx = Math.max(0, Math.min(m.w * TS - W, p.x - W / 2)), ty = Math.max(0, Math.min(m.h * TS - H, p.y - H / 2 - 8));
  G.cam.x += (tx - G.cam.x) * .2; G.cam.y += (ty - G.cam.y) * .2;
  if (m.w * TS < W) G.cam.x = (m.w * TS - W) / 2; if (m.h * TS < H) G.cam.y = (m.h * TS - H) / 2;
}
function drawWorld() {
  const m = G.map; const ox = Math.round(G.cam.x + (G.shake ? (Math.random() - .5) * G.shake : 0)), oy = Math.round(G.cam.y);
  ctx.fillStyle = m.bgCol || '#20192b'; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(ox / TS)), y0 = Math.max(0, Math.floor(oy / TS));
  const wf = Math.floor(G.t / 24) % 3;
  for (let y = y0; y < Math.min(m.h, y0 + 13); y++) for (let x = x0; x < Math.min(m.w, x0 + 22); x++) {
    let t = m.g[y][x]; if (!t) continue; if (t === 'water' || t === 'shore') t += wf;
    ctx.drawImage(TILES[t], x * TS - ox, y * TS - oy);
  }
  // flat props first, then y-sorted
  const list = [];
  for (const p of m.props) { if (p.x - ox > W || p.x + p.w - ox < 0 || p.y - oy > H || p.y + p.h - oy < 0) continue; if (p.flat) ctx.drawImage(p.img, p.x - ox, p.y - oy); else list.push({ y: p.sortY, p }); }
  for (const e of m.npcs) list.push({ y: e.y, e });
  for (const e of G.party) list.push({ y: e.y - .1, e });
  list.push({ y: G.player.y, e: G.player });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) { if (it.p) { const img = it.p.anim ? it.p.anim[Math.floor(G.t / 20) % it.p.anim.length] : it.p.img; ctx.drawImage(img, Math.round(it.p.x - ox), Math.round(it.p.y - oy)); } else drawEnt(it.e, ox, oy); }
  if (m.tint) { ctx.fillStyle = m.tint; ctx.fillRect(0, 0, W, H); }
  if (m.overlay) m.overlay(ox, oy);
}
function drawBattle() {
  const b = G.battle; b.t++;
  drawBattleBG(b.bg, b.t);
  ctx.fillStyle = 'rgba(10,6,20,.25)'; ctx.fillRect(0, 0, W, H);
  // foe
  const f = b.foe; if (f && !b.hideFoe) {
    const bob = Math.sin(b.t / 12) * 2, shx = b.foeShake > 0 ? (Math.random() - .5) * 6 : 0; if (b.foeShake > 0) b.foeShake--;
    const sc = f.scale || 3; const cx = (f.x || 160) + shx, cy = (f.y || 112) + bob;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(cx, (f.y || 112) + 2, 10 * sc, 3 * sc, 0, 0, 7); ctx.fill();
    if (f.sheet) ctx.drawImage(f.sheet, (Math.floor(b.t / 18) % 2 ? 1 : 2) * 16 * (f.walk ? 1 : 0), 0, 16, 24, cx - 8 * sc, cy - 23 * sc, 16 * sc, 24 * sc);
    else if (f.img) { const im = Array.isArray(f.img) ? f.img[Math.floor(b.t / 16) % f.img.length] : f.img; ctx.drawImage(im, cx - im.width * sc / 2, cy - im.height * sc, im.width * sc, im.height * sc); }
    if (f.name && !b.rule) { ctx.font = FONT(8, 700); const nw = ctx.measureText(T(f.name)).width + 14; box(160 - nw / 2, 4, nw, 15, '#2a1d4a'); text(f.name, 160, 15, '#ffd35c', 8, 'center', 700); }
  }
  if (b.hud) b.hud(ctx, b.t);
  if (b.rule) { // the rules of this mini-game stay on screen the whole time
    const r = T(b.rule); let fs = 7.5, lines, px, lh, h; FLOOR = false;
    for (; fs >= 5; fs -= .5) { ctx.font = FONT(fs, 600); px = parseFloat(/([\d.]+)px/.exec(ctx.font)[1]); lines = wrapLines(r, 306); lh = px * (RTL() ? 1.05 : 1.12); h = 2 + px * .95 + (lines.length - 1) * lh + px * (RTL() ? .4 : .3) + 1; if (lines.length <= 2 && h <= 22) break; }
    h = Math.max(h, 14);
    ctx.fillStyle = 'rgba(14,10,30,.9)'; ctx.fillRect(0, 0, W, h); ctx.fillStyle = '#ffd35c'; ctx.fillRect(0, h, W, 1);
    lines.forEach((ln, i) => text(ln, RTL() ? W - 7 : 7, 2 + px * .95 + i * lh, '#ffe9a0', fs, RTL() ? 'right' : 'left', 600, true)); FLOOR = true;
  }
}
function wrapLines(s, maxW) { const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function drawHUD() {
  if (G.scene === 'world' && G.map && !G.noHearts) drawHearts(W - 4, 5, true);
  if (G.scene === 'battle' && G.battle) { const rtl = RTL(); drawHearts(rtl ? 8 : W - 8, 111, !rtl); }
  if (G.banner && G.banner.t > 0) {
    const b = G.banner; b.t--; const a = Math.min(1, b.t / 20, (170 - b.t) / 20 + .01);
    ctx.globalAlpha = Math.max(0, a); ctx.font = FONT(12, 700); const w = ctx.measureText(T(b.s)).width + 30;
    box(160 - w / 2, 18, w, 24, '#2d6fb7'); text(b.s, 160, 34, '#fff', 12, 'center', 700); ctx.globalAlpha = 1;
  }
  if (G.toastT > 0 && G.scene !== 'battle') { G.toastT--; ctx.font = FONT(8); const w = ctx.measureText(T(G.toastS)).width + 16; box(W - w - 6, 22, w, 16); text(G.toastS, W - w + 2, 33, '#ffd35c'); }
  if (G.scene === 'world' && !G.lock && G.objective) { ctx.font = FONT(8); const w = ctx.measureText(T(G.objective)).width + 14; ctx.fillStyle = 'rgba(20,16,40,.8)'; roundRect(4, 4, w, 15, 3); ctx.fill(); text(G.objective, 11, 14.5, '#ffe9a0', 8); }
}

// ---------- main loop ----------
let last = 0, acc = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!last) last = ts; acc += Math.min(100, ts - last); last = ts;
  while (acc >= 16.67) { acc -= 16.67; step(); }
  render();
}
function step() {
  if (G.pause) { updPause(); clearKP(); return; }
  if (hit('pause')) { if (G.scene === 'world' || G.scene === 'battle') { openPause(); clearKP(); return; } }
  if (G.scene === 'world' && G.map && !G.lock && G.mapName !== 'eid') G.safePos = { map: G.mapName, x: G.player.x, y: G.player.y, dir: G.player.dir };
  G.t++;
  G.fade += (G.fadeTarget - G.fade) * .18; if (Math.abs(G.fade - G.fadeTarget) < .01) G.fade = G.fadeTarget;
  if (G.shake > 0) G.shake *= .9; if (G.shake < .3) G.shake = 0;
  updCard(); if (G.menu) updMenu(); else if (G.dlg) updDialog();
  if (G.scene === 'world' && G.map) updWorld();
  if (G.onUpdate) G.onUpdate();
  if (SCENES[G.scene] && SCENES[G.scene].upd) SCENES[G.scene].upd();
  clearKP();
}
const SCENES = {};
function render() {
  ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false;
  const covered = G.fade >= .995; // nothing to see under a full cover: skip the heavy drawing
  if (covered) { }
  else if (G.scene === 'world' && G.map) drawWorld();
  else if (G.scene === 'battle' && G.battle) drawBattle();
  else if (SCENES[G.scene]) SCENES[G.scene].draw();
  if (G.custom) G.custom();
  if (!covered || G.scene === 'title' || G.scene === 'report' || G.scene === 'end') { drawHUD(); drawDialog(); drawMenu(); } else { drawDialog(); drawMenu(); }
  if (G.flash) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
  if (G.fade > 0) drawWipe(G.fade);
  if (G.card) drawCard();
  if (G.pause) drawPause();
}
// ---------- transitions: a sweep of zellige diamonds instead of a flat black fade ----------
function diamondPath(f, cell = 20) {
  ctx.beginPath();
  for (let y = 0; y <= H + cell; y += cell) for (let x = 0; x <= W + cell; x += cell) {
    const d = (x / W + y / H) / 2, k = Math.max(0, Math.min(1, f * 2 - d)); if (!k) continue;
    const r = k * (cell + .6); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
  }
}
let ZEL = null;
function drawWipe(f) {
  if (!ZEL) { const [c, x] = cv(W, H); x.fillStyle = '#160f2c'; x.fillRect(0, 0, W, H); drawZellige(0, 0, W, H, .16, undefined, x); ZEL = c; }
  if (f >= .995) { ctx.drawImage(ZEL, 0, 0); if (G.prog || G.scene === 'world') drawTrail(); return; }
  ctx.fillStyle = '#160f2c'; diamondPath(f); ctx.fill();
}
// eight-pointed stars, like the tiles in a Casbah courtyard
function drawZellige(x0, y0, w, h, a = 1, cols = ['#ffd35c', '#2d6fb7', '#3fa66b'], g = null) {
  const ctx2 = g || ctx;
  ctx2.save(); ctx2.globalAlpha *= a; ctx2.beginPath(); ctx2.rect(x0, y0, w, h); ctx2.clip();
  for (let y = y0 - 8, j = 0; y < y0 + h + 16; y += 16, j++) for (let x = x0 - 8 + (j % 2) * 8, i = 0; x < x0 + w + 16; x += 16, i++) {
    ctx2.fillStyle = cols[(i + j) % cols.length]; ctx2.fillRect(x - 3, y - 3, 6, 6);
    ctx2.beginPath(); ctx2.moveTo(x, y - 5); ctx2.lineTo(x + 5, y); ctx2.lineTo(x, y + 5); ctx2.lineTo(x - 5, y); ctx2.closePath(); ctx2.fill();
    ctx2.fillStyle = '#160f2c'; ctx2.fillRect(x - 1, y - 1, 2, 2);
  }
  ctx2.restore();
}
// ---------- chapter cards ----------
function chapterCard(label, title) { // non-blocking: the scene keeps going underneath
  G.card = { label, title, t: 0, d: 200 }; Audio_.sfx('swoosh'); return Promise.resolve();
}
function updCard() { const c = G.card; if (!c) return; c.t++; if (c.t >= c.d) G.card = null; }
function drawCard() { // the new chapter's name floats over the scene for a moment
  const c = G.card, k = Math.min(1, c.t / 20, (c.d - c.t) / 25); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  const g = ctx.createLinearGradient(0, 24, 0, 74); g.addColorStop(0, 'rgba(14,10,30,0)'); g.addColorStop(.3, 'rgba(14,10,30,.72)'); g.addColorStop(.7, 'rgba(14,10,30,.72)'); g.addColorStop(1, 'rgba(14,10,30,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 24, W, 50);
  const slide = (1 - k) * 14;
  text(c.label, 160, 40 - slide * .3, '#ffd35c', 8, 'center', 700);
  ctx.fillStyle = '#ffd35c'; const lw = 34 * k; ctx.fillRect(160 - lw - 34, 37, lw, 1); ctx.fillRect(194, 37, lw, 1);
  text(c.title, 160, 62 + slide * .3, '#fff', 18, 'center', 700);
  ctx.restore();
}

// ---------- pause menu (Esc / P): freezes the game wherever you are ----------
function pauseOpts() { return ['Resume', 'Save game', Audio_.on ? 'Sound: on' : 'Sound: off', 'Save and quit to title']; }
function openPause() { G.pause = { i: 0, msg: '', t: 0 }; Audio_.sfx('move'); }
function updPause() {
  const P_ = G.pause, o = pauseOpts(); P_.t++;
  if (hit('up')) { P_.i = (P_.i + o.length - 1) % o.length; Audio_.sfx('move'); }
  if (hit('down')) { P_.i = (P_.i + 1) % o.length; Audio_.sfx('move'); }
  if (hit('pause') || hit('back')) { G.pause = null; Audio_.sfx('move'); return; }
  if (hit('ok')) {
    Audio_.sfx('select');
    if (P_.i === 0) G.pause = null;
    else if (P_.i === 1) { window.saveNow && saveNow(); P_.msg = 'Game saved!'; P_.mt = 90; }
    else if (P_.i === 2) Audio_.toggle();
    else { window.saveNow && saveNow(); G.pause = null; window.quitToTitle && quitToTitle(); }
  }
  if (P_ && P_.mt > 0) P_.mt--;
}
function drawPause() {
  const P_ = G.pause, o = pauseOpts(), rtl = RTL();
  ctx.fillStyle = 'rgba(10,6,24,.72)'; ctx.fillRect(0, 0, W, H);
  ctx.font = FONT(9, 700); const w = Math.max(150, ...o.map(x => ctx.measureText(T(x)).width + 40)), h = 34 + o.length * 15, x = 160 - w / 2, y = 90 - h / 2;
  box(x, y, w, h, '#171230'); drawZellige(x + 2, y + 2, w - 4, 8, .8); 
  text('Paused', 160, y + 24, '#ffd35c', 12, 'center', 700);
  o.forEach((t, i) => { const yy = y + 42 + i * 15; if (i === P_.i) { ctx.fillStyle = '#2d6fb7'; ctx.fillRect(x + 8, yy - 10, w - 16, 14); text(rtl ? '◀' : '▶', rtl ? x + w - 16 : x + 16, yy, '#ffd35c', 8, 'center', 700, true); }
    text(t, 160, yy, i === P_.i ? '#fff' : '#cfc6e8', 9, 'center', 700); });
  if (P_.mt > 0) text(P_.msg, 160, y + h + 14, '#7cd17c', 8, 'center', 700);
  text('Esc: resume', 160, H - 8, '#8f86b8', 6.5, 'center');
}
// ---------- the trail: between chapters, Bouzid moves along a track that shows how far the story has come ----------
const CH_MAP = { home: 0, souk: 1, port: 2, beach: 3, roof: 4, eid: 5 };
const progX = st => 36 + st * 49.6;
async function progressCut(stage) {
  const from = G.flags.progStage ?? Math.max(0, stage - 1);
  G.prog = { from, to: stage, t: 0 }; G.flags.progStage = stage;
  Audio_.sfx('swoosh');
  const t0 = performance.now(); await new Promise(r => { const f = () => { if (!G.prog) return r(); if (!G.pause) G.prog.t = (performance.now() - t0) / 16.67; if (G.prog.t > 150) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  G.prog = null;
}
function drawTrail() {
  const pr = G.prog, kk = pr ? Math.min(1, Math.max(0, (pr.t - 25) / 80)) : 0, ease = kk * kk * (3 - 2 * kk), cur = pr ? pr.from + (pr.to - pr.from) * ease : (G.flags.progStage ?? 0);
  const moving = pr && pr.t > 25 && pr.t < 105 && pr.to !== pr.from, y = 112;
  // track
  ctx.fillStyle = OL; ctx.fillRect(progX(0) - 2, y - 2, progX(5) - progX(0) + 4, 6); ctx.fillStyle = '#3a2f55'; ctx.fillRect(progX(0), y, progX(5) - progX(0), 2);
  ctx.fillStyle = '#ffd35c'; ctx.fillRect(progX(0), y, progX(cur) - progX(0), 2);
  for (let i = 0; i <= 5; i++) { const x = progX(i), done = i <= cur + .01; ctx.fillStyle = OL; ctx.fillRect(x - 5, y - 4, 10, 10); ctx.fillStyle = done ? '#ffd35c' : '#3a2f55'; ctx.fillRect(x - 4, y - 3, 8, 8);
    text(i < 4 ? String(i + 1) : i === 4 ? '★' : '♥', x, y + 18, done ? '#ffe9a0' : '#6a5a90', 7, 'center', 700, true); }
  // Bouzid, with Yanis on his heels
  const sx = progX(cur), hop = moving ? -Math.abs(Math.sin(G.t / 4)) * 4 : 0, f = moving ? Math.floor(G.t / 5) % 2 : 0;
  ctx.drawImage(SPR.sheep[f], sx - 16, y - 28 + hop, 32, 24);
  if (cur > .05 || moving) { const run = [1, 0, 2, 0][Math.floor(G.t / 6) % 4]; ctx.drawImage(SPR.yanis, (moving ? run : 0) * 16, 3 * 24, 16, 24, sx - 34, y - 26, 16, 24); }
}

// If the graphics driver resets, every canvas is wiped: save where we are, reload, and pick up from the save.
cvs.addEventListener('contextlost', e => { try { if (G.scene === 'world' || G.scene === 'battle') { window.saveNow && saveNow(); sessionStorage.setItem('houma_resume', '1'); } } catch (_) { } });
cvs.addEventListener('contextrestored', () => location.reload());

// On-screen menu button: some pages (and embedded viewers) swallow the Esc key.
{ const b = document.getElementById('pauseBtn'); if (b) { b.addEventListener('click', () => { if (!G.pause && (G.scene === 'world' || G.scene === 'battle')) openPause(); else if (G.pause) G.pause = null; cvs.focus(); });
  let shown = null; setInterval(() => { const v = G.scene === 'world' || G.scene === 'battle'; if (v !== shown) { shown = v; b.style.display = v ? 'flex' : 'none'; } b.textContent = '❚❚ ' + T('Menu'); }, 250); } }
