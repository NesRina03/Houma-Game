// ===== main.js : title, chapters, saving, the final report =====
'use strict';
const SAVE_KEY = 'houma_save_v1';
function saveGame(cp) {
  if (cp !== 'done') takeSnap(cp);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ cp, flags: G.flags, L: G.L, money: G.money, items: G.items, start: G.startTime, penHist: G.penHist || [], hearts: G.hearts })); } catch (e) { }
}
// Save exactly where you are (from the pause menu); Continue puts you back on that spot.
function saveNow() {
  const sv = loadSave() || {}; const cp = (G.cpSnap && G.cpSnap.cp) || sv.cp || 'ch1';
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ cp, flags: G.flags, L: G.L, money: G.money, items: G.items, start: G.startTime, penHist: G.penHist || [], hearts: G.hearts, snap: G.cpSnap, pos: G.safePos || null, party: G.party.map(f => f.name), objective: G.objective })); } catch (e) { }
}
function quitToTitle() {
  G.battle = null; G.menu = null; G.dlg = null; G.card = null; G.custom = null; G.prog = null; G.lock = 0; G.party = []; G.map = null; G.objective = ''; G.fade = 0; G.fadeTarget = 0;
  G.scene = 'title'; G.titleBusy = 0; Audio_.ambient(null); Audio_.play('title');
}
window.saveNow = saveNow; window.quitToTitle = quitToTitle;
async function resumeSave(sv) {
  Object.assign(G, { flags: sv.flags || {}, L: sv.L || {}, money: sv.money || 0, items: sv.items || [], penHist: sv.penHist || [], startTime: sv.start || Date.now(), hearts: sv.hearts ?? MAXH });
  if (!sv.pos) return startFrom(sv.cp);
  G.cpSnap = sv.snap || null; G.hearts = sv.hearts ?? MAXH; G.objective = sv.objective || '';
  G.player = Ent({ sheet: SPR.yanis, name: 'Yanis', w: 10 }); G.scene = 'world'; G.fade = 1; G.fadeTarget = 1;
  G.party = (sv.party || []).filter(n => n === 'Leyla').map(() => leylaFollower());
  G.lock++; await goMap(sv.pos.map, 0, 0, sv.pos.dir, true); G.player.x = sv.pos.x; G.player.y = sv.pos.y; G.party.forEach(f => { f.x = sv.pos.x; f.y = sv.pos.y - 1; }); snapCam(); G.lock--;
  await fadeTo(0);
}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
window.onMapLoaded = (name) => { const cp = { souk: 'ch2', port: 'ch3', beach: 'ch4' }[name]; if (cp && !G.flags['cp_' + cp]) { G.flags['cp_' + cp] = 1; saveGame(cp); } };
{ const orig = goMap; goMap = async function (n, ...a) { const r = orig(n, ...a); setTimeout(() => window.onMapLoaded(n), 50); return r; }; }

function takeSnap(cp) { G.cpSnap = { cp, flags: JSON.stringify(G.flags), L: JSON.stringify(G.L), money: G.money, items: G.items.slice(), penHist: (G.penHist || []).slice() }; }
async function restartChapter() {
  const s = G.cpSnap || { cp: 'ch1' };
  G.battle = null; G.menu = null; G.dlg = null; G.card = null; G.custom = null; G.party = []; G.scene = 'world'; G.fade = 1; G.fadeTarget = 1; await wait(300);
  G.lock = 0; Audio_.ambient(null);
  // the 5 hearts last the whole game: running out sends you back to the very beginning
  resetGame(); takeSnap('ch1'); await STORY.intro();
}
window.restartChapter = restartChapter;
function resetGame() { G.hearts = MAXH; G.flags = {}; G.L = {}; G.money = 0; G.items = []; G.party = []; G.penHist = []; G.objective = ''; G.seenTitle = {}; G.startTime = Date.now(); }
const leylaFollower = () => Ent({ sheet: SPR.leyla, solid: false, name: 'Leyla' });
async function jumpTo(cp) {
  G.player = Ent({ sheet: SPR.yanis, name: 'Yanis', w: 10 }); G.scene = 'world';
  const F = G.flags;
  const base1 = () => Object.assign(F, { toldBouzid: 1, bouzidGone: 1, stagDone: 1 });
  const base2 = () => { base1(); Object.assign(F, { focalDone: 1, rope: F.rope || 'tahar', info: 1, ultDone: 1, nassimHappy: F.nassimHappy ?? 1, soukDone: 1 }); };
  const base3 = () => { base2(); Object.assign(F, { portIntro: 1, cafeDone: 1, cafeAlly: F.cafeAlly ?? 1 }); };
  const base4 = () => { base3(); Object.assign(F, { beachIntro: 1, penDone: 1, fishDone: 1, fishOK: F.fishOK ?? 1, ch4done: 1 }); };
  G.fade = 1; G.fadeTarget = 1;
  if (cp === 'ch1') { takeSnap('ch1'); await STORY.intro(); return; }
  if (cp === 'ch2') { base1(); takeSnap('ch2'); if (!G.money) G.money = 120; G.lock++; await goMap('souk', 1, 12, 'r', true); G.lock--; await fadeTo(0); return; }
  if (cp === 'ch3') { base2(); takeSnap('ch3'); if (!G.money) G.money = 20; G.party = [leylaFollower()]; G.lock++; await goMap('port', 1, 10, 'r', true); G.lock--; await fadeTo(0); return; }
  if (cp === 'ch4') { base3(); takeSnap('ch4'); if (!G.money) G.money = 30; G.party = [leylaFollower()]; G.lock++; await goMap('beach', 3, 9, 'r', true); G.lock--; await fadeTo(0); return; }
  if (cp === 'finale') { base4(); await FINALE.start(); return; }
}
// soukDone flag derives from rope + info
G.onUpdate = () => { if (G.flags.rope && G.flags.info) G.flags.soukDone = 1; };

