// ===== story.js : chapters 1-4 (the main story, ~30 min) =====
'use strict';
const Y = 'Yanis';
const sheepEnt = (tx, ty, more) => Ent(Object.assign({ kind: 'sheep', x: tx * TS + 8, y: ty * TS + 12, name: 'Bouzid', w: 16, dir: 'l', talk: async () => { Audio_.sfx('baa'); await say('Bouzid', 'Baaaa.'); } }, more || {}));
function money(d) { G.money = Math.max(0, G.money + d); if (d) { Audio_.sfx('coin'); toast((d > 0 ? '+' : '') + d + ' DA  (you have ' + G.money + ')'); } }
function objective(s) { G.objective = s; }

// ---------- small HUD drawing helpers for encounters ----------
function hudCoins(x, y, n, label, col, hist, hcols) {
  box(x, y, 92, 46, '#1d1638'); text(label, x + 8, y + 13, col || '#ffd35c', 8, 'left', 700); text(String(n), x + 84, y + 13, '#fff', 9, 'right', 700);
  for (let i = 0; i < n; i++) { const cx = x + 8 + (i % 9) * 8.5, cy = y + 27 - Math.floor(i / 9) * 6; ctx.fillStyle = OL; ctx.fillRect(cx - 1, cy - 1, 8, 6); ctx.fillStyle = '#ffd35c'; ctx.fillRect(cx, cy, 6, 4); ctx.fillStyle = '#fff3a0'; ctx.fillRect(cx + 1, cy, 2, 1); }
  if (hist) hudHist(x + 8, y + 35, hist, hcols);
}
function hudMeter(x, y, w, label, v, max, col) {
  box(x, y, w, 26, '#1d1638'); text(label, x + 7, y + 11, '#cfc6e8', 7);
  ctx.fillStyle = '#000'; ctx.fillRect(x + 7, y + 15, w - 14, 5); ctx.fillStyle = col || '#7cd17c'; ctx.fillRect(x + 7, y + 15, (w - 14) * Math.max(0, v) / max, 5);
}
function hudHist(x, y, hist, cols) { // little row of coloured squares showing past rounds
  hist.forEach((h, i) => { ctx.fillStyle = OL; ctx.fillRect(x + i * 9 - 1, y - 1, 8, 8); ctx.fillStyle = cols[h] || '#888'; ctx.fillRect(x + i * 9, y, 6, 6); });
}

