// ===== finale.js : Zero's rooftop games (~15 min) — the hidden test =====
'use strict';
function predictNext(hist) { // pattern-reading opponent used by Kader and Zero's cousin
  const n = hist.length;
  if (n >= 2 && hist[n - 1] === hist[n - 2]) return hist[n - 1];
  if (n >= 3) { const c = [0, 0, 0]; hist.slice(-6).forEach(h => c[h]++); const mx = Math.max(...c); return c.indexOf(mx); }
  if (n >= 1) return hist[n - 1];
  return (Math.random() * 3) | 0;
}
function allies() {
  const a = [];
  if (G.flags.rayanAlly) a.push(['rayan', 'Rayan']);
  if (G.flags.cafeAlly) { a.push(['kamel', 'Ammi Kamel']); a.push(['ouarda', 'Khalti Ouarda']); }
  if (G.flags.nassimHappy) a.push(['nassim', 'Nassim']);
  if (G.flags.fishOK) a.push(['rabah', 'Ammi Rabah']);
  if (G.flags.rope === 'tahar') a.push(['tahar', 'Hadj Tahar']);
  if ((G.L.public && G.L.public.story && G.L.public.story.firstPut >= 50)) a.push(['granny', 'the taxi granny']);
  if (G.flags.dobAlly) a.push(['dob', 'Dob']);
  if (G.flags.bouhmidAlly) a.push(['bouhmid', 'Bouhmid']);
  if (G.flags.wassilaAlly) a.push(['wassila', 'Khalti Wassila']);
  if (G.flags.zohraAlly) a.push(['zohra', 'Khalti Zohra']);
  return a;
}