// ---------- title screen ----------
let TITLE_BG = null;
function buildTitleBG() { // the static part of the title scene: dusk over the bay, the Casbah on its hill
  const [c, x0] = cv(W, H); const [c2, x2] = cv(W, H); let x = x0;
  const g = x.createLinearGradient(0, 0, 0, 104); g.addColorStop(0, '#1d1440'); g.addColorStop(.45, '#5a2a6e'); g.addColorStop(.75, '#c8506a'); g.addColorStop(1, '#ffb070');
  x.fillStyle = g; x.fillRect(0, 0, W, 104);
  srand(11); x.fillStyle = '#fff7d6'; for (let i = 0; i < 40; i++) x.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 46), 1, 1);
  // far hills across the bay
  x.fillStyle = '#7a3a6a'; for (let i = 0; i < W; i++) { const h = 6 + Math.sin(i / 23) * 3 + Math.sin(i / 7) * 1.5; x.fillRect(i, 104 - h, 1, h); }
  // sea
  for (let y = 104; y < H; y++) { const k = (y - 104) / (H - 104); x.fillStyle = k < .15 ? '#3a4f9a' : k < .45 ? '#2b3f86' : '#1f2f6e'; x.fillRect(0, y, W, 1); }
  // the Casbah: white houses tumbling down the hill (drawn on the front layer)
  x = x2;
  srand(3); const hill = i => 82 + Math.pow(i / 165, 1.5) * 52;
  for (let row = 0; row < 6; row++) for (let i = -10; i < 170; i += 13 + Math.floor(rnd() * 8)) {
    const top = hill(i) + row * 11 - 4 + rnd() * 5; if (top > 150) continue; const w = 12 + Math.floor(rnd() * 10), h = 12 + Math.floor(rnd() * 6);
    const col = ['#f4efe2', '#e9e2d2', '#f7f3ea', '#e3d9c6'][Math.floor(rnd() * 4)];
    x.fillStyle = OL; x.fillRect(i - 1, top - 1, w + 2, h + 2); x.fillStyle = col; x.fillRect(i, top, w, h);
    x.fillStyle = '#cfc4ae'; x.fillRect(i + w - 3, top, 3, h); x.fillStyle = '#ffffff'; x.fillRect(i, top, w, 1);
    for (let k = 0; k < 2; k++) if (rnd() < .7) { x.fillStyle = rnd() < .2 ? '#ffd35c' : '#2d6fb7'; x.fillRect(i + 3 + k * 6, top + 4, 3, 4); }
    if (rnd() < .2) { x.fillStyle = '#3fa66b'; x.fillRect(i + 2, top - 3, 5, 3); }
  }
  // a minaret
  x.fillStyle = OL; x.fillRect(95, 80, 14, 44); x.fillStyle = '#f7f3ea'; x.fillRect(96, 81, 12, 43); x.fillStyle = '#cfc4ae'; x.fillRect(105, 81, 3, 43);
  x.fillStyle = '#3fa66b'; x.fillRect(94, 78, 16, 4); x.fillRect(98, 72, 8, 6); x.fillStyle = '#ffd35c'; x.fillRect(101, 67, 2, 5);
  x.fillStyle = '#2d6fb7'; x.fillRect(100, 88, 4, 6); x.fillRect(100, 102, 4, 6);
  // foreground rooftop with parapet
  x.fillStyle = '#c86a3c'; x.fillRect(0, 152, W, 28); x.fillStyle = '#a5532c'; for (let i = 0; i < W; i += 16) x.fillRect(i, 152, 1, 28);
  x.fillStyle = OL; x.fillRect(0, 150, W, 3); x.fillStyle = '#f4efe2'; x.fillRect(0, 146, W, 5); x.fillStyle = '#cfc4ae'; x.fillRect(0, 150, W, 1);
  for (let i = 4; i < W; i += 20) { x.fillStyle = OL; x.fillRect(i - 1, 139, 8, 8); x.fillStyle = '#f4efe2'; x.fillRect(i, 140, 6, 7); }
  // clothesline between two poles
  x.fillStyle = OL; x.fillRect(176, 112, 2, 36); x.fillRect(300, 112, 2, 36); x.fillStyle = '#d8d0c0'; for (let i = 178; i < 300; i++) x.fillRect(i, 113 + Math.round(Math.sin((i - 178) / 122 * Math.PI) * 4), 1, 1);
  [[186, '#ff8c9a'], [204, '#5ab0e8'], [226, '#ffd35c'], [250, '#3fa66b'], [272, '#f4efe2']].forEach(([px, cl]) => { const y = 114 + Math.round(Math.sin((px - 178) / 122 * Math.PI) * 4); x.fillStyle = OL; x.fillRect(px - 1, y, 14, 14); x.fillStyle = cl; x.fillRect(px, y, 12, 12); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(px + 8, y, 4, 12); });
  if (P.dish) x.drawImage(P.dish, 150, 120);
  return [c, c2];
}
SCENES.title = {
  draw() {
    if (!TITLE_BG) TITLE_BG = buildTitleBG();
    ctx.drawImage(TITLE_BG[0], 0, 0);
    // the setting sun and its reflection
    const sy = 96; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 104); ctx.clip();
    for (let r = 26; r > 0; r -= 2) { ctx.fillStyle = r > 20 ? '#ff8c5a' : r > 12 ? '#ffb070' : '#ffe0a0'; ctx.beginPath(); ctx.arc(244, sy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c8506a'; for (let i = 0; i < 4; i++) ctx.fillRect(214, sy - 2 + i * 4 - (G.t / 8 % 4), 60, 1);
    ctx.restore();
    for (let y = 106; y < 146; y += 3) { const w = 30 - (y - 106) * .4 + Math.sin(G.t / 10 + y) * 4; ctx.fillStyle = y % 2 ? '#ffb070' : '#ff8c5a'; ctx.fillRect(244 - w / 2 + Math.sin(G.t / 14 + y / 3) * 3, y, w, 1); }
    ctx.fillStyle = 'rgba(191,243,255,.5)'; for (let i = 0; i < 14; i++) { const yy = 110 + (i * 37) % 36, xx = (i * 71 + G.t * (.2 + (i % 3) * .1)) % (W + 20) - 10; ctx.fillRect(xx, yy, 5, 1); }
    // a little boat crossing the bay
    if (P.boat) ctx.drawImage(P.boat, ((G.t * .15) % (W + 80)) - 60, 112, 27, 11);
    ctx.drawImage(TITLE_BG[1], 0, 0);
    // gulls
    ctx.fillStyle = '#fff7d6'; for (let i = 0; i < 3; i++) { const gx = (G.t * (.4 + i * .1) + i * 120) % (W + 40) - 20, gy = 22 + i * 12 + Math.sin(G.t / 20 + i) * 3, f = Math.floor(G.t / 8 + i) % 2; ctx.fillRect(gx - 3, gy - f, 3, 1); ctx.fillRect(gx + 1, gy - f, 3, 1); ctx.fillRect(gx, gy, 1, 1); }
    // logo
    const bob = Math.sin(G.t / 18) * 2, lx = 160, ly = 42 + bob;
    ctx.font = '700 40px "Pixelify Sans", monospace'; ctx.textAlign = 'center'; ctx.direction = 'ltr';
    for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 4; dy++) if (Math.abs(dx) + Math.abs(dy) >= 3) { ctx.fillStyle = OL; ctx.fillText('HOUMA', lx + dx, ly + dy); }
    ctx.fillStyle = '#ff8c2a'; ctx.fillText('HOUMA', lx, ly + 2); ctx.fillStyle = '#ffd35c'; ctx.fillText('HOUMA', lx, ly);
    ctx.save(); ctx.beginPath(); ctx.rect(0, ly - 30, W, 13); ctx.clip(); ctx.fillStyle = '#fff3c4'; ctx.fillText('HOUMA', lx, ly); ctx.restore();
    // ribbon with the subtitle
    ctx.font = FONT(9, 700); const sub = T("Bouzid's Great Escape"); const rw = Math.max(120, ctx.measureText(sub).width + 26), rx = lx - rw / 2, ry = ly + 8;
    ctx.fillStyle = '#173d6b'; ctx.fillRect(rx - 10, ry + 4, 14, 13); ctx.fillRect(rx + rw - 4, ry + 4, 14, 13);
    ctx.fillStyle = OL; ctx.fillRect(rx - 1, ry - 1, rw + 2, 16); ctx.fillStyle = '#2d6fb7'; ctx.fillRect(rx, ry, rw, 14); ctx.fillStyle = '#5ab0e8'; ctx.fillRect(rx, ry, rw, 2);
    text(sub, lx, ry + 10.5, '#fff', 9, 'center', 700, true);
    // the chase along the rooftop
    const run = [1, 0, 2, 0], fr = run[Math.floor(G.t / 6) % 4], cx = (G.t * .9) % (W + 160) - 60;
    ctx.drawImage(SPR.sheep[Math.floor(G.t / 5) % 2], cx, 126 + (Math.floor(G.t / 5) % 2 ? -3 : 0), 40, 30);
    ctx.drawImage(SPR.yanis, fr * 16, 3 * 24, 16, 24, cx - 44, 118, 24, 36);
    ctx.drawImage(SPR.leyla, run[(Math.floor(G.t / 6) + 2) % 4] * 16, 3 * 24, 16, 24, cx - 72, 118, 24, 36);
    if (!G.menu && Math.floor(G.t / 30) % 2) { ctx.font = FONT(8, 700); const pw = ctx.measureText(T('Press Z / Enter')).width + 20; box(lx - pw / 2, 98, pw, 15, 'rgba(20,14,40,.85)'); text('Press Z / Enter', lx, 108.5, '#ffe9a0', 8, 'center', 700); }
    ctx.fillStyle = 'rgba(20,14,40,.75)'; ctx.fillRect(0, H - 11, W, 11);
    text('Arrows: move   Z: talk / ok   X: back / run   Esc: menu', 160, H - 3, '#cfc6e8', 6, 'center');
  },
  upd() { if (!G.menu && !G.titleBusy && (hit('ok'))) titleMenu(); }
};
async function titleMenu() {
  G.titleBusy = 1; Audio_.unlock(); Audio_.play('title');
  const sv = loadSave(); const done = sv && sv.cp === 'done', mid = sv && sv.cp && !done;
  const opts = []; if (mid) opts.push('Continue'); opts.push(done ? 'Replay' : 'Start'); opts.push('Options', 'Language', 'Exit');
  const i = await choose(opts, { cancel: -1, center: true });
  const o = opts[i];
  if (i < 0) { G.titleBusy = 0; return; }
  if (o === 'Start' || o === 'Replay') { resetGame(); await startFrom('ch1'); }
  else if (o === 'Continue') { resetGame(); await resumeSave(sv); }
  else if (o === 'Language') {
    const l = await choose(['English', 'Français', 'العربية'], { cancel: -1, def: ['en', 'fr', 'ar'].indexOf(LANG), center: true });
    if (l >= 0) setLang(['en', 'fr', 'ar'][l]);
  }
  else if (o === 'Options') {
    while (true) {
      const oo = [Audio_.on ? 'Sound: on' : 'Sound: off', 'Chapters']; if (done) oo.push('See my last report'); oo.push('Back');
      const j = await choose(oo, { cancel: oo.length - 1, center: true, title: 'Options' }); const q = oo[j];
      if (q.startsWith('Sound')) { Audio_.toggle(); continue; }
      if (q === 'Chapters') {
        const c = await choose(['1. The Empty Pen', '2. The Souk', '3. The Café War', '4. Les Sablettes', 'Finale: Zero\'s Grand Game', 'Back'], { cancel: 5, title: 'Jump to a chapter', center: true });
        if (c < 5) { resetGame(); await startFrom(['ch1', 'ch2', 'ch3', 'ch4', 'finale'][c]); G.titleBusy = 0; return; }
        continue;
      }
      if (q === 'See my last report') { resetGame(); Object.assign(G, { flags: sv.flags || {}, L: sv.L || {}, startTime: sv.start || Date.now() }); G.endTime = Date.now(); G.scene = 'report'; G.reportPage = 0; G.reportOnly = 1; Audio_.play('win'); G.titleBusy = 0; return; }
      break;
    }
  }
  else if (o === 'Exit') { Audio_.play(null); G.scene = 'bye'; try { window.close(); } catch (e) { } }
  G.titleBusy = 0;
}
SCENES.bye = {
  draw() { drawFrame(); text('Thanks for playing!', 160, 80, '#ffd35c', 14, 'center', 700); text('You can close this tab now.', 160, 100, '#cfc6e8', 8, 'center', 600); ctx.drawImage(SPR.sheep[Math.floor(G.t / 20) % 2], 148, 112, 24, 18); },
  upd() { if (hit('ok') || hit('back')) G.scene = 'title'; }
};
async function startFrom(cp) { await fadeTo(1); G.objective = ''; await jumpTo(cp); }