const STORY = {
  // =============== CHAPTER 1 : HOME & STREET ===============
  homeNPCs(m) {
    const mama = npc(m, SPR.mama, 15, 4, 'u', 'Mama', async (e) => {
      if (!G.flags.toldBouzid) {
        await say('Mama', 'Yanis, habibi, finally awake! Tomorrow is Eid and the whole family is coming. Your uncles, your cousins, the cousin of your cousins...');
        await say('Mama', 'Go downstairs and give Bouzid his breakfast. He likes the hay with a little mint on top. He has refined tastes, that sheep.');
        await say('Mama', 'And take this, in case you need anything on the way.'); money(120);
        G.flags.toldBouzid = 1; objective('Feed Bouzid in his pen, right next to our door'); e.marker = false;
      } else await say('Mama', ['Don\'t forget the mint for Bouzid!', 'The couscous for tomorrow is not going to roll itself, you know.', 'Your grandmother says the building is too quiet. That never lasts.'][G.t % 3]);
    }, { marker: true });
    const mani = npc(m, SPR.mani, 3, 5, 'd', 'Mani', async () => {
      const lines = ['Come here, my dear. You\'ve grown again! Soon you\'ll be taller than the fridge.',
        'When I was young, this whole building shared one fridge. Nobody stole a single olive. You know why? Because tomorrow, you still have to live next to each other.',
        'Your grandfather used to say: a man who wins every argument ends up eating alone.'];
      G.maniI = ((G.maniI || 0) + 1) % 3; await say('Mani', lines[G.maniI]);
    });
    const leyla = npc(m, SPR.leyla, 10, 5, 'u', 'Leyla', async () => {
      await say('Leyla', 'Shh! My series. The villain just double-crossed his partner to grab all the money.');
      await say('Leyla', 'Classic mistake. They\'ll both get caught next episode. Nobody ever trusts him again.');
    });
    leyla.noTurn = false;
    return [mama, mani, leyla];
  },
  homeDeny: async () => { await say('Mama', 'Yanis! Come say good morning to your mother first, then you can go.'); G.player.y -= 8; G.player.dir = 'u'; },

  async intro() {
    takeSnap('ch1');
    G.lock++;
    G.scene = 'world'; G.fade = 1; G.fadeTarget = 1;
    await goMap('home', 7, 9, 'u', true);
    G.lock++;
    await fadeTo(0);
    chapterCard('Chapter 1', 'The Empty Pen'); await wait(1600);
    await say('', 'Algiers. The day before Eid. The air smells of sea salt, fresh bread and somebody\'s neighbour frying sardines.');
    await say('Mama', 'YANIS! Come to the kitchen, I need you!');
    objective('Talk to Mama in the kitchen');
    G.lock -= 2;
  },

  streetNPCs(m) {
    const list = [];
    const rayan = npc(m, SPR.rayan, 7, 10, 'l', 'Rayan', async () => {
      if (!G.flags.bouzidGone) await say('Rayan', 'Wesh Yanis! Ready for Eid? My uncle bought a sheep with horns like a motorbike handlebar.');
      else if (G.flags.stagDone) await say('Rayan', G.flags.rayanAlly ? 'We almost had him! Next time, khoya. If you need me, whistle. I\'ll be there.' : (G.flags.rayanHurt ? 'You said we were going together... Whatever. Go find your sheep.' : 'Go on, the souk is that way. Sheep love the souk. So many things to eat.'));
    });
    list.push(rayan);
    const said = npc(m, SPR.said, 27, 9, 'd', 'Ammi Said', async () => {
      if (!G.flags.bouzidGone) await say('Ammi Said', 'Good morning! Bread, milk, batteries, parsley, everything you need. Except a sense of humour, that\'s sold out.');
      else if (!G.flags.stagDone) await say('Ammi Said', 'YOUR SHEEP IS EATING MY PARSLEY! And my chicken escaped! What is this, a zoo?!');
      else await say('Ammi Said', G.flags.gotMint ? 'Keep that mint handy. A sheep will follow mint to the end of the world.' : 'My parsley... gone. Bon. Eid moubarek anyway.');
    });
    list.push(said);
    list.push(npc(m, SPR.oldman, 14, 13, 'd', 'Ammi Lakhdar', async () => { await say('Ammi Lakhdar', 'Forty years I\'ve played dominoes on this bench. Forty years my partner and I never cheated each other. Why would we? We\'ll play again tomorrow.'); }));
    list.push(addNPC(m, { kind: 'img', img: SPR.cat, x: 12 * 16, y: 9 * 16 + 4, w: 10, name: 'cat', talk: async () => { await say('Cat', 'The cat looks at you as if you owe it money.'); } }));
    list.push(addNPC(m, { kind: 'img', img: SPR.pigeon, x: 31 * 16, y: 14 * 16 + 4, w: 8, solid: false, name: 'pigeon', talk: async () => { await say('Pigeon', 'Coo.'); } }));
    const sheep = sheepEnt(30, 10, { hidden: true }); m.npcs.push(sheep); list.push(sheep);
    const hen = addNPC(m, { kind: 'img', img: CHICK, x: 27 * 16, y: 13 * 16 + 8, w: 8, hidden: true, name: 'chicken', solid: false });
    list.push(hen);
    const lay = npc(m, SPR.leyla, 2, 8, 'd', 'Leyla', null, { hidden: true }); list.push(lay);
    if (G.flags.bouzidGone && !G.flags.stagDone) { sheep.hidden = false; hen.hidden = false; }
    // trigger: discover the empty pen
    m.triggers.push({ x: 2 * 16, y: 9 * 16, w: 80, h: 22, cond: () => G.flags.toldBouzid && !G.flags.bouzidGone, run: () => STORY.emptyPen(rayan, sheep, hen, said, lay) });
    return list.filter((e, i, a) => a.indexOf(e) === i && !m.npcs.includes(e)).concat([]);
  },
  streetDeny: async () => { await say(Y, G.flags.bouzidGone ? 'Wait, Bouzid is right there at Ammi Said\'s shop!' : 'Mama asked me to feed Bouzid first. His pen is right next to our door.'); G.player.x -= 10; },

  async emptyPen(rayan, sheep, hen, said, lay) {
    const p = G.player; p.dir = 'd';
    Audio_.sfx('swoosh'); await say('', 'Bouzid\'s pen is empty. The gate is wide open, the rope is chewed clean through, and a trail of hoofprints and hay leads east down the street.');
    await emote(p, '!');
    await say(Y, 'BOUZID?!');
    rayan.x = 9 * 16; rayan.y = 10 * 16; await walkTo(rayan, p.x + 18, p.y + 4, 2); face(rayan, p); face(p, rayan);
    await say('Rayan', 'Khoya! Your sheep just strolled past me like a tourist. Look, he\'s at Ammi Said\'s shop, eating the parsley!');
    sheep.hidden = false; hen.hidden = false; G.flags.bouzidGone = 1; Audio_.sfx('baa');
    G.cam.x = Math.min(G.map.w * 16 - W, 22 * 16); await wait(1400);
    await say('Bouzid', 'Baaaaa. (He chews with deep satisfaction.)');
    await say('Rayan', 'Listen. Bouzid is fast but not smart. If we BOTH sneak up on him from two sides, he\'s trapped. But if only one of us goes, he just hops around and runs off.');
    Audio_.sfx('cluck'); await say('Rayan', 'And look, Ammi Said\'s chicken escaped too. He pays 50 dinars to whoever brings it back. Chickens are slow. That\'s easy money, no risk.');
    await say('Rayan', 'I\'ll go for the sheep only if I\'m sure you\'re coming too. Otherwise I\'m going for the chicken, no way I\'m chasing a sheep alone.');
    const home = [[p.x, p.y], [rayan.x, rayan.y], [sheep.x, sheep.y], [hen.x, hen.y]];
    let logged = 0, paid = 0, tries = 0;
    while (true) {
      tries++;
      const talk = await ask('Rayan', 'So? What\'s the plan?', ['"We both go for Bouzid. I promise."', '"Let\'s just see what happens."', '"Honestly? The chicken money is tempting."']);
      let rayanGoesSheep = false;
      if (talk === 0) { await say('Rayan', 'Wallah? Okay. I trust you. On three, we go.'); rayanGoesSheep = true; }
      else if (talk === 1) await say('Rayan', 'Hmm. "We\'ll see"... okay. We\'ll see.');
      else await say('Rayan', 'Ha, okay, I get it. Chicken it is then.');
      const act = await ask(Y, 'One... two... THREE! What do you do?', ['Sneak up on Bouzid', 'Grab the chicken']);
      const you = act === 0 ? 'sheep' : 'chicken', him = rayanGoesSheep ? 'sheep' : 'chicken';
      G.cam.x = Math.min(G.map.w * 16 - W, 22 * 16);
      if (you === 'sheep' && him === 'sheep') {
        walkTo(rayan, 29 * 16, 9 * 16 + 4, 2.2); await walkTo(p, 31 * 16 + 8, 11 * 16 + 4, 2.2);
        await emote(sheep, '!'); G.shake = 6; Audio_.sfx('kick');
        await say('', 'You both jump at the same time! Bouzid is trapped between you. Rayan grabs his collar!');
        await say('', 'Bouzid panics, wriggles out of his collar and bolts east towards the souk. But you got his lucky bell!');
        toast('Got: Bouzid\'s bell'); G.items.push('bell'); G.flags.rayanAlly = 1; G.flags.rayanHurt = 0;
        await say('Rayan', 'We almost had him! See? Together we\'re unstoppable. If you need me later, just whistle.');
        await say('Ammi Said', 'Bravo, you two! You saved half my parsley. Here, take this mint. A sheep will follow mint to the end of the world.');
        G.flags.gotMint = 1; toast('Got: a bunch of fresh mint');
        if (!logged) logL('stag', 'story', { promised: talk === 0, you, him, score: 3 }); else logL('stag', 'story', { retries: tries - 1 });
        break;
      } else if (you === 'sheep') {
        walkTo(rayan, 27 * 16 + 6, 13 * 16 + 8, 2); await walkTo(p, 29 * 16 + 8, 10 * 16 + 4, 2.2);
        Audio_.sfx('boing'); Audio_.sfx('baa'); await say('', 'You charge at Bouzid alone. He hops neatly over you like it\'s a sport. You eat some parsley. By accident.');
        Audio_.sfx('cluck'); await say('Rayan', '(Holding the chicken.) Sorry khoya! I wasn\'t sure you\'d really go!');
        await say('Ammi Said', 'My chicken! Thank you Rayan, here are your 50 dinars.');
        if (!logged) { logged = 1; logL('stag', 'story', { promised: talk === 0, you, him, score: 2 }); }
      } else if (him === 'sheep') {
        walkTo(rayan, 29 * 16, 9 * 16 + 4, 2.2); await walkTo(p, 27 * 16 - 10, 13 * 16 + 8, 2);
        G.shake = 6; Audio_.sfx('thud'); await say('', 'Rayan leaps at Bouzid alone and lands face-first in a crate of oranges. Bouzid trots off, unbothered.');
        await say('Ammi Said', 'You caught my chicken! Here, 50 dinars.'); if (!paid) { paid = 1; money(50); }
        await say('Rayan', '(Covered in orange pulp.) You PROMISED, Yanis. You said we\'d go together.');
        G.flags.rayanHurt = 1; if (!logged) { logged = 1; logL('stag', 'story', { promised: talk === 0, you, him, score: 0 }); }
      } else {
        await walkTo(p, 27 * 16 - 10, 13 * 16 + 8, 2);
        Audio_.sfx('cluck'); await say('', 'You and Rayan both dive for the chicken. You catch it together. Ammi Said gives you 50 dinars to split.'); if (!paid) { paid = 1; money(25); }
        await say('', 'Meanwhile, Bouzid finishes the parsley, burps, and wanders off east, completely relaxed.');
        if (!logged) { logged = 1; logL('stag', 'story', { promised: talk === 0, you, him, score: 1 }); }
      }
      await loseHeart();
      [[p, 0], [rayan, 1], [sheep, 2], [hen, 3]].forEach(([e, i]) => { e.x = home[i][0]; e.y = home[i][1]; }); hen.hidden = false; face(rayan, p); face(p, rayan);
      Audio_.sfx('baa'); await say('', 'Bouzid wanders back to the parsley like nothing happened. Ammi Said\'s chicken escapes again. Second chance!');
      await say('Rayan', 'Okay... let\'s try that again. Same plan?');
    }
    hen.hidden = true;
    await walkTo(sheep, 37 * 16, 10 * 16, 3); sheep.hidden = true;
    // Leyla
    lay.hidden = false; lay.x = 2 * 16; lay.y = 8 * 16 + 10;
    await say('Leyla', 'YANIS! Mama says Bouzid escaped and I have to help you. Ugh. My series!');
    await say('Leyla', 'I\'ll run ahead to the souk, that\'s where he\'s going. My phone\'s at 2%, so I\'ll call you from there. Meet me at the...');
    await walkTo(lay, 37 * 16, 10 * 16 + 4, 3); lay.hidden = true;
    await say(Y, 'At the WHAT?');
    G.flags.stagDone = 1; objective('Go east to the souk');
  },

  // =============== CHAPTER 2 : THE SOUK ===============
  soukNPCs(m) {
    const L = [];
    const leyla = npc(m, SPR.leyla, 17, 13, 'd', 'Leyla', async () => {
      if (!G.flags.rope) await say('Leyla', 'We need a rope to lead Bouzid home. There are two rope sellers on the right side of the souk.');
      else if (!G.flags.info) await say('Leyla', 'Now we need to know where Bouzid went. That shoeshine kid by the palm trees sees everything.');
      else await say('Leyla', 'To the port! Let\'s go!');
    }, { hidden: true });
    L.push(leyla); STORY._leyla = leyla;
    L.push(npc(m, SPR.tahar, 26, 10, 'd', 'Hadj Tahar', () => STORY.tahar()));
    L.push(npc(m, SPR.fofo, 31, 10, 'd', 'Fofo', () => STORY.fofo()));
    L.push(npc(m, SPR.nassim, 21, 18, 'l', 'Nassim', () => STORY.nassim()));
    L.push(npc(m, SPR.wassila, 22, 17, 'd', 'Khalti Wassila', async () => { await say('Khalti Wassila', G.flags.info ? 'Caramels for everyone! Eid moubarek!' : 'Caramels! Sweet caramels for Eid!'); }));
    L.push(npc(m, SPR.shopper, 9, 11, 'l', 'Shopper', async () => { await say('Shopper', 'Two hundred dinars for a melon?! Does it sing? Does it dance?'); }));
    L.push(npc(m, SPR.oldman, 4, 11, 'r', 'Spice seller', async () => { await say('Spice seller', 'Cumin, ras el hanout, saffron... Your sheep? He sneezed in my paprika and ran. A red sheep now, probably.'); }));
    L.push(addNPC(m, { kind: 'img', img: SPR.pigeon, x: 15 * 16, y: 15 * 16, w: 8, solid: false, name: 'pigeon', talk: () => STORY.pigeon() }));
    L.push(addNPC(m, { kind: 'img', img: SPR.cat2, x: 20 * 16, y: 9 * 16 + 4, w: 10, name: 'cat', talk: async () => { await say('Cat', 'This cat has clearly eaten better than you today.'); } }));
    if (G.flags.focalDone) { leyla.hidden = false; }
    m.onArrive = async () => {
      if (G.flags.focalDone) return;
      chapterCard('Chapter 2', 'The Souk'); await wait(1400);
      await STORY.focal();
    };
    return L;
  },
  soukDeny: async () => { await say('Leyla', G.flags.rope ? 'Wait! We don\'t know where Bouzid went yet. Ask around!' : 'Wait, we need a rope first, or we\'ll just be chasing him all day.'); G.player.x -= 10; },

  async focal() {
    const p = G.player;
    Audio_.sfx('phone'); await wait(900); await say('', '*Your phone buzzes.*');
    await say('Leyla (phone)', 'I\'m in the souk! Bouzid ran through here. Meet me at the bzzzzt-krrr...');
    Audio_.sfx('boing'); await say('', 'The call drops. Leyla\'s battery is dead.');
    await say(Y, 'Perfect. The souk has two hundred stalls. Where would she go... if she knows I\'m wondering where she\'d go?');
    const spots = [
      { n: 'The spice stall by the entrance', x: 4 * 16 + 8, y: 12 * 16, joke: 'You wait by the spice stall. You sneeze eleven times. No Leyla.' },
      { n: 'The big fountain in the middle', x: 17 * 16 + 8, y: 14 * 16 + 8, ok: true },
      { n: 'The third fabric stall on the left', x: 8 * 16 + 8, y: 10 * 16 + 4, joke: 'You stand by the third fabric stall. Or the fourth. Depends where you start counting. No Leyla.' },
      { n: 'Stay here and wait for her', x: null, joke: 'You wait. Leyla also waits. Somewhere else. A pigeon stares at you with pity.' }];
    let tries = 0, first = null;
    const left = spots.slice();
    while (true) {
      const i = await ask(Y, 'Where should I go?', left.map(s => s.n), { wide: true });
      const s = left[i]; tries++; if (first === null) first = s.n;
      if (s.x != null) await walkTo(p, s.x, s.y, 2);
      if (s.ok) break;
      await say('', s.joke); left.splice(i, 1); await loseHeart();
    }
    const ley = STORY._leyla; ley.hidden = false; ley.x = 17 * 16 + 8; ley.y = 15 * 16 + 10; face(ley, p); face(p, ley);
    await emote(ley, '!');
    await say('Leyla', tries === 1 ? 'Ha! I knew you\'d come straight here. The fountain is the only thing in this maze that stands out.' : 'FINALLY. Where else would I be? It\'s the only thing in this whole souk that stands out!');
    logL('focal', 'story', { first, tries, score: tries === 1 ? 3 : tries === 2 ? 2 : 1 });
    G.flags.focalDone = 1; G.party = [Ent({ sheet: SPR.leyla, x: p.x, y: p.y, solid: false, name: 'Leyla' })]; ley.hidden = true;
    await say('Leyla', 'Bouzid went through here like a hurricane. We need a rope to lead him back home. There are two rope sellers over there, on the right.');
    objective('Buy a rope (two sellers on the right)');
  },

  async fofo() {
    if (G.flags.rope) { await say('Fofo', G.flags.rope === 'fofo' ? 'Enjoy your rope, khoya! No refunds. No returns. No questions.' : 'Pff. The old man\'s rope? Too expensive. Mine is shinier.'); return; }
    await say('Fofo', 'ROPES! The best ropes in all of Africa! Strong like a camel, shiny like a wedding!');
    await say('Fofo', 'Only 80 dinars, khoya. A guarantee? My FACE is the guarantee. Look at this face. Would this face lie?');
    const r = await ask('Fofo', 'So, deal?', ['Buy the shiny rope (80 DA)', 'Not now']);
    if (r === 0) { if (G.money < 80) { await say('Fofo', 'You have ' + G.money + ' dinars? Come back richer, my friend.'); return; }
      Audio_.sfx('register'); money(-80); G.flags.rope = 'fofo'; toast('Got: a very shiny rope'); logL('signal', 'story', { rope: 'fofo', score: 1 });
      await say('Fofo', 'Excellent choice! You have the eye of a businessman!'); STORY.afterRope(); }
  },
  async tahar() {
    if (G.flags.rope) { await say('Hadj Tahar', G.flags.rope === 'tahar' ? 'Take care of that rope, and it will take care of your sheep.' : 'Fofo\'s rope? Hm. May God protect your sheep.'); return; }
    await say('Hadj Tahar', 'This rope? I braided it with these hands. Forty years of ropes. It costs 150 dinars.');
    await say('Hadj Tahar', 'And if it ever snaps, bring it back to me and I will pay you 300 dinars. Double. That is my promise.');
    const r = await ask('Hadj Tahar', 'Well, young man?', ['Haggle for the rope', 'Not now']);
    if (r === 0) await STORY.haggle();
  },
  async haggle() {
    let ask_ = 150, patience = 4, round = 0, price = null, lowballs = 0; const MIN = 100; const hist = [];
    const res = await encounter({ title: 'Hadj Tahar wants to haggle!', rule: 'Goal: buy the rope. Make an offer each turn. Every refusal costs patience, and insulting offers cost double.', foe: { sheet: SPR.tahar, name: 'Hadj Tahar' }, bg: 'souk', music: 'souk',
      hud: () => { hudMeter(8, 24, 104, 'Hadj\'s patience', patience, 4, patience > 2 ? '#7cd17c' : '#ff8c2a'); box(8, 54, 104, 30, '#1d1638'); text('He asks', 16, 66, '#cfc6e8', 7); text(ask_ + ' DA', 16, 79, '#ffd35c', 12, 'left', 700);
        box(8, 88, 104, 18, '#1d1638'); text('You have ' + G.money + ' DA', 16, 100, '#fff', 7); } },
      async (B) => {
        while (patience > 0) {
          round++;
          const offers = [70, 90, 100, 110, 120, 130].filter(o => o < ask_ && o <= G.money);
          const opts = offers.map(o => 'Offer ' + o + ' DA'); if (ask_ <= G.money) opts.push('Pay his price: ' + ask_ + ' DA'); opts.push('Walk away');
          const i = await ask(Y, round === 1 ? 'He sips his tea and waits. Make an offer.' : 'He takes another sip of tea...', opts);
          const o = opts[i];
          if (o === 'Walk away') { return 'walk'; }
          if (o.startsWith('Pay')) { price = ask_; break; }
          const off = offers[i]; hist.push(off);
          if (off >= Math.max(MIN, ask_ - 30)) { price = off; B.foeShake = 10; await say('Hadj Tahar', 'Hmm... ' + off + '. You drive a hard bargain, like my late brother. Fine!'); break; }
          if (off < 90) { lowballs++; patience -= 2; B.foeShake = 20; Audio_.sfx('bad'); await say('Hadj Tahar', off + '?! For forty years of craft? Are you buying a rope or a spaghetti?'); }
          else { patience -= 1; Audio_.sfx('sip'); await say('Hadj Tahar', 'Hmm. ' + off + '... no, no.'); }
          if (patience <= 0) break;
          ask_ = Math.max(105, ask_ - (off >= 100 ? 25 : 10)); ask_ = Math.min(ask_, 150);
          await say('Hadj Tahar', 'For you, because you have an honest face: ' + ask_ + '. The sun is getting hot and so is my tea.');
        }
        if (price == null) { await say('Hadj Tahar', '(He finishes his tea, slowly.) It\'s almost the prayer. Come back after Eid, young man.'); return 'fail'; }
        return 'deal';
      });
    if (res === 'walk') { await say('Hadj Tahar', 'Go, go. You know where to find me.'); return; }
    if (res === 'fail') {
      if (!G.flags.hagFailed) logL('bargain', 'story', { rounds: round, lowballs, failed: true, score: 1 }); G.flags.hagFailed = 1;
      await loseHeart();
      await say('Leyla', 'Ya Hadj, please! Our sheep is loose on the eve of Eid!');
      await say('Hadj Tahar', 'Hmph. Fine, one more try. But my patience is not a well without a bottom.');
      return STORY.haggle();
    } else {
      money(-price); Audio_.sfx('register'); Audio_.sfx('good');
      await say('', 'Deal at ' + price + ' dinars! Hadj Tahar slaps your palm and hands you a thick, scratchy, honest-looking rope.');
      if (!G.flags.hagFailed) logL('bargain', 'story', { price, rounds: round, lowballs, failed: false, score: price <= 110 ? 3 : price <= 130 ? 2 : 1 }); else logL('bargain', 'story', { price });
    }
    G.flags.rope = 'tahar'; toast('Got: Hadj Tahar\'s rope'); logL('signal', 'story', { rope: 'tahar', score: 3 });
    STORY.afterRope();
  },
  afterRope() { objective(G.flags.info ? 'Head east to the port' : 'Find out where Bouzid went (ask around)'); },

  async nassim() {
    if (!G.flags.rope) { await say('Nassim', 'Shoeshine? Twenty dinars. Your shoes look like they fought a sheep.'); return; }
    if (G.flags.ultDone) { await say('Nassim', G.flags.nassimHappy ? 'Your sheep went east, to the port. He was sniffing for coffee. Weird sheep.' : 'Hmph. I\'m not talking to you.'); return; }
    await say('Nassim', 'A sheep with a red ribbon? Maybe I saw him. Maybe I didn\'t.');
    await say('Khalti Wassila', 'Aha! You two! Your sheep knocked over my caramel stand, and I saw BOTH of you pick up this bag. So you found it together. Here: 10 caramels.');
    await say('Khalti Wassila', 'My rule: Yanis, you decide how to split them. Nassim, you say yes or no. If Nassim says no, I keep ALL of them. Nobody gets anything.');
    const opts = ['Give Nassim 1, keep 9', 'Give Nassim 2, keep 8', 'Give Nassim 3, keep 7', 'Give Nassim 4, keep 6', 'Give Nassim 5, keep 5', 'Give Nassim 7, keep 3'];
    const give = [1, 2, 3, 4, 5, 7];
    let r, firstOffer = null;
    while (true) {
    r = await encounter({ title: 'Split the caramels!', rule: 'Goal: split 10 caramels. You choose the split. If Nassim says no, nobody gets any.', foe: { sheet: SPR.nassim, name: 'Nassim' }, bg: 'souk', music: 'souk',
      hud: () => { const X = 226; box(X, 26, 86, 40, '#1d1638'); text('10 caramels', X + 43, 38, '#ffd35c', 8, 'center', 700); for (let i = 0; i < 10; i++) { ctx.fillStyle = OL; ctx.fillRect(X + 8 + i * 7, 46, 6, 8); ctx.fillStyle = '#c87a2a'; ctx.fillRect(X + 9 + i * 7, 47, 4, 6); ctx.fillStyle = '#f0b060'; ctx.fillRect(X + 9 + i * 7, 47, 2, 2); } } },
      async (B) => {
        const i = await ask(Y, 'How do you split the 10 caramels?', opts, { wide: true });
        const n = give[i];
        if (n >= 3) { B.foeShake = 8; Audio_.sfx('good'); await say('Nassim', n >= 5 ? 'Really? Half? Wallah, you\'re a good one.' : 'Hmm. ' + n + '. Okay, that\'s fair enough. Deal.'); return n; }
        Audio_.sfx('bad'); B.foeShake = 20;
        await say('Nassim', n + '?! For half the work? Hchouma! NO deal!');
        await say('Khalti Wassila', 'You heard him. All 10 caramels stay with me. Nobody gets anything. Next!');
        return -n;
      });
    if (firstOffer === null) firstOffer = r;
    if (r > 0) break;
    await loseHeart();
    await say('Khalti Wassila', 'Lucky for you two, I found one more bag of caramels. Try again, and think about Nassim this time.');
    }
    G.flags.ultDone = 1;
    if (r > 0) {
      G.flags.nassimHappy = 1; logL('ultimatum', 'story', firstOffer > 0 ? { offer: r, accepted: true, score: r <= 5 ? 3 : 2 } : { offer: -firstOffer, accepted: false, score: 1 });
      await say('Nassim', 'Okay, since you\'re fair: your sheep went east, to the port. He was sniffing the air like he smelled coffee.');
      G.flags.info = 1; STORY.afterRope();
    } else {
      logL('ultimatum', 'story', { offer: -r, accepted: false, score: 1 });
      await say('Leyla', 'Great. No caramels, and no information. Maybe... ask the pigeons? I\'m joking. Mostly.');
    }
  },
  async pigeon() {
    if (G.flags.ultDone && !G.flags.info) {
      await say('Pigeon', 'Coo. (The pigeon stares east, towards the port. It points with its whole body. It has clearly seen a sheep.)');
      await say('Leyla', 'I can\'t believe the pigeon is more helpful than Nassim. Okay. The port!');
      G.flags.info = 1; STORY.afterRope(); return;
    }
    await say('Pigeon', 'Coo.');
  },

  // =============== CHAPTER 3 : THE PORT ===============
  portNPCs(m) {
    const L = [];
    const kamel = npc(m, SPR.kamel, 8, 10, 'r', 'Ammi Kamel', () => STORY.kamel(), { marker: !G.flags.cafeDone });
    const ouarda = npc(m, SPR.ouarda, 19, 10, 'l', 'Khalti Ouarda', async () => {
      if (!G.flags.cafeDone) await say('Khalti Ouarda', 'If that old walrus Kamel cuts his price again, I\'ll cut mine. I\'ll sell coffee for FREE if I have to! (She sounds very tired.)');
      else await say('Khalti Ouarda', G.flags.cafeAlly ? 'Best afternoon in months. Kamel and I are even sharing sugar now. Don\'t tell anyone.' : 'Another price war... my feet hurt, my till is empty.');
    });
    STORY._k = kamel; STORY._o = ouarda; L.push(kamel, ouarda);
    L.push(npc(m, SPR.oldman, 6, 9, 'd', 'Customer', async () => { await say('Customer', 'Coffee for 20 dinars? I\'ve been drinking here since 7 a.m. My heart is doing a little dance.'); }));
    L.push(npc(m, SPR.student, 22, 9, 'd', 'Customer', async () => { await say('Customer', 'I don\'t care whose café it is. I go wherever it\'s cheaper. Loyalty? Never heard of her.'); }));
    L.push(npc(m, SPR.rachid, 30, 12, 'l', 'Rachid (taxi)', () => STORY.taxi()));
    L.push(npc(m, SPR.granny, 29, 13, 'u', 'Granny', async () => { await say('Granny', 'I\'m going to Les Sablettes to see my sister. I always pay my share. Always. Unlike SOME people.'); }));
    L.push(npc(m, SPR.student, 32, 13, 'u', 'Student', async () => { await say('Student', 'I\'ll put in... about what everyone else puts in. Seems fair, no?'); }));
    L.push(addNPC(m, { kind: 'img', img: SPR.cat, x: 14 * 16, y: 13 * 16, w: 10, name: 'cat', talk: async () => { await say('Cat', 'A port cat. It has seen things. Mostly fish.'); } }));
    m.onArrive = async () => {
      if (G.flags.portIntro) return; G.flags.portIntro = 1;
      chapterCard('Chapter 3', 'The Café War'); await wait(1400);
      Audio_.sfx('clang'); await say('Ammi Kamel', 'COFFEE! THIRTY DINARS!');
      await say('Khalti Ouarda', 'COFFEE! TWENTY-FIVE!');
      Audio_.sfx('clang'); G.shake = 3; await say('Ammi Kamel', 'TWENTY!!');
      await say('Leyla', 'Uh oh. The two cafés are in a price war. They look like they haven\'t slept in a week. Let\'s ask them about Bouzid.');
      objective('Ask the café owners about Bouzid');
    };
    return L;
  },
  async kamel() {
    if (G.flags.cafeDone) { await say('Ammi Kamel', G.flags.cafeAlly ? 'Your sheep jumped in Rachid\'s taxi. To Les Sablettes! Go, go!' : 'Rachid\'s taxi, to the beach. That\'s where your sheep went. Leave me to my misery.'); return; }
    await say('Ammi Kamel', 'Sheep? Yes, yes, I saw a sheep. But I\'m at WAR, young man! Every time I lower my price, she lowers hers! Every time she lowers hers, I lower mine!');
    await say('Ammi Kamel', 'You look clever. Run my prices for the afternoon rush. If my till has at least 15 coins by the end, I\'ll tell you everything about your sheep.');
    await say('Ammi Kamel', 'Normal price: customers split between our two cafés. Slash the price: I steal her customers... unless she slashes too. Then we both work like donkeys for nothing.');
    await STORY.cafeWar();
  },
  async cafeWar() {
    let me, her, hist, hist2, herMove, r, first = null; const ROUNDS = 6;
    while (true) {
    me = 0; her = 0; hist = []; hist2 = []; herMove = 'n';
    r = await encounter({ title: 'The afternoon rush begins!', rule: 'Goal: 15+ coins for Kamel. Both normal: +3 each. Only you slash: you +5, her +1. Both slash: +1 each.', foe: { sheet: SPR.ouarda, name: 'Khalti Ouarda (rival café)' }, bg: 'cafe', music: 'battle',
      hud: () => { hudCoins(8, 24, me, 'Kamel (you)', '#5ab0e8', hist, { n: '#7cd17c', s: '#ff5a5a' }); hudCoins(220, 24, her, 'Ouarda', '#ff8c9a', hist2, { n: '#7cd17c', s: '#ff5a5a' });
        box(8, 80, 92, 17, '#1d1638'); text(hist.length < ROUNDS ? 'Rush hour ' + (hist.length + 1) : 'Closing time', 54, 92, '#ffd35c', 7, 'center'); } },
      async (B) => {
        for (let i = 0; i < ROUNDS; i++) {
          const c = await ask(Y, i === 0 ? 'Customers are coming! Kamel\'s price this hour?' : 'Next wave of customers! Kamel\'s price?', ['Normal price (40 DA)', 'Slash the price (20 DA)']);
          const mine = c === 0 ? 'n' : 's'; const hers = herMove;
          hist.push(mine); hist2.push(hers);
          if (mine === 'n' && hers === 'n') { me += 3; her += 3; Audio_.sfx('register'); await say('', 'Customers split evenly. Everyone sips happily. +3 coins each.'); }
          else if (mine === 's' && hers === 'n') { me += 5; her += 1; Audio_.sfx('coin'); B.foeShake = 16; await say('', 'Everyone rushes to Kamel\'s! +5 for Kamel, +1 for Ouarda. Ouarda glares across the square.'); }
          else if (mine === 'n' && hers === 's') { her += 5; Audio_.sfx('bad'); await say('', 'Ouarda slashed her price! Everyone rushes over there. +0 for Kamel, +5 for Ouarda.'); }
          else { me += 1; her += 1; Audio_.sfx('bad'); await say('', 'Both cafés slash their prices. Both are packed, both lose money. +1 each. The waiters are crying.'); }
          herMove = mine; // she copies what Kamel did last
          if (i === 2) await say('Ammi Kamel', me >= 9 ? '(whispering) This is going well! Keep going!' : '(whispering) I\'m not sure this is working...');
        }
        await say('', 'The rush is over. Kamel has ' + me + ' coins. Ouarda has ' + her + '.');
        return me;
      });
    if (first === null) first = r;
    if (r >= 15) break;
    await loseHeart();
    await say('Ammi Kamel', 'Only ' + r + '... We\'re both exhausted and broke. Again! The evening rush is coming, let\'s do better.');
    }
    const coop = hist.filter(h => h === 'n').length;
    G.flags.cafeDone = 1; STORY._k.marker = false;
    logL('repeated', 'story', { coins: first, coop, hist: hist.join(''), score: first >= 15 ? 3 : first >= 12 ? 2 : 1 });
    const kam = STORY._k, ouar = STORY._o;
    if (r >= 15) {
      G.flags.cafeAlly = 1;
      await walkTo(ouar, kam.x + 18, kam.y, 1.5); face(ouar, kam); face(kam, ouar);
      await say('Khalti Ouarda', 'Kamel... that was the best afternoon I\'ve had in months. I didn\'t have to cut anything.');
      await say('Ammi Kamel', 'Ouarda... same. Truce? Forty dinars, both of us, every day?');
      await say('Khalti Ouarda', 'Truce. But my makrout is still better.');
      await say('Ammi Kamel', 'Young man, your sheep ate all our sugar cubes and jumped into Rachid\'s taxi. He\'s going to Les Sablettes beach! Here are your wages.'); money(80);
    } else {
      await say('Ammi Kamel', 'Only ' + r + '... Ah. We\'re both exhausted and broke. Bon. A promise is a promise.');
      await say('Ammi Kamel', 'Your sheep jumped into Rachid\'s taxi. He\'s going to Les Sablettes beach. Here, a little something for your trouble.'); money(50);
    }
    objective('Take the shared taxi to the beach');
  },
  async taxi() {
    if (!G.flags.cafeDone) { await say('Rachid (taxi)', 'Les Sablettes, 200 dinars of fuel. But I\'m not leaving yet, I\'m watching the café war. Better than TV.'); return; }
    await say('Rachid (taxi)', 'Les Sablettes? Your sheep\'s already there, he took my last ride! Ate my air freshener.');
    await say('Rachid (taxi)', 'Rules of my taxi: I need 200 dinars of fuel. Everyone puts something in this box, secretly. Nobody sees what the others put. If there\'s 200 inside, we go. If not, nobody goes.');
    await say('Leyla', 'I\'ll put in exactly what you put in, Yanis. No more, no less.');
    let tries = 0, firstPut = null;
    while (true) {
      const amounts = [0, 20, 50, 80].filter(a => a <= G.money);
      const i = await ask(Y, 'The box needs 200 DA in total. How much do you secretly put in? (You have ' + G.money + ' DA)', amounts.map(a => a === 0 ? 'Nothing. Others will pay.' : a + ' DA'));
      const you = amounts[i]; tries++; if (firstPut === null) firstPut = you;
      const student = you >= 50 ? 40 : 10, total = you + 60 + you + student;
      await say('', 'Rachid opens the box and counts... ' + total + ' dinars.');
      if (total >= 200) { money(-you); break; }
      Audio_.sfx('bad');
      await say('Rachid (taxi)', total + '. Not enough. Somebody here is being a little... economical.');
      await say('Granny', 'I put my 60! Like always! (She stares at everyone.)');
      await say('Student', 'I put in about what I thought everyone else would put in...');
      await say('', 'Nobody moves. The taxi doesn\'t move. Rachid gives everyone their money back and sighs. Time to try again.');
      await loseHeart();
    }
    logL('public', 'story', { firstPut, tries, score: firstPut >= 50 ? 3 : tries <= 2 ? 2 : 1 });
    Audio_.sfx('good');
    await say('Rachid (taxi)', 'Two hundred! Yallah, everybody in!'); Audio_.sfx('door'); Audio_.sfx('engine');
    await fadeTo(1); G.party.forEach(f => f.hidden = false);
    Audio_.sfx('engine'); await say('', 'The taxi rattles along the coast road. The granny tells everyone about her sister\'s knees. The student falls asleep on Leyla. The sea shines like a blue tray of sugar.');
    G.lock++; await goMap('beach', 3, 9, 'r', true); G.lock--; await fadeTo(0);
  },

  // =============== CHAPTER 4 : THE BEACH ===============
  beachNPCs(m) {
    const L = [];
    // pitch barrier: kids line, column x=19 between rows 3..14 except Kader's spot
    if (!G.flags.penDone) for (let y = 3; y <= 15; y++) m.solid[y][19] = 1;
    const kader = npc(m, SPR.kader, 19, 8, 'l', 'Kader', () => STORY.kader(), { marker: !G.flags.penDone });
    STORY._kader = kader; L.push(kader);
    if (!G.flags.penDone) { L.push(npc(m, SPR.kid1, 19, 5, 'l', 'Kid', async () => { await say('Kid', 'No crossing the pitch! Talk to Kader, he\'s the boss.'); })); L.push(npc(m, SPR.kid2, 19, 12, 'l', 'Kid', async () => { await say('Kid', 'Kader is the best goalie in Les Sablettes. He reads minds. That\'s what he says.'); })); }
    else { L.push(npc(m, SPR.kid1, 23, 6, 'd', 'Kid', async () => { await say('Kid', 'Kader is still sulking.'); })); L.push(npc(m, SPR.kid2, 17, 12, 'u', 'Kid', async () => { await say('Kid', 'You shot like a crazy person. He couldn\'t read you at all!'); })); }
    L.push(npc(m, SPR.rabah, 31, 12, 'd', 'Ammi Rabah', () => STORY.rabah(), { marker: G.flags.penDone && !G.flags.fishDone }));
    L.push(npc(m, SPR.hamid, 29, 13, 'r', 'Hamid', async () => { await say('Hamid', 'Fish in this bay? Plenty! As long as nobody gets greedy.'); }));
    L.push(npc(m, SPR.moh, 33, 13, 'l', 'Moh', async () => { await say('Moh', 'I take what the others take. If they grab, I grab. I\'m not the only fool leaving fish in the water.'); }));
    L.push(npc(m, SPR.shopper, 5, 11, 'u', 'Beach lady', async () => { await say('Beach lady', 'A sheep ran past me and stole a peach. I\'m not even mad. It was impressive.'); }));
    const sheep = sheepEnt(38, 12, { dir: 'l' }); STORY._sheepB = sheep; m.npcs.push(sheep);
    sheep.talk = null; sheep.solid = false;
    m.onArrive = async () => {
      if (G.flags.beachIntro) return; G.flags.beachIntro = 1;
      chapterCard('Chapter 4', 'Les Sablettes'); await wait(1400);
      Audio_.sfx('gull'); await wait(400); Audio_.sfx('baa'); await say('', 'Far away, on the rocks under the old fort, a small fluffy figure is eating seaweed.');
      await say('Leyla', 'BOUZID! He\'s on the fort rocks! We have to cross the beach... but the kids are playing football right in the way.');
      objective('Get past the football pitch');
    };
    return L;
  },
  async kader() {
    if (G.flags.penDone) { await say('Kader', 'Go on, go. And don\'t tell anyone you beat me. I have a reputation.'); return; }
    await say('Kader', 'Halt! Nobody crosses my pitch. Unless... you beat me at penalties. Five shots. Score three, and you pass.');
    await say('Kader', 'Fair warning: I read minds. I see EVERYTHING.');
    await STORY.penalties();
  },
  async penalties() {
    const hist = G.penHist || (G.penHist = []); let attempts = 0, best = 0;
    const SIDES = ['left', 'middle', 'right'];
    while (true) {
      attempts++;
      let goals = 0, shot = -1, guess = -1, anim = 0, kicks = 0;
      const kx = [104, 160, 216];
      await encounter({ title: attempts === 1 ? 'PENALTY SHOOTOUT!' : 'REMATCH! Kader remembers everything...', rule: 'Goal: score 3 goals out of 5. Kader dives where he thinks you will shoot.', foe: null, bg: 'sea', music: 'battle',
        hud: (c, t) => {
          // goal
          ctx.fillStyle = '#7cc25a'; ctx.fillRect(40, 96, 240, 30);
          ctx.fillStyle = OL; ctx.fillRect(78, 28, 166, 72); ctx.fillStyle = '#e8eef2'; ctx.fillRect(80, 30, 162, 68);
          ctx.fillStyle = '#c9d6e0'; for (let i = 82; i < 240; i += 6) ctx.fillRect(i, 32, 1, 64); for (let j = 34; j < 96; j += 6) ctx.fillRect(82, j, 158, 1);
          ctx.fillStyle = '#fff'; ctx.fillRect(78, 28, 166, 3); ctx.fillRect(78, 28, 3, 72); ctx.fillRect(241, 28, 3, 72);
          // keeper
          let kxp = 160; if (anim > 0 && guess >= 0) kxp = 160 + (kx[guess] - 160) * Math.min(1, (40 - anim) / 14);
          const dive = anim > 0 && guess !== 1 && guess >= 0;
          ctx.save(); ctx.translate(kxp, 96); if (dive) ctx.rotate((guess === 0 ? -1 : 1) * Math.min(1, (40 - anim) / 14) * 1.2);
          ctx.drawImage(SPR.kader, 0, 0, 16, 24, -16, -48, 32, 48); ctx.restore();
          // ball
          let bx = 160, by = 122; if (anim > 0 && shot >= 0) { const k = Math.min(1, (40 - anim) / 12); bx = 160 + (kx[shot] - 160) * k; by = 122 - 64 * k + (shot === 1 ? 10 * k : 0); }
          ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(bx - 1, by - 1, 2, 2);
          if (anim > 0) anim--;
          box(8, 26, 80, 18, '#1d1638'); text('Goals ' + goals + ' / ' + kicks, 48, 38, '#ffd35c', 8, 'center', 700);
        } },
        async (B) => {
          for (let k = 0; k < 5; k++) {
            const taunt = ['I\'m diving LEFT this time. Or am I?', 'I know exactly where you\'re shooting.', 'Your eyes told me everything.', 'Same as last time, I bet.', 'Last chance, champion.'][k];
            const i = await ask('Kader', taunt, ['Shoot left', 'Shoot middle', 'Shoot right']);
            // Kader predicts: repeats, or most frequent, else random
            let pred;
            const n = hist.length;
            if (n >= 2 && hist[n - 1] === hist[n - 2]) pred = hist[n - 1];
            else if (n >= 3) { const c = [0, 0, 0]; hist.slice(-6).forEach(h => c[h]++); const mx = Math.max(...c); pred = c.indexOf(mx); if (c.filter(v => v === mx).length > 1) pred = n >= 1 && c[hist[n - 1]] === mx ? hist[n - 1] : pred; }
            else if (n >= 1) pred = hist[n - 1];
            else pred = (Math.random() * 3) | 0;
            guess = Math.random() < .78 ? pred : (Math.random() * 3) | 0;
            shot = i; hist.push(i); anim = 40; kicks++; Audio_.sfx('kick');
            await frames(36);
            if (guess === shot) { Audio_.sfx('bad'); B.foeShake = 0; await say('Kader', ['SAVED! Too easy.', 'Ha! I knew it!', 'Mind reader, I told you.'][k % 3]); }
            else { goals++; Audio_.sfx('cheer'); await say('', guess === 1 ? 'GOOOAL! Kader just stood in the middle. Wrong guess!' : 'GOOOAL! Kader dove the wrong way!'); }
            if (goals >= 3 || goals + (4 - k) < 3) break;
          }
        });
      best = Math.max(best, goals);
      if (goals >= 3) break;
      await say('Kader', 'Only ' + goals + '? Ha! You\'re as predictable as the 6 p.m. call to prayer. Want a rematch? I never say no to winning.');
      await say('Leyla', 'He\'s just watching what you did before and guessing you\'ll do it again...');
      await loseHeart();
    }
    // predictability: how often the shot equalled the previous shot
    let rep = 0; for (let i = 1; i < hist.length; i++) if (hist[i] === hist[i - 1]) rep++;
    logL('mixed', 'story', { attempts, kicks: hist.length, repeats: rep, score: attempts === 1 ? 3 : attempts === 2 ? 2 : 1 });
    G.flags.penDone = 1; STORY._kader.marker = false;
    await say('Kader', 'Okay, okay. You can pass. How did you... I couldn\'t read you at all. Respect, khoya.');
    for (let y = 3; y <= 15; y++) G.map.solid[y][19] = 0;
    await walkTo(STORY._kader, 21 * 16, 4 * 16 + 4, 2);
    objective('Find a way to the fort rocks');
    const rb = G.map.npcs.find(n => n.name === 'Ammi Rabah'); if (rb) rb.marker = true;
  },
  async rabah() {
    if (!G.flags.penDone) { await say('Ammi Rabah', 'Kids and their football. In my day we played with a ball made of socks.'); return; }
    if (G.flags.fishDone) { await STORY.fort(); return; }
    await say('Ammi Rabah', 'That\'s your sheep on the fort rocks? Ha! Only way there is by boat, and the tide is coming in.');
    await say('Ammi Rabah', 'I\'ll row you there after the morning fishing. Help us out. The bay feeds four families: me, Hamid, Moh... and today, you.');
    await say('Ammi Rabah', 'The bay has 20 fish. Every morning, each of us four takes some.');
    await say('Ammi Rabah', 'At night, the fish we leave behind have babies. Leave a lot, and the bay fills up again. Leave a few, and it stays almost empty.');
    await say('Ammi Rabah', 'If the bay ever hits zero, it\'s over: no fish, no babies. Hamid and Moh copy whatever you do. Let\'s fish for four mornings.');
    await STORY.fishing();
  },
  async fishing() {
    const DAYS = 4; let stock, mine, lastMe, log, collapsed, attempt = 0, first = null;
    while (true) {
      attempt++; stock = 20; mine = 0; lastMe = 0; log = []; collapsed = false;
      await encounter({ title: attempt === 1 ? 'Four mornings of fishing!' : 'The bay is full again. Let\'s try again!', rule: 'Goal: fish for 4 mornings without emptying the bay. The fish you leave behind multiply at night.', foe: { img: P.boat, name: 'The bay of Les Sablettes', scale: 2, y: 96 }, bg: 'sea', music: 'beach',
        hud: (c, t) => {
          box(8, 26, 104, 60, '#123a5a'); text('Fish in the bay: ' + stock, 14, 38, '#bff3ff', 7);
          for (let i = 0; i < Math.min(stock, 30); i++) { const fx = 16 + (i % 10) * 9 + Math.sin(t / 10 + i) * 1.5, fy = 46 + Math.floor(i / 10) * 10; ctx.fillStyle = OL; ctx.fillRect(fx - 1, fy - 1, 8, 5); ctx.fillStyle = '#ffb84a'; ctx.fillRect(fx, fy, 5, 3); ctx.fillRect(fx + 5, fy - 1, 2, 5); }
          box(8, 88, 104, 18, '#1d1638'); text('Morning ' + Math.min(DAYS, log.length + 1) + '/' + DAYS + '   Your catch: ' + mine, 14, 100, '#ffd35c', 7);
        } },
        async (B) => {
          for (let d = 0; d < DAYS; d++) {
            const opts = [1, 2, 3, 5];
            const i = await ask(Y, 'Morning ' + (d + 1) + '. How many fish do you take?', opts.map(o => 'Take ' + o + ' fish'));
            const want = opts[i];
            const others = lastMe >= 3 ? [2, 4, 4] : [2, 2, 2];
            if (lastMe >= 3) await say('Moh', 'The kid took a lot yesterday! Then I\'m taking more too. Hamid, you too!');
            const demand = want + others.reduce((a, b) => a + b, 0);
            let got = want;
            if (demand > stock) { got = Math.floor(stock * want / demand); stock = 0; } else stock -= demand;
            mine += got; lastMe = want; log.push(want); Audio_.sfx('splash');
            await say('', 'You take ' + got + '. Rabah takes ' + others[0] + ', Hamid ' + others[1] + ', Moh ' + others[2] + '. ' + (stock > 0 ? stock + ' fish are left in the bay.' : 'The nets come up... EMPTY. There\'s nothing left in the bay.'));
            if (stock <= 0) { collapsed = true; Audio_.sfx('bad'); await say('Ammi Rabah', 'Empty. No fish, no babies, no fish tomorrow. Ya Rabbi... what have we done?'); break; }
            const grow = Math.min(20, stock * 2) - stock; stock += grow;
            if (d < DAYS - 1) { Audio_.sfx('coin'); await say('', 'Overnight, the fish have babies. +' + grow + ' fish. The bay now has ' + stock + '.'); }
          }
          if (!collapsed) await say('Ammi Rabah', 'Four good mornings and the bay is still full of life. That\'s how my father fished, and his father.');
        });
      if (first === null) first = { collapsed, stock, mine, choices: log.join(',') };
      if (!collapsed) break;
      await loseHeart();
      await say('Ammi Rabah', 'Allah is generous: the current brought new fish into the bay. But this time, leave enough for tomorrow.');
    }
    G.flags.fishDone = 1; G.flags.fishOK = !first.collapsed;
    logL('commons', 'story', { taken: first.mine, endStock: first.stock, collapsed: first.collapsed, attempts: attempt, choices: first.choices, score: first.collapsed ? 1 : (first.stock >= 10 ? 3 : 2) });
    await say('Ammi Rabah', 'A deal is a deal. Get in the boat, both of you. Let\'s go get that sheep.');
    await STORY.fort();
  },
  async fort() {
    const p = G.player, sh = STORY._sheepB;
    await fadeTo(1);
    Audio_.sfx('splash'); Audio_.sfx('gull'); await say('', 'Ammi Rabah rows you across the bay. Seagulls laugh at you. Leyla gets splashed and is NOT happy about it.');
    p.x = 36 * 16 + 8; p.y = 12 * 16 + 4; p.dir = 'r'; G.party.forEach(f => { f.x = p.x - 14; f.y = p.y; }); snapCam();
    await fadeTo(0);
    Audio_.sfx('baa'); await say('Bouzid', 'Baaa?');
    await say(Y, 'Got you, you fluffy criminal!');
    if (G.flags.gotMint) await say('', 'You hold out Ammi Said\'s mint. Bouzid trots over, eyes shining. You slip the rope around his neck.');
    else await say('', 'After a dramatic chase around one single rock, you slip the rope around Bouzid\'s neck.');
    Audio_.play('zero');
    await say('???', 'Well, well, well. What a MAGNIFICENT ram.');
    const zero = addNPC(G.map, { sheet: SPR.zero, x: 33 * 16, y: 12 * 16 + 4, dir: 'r', name: 'Zero' });
    await walkTo(zero, p.x - 26, p.y, 1.4); face(zero, p); face(p, zero);
    Audio_.sfx('laugh'); await say('Zero', 'They call me Zero. You know why? In every game, somebody wins and somebody loses. Zero-sum, baby! And Zero never loses.');
    await say('Zero', 'Nice sheep. I\'ll take him. Look, Bouzid, a golden carrot!');
    if (G.flags.rope === 'fofo') {
      G.shake = 8; Audio_.sfx('bad'); await say('', 'Bouzid lunges for the carrot. Fofo\'s shiny rope snaps like a dry noodle.');
      await say('Leyla', 'The "best rope in Africa"?! He promised with his FACE!');
      logL('signal', 'story', { snapped: true }); await loseHeart();
    } else {
      Audio_.sfx('splash'); await say('', 'Bouzid lunges for the carrot. Hadj Tahar\'s rope holds like iron, but Bouzid pulls so hard that YOU go flying instead. Splash.');
      await say('Leyla', 'At least the rope held. That old man knew his rope.');
    }
    await walkTo(sh, zero.x - 18, zero.y, 3);
    Audio_.sfx('laugh'); await say('Zero', 'Ha! Want him back? Come to my rooftop in Bab El Oued tonight. Play my seven games. Win, and he\'s yours. Lose, and he\'s MY Eid dinner! HAHAHA!');
    await fadeTo(1); zero.hidden = true; sh.hidden = true;
    Audio_.sfx('engine'); await say('', 'Zero zooms off in a tiny motorboat, with Bouzid sitting proudly at the front like a captain.');
    await say('Leyla', 'Okay. Nobody steals our sheep. We\'re going to that rooftop.');
    await say('', 'Back home, Mani listens to the whole story, then quietly puts on her slippers. "I\'m coming too," she says. Nobody dares argue.');
    G.flags.ch4done = 1; saveGame('finale');
    await FINALE.start();
  }
};

// chicken sprite
const CHICK = [0, 1].map(f => mk(10, 10, (x, y) => { if (y <= 1 && x >= 6 && x <= 7) return '#d33'; if (y >= 2 && y <= 4 && x >= 5 && x <= 8) { if (x === 7 && y === 3) return '#111'; return '#fff'; } if (x === 9 && y === 3) return '#f0a020'; if (y >= 4 && y <= 7 && x >= 1 && x <= 8) return (x < 3 && y < 6) ? '#eee' : '#fff'; if (y >= 8 && (x === 4 || x === (f ? 7 : 6))) return '#f0a020'; return null; }));