const FINALE = {
  async start() {
    takeSnap('finale');
    G.party = [Ent({ sheet: SPR.leyla, solid: false, name: 'Leyla' })];
    G.lock++;
    await goMap('roof', 2, 8, 'r', true);
    G.lock++; await fadeTo(0);
    chapterCard('Finale', 'Zero\'s Grand Game'); await wait(1600);
    await say('', 'Night falls over Bab El Oued. The rooftops glow orange. Somewhere, a radio plays chaabi music. Somewhere else, a sheep is being held hostage.');
    Audio_.sfx('clang'); await say('Zero (loudspeaker)', 'WELCOME, little Yanis, to ZERO\'S GRAND GAME! Seven games, four rooftops. Make it to my stage and maybe, MAYBE, you get your sheep back!');
    await say('Zero (loudspeaker)', 'Remember the rule: in every game, someone wins and someone loses. And it\'s never Zero!');
    objective('Cross the rooftops to Zero\'s stage');
    G.lock -= 2;
  },
  roofNPCs(m) {
    const F = G.flags;
    const gate = (gx, open) => { for (let y = 2; y <= 14; y++) m.solid[y][gx] = 1; if (open) { m.solid[8][gx] = 0; m.solid[9][gx] = 0; } };
    gate(10, F.f1); gate(21, F.f2 && F.f3); gate(32, F.f4 && F.f5);
    FINALE.m = m;
    npc(m, SPR.dib, F.f1 ? 8 : 9, F.f1 ? 6 : 8, 'l', 'Dib', () => FINALE.t1(), { marker: !F.f1 });
    const g1 = npc(m, SPR.dib, 14, 6, 'd', 'Dib', () => FINALE.t2(), { marker: !F.f2 });
    const g2 = npc(m, makeChar({ hair: '#5a3a2a', skin: '#e2ad84', shirt: '#7a7f88', pants: '#2a2a33', shades: true, cap: true, capCol: '#c2324b' }), 17, 6, 'd', 'Dob', () => FINALE.t2(), { marker: !F.f2 });
    npc(m, SPR.bouhmid, F.f3 ? 19 : 20, F.f3 ? 5 : 8, 'l', 'Bouhmid', () => FINALE.t3(), { marker: !F.f3 });
    npc(m, SPR.wassila, 25, 5, 'd', 'Khalti Wassila', () => FINALE.t4(), { marker: !F.f4 });
    npc(m, SPR.granny, 28, 11, 'u', 'Khalti Zohra', () => FINALE.t5(), { marker: !F.f5 });
    npc(m, SPR.dib, 36, 10, 'l', 'Dib', () => FINALE.t6(), { marker: !F.f6 });
    const zero = npc(m, SPR.zero, 40, 8, 'l', 'Zero', () => FINALE.t7(), { marker: true });
    const sh = sheepEnt(42, 7, { dir: 'l' }); sh.talk = null; m.npcs.push(sh);
    FINALE.zero = zero; FINALE.sheep = sh;
  },
  done(k, gx) { G.flags[k] = 1; const n = G.map.npcs.find(e => e.talking); if (n) n.marker = false; },
  openGate(gx) { G.map.solid[8][gx] = 0; G.map.solid[9][gx] = 0; Audio_.sfx('door'); toast('The plank bridge is open!'); },

  // ---- Trial 1: the doors (focal point / coordination) ----
  async t1() {
    if (G.flags.f1) { await say('Dib', 'Go on. Next roof. My twin is waiting. He\'s the honest one. Or am I?'); return; }
    await say('Dib', 'Game one! My cousins have taken your sister to the roof across the street. She is standing in front of five doors, exactly like these.');
    await say('Dib', 'You each pick a door. No shouting, no signs, no phones. If you pick the SAME door, you both get through. If not... try again.');
    const leyla = G.party; G.party = [];
    let tries = 0, first = null;
    await encounter({ title: 'Game 1: The Five Doors', rule: 'Goal: open the same door as Leyla. She can\'t see you or hear you. Think about which door she will pick.', foe: null, bg: 'zero', music: 'zero',
      hud: () => {
        for (let i = 0; i < 5; i++) { const x = 18 + i * 40; box(x - 3, 30, 30, 60, '#2a1d4a'); ctx.drawImage(i === 3 ? P.blueDoor : P.greenDoor, x, 35, 24, 48); text(String(i + 1), x + 12, 100, '#ffd35c', 9, 'center', 700); }
        if (tries) text('Attempts: ' + tries, 160, 112, '#fff', 7, 'center');
      } },
      async (B) => {
        while (true) {
          const i = await ask(Y, 'Leyla is choosing right now, across the street. Which door?', ['Door 1', 'Door 2', 'Door 3', 'Door 4', 'Door 5']);
          tries++; if (first === null) first = i;
          if (i === 3) { Audio_.sfx('good'); await say('', 'You open door 4... and through the gap between buildings you see Leyla, opening door 4 too, grinning.'); break; }
          Audio_.sfx('bad'); await say('', 'You open door ' + (i + 1) + '. Across the street, Leyla opens a different door and throws her hands in the air.'); await loseHeart();
        }
      });
    G.party = leyla;
    logL('focal', 'final', { first: first + 1, tries, score: tries === 1 ? 3 : tries === 2 ? 2 : 1 });
    await say('Leyla', tries === 1 ? 'The blue one, obviously! It was the only one that was different.' : 'Yanis... the BLUE one. It was the only different door!');
    G.flags.f1 = 1; G.map.npcs.forEach(n => { if (n.name === 'Dib' && n.x < 11 * 16) { n.marker = false; n.x = 8 * 16 + 8; n.y = 6 * 16 + 12; } });
    FINALE.openGate(10);
  },

  // ---- Trial 2: two guides (signalling: cheap talk vs. a costly promise) ----
  async t2() {
    if (G.flags.f2) { await say('Dob', 'A deal is a deal. I keep my word, you keep... well, you gave my phone back. Thanks.'); return; }
    await say('', 'The roof is a maze of hanging bedsheets. Two identical-looking guides step forward.');
    await say('Dib', 'Follow ME! I\'m the most honest man in Algiers! Wallah wallah wallah. Ask anyone. Actually don\'t ask anyone.');
    await say('Dob', 'Follow me. Here, hold my brand-new phone. If I lead you the wrong way, keep it.');
    let first = null, tries = 0;
    await encounter({ title: 'Game 2: Pick a Guide', rule: 'Goal: pick the guide who will really lead you through the laundry maze.', foe: null, bg: 'zero', music: 'zero',
      hud: (c, t) => { const b = Math.sin(t / 12) * 2; ctx.drawImage(SPR.dib, 0, 0, 16, 24, 70, 30 + b, 48, 72); ctx.drawImage(G.map.npcs.find(n => n.name === 'Dob').sheet, 0, 0, 16, 24, 200, 30 - b, 48, 72);
        box(62, 104, 64, 16, '#2a1d4a'); text('Dib', 94, 115, '#ffd35c', 8, 'center', 700); box(192, 104, 64, 16, '#2a1d4a'); text('Dob', 224, 115, '#ffd35c', 8, 'center', 700); } },
      async () => {
        while (true) {
          const i = await ask(Y, 'Who do you follow through the laundry maze?', ['Follow Dib ("Trust me, wallah!")', 'Follow Dob (he hands you his phone)'], { wide: true });
          tries++; if (first === null) first = i;
          if (i === 1) { Audio_.sfx('good'); await say('', 'Dob leads you straight through the sheets to the other side. You hand his phone back. He looks relieved.'); break; }
          Audio_.sfx('swoosh'); Audio_.sfx('laugh'); await say('', 'Dib leads you in a big circle. You end up wrapped in a wet bedsheet like a burrito, back where you started. Dib is laughing.'); await loseHeart();
        }
      });
    logL('signal', 'final', { first: first === 1 ? 'Dob' : 'Dib', tries, score: first === 1 ? 3 : 1 }); if (first === 1) G.flags.dobAlly = 1;
    G.flags.f2 = 1; G.map.npcs.forEach(n => { if (n.name === 'Dib' || n.name === 'Dob') n.marker = false; });
    if (G.flags.f3) FINALE.openGate(21);
  },

  // ---- Trial 3: Bouhmid's offers (ultimatum, this time you are the one who answers) ----
  async t3() {
    if (G.flags.f3) { await say('Bouhmid', 'Mmm. Makrout. Go, go.'); return; }
    if (!G.flags.f2) { await say('Bouhmid', 'Get through the laundry maze first, little man.'); return; }
    await say('Bouhmid', 'Game three. I have 4 plates of makrout, 10 on each plate. This time I do the sharing.');
    await say('Bouhmid', 'For each plate, I tell you how many you get. You say yes or no. If you say no, the pigeons eat the whole plate. Nobody gets any.');
    await say('Zero (loudspeaker)', 'Walk away with at least 9 makrout, or you lose!');
    let attempt = 0, firstTotal = null, firstReply = null;
    while (true) {
      attempt++;
      let offer = 1, total = 0, plate = 0; const hist = [];
      await encounter({ title: attempt === 1 ? 'Game 3: Bouhmid\'s Offers' : 'Game 3, again! Four fresh plates.', rule: 'Goal: end with 9+ makrout from 4 plates. Bouhmid offers you a share of each plate. Say no, and the pigeons eat that plate.', foe: { sheet: SPR.bouhmid, name: 'Bouhmid' }, bg: 'gold', music: 'zero',
        hud: () => {
          const X = 214; box(X, 26, 98, 46, '#1d1638'); text('Plate ' + Math.min(4, plate + 1) + ' of 4', X + 49, 37, '#cfc6e8', 7, 'center');
          for (let i = 0; i < 10; i++) { const mx = X + 9 + i * 8, mine = i < offer; ctx.fillStyle = OL; ctx.fillRect(mx - 1, 43, 8, 8); ctx.fillStyle = mine ? '#ffd35c' : '#8a5a2a'; ctx.fillRect(mx, 44, 6, 6); }
          text('You: ' + offer + '   Him: ' + (10 - offer), X + 49, 64, '#ffd35c', 7, 'center', 700);
          hudCoins(8, 24, total, 'Your makrout', '#ffd35c', hist, { y: '#7cd17c', n: '#ff5a5a' });
        } },
        async (B) => {
          for (plate = 0; plate < 4; plate++) {
            const line = ['Plate one. ' + offer + ' for you, ' + (10 - offer) + ' for me. Generous, no?', 'Plate two. ' + offer + ' for you, ' + (10 - offer) + ' for me.', 'Plate three. ' + offer + ' for you. Take it or leave it.', 'Last plate! ' + offer + ' for you.'][plate];
            const i = await ask('Bouhmid', line, ['Yes, I take ' + offer, 'No! Feed the pigeons']);
            if (firstReply === null) firstReply = { offer, yes: i === 0 };
            if (i === 0) {
              total += offer; hist.push('y'); Audio_.sfx('coin');
              await say('Bouhmid', offer <= 2 ? 'Hehe. Easy. Same deal next time, little man.' : 'Good, good. We both eat.');
            } else {
              hist.push('n'); B.foeShake = 16; Audio_.sfx('bad');
              await say('', 'A cloud of pigeons swoops down. The whole plate is gone. Bouhmid stares at the empty plate.');
              if (offer < 5) { offer = Math.min(5, offer + 2); await say('Bouhmid', 'Okay, okay! You don\'t take crumbs. Next plate: ' + offer + ' for you.'); }
              else await say('Bouhmid', 'Half and half, and you still said no?! Pfff.');
            }
          }
          await say('', 'Four plates later, you have ' + total + ' makrout.');
        });
      if (firstTotal === null) firstTotal = total;
      if (total >= 9) break;
      await say('Zero (loudspeaker)', 'Only ' + total + ' makrout! Crumbs for the crumb! Again!'); await loseHeart();
    }
    logL('ultimatum', 'final', { firstTotal, firstReply, attempts: attempt, score: firstTotal >= 9 ? 3 : attempt === 2 ? 2 : 1 }); if (firstTotal >= 9) G.flags.bouhmidAlly = 1;
    await say('Bouhmid', 'You know what? Somebody who says no to crumbs... that\'s somebody you respect. Here, have one more. For the road.');
    G.flags.f3 = 1; const b = G.map.npcs.find(n => n.name === 'Bouhmid'); if (b) { b.marker = false; b.x = 19 * 16 + 8; b.y = 5 * 16 + 12; }
    if (G.flags.f2) FINALE.openGate(21);
  },

  // ---- Trial 4: shared clothesline (repeated prisoner's dilemma with an accident) ----
  async t4() {
    if (G.flags.f4) { await say('Khalti Wassila', 'Dry shirts and a good neighbour. What more do you need?'); return; }
    await say('Khalti Wassila', 'Oh, it\'s you, from the souk! Zero says I have to play too. We share this clothesline: each round, we each hang our wet laundry.');
    await say('Khalti Wassila', 'If we both share the line, everything dries. If one of us hogs it, the hogger dries more and the other gets nothing. If we both hog... it\'s a tangled mess.');
    await say('Zero (loudspeaker)', 'You need at least 9 dry shirts by the end! Let\'s see who betrays whom!');
    let firstScore = null, attempt = 0;
    while (true) {
      attempt++;
      let me = 0, her = 0, herNext = 'c'; const hist = [], hist2 = [];
      await encounter({ title: attempt === 1 ? 'Game 4: The Clothesline' : 'Game 4, again! Fresh wet laundry!', rule: 'Goal: 9+ dry shirts in 6 rounds. Both share: +2 each. Only you hog: you +3, her 0. Both hog: +1 each.', foe: { sheet: SPR.wassila, name: 'Khalti Wassila' }, bg: 'cafe', music: 'zero',
        hud: () => { hudCoins(8, 24, me, 'Your shirts', '#5ab0e8', hist, { c: '#7cd17c', h: '#ff5a5a' }); hudCoins(220, 24, her, 'Her shirts', '#ff8c9a', hist2, { c: '#7cd17c', h: '#ff5a5a', w: '#ffd35c' }); box(8, 80, 92, 17, '#1d1638'); text('Round ' + Math.min(6, hist.length + 1) + ' of 6 · need 9', 54, 92, '#ffd35c', 7, 'center', 500, false, 86); } },
        async (B) => {
          for (let r = 0; r < 6; r++) {
            const i = await ask(Y, 'Round ' + (r + 1) + '. The laundry is wet. What do you do?', ['Share the line', 'Hog the line']);
            const mine = i === 0 ? 'c' : 'h'; let hers = herNext, wind = false;
            if (r === 2 && hers === 'c') { hers = 'h'; wind = true; }
            hist.push(mine); hist2.push(wind ? 'w' : hers);
            if (wind) Audio_.sfx('wind'); if (wind) await say('', 'WHOOSH! A gust of wind blows Khalti Wassila\'s bedsheets all over your half of the line! (She didn\'t mean to... did she?)');
            if (mine === 'c' && hers === 'c') { me += 2; her += 2; await say('', 'You share. Everything dries nicely. +2 shirts each.'); }
            else if (mine === 'h' && hers === 'c') { me += 3; her += 0; B.foeShake = 12; await say('', 'You hog the line! +3 dry shirts for you, Khalti Wassila\'s laundry stays soaking wet.'); }
            else if (mine === 'c' && hers === 'h') { me += 0; her += 3; await say('', 'Your laundry gets pushed off the line. +0 for you, +3 for her.'); }
            else { me += 1; her += 1; Audio_.sfx('bad'); await say('', 'You both yank the line back and forth. Tangled. +1 shirt each.'); }
            herNext = mine; // she answers what you did last
            if (wind) await say('Khalti Wassila', 'Ya Rabbi, sorry! That was the wind, I swear!');
          }
          await say('', 'Final count: ' + me + ' dry shirts for you.');
        });
      if (firstScore === null) firstScore = me;
      if (me >= 9) break;
      await say('Zero (loudspeaker)', 'Only ' + me + '! HA! Again, again!'); await loseHeart();
    }
    logL('repeated', 'final', { firstScore, attempts: attempt, score: firstScore >= 10 ? 3 : firstScore >= 9 ? 2 : 1 }); if (firstScore >= 9) G.flags.wassilaAlly = 1;
    await say('Khalti Wassila', 'You\'re a good neighbour, Yanis. Your mother raised you well. Tell her I said so. And that I want her couscous recipe.');
    G.flags.f4 = 1; const w = G.map.npcs.find(n => n.name === 'Khalti Wassila'); if (w) w.marker = false;
    if (G.flags.f5) FINALE.openGate(32);
  },

  // ---- Trial 5: the water tank during a water cut (commons) ----
  async t5() {
    if (G.flags.f5) { await say('Khalti Zohra', 'The tank is still singing. Good boy.'); return; }
    await say('Khalti Zohra', 'Zero\'s game five: a water cut! No running water for four days. Four families share this one tank, and yours is one of them.');
    await say('Khalti Zohra', 'Each day, every family fills some buckets. Each night, a little water drips back in. You need 6 buckets over the four days.');
    await say('Khalti Zohra', 'But if the tank runs dry, nobody gets water. And careful: the neighbours copy whatever you take.');
    let first = null, attempt = 0;
    while (true) {
      attempt++;
      let tank = 20, mine = 0, last = 0, dry = false;
      await encounter({ title: attempt === 1 ? 'Game 5: The Water Cut' : 'Game 5, again! The tank is full again.', rule: 'Goal: collect 6 buckets in 4 days without emptying the tank. The neighbours copy what you take.', foe: { img: P.tank, name: 'The shared water tank', scale: 2, y: 100 }, bg: 'sea', music: 'zero',
        hud: () => { hudMeter(8, 24, 116, 'Water in the tank: ' + tank, tank, 20, tank > 8 ? '#5ab0e8' : '#ff8c2a'); box(8, 54, 116, 18, '#1d1638'); text('Your buckets: ' + mine + ' (need 6)', 15, 66, '#ffd35c', 7); } },
        async () => {
          for (let d = 0; d < 4; d++) {
            const i = await ask(Y, 'Day ' + (d + 1) + '. How many buckets do you take?', ['1 bucket', '2 buckets', '3 buckets', '4 buckets']);
            const want = i + 1; const each = last >= 3 ? 4 : 2;
            if (last >= 3) await say('Khalti Zohra', 'The Benalis saw you take ' + last + ' yesterday. Now everyone is grabbing ' + each + '!');
            const demand = want + each * 3;
            if (demand > tank) { dry = true; mine += Math.floor(tank * want / demand); tank = 0; Audio_.sfx('bad'); await say('', 'Everyone lowers their buckets... and they scrape the bottom. The tank is DRY. Four families, zero water.'); break; }
            tank -= demand; mine += want; last = want; Audio_.sfx('pour');
            await say('', 'You take ' + want + '. The other three families take ' + each + ' each. ' + tank + ' left.');
            if (d < 3) { tank = Math.min(20, tank + 6); await say('', 'Overnight, the trickle refills the tank. It now holds ' + tank + '.'); }
          }
        });
      const pass = !dry && mine >= 6;
      if (first === null) first = { pass, mine, dry };
      if (pass) break;
      await say('Khalti Zohra', dry ? 'Dry! Let\'s try that again, and this time, think of the whole building.' : 'You only got ' + mine + ' buckets. You need at least 6. Try again.'); await loseHeart();
    }
    logL('commons', 'final', { firstPass: first.pass, attempts: attempt, score: first.pass ? 3 : attempt === 2 ? 2 : 1 }); if (first.pass) G.flags.zohraAlly = 1;
    await say('Khalti Zohra', 'Four days, and the tank survived. You know, the building has had water cuts for thirty years. This is exactly how we survive them.');
    G.flags.f5 = 1; const z = G.map.npcs.find(n => n.name === 'Khalti Zohra'); if (z) z.marker = false;
    if (G.flags.f4) FINALE.openGate(32);
  },

  // ---- Trial 6: hide the bell (mixed strategy) ----
  async t6() {
    if (G.flags.f6) { await say('Dib', 'Three dishes and I couldn\'t read you. My cousin Kader told me about you.'); return; }
    if (!G.items.includes('bell')) { G.items.push('bell'); await say('Leyla', 'Here, take this. Mani found an old bell at home. It\'s not Bouzid\'s, but Zero won\'t know.'); }
    await say('Dib', 'Game six! Each round, you hide the bell under one of these three satellite dishes. I guess where it is. If I find it, I keep it.');
    await say('Dib', 'Seven rounds. Keep the bell hidden at least four times and you pass. My cousin Kader taught me to read minds.');
    const hist = []; let firstOK = null, attempt = 0;
    while (true) {
      attempt++;
      let safe = 0, round = 0, pick = -1, guess = -1, showT = 0;
      await encounter({ title: attempt === 1 ? 'Game 6: Hide the Bell' : 'Game 6, again! Dib remembers everything.', rule: 'Goal: keep the bell hidden at least 4 times out of 7. Dib guesses from your past choices.', foe: null, bg: 'zero', music: 'battle',
        hud: (c, t) => {
          for (let i = 0; i < 3; i++) { const x = 70 + i * 90; ctx.drawImage(P.dish, x - 18, 40, 36, 40); text(['Left', 'Middle', 'Right'][i], x, 96, '#fff', 8, 'center', 700);
            if (showT > 0 && i === pick) { ctx.fillStyle = OL; ctx.fillRect(x - 5, 80, 10, 9); ctx.fillStyle = '#ffd24a'; ctx.fillRect(x - 4, 81, 8, 7); }
            if (showT > 0 && i === guess) { ctx.drawImage(SPR.dib, 0, 0, 16, 24, x - 12, 70, 24, 36); } }
          if (showT > 0) showT--;
          box(8, 26, 92, 18, '#1d1638'); text('Hidden ' + safe + ' / ' + round, 54, 38, '#ffd35c', 8, 'center', 700);
        } },
        async () => {
          for (let r = 0; r < 7; r++) {
            const i = await ask('Dib', ['Hide it. I\'m not looking. (He is looking.)', 'Where will it be this time...', 'I see it in your eyes.', 'Hmm hmm hmm.', 'You always do the same thing, you know.', 'Getting nervous?', 'Last one!'][r], ['Under the left dish', 'Under the middle dish', 'Under the right dish']);
            const pred = predictNext(hist); guess = Math.random() < .8 ? pred : (Math.random() * 3) | 0;
            pick = i; hist.push(i); round++; showT = 999; Audio_.sfx('clang');
            if (guess === i) { Audio_.sfx('bad'); await say('Dib', 'FOUND IT! Ha!'); } else { safe++; Audio_.sfx('good'); await say('', 'Dib lifts the wrong dish. Nothing! The bell stays hidden.'); }
            showT = 0;
            if (safe >= 4 || (round - safe) > 3) break;
          }
        });
      const ok = safe >= 4; if (firstOK === null) firstOK = ok;
      if (ok) break;
      await say('Dib', 'Too easy! Again!'); await loseHeart();
    }
    logL('mixed', 'final', { firstOK, attempts: attempt, score: firstOK ? 3 : attempt === 2 ? 2 : 1 });
    G.flags.f6 = 1; const d = G.map.npcs.find(n => n.name === 'Dib' && n.x > 33 * 16); if (d) { d.marker = false; await walkTo(d, 35 * 16, 13 * 16, 2); }
  },

  // ---- Trial 7: Zero's price (bargaining & bluffing) + the rally (stag hunt) ----
  async t7(again) {
    if (!G.flags.f6) { await say('Zero', 'Ah ah ah! Beat my cousin first. Nobody skips a game at Zero\'s Grand Game.'); return; }
    if (G.flags.f7) return;
    if (!again) { await say('Zero', 'You made it! Impressive. Now, the FINAL game. You want your sheep? Buy him. Two thousand dinars.');
    await say('Leyla', 'Mani gave me this envelope before we left. "The Eid money. Don\'t tell your mother." There\'s 1500 dinars inside.'); }
    let askP = 2000, price = null, round = 0; const offers = [300, 500, 800, 1200];
    await encounter({ title: 'Game 7: Zero\'s Price', rule: 'Goal: buy Bouzid back for as little as you can. 4 turns before sunset, then no deal.', foe: { sheet: SPR.zero, name: 'Zero' }, bg: 'zero', music: 'zero',
      hud: () => { box(8, 24, 104, 30, '#1d1638'); text('Zero asks', 16, 36, '#cfc6e8', 7); text(askP + ' DA', 16, 49, '#ffd35c', 12, 'left', 700);
        box(8, 56, 104, 18, '#1d1638'); text('Envelope: 1500 DA', 16, 68, '#7cd17c', 7);
        hudMeter(8, 78, 104, 'Sun before sunset', 4 - round, 4, '#ff8c2a'); } },
      async (B) => {
        for (round = 0; round < 4; round++) {
          if (round === 1) { Audio_.sfx('phone'); await wait(900); await say('Zero', '(His "phone" rings. He answers.) Allo? The man from Oran? You\'ll pay FIVE THOUSAND? Wonderful! Ahem. So, Yanis. Hurry up.'); await say('', 'You notice Zero is talking into a TV remote. Upside down.'); }
          const opts = offers.filter(o => o < askP).map(o => 'Offer ' + o + ' DA'); opts.push('Give him the whole envelope (1500 DA)');
          const i = await ask(Y, 'Zero wants ' + askP + '. Your move.', opts);
          const off = i < opts.length - 1 ? offers.filter(o => o < askP)[i] : 1500;
          if (off === 1500) { price = 1500; await say('Zero', 'The WHOLE envelope? Without even haggling? Ha! I love this kid!'); break; }
          if (off >= 500 && off >= askP * .6) { price = off; B.foeShake = 10; await say('Zero', off + '... Hmm. The man from Oran isn\'t answering anymore. Fine. FINE. Deal.'); break; }
          B.foeShake = 12; askP = Math.max(700, Math.round(askP * .7 / 50) * 50);
          await say('Zero', off + '?! Pfff. Okay, for you, my friend: ' + askP + '. The sun is going down, tick tock!');
        }
        if (price == null) await say('Zero', 'Sunset! Too slow! No deal for you.');
      });
    if (price == null) { if (!G.flags.zeroNoDeal) logL('bargain', 'final', { price: null, score: 1 }); G.flags.zeroNoDeal = 1; await loseHeart(); await say('Zero', 'Fine, fine. The sun is back up. Zero is generous. Let\'s haggle again.'); return FINALE.t7(true); }
    const score = price <= 800 ? 3 : price <= 1200 ? 2 : 1;
    if (!G.flags.zeroNoDeal) logL('bargain', 'final', { price, score }); else logL('bargain', 'final', { price });
    G.flags.f7 = 1; FINALE.zero.marker = false;
    Audio_.sfx('laugh'); await say('Zero', price == null ? 'Ha! No deal, no sheep!' : 'And now... I keep the money AND the sheep! Zero-sum, little Yanis! Somebody wins, somebody loses! HAHAHA!');
    await FINALE.rally();
  },
  async rally() {
    const p = G.player;
    await say('Leyla', 'He\'s never going to give Bouzid back. Not to the two of us. But... if enough people from the neighbourhood showed up at once...');
    const al = allies();
    let first = null;
    while (true) {
      const i = await ask(Y, 'What do you do?', ['Whistle for everyone, all at once', 'Try to grab Bouzid alone']);
      if (first === null) first = i;
      if (i === 0) break;
      await walkTo(p, p.x + 16, p.y, 2); G.shake = 6; Audio_.sfx('boing');
      await say('', 'You lunge for Bouzid. Bouhmid and Dib step in front of you like two refrigerators. You bounce off.');
      await say('Zero', 'Alone? Against Zero? Cute.'); await loseHeart();
    }
    Audio_.sfx('whistle'); await say('', 'You put two fingers in your mouth and whistle as loud as you can. The sound echoes across every rooftop in Bab El Oued.');
    const spots = [[36, 4], [38, 13], [34, 6], [41, 12], [35, 12], [42, 4], [37, 3], [34, 11], [39, 3], [36, 13], [42, 10]];
    const spawned = [];
    al.forEach(([k, nm], idx) => { const s = spots[idx % spots.length]; const e = addNPC(G.map, { sheet: ALLY_SPR[k](), x: 33 * 16 + 8, y: 9 * 16, dir: 'r', name: nm, solid: false }); spawned.push([e, s]); });
    await Promise.all(spawned.map(([e, s], i) => wait(i * 250).then(() => walkTo(e, s[0] * 16 + 8, s[1] * 16 + 12, 2.2))));
    const NEED = 4;
    if (al.length) { await say('', T('Who answers your whistle:') + ' ' + al.map(a => T(a[1])).join(T(', ')) + '.'); }
    else await say('', 'The rooftops stay quiet. Nobody comes.');
    logL('stag', 'final', { whistledFirst: first === 0, allies: al.length, score: al.length >= NEED ? (first === 0 ? 3 : 2) : 1 });
    if (al.length < NEED) { await FINALE.badEnding(al.length); return; }
    Audio_.sfx('cheer');
    await say('Zero', 'W-wait. Where did you all come from?! This isn\'t fair! There are too many of you!');
    await say(T(al[0][1]), 'You were fair with us. So here we are.');
    const mani = addNPC(G.map, { sheet: SPR.mani, x: 33 * 16 + 8, y: 8 * 16, dir: 'r', name: 'Mani', solid: false });
    await walkTo(mani, 38 * 16, 8 * 16 + 12, 1.6);
    await say('Mani', 'Zero. Son of Fatma from the fourth floor. I changed your nappies. Give the sheep back. NOW.');
    G.shake = 4; Audio_.sfx('slap'); await say('', 'Mani raises her slipper. Time stops. Even the pigeons go silent.');
    await say('Zero', '...Yes, Khalti.');
    FINALE.sheep.dir = 'l'; await walkTo(FINALE.sheep, p.x + 18, p.y, 2); Audio_.sfx('baa');
    await say('Bouzid', 'Baaaa!');
    await say('Zero', 'But... I don\'t understand. Everybody came... nobody had to lose anything... and now everybody\'s happy? How does that even work?');
    await say('Mani', 'Not every game is a fight, my son. In the best games, everybody eats. Come tomorrow, after the Eid prayer. Bring your cousins.');
    await say('Zero', '(sniff) ...Can I bring dessert?');
    FINALE.ending();
  },
  async badEnding(n) {
    const p = G.player;
    Audio_.sfx('laugh');
    await say('Zero', n ? 'Ha! That\'s your army? ' + n + ' people? Zero has more cousins than that!' : 'Ha! Nobody came! Nobody likes you, little Yanis!');
    await say('', 'Zero\'s cousins form a wall. Zero grabs Bouzid\'s rope and leaps to the next rooftop. In a second, they\'re gone into the night.');
    FINALE.sheep.hidden = true; FINALE.zero.hidden = true; Audio_.sfx('bad');
    const mani = addNPC(G.map, { sheet: SPR.mani, x: 33 * 16 + 8, y: 8 * 16, dir: 'r', name: 'Mani', solid: false });
    await walkTo(mani, p.x - 18, p.y, 1.6); face(mani, p);
    await say('Mani', 'Too late... my dear, one whistle only works if enough people trust you enough to answer it.');
    await say('Mani', 'Think about today. Who did you treat fairly? Who did you leave behind? Zero\'s games are still here. Every neighbour you treat well tonight might come running too.');
    Audio_.stop();
    G.flags.badEnd = (G.flags.badEnd || 0) + 1;
    const i = await ask('', 'Bouzid is gone... for now.', ['Play Zero\'s games again', 'Read Mani\'s notebook first']);
    if (i === 1) { G.endTime = Date.now(); G.afterReport = 'retryFinale'; await fadeTo(1); G.scene = 'report'; G.reportPage = 0; Audio_.play('home'); await fadeTo(0); return; }
    await FINALE.retry();
  },
  async retry() {
    for (const k of ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']) delete G.flags[k];
    G.lock = 0; await fadeTo(1); await FINALE.start();
  },
  async ending() {
    await fadeTo(1); G.party = [];
    G.lock++; await goMap('eid', 4, 8, 'u', true); G.lock--;
    const m = G.map; const cast = [['mama', 6, 5], ['mani', 7, 5], ['leyla', 5, 8], ['zero', 15, 5], ['dib', 16, 5], ['bouhmid', 17, 6], ['said', 9, 6]];
    if (G.flags.rayanAlly) cast.push(['rayan', 10, 9]); if (G.flags.cafeAlly) cast.push(['kamel', 12, 5], ['ouarda', 13, 5]);
    if (G.flags.nassimHappy) cast.push(['nassim', 9, 9]); if (G.flags.fishOK) cast.push(['rabah', 18, 8]); if (G.flags.rope === 'tahar') cast.push(['tahar', 14, 9]);
    cast.forEach(([k, x, y]) => npc(m, SPR[k], x, y, 'd', k));
    const sh = sheepEnt(8, 8, { dir: 'r' }); m.npcs.push(sh);
    await fadeTo(0);
    await say('', 'Eid morning. The takbir drifts over the rooftops from every mosque in Bab El Oued. The whole family is on the roof, in their best clothes. So are half the neighbours, and Zero, holding an enormous tray of makrout.');
    await say('Mama', 'Yanis, Leyla... I hear you had quite a day.');
    await say('Leyla', 'You have NO idea.');
    await say('', 'After the Eid prayer, Ammi Said comes up the stairs with his knife and his calm hands. On Eid morning, he is the neighbourhood\'s butcher.');
    await say(Y, 'Mani... is it time for Bouzid?');
    await say('Mani', 'It is, my dear. Come, sit with me. Do you know why we do this?');
    await say('Mani', 'Long ago, the Prophet Ibrahim was ready to give up what he loved most. God sent him a ram instead. Every Eid, we remember that, and we give thanks.');
    await say('Mani', 'And the most important part comes after. The meat is split into three. One third for the family. One third for the neighbours and friends. One third for people who have nothing this Eid.');
    await say(Y, 'So... it\'s about sharing. Like everything today.');
    await say('Mani', 'Exactly, my dear. Bouzid fed half of Bab El Oued with his escape, and today he will feed it again.');
    await say('', 'Ammi Said says "Bismillah, Allahu akbar" and does it quickly and gently, the way it is meant to be done. Yanis looks away and holds Bouzid\'s bell tight.');
    await fadeTo(1); sh.hidden = true;
    await say('', 'By noon, the whole street smells of grilled meat. Leyla and Yanis carry plates to every door: Ammi Lakhdar on his bench, the taxi granny, the families of the shared water tank... and one plate up to the fourth floor, for Zero\'s mother.');
    await fadeTo(0);
    await say('Zero', 'For me? After everything? ...Saha Aidkoum, Yanis.');
    await say(Y, 'Saha Aidkoum, Zero. Not every game needs a loser.');
    await say('', 'Bouzid\'s bell now hangs on the clothesline on the roof. Every time the wind blows, it rings.');
    await say('Mani', 'You know what you learned today, my dear? Probably more than you think. Come, let\'s look.');
    Audio_.play('win');
    G.endTime = Date.now(); saveGame('done');
    await fadeTo(1); G.scene = 'report'; G.reportPage = 0; await fadeTo(0);
  }
};
const ALLY_SPR = { rayan: () => SPR.rayan, kamel: () => SPR.kamel, ouarda: () => SPR.ouarda, nassim: () => SPR.nassim, rabah: () => SPR.rabah, tahar: () => SPR.tahar, granny: () => SPR.granny,
  wassila: () => SPR.wassila, zohra: () => SPR.granny, bouhmid: () => SPR.bouhmid, dob: () => (G.map.npcs.find(n => n.name === 'Dob') || {}).sheet || SPR.dib };