// ---------- the report: what the player discovered (the learning assessment) ----------
const CONCEPTS = [
  { k: 'focal', fun: 'Meeting without a phone', real: 'Coordination and focal points', who: ['leyla', 'Leyla'],
    good: 'And you found me without a single phone call. We think alike, you and me.', work: 'Next time, look for the thing that stands out. That\'s where I\'ll be waiting.',
    quote: 'No phone, no plan? Go where anyone would go. The one thing that stands out is where we both end up.',
    s: d => d.tries === 1 ? 'Souk: you went straight to the fountain.' : 'Souk: you found Leyla after {n} tries.'.replace('{n}', d.tries), f: d => d.tries === 1 ? 'Rooftop doors: same door as Leyla on the first try.' : 'Rooftop doors: found Leyla in {n} tries.'.replace('{n}', d.tries) },
  { k: 'stag', fun: 'Two hunters, one sheep', real: 'The Stag Hunt: trust and commitment', who: ['rayan', 'Rayan'],
    good: 'You kept your word and showed up when it counted. That\'s why I came when you whistled.', work: 'Next time, trust me a little more. The big prize needs two people who both show up.',
    quote: 'A sheep takes two people to catch. The chicken is safe but small. When we both commit, we win big, and a promise makes it safe to try.',
    s: d => d.you === 'sheep' && d.him === 'sheep' ? 'You and Rayan both went for the sheep.' : d.you === 'sheep' ? 'You went for the sheep, but Rayan went for the chicken.' : d.him === 'sheep' ? (d.promised ? 'You promised, then went for the chicken. Rayan went alone.' : 'You went for the chicken. Rayan went for the sheep alone.') : 'You both went for the chicken.',
    f: d => d.allies >= 4 ? 'The rally: {n} friends answered your whistle.'.replace('{n}', d.allies) : 'The rally: only {n} friends came. Zero got away.'.replace('{n}', d.allies) },
  { k: 'signal', fun: 'Cheap words, costly promises', real: 'Signalling and credibility', who: ['tahar', 'Hadj Tahar'],
    good: 'You chose the promise that would cost the seller dearly if it broke. Wise.', work: 'Next time, ask yourself: what does this promise cost the person making it?',
    quote: 'Anyone can say "trust me". I promised to pay double if my rope snapped. A liar could never afford a promise like that.',
    s: d => d.rope === 'tahar' ? 'You bought the rope that came with a "pay you double" promise.' : (d.snapped ? 'You bought the "trust my face" rope, and it snapped.' : 'You bought the "trust my face" rope.'), f: d => d.first === 'Dob' ? 'You followed the guide who handed over his phone.' : 'You first followed the guide who only said "trust me".' },
  { k: 'bargain', fun: 'The art of the haggle', real: 'Bargaining, patience and bluffs', who: ['zero', 'Zero'],
    good: 'You didn\'t fall for my fake phone call. Respect. A little.', work: 'You paid too much, khoya. Next time, wait me out. My clock was ticking too.',
    quote: 'Every turn we argued, the sun went down for both of us. And my buyer from Oran? There was no buyer. Never pay for a bluff.',
    s: d => d.failed ? 'Hadj Tahar ran out of patience.' : 'You bought the rope for {n} DA.'.replace('{n}', d.price), f: d => d.price == null ? 'No deal with Zero before sunset.' : 'You paid Zero {n} DA.'.replace('{n}', d.price) },
  { k: 'ultimatum', fun: 'Splitting the caramels', real: 'The Ultimatum Game: fairness', who: ['nassim', 'Nassim'],
    good: 'You were fair with me, and you didn\'t take crumbs from Bouhmid either.', work: 'Next time, offer a share the other person is happy to say yes to, and don\'t accept crumbs yourself.',
    quote: 'One caramel is better than none, sure. But I\'d rather have nothing than be insulted. Offer something fair and people say yes.',
    s: d => d.accepted ? 'You offered Nassim {n} of 10 caramels. He said yes.'.replace('{n}', d.offer) : 'You offered Nassim {n} of 10 caramels. He said no.'.replace('{n}', d.offer), f: d => 'Your first offer to Bouhmid: {n} of 10 makrout.'.replace('{n}', d.first) },
  { k: 'repeated', fun: 'The café war', real: 'Repeated Prisoner\'s Dilemma', who: ['ouarda', 'Khalti Ouarda'],
    good: 'You kept the peace, even after the wind\'s little accident. That\'s a real neighbour.', work: 'One bad round doesn\'t make an enemy. Next time, forgive a little sooner.',
    quote: 'Cutting prices wins you one afternoon. But Kamel and I see each other every morning. Play fair, forgive the odd mistake, and we both do well.',
    s: d => 'Kamel ended the rush with {n} coins.'.replace('{n}', d.coins), f: d => 'Clothesline: {n} dry shirts on the first try.'.replace('{n}', d.firstScore) },
  { k: 'commons', fun: 'One bay, many nets', real: 'Tragedy of the Commons', who: ['rabah', 'Ammi Rabah'],
    good: 'The bay is full and the tank still sings, thanks to you.', work: 'Next time, take a little less today, so there\'s something left for tomorrow.',
    quote: 'If everyone takes a little more, the bay empties and nobody eats tomorrow. Take your share and leave the rest to grow.',
    s: d => d.collapsed ? 'The bay was fished empty.' : 'You left {n} fish in the bay.'.replace('{n}', d.endStock), f: d => d.firstPass ? 'The water tank lasted all four days on your first try.' : 'The water tank ran dry or fell short on your first try.' },
  { k: 'public', fun: 'The taxi box', real: 'Public goods and free riding', who: ['granny', 'The taxi granny'],
    good: 'You paid your share without being asked twice. Bless you.', work: 'Next time, put in your part first. The others will follow.',
    quote: 'Everybody hoped somebody else would pay, so the taxi didn\'t move. When we all chip in, we all ride.',
    s: d => 'Your first payment into the taxi box: {n} DA.'.replace('{n}', d.firstPut), f: () => null },
  { k: 'mixed', fun: 'Penalty kicks', real: 'Mixed strategies: being unpredictable', who: ['kader', 'Kader'],
    good: 'Kader and Dib couldn\'t read you at all. Keep them guessing.', work: 'You were too easy to read. Mix it up, and nobody can guess your next move.',
    quote: 'If you always shoot the same way, I read you like a book. Mix it up and even I can\'t guess.',
    s: d => d.attempts === 1 ? 'You beat Kader on the first try.' : 'You beat Kader after {n} tries.'.replace('{n}', d.attempts), f: d => d.firstOK ? 'Hide the bell: you passed on the first try.' : 'Hide the bell: you passed after {n} tries.'.replace('{n}', d.attempts) }
];
function stars(n, x, y) { for (let i = 0; i < 3; i++) text(i < n ? '★' : '☆', x + i * 10, y, i < n ? '#ffd35c' : '#6a6290', 9, 'left', 700); }
function wrapText(s, x, y, maxW, lh, col, size) { s = T(s); ctx.font = FONT(size); const rtl = RTL(); const ax = rtl ? x + maxW : x, al = rtl ? 'right' : 'left'; let line = '', yy = y; for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, ax, yy, col, size, al, 500, true); line = w; yy += lh; } else line = t; } if (line) text(line, ax, yy, col, size, al, 500, true); return yy + lh; }
function reportData() {
  return CONCEPTS.map(c => { const d = G.L[c.k] || {}; const st = d.story ? d.story.score : null, fi = d.final ? d.final.score : null; return { c, d, st, fi }; });
}
function drawFrame() { // calm evening backdrop with tiled bands
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a4a'); g.addColorStop(1, '#4a2240'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#160f2c'; ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, H - 14, W, 14); drawZellige(0, 1, W, 12, .85); drawZellige(0, H - 13, W, 12, .85);
  ctx.fillStyle = '#ffd35c'; ctx.fillRect(0, 14, W, 1); ctx.fillRect(0, H - 15, W, 1);
  ctx.fillStyle = 'rgba(255,211,92,.06)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(60 + i * 45, 40 + (i % 2) * 20, 18 + (i % 3) * 6, 0, 7); ctx.fill(); }
}
function bubble(x, y, w, h, tailX, tailSide) { // cream speech bubble with a tail pointing at the speaker
  ctx.fillStyle = OL; roundRect(x - 1, y - 1, w + 2, h + 2, 7); ctx.fill(); ctx.fillStyle = '#fff6e0'; roundRect(x, y, w, h, 6); ctx.fill();
  const ty = y + 22; ctx.fillStyle = OL; ctx.beginPath(); if (tailSide === 'l') { ctx.moveTo(x + 1, ty - 6); ctx.lineTo(x - 9, ty + 2); ctx.lineTo(x + 1, ty + 4); } else { ctx.moveTo(x + w - 1, ty - 6); ctx.lineTo(x + w + 9, ty + 2); ctx.lineTo(x + w - 1, ty + 4); } ctx.fill();
  ctx.fillStyle = '#fff6e0'; ctx.beginPath(); if (tailSide === 'l') { ctx.moveTo(x + 2, ty - 4); ctx.lineTo(x - 6, ty + 2); ctx.lineTo(x + 2, ty + 2); } else { ctx.moveTo(x + w - 2, ty - 4); ctx.lineTo(x + w + 6, ty + 2); ctx.lineTo(x + w - 2, ty + 2); } ctx.fill();
}
function paraLines(s, size, maxW, wgt = 600, raw) { FLOOR = true; ctx.font = FONT(size, wgt); return wrapLines(raw ? s : T(s), maxW); }
SCENES.report = {
  draw() {
    drawFrame();
    const data = reportData(); const pg = G.reportPage || 0; const N = data.length + 1; const rtl = RTL();
    // page dots
    for (let i = 0; i < N; i++) { const dx = 160 + (i - (N - 1) / 2) * 9 * (rtl ? -1 : 1); ctx.fillStyle = i === pg ? '#ffd35c' : '#6a5a90'; ctx.fillRect(dx - (i === pg ? 2 : 1), H - 22 - (i === pg ? 1 : 0), i === pg ? 5 : 3, i === pg ? 5 : 3); }
    if (Math.floor(G.t / 25) % 2) text(pg < N - 1 ? (rtl ? '◀' : '▶') : 'Z', rtl ? 14 : 306, H - 18, '#ffd35c', 7, 'center', 700, true);
    if (pg === 0) {
      const sc = data.flatMap(r => [r.st, r.fi]).filter(v => v != null); const avg = sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : 0;
      const title = avg >= 2.6 ? 'Sage of the Houma' : avg >= 2.1 ? 'Smooth Operator' : avg >= 1.6 ? 'Promising Apprentice' : 'As Clever as Bouzid';
      text('Around the Eid table', 160, 34, '#ffd35c', 13, 'center', 700);
      // a long low table with everyone sitting behind it
      const cast = data.map(r => r.c.who[0]); const tw = cast.length * 26;
      cast.forEach((k, i) => { const cx = 160 - tw / 2 + i * 26 + 5, bob = Math.sin(G.t / 20 + i) * 1; ctx.drawImage(SPR[k], 0, 0, 16, 24, cx, 54 + bob, 16, 24); });
      ctx.fillStyle = OL; ctx.fillRect(160 - tw / 2 - 6, 72, tw + 12, 12); ctx.fillStyle = '#c86a3c'; ctx.fillRect(160 - tw / 2 - 5, 73, tw + 10, 10); ctx.fillStyle = '#f4efe2'; ctx.fillRect(160 - tw / 2 - 5, 73, tw + 10, 3);
      for (let i = 0; i < 5; i++) { const px = 160 - tw / 2 + 12 + i * (tw - 20) / 4; ctx.fillStyle = OL; ctx.fillRect(px - 5, 70, 12, 4); ctx.fillStyle = '#e9e2d2'; ctx.fillRect(px - 4, 70, 10, 3); ctx.fillStyle = '#8a3a2a'; ctx.fillRect(px - 1, 69, 4, 2); }
      ctx.drawImage(SPR.mani, 0, 0, 16, 24, rtl ? 262 : 22, 98, 32, 48);
      const msg = T('Everyone came for lunch, and each of them has something to tell you about today. They call you:') + ' ' + T(title) + '.';
      bubble(rtl ? 22 : 64, 96, 234, 48, 0, rtl ? 'r' : 'l');
      paraLines(msg, 8, 218, 600, true).forEach((ln, i) => text(ln, rtl ? 248 : 72, 110 + i * 11, '#2a1d40', 8, rtl ? 'right' : 'left', 600, true));
    } else {
      const r = data[pg - 1]; const k = r.c.who[0];
      const good = (r.st ?? 3) >= 2 && (r.fi ?? 3) >= 2;
      // speaker on a cushion
      const sx = rtl ? 236 : 20, bob = Math.sin(G.t / 18) * 1.5;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sx + 32, 140, 34, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(sx + 32, 136, 30, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2d6fb7'; ctx.beginPath(); ctx.ellipse(sx + 32, 135, 28, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd35c'; ctx.fillRect(sx + 6, 134, 52, 1);
      ctx.drawImage(SPR[k], 0, 0, 16, 24, sx + 8, 64 + bob, 48, 72);
      ctx.font = FONT(8, 700); const nw = ctx.measureText(T(r.c.who[1])).width + 14; box(sx + 32 - nw / 2, 146, nw, 14, '#2d6fb7'); text(r.c.who[1], sx + 32, 156, '#fff', 8, 'center', 700);
      // the scene this is about
      text(r.c.fun, rtl ? 224 : 96, 30, '#ffd35c', 10, rtl ? 'right' : 'left', 700);
      // what they learned, then what they think of how you did
      const bx = rtl ? 14 : 90, bw = 216;
      const q = paraLines(r.c.quote, 8.5, bw - 18), p2 = paraLines(r.d.story || r.d.final ? (good ? r.c.good : r.c.work) : '', 7.5, bw - 18, 700);
      const bh = 12 + q.length * 11.5 + (p2.length ? 8 + p2.length * 10 : 0);
      bubble(bx, 40, bw, bh, 0, rtl ? 'r' : 'l');
      q.forEach((ln, i) => text(ln, rtl ? bx + bw - 9 : bx + 9, 53 + i * 11.5, '#2a1d40', 8.5, rtl ? 'right' : 'left', 600, true));
      if (p2.length) { const y0 = 53 + q.length * 11.5 + 2; ctx.fillStyle = '#e8dcc0'; ctx.fillRect(bx + 9, y0 - 7, bw - 18, 1);
        p2.forEach((ln, i) => text(ln, rtl ? bx + bw - 9 : bx + 9, y0 + 5 + i * 10, good ? '#2f7a45' : '#b0442a', 7.5, rtl ? 'right' : 'left', 700, true)); }
    }
  },
  upd() {
    const N = CONCEPTS.length + 1;
    if (hit('right') || hit('down')) { G.reportPage = Math.min(N - 1, (G.reportPage || 0) + 1); Audio_.sfx('move'); }
    if (hit('left') || hit('up')) { G.reportPage = Math.max(0, (G.reportPage || 0) - 1); Audio_.sfx('move'); }
    const ok = hit('ok'), back = hit('back');
    if (ok && (G.reportPage || 0) < N - 1) { G.reportPage = (G.reportPage || 0) + 1; Audio_.sfx('move'); }
    else if (ok || back) {
      if (G.afterReport === 'retryFinale') { G.afterReport = null; G.scene = 'world'; FINALE.retry(); return; }
      if (G.reportOnly) { G.reportOnly = 0; quitToTitle(); return; }
      G.scene = 'end'; endMenu();
    }
  }
};
SCENES.end = {
  draw() {
    drawFrame();
    text('Saha Aidkoum!', 160, 40, '#ffd35c', 18, 'center', 700);
    text('Bouzid is home, and the whole houma ate together.', 160, 56, '#cfc6e8', 8, 'center', 600);
    const cast = ['mama', 'mani', 'leyla', 'yanis'];
    cast.forEach((k, i) => { const x = 104 + i * 24, b = Math.abs(Math.sin(G.t / 12 + i)) * -3; ctx.drawImage(SPR[k], 0, 0, 16, 24, x, 66 + b, 16, 24); });
    ctx.save(); ctx.translate(214, 0); ctx.drawImage(SPR.sheep[Math.floor(G.t / 20) % 2], 0, 72, 24, 18); ctx.restore();
    if (!G.menu) text('Press Z / Enter', 160, 118, '#ffe9a0', 8, 'center');
  },
  upd() { if (!G.menu && !G.endBusy && hit('ok')) endMenu(); }
};
async function endMenu() {
  if (G.endBusy) return; G.endBusy = 1;
  const i = await choose(['Play again from the start', 'Replay Zero\'s Grand Game', 'Read the notebook again', 'Main menu'], { cancel: -1, center: true });
  G.endBusy = 0;
  if (i === 0) { G.scene = 'world'; resetGame(); await startFrom('ch1'); }
  else if (i === 1) { G.scene = 'world'; const keepL = G.L; resetGame(); G.L = keepL; await startFrom('finale'); }
  else if (i === 2) { G.scene = 'report'; G.reportPage = 0; }
  else if (i === 3) quitToTitle();
}

// ---------- boot ----------
(async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('16px "Pixelify Sans"'), document.fonts.load('700 16px "Nunito"'), document.fonts.load('800 16px "Nunito"'), document.fonts.load('700 16px "Cairo"'), document.fonts.load('800 16px "Cairo"')]), wait(3000)]); } catch (e) { }
  buildTiles(); buildProps(); buildCast();
  document.getElementById('load').remove();
  G.scene = 'title'; cvs.focus();
  requestAnimationFrame(frame);
  try { if (sessionStorage.getItem('houma_resume')) { sessionStorage.removeItem('houma_resume'); const sv = loadSave(); if (sv && sv.pos) { Audio_.unlock(); resetGame(); resumeSave(sv); } } } catch (e) { }
  if (location.hash === '#test') window.__TEST = true;
})();
