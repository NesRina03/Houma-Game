// ===== maps.js : cast & places =====
'use strict';
const SPR = {};
function buildCast() {
  const C = (o) => makeChar(o);
  SPR.yanis = C({ hair: '#2a1d17', skin: '#e2ad84', shirt: '#2f9e57', pants: '#2f4a8a', shoes: '#f3f3f3' });
  SPR.leyla = C({ hair: '#1f1418', skin: '#c98a62', shirt: '#d8398a', pants: '#3a5a9a', long: true, shoes: '#fff' });
  SPR.mama = C({ hair: '#2b1a12', skin: '#e2ad84', shirt: '#1f8a7a', dress: true, long: true, apron: '#f4efe2', legCol: '#e2ad84' });
  SPR.mani = C({ style: 'scarf', hair: '#f4efe2', skin: '#d9a274', shirt: '#7a5236', dress: true, legCol: '#7a5236', shoes: '#3a2a20' });
  SPR.rayan = C({ hair: '#3a2416', skin: '#c98a62', shirt: '#f08a24', pants: '#444a5a', cap: true, capCol: '#c2324b' });
  SPR.said = C({ bald: true, hair: '#3a3030', skin: '#d9a274', shirt: '#8a8f99', pants: '#3a3a44', apron: '#f4efe2', mustache: '#2a1a14' });
  SPR.tahar = C({ hair: '#f4efe2', skin: '#c98a62', shirt: '#efe8d8', dress: true, legCol: '#efe8d8', beard: '#f4f4f4', cap: true, capCol: '#f4f4f4', shoes: '#c9a060' });
  SPR.fofo = C({ hair: '#111', skin: '#e2ad84', shirt: '#9b4dff', stripe: '#ffd24a', pants: '#222', glasses: true, chain: true });
  SPR.nassim = C({ hair: '#2a1d17', skin: '#b87a50', shirt: '#4f87c9', pants: '#6b5a40', shoes: '#333' });
  SPR.kamel = C({ hair: '#3a3030', skin: '#e2ad84', shirt: '#f4f4f4', pants: '#2a2a33', apron: '#2d6fb7', mustache: '#2a1a14' });
  SPR.ouarda = C({ style: 'scarf', hair: '#c2324b', skin: '#e2ad84', shirt: '#f4c430', dress: true, apron: '#fff', legCol: '#f4c430' });
  SPR.rachid = C({ hair: '#222', skin: '#c98a62', shirt: '#3b5fa8', pants: '#2a2a33', mustache: '#1a1210', glasses: true });
  SPR.granny = C({ style: 'scarf', hair: '#4f87c9', skin: '#d9a274', shirt: '#3a6a5a', dress: true, legCol: '#3a6a5a' });
  SPR.student = C({ hair: '#111', skin: '#e2ad84', shirt: '#ececec', pants: '#555', glasses: true });
  SPR.rabah = C({ hair: '#aaa', skin: '#b87a50', shirt: '#2d6fb7', stripe: '#f4f4f4', pants: '#444', beard: '#cfcfcf', cap: true, capCol: '#2a3a5a' });
  SPR.hamid = C({ hair: '#222', skin: '#a8714a', shirt: '#c2602f', pants: '#333', mustache: '#111' });
  SPR.moh = C({ hair: '#3a2416', skin: '#c98a62', shirt: '#5a8a3a', pants: '#333', cap: true, capCol: '#ffd35c' });
  SPR.kader = C({ hair: '#111', skin: '#c98a62', shirt: '#ffd24a', pants: '#2a2a33', shoes: '#222' });
  SPR.kid1 = C({ hair: '#3a2416', skin: '#e2ad84', shirt: '#2f9e57', stripe: '#fff', pants: '#fff' });
  SPR.kid2 = C({ hair: '#111', skin: '#a8714a', shirt: '#c2324b', pants: '#fff' });
  SPR.zero = C({ hair: '#111', skin: '#e2ad84', shirt: '#151515', stripe: '#ffd24a', pants: '#151515', shades: true, chain: true, shoes: '#fff' });
  SPR.dib = C({ hair: '#5a3a2a', skin: '#e2ad84', shirt: '#7a7f88', pants: '#2a2a33', shades: true, cap: true, capCol: '#222' });
  SPR.bouhmid = C({ bald: true, hair: '#3a3030', skin: '#c98a62', shirt: '#9a2a2a', pants: '#222', mustache: '#111', chain: true });
  SPR.wassila = C({ style: 'scarf', hair: '#3b8a5a', skin: '#e2ad84', shirt: '#d8398a', dress: true, legCol: '#d8398a' });
  SPR.shopper = C({ style: 'scarf', hair: '#f4efe2', skin: '#c98a62', shirt: '#4f87c9', dress: true, legCol: '#4f87c9' });
  SPR.oldman = C({ bald: true, hair: '#ddd', skin: '#b87a50', shirt: '#6b5a40', pants: '#3a3a3a', beard: '#ddd' });
  SPR.sheep = makeSheep(); SPR.cat = makeCat('#e8a050'); SPR.cat2 = makeCat('#555'); SPR.pigeon = makePigeon();
  // extra props needing cast colours
  P.window = mk(40, 28, (x, y) => { if (x < 2 || x > 37 || y < 2 || y > 25) return '#f4f4f4'; if (y > 18 && x % 3 === 0) return '#222'; if (y > 18) return '#9fd0f0'; if (y < 10) return '#8ac8f0'; const k = Math.floor((x - 3) / 9); return ((x + y) % 3) ? ['#b52d34', '#2f4a8a', '#3b8a5a', '#b52d34'][k] || '#9fd0f0' : '#e8e8e8'; });
  P.frame = mk(16, 14, (x, y) => (x < 2 || x > 13 || y < 2 || y > 11) ? '#c9a040' : (x > 5 && x < 10 && y > 4 && y < 9 ? '#222' : '#f4efe2'));
  P.door = mk(18, 30, (x, y) => (y < 2 ? '#c9a040' : x > 13 && y > 14 && y < 17 ? '#ffd35c' : (x % 6 === 0 ? '#5a3a2a' : '#6e4a36')));
  P.greenDoor = mk(18, 30, (x, y) => (x === 13 && y === 16 ? '#ffd35c' : (y % 10 === 0 ? '#2a6a3a' : '#3b8a5a')));
  P.blueDoor = mk(18, 30, (x, y) => (x === 13 && y === 16 ? '#ffd35c' : (y % 10 === 0 ? '#1f4f8a' : '#2d6fb7')));
  // Bouzid's pen: straw-floored wooden enclosure against the wall, gate swung open, chewed rope on the post
  P.pen = (() => { const [c, x] = cv(68, 38);
    // straw floor
    R(x, OL, 1, 7, 46, 25); R(x, '#e6c45a', 2, 8, 44, 23); srand(9); for (let i = 0; i < 90; i++) R(x, ['#c9a040', '#f2d878', '#b8902e'][i % 3], 2 + rnd() * 43 | 0, 8 + rnd() * 22 | 0, 2, 1);
    // feed trough with hay + water bucket
    R(x, OL, 19, 9, 16, 7); R(x, '#8a5a32', 20, 10, 14, 5); R(x, '#e6c45a', 21, 10, 12, 2); R(x, '#6b4224', 20, 14, 14, 1);
    R(x, OL, 4, 10, 9, 9); R(x, '#3d82cc', 5, 11, 7, 7); R(x, '#8fd0ff', 6, 11, 5, 2); R(x, '#2d6fb7', 5, 16, 7, 2);
    // back rail
    R(x, OL, 0, 3, 48, 5); R(x, '#a8743a', 1, 4, 46, 3); R(x, '#c89460', 1, 4, 46, 1);
    // side + front posts
    const post = (px, py, h) => { R(x, OL, px - 1, py - 1, 5, h + 2); R(x, '#8a5a32', px, py, 3, h); R(x, '#b07a44', px, py, 1, h); };
    post(0, 2, 34); post(44, 2, 12);
    // front rails (left part only: the right part is the open gate)
    for (const ry of [24, 30]) { R(x, OL, 0, ry - 1, 30, 5); R(x, '#a8743a', 1, ry, 28, 3); R(x, '#c89460', 1, ry, 28, 1); }
    post(14, 20, 16); post(28, 20, 16);
    // open gate swinging out to the right
    for (let i = 0; i < 22; i++) { const gx = 32 + i, gy = 22 + Math.round(i * .55); R(x, OL, gx, gy - 1, 1, 13); R(x, '#a8743a', gx, gy, 1, 3); R(x, '#a8743a', gx, gy + 7, 1, 3); }
    post(52, 33, 4); R(x, '#888', 31, 25, 2, 2); R(x, '#888', 31, 31, 2, 2); // hinges
    // chewed rope tied to the middle post, frayed end lying on the floor
    R(x, '#d9b070', 28, 17, 4, 2); R(x, '#c8a060', 31, 18, 2, 1); R(x, '#c8a060', 32, 19, 1, 1); R(x, '#d9b070', 33, 19, 1, 2); R(x, '#e8d0a0', 34, 21, 1, 1); R(x, '#e8d0a0', 32, 21, 1, 1); R(x, '#e8d0a0', 33, 22, 1, 1);
    // little red name plate on the left post
    R(x, OL, 3, 13, 8, 6); R(x, '#d83a3a', 4, 14, 6, 4); R(x, '#fff', 5, 15, 1, 2); R(x, '#fff', 6, 15, 1, 1); R(x, '#fff', 6, 16, 1, 1); R(x, '#fff', 8, 15, 1, 2);
    return c; })();
  // hoofprints + hay crumbs trail heading east
  P.hooves = (() => { const [c, x] = cv(120, 12); for (let i = 0; i < 9; i++) { const hx = 4 + i * 13, hy = (i % 2) * 5 + 2; R(x, '#7a5a3a', hx, hy, 2, 3); R(x, '#7a5a3a', hx + 3, hy, 2, 3); if (i % 3 === 1) R(x, '#e6c45a', hx + 7, hy + 2, 3, 1); } return c; })();
  P.shoebox = mk(14, 10, (x, y) => (y < 3 ? '#5a3a2a' : '#7a5236'));
  P.cannon = mk(30, 16, (x, y) => (y > 9 && (x - 8) ** 2 + (y - 12) ** 2 < 12) || (y > 9 && (x - 22) ** 2 + (y - 12) ** 2 < 12) ? '#5a3a2a' : (y > 3 && y < 10 && x > 2 && x < 28 ? '#333' : null));
  P.fort = mk(96, 56, (x, y) => { if (y < 8 && x % 12 < 6) return '#c9b48a'; if (y >= 8) return (x % 16 === 0 || y % 10 === 0) ? '#b09a70' : '#d8c49a'; return null; });
  P.rocks = mk(48, 20, (x, y) => { for (const [cx, cy, r] of [[10, 12, 8], [24, 10, 9], [38, 13, 7]]) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return (x + y) % 4 ? '#7a7570' : '#8f8a84'; return null; });
  P.lights = mk(100, 10, (x, y) => (y === 2 ? '#444' : (y > 2 && y < 7 && x % 10 > 6 ? ['#ff3caa', '#ffd35c', '#5ad1ff', '#7cd17c'][Math.floor(x / 10) % 4] : null)));
}

// ---------- shared helpers ----------
function streetRow(m, topRows) { // buildings occupy rows 0..topRows-1
  fillR(m, 0, 0, m.w, topRows, 'void', 1);
}
function placeBuildings(m, list, baseRow) { // list of [xTile, wT, floors, opt]
  for (const [xT, wT, fl, opt] of list) { const img = makeBuilding(wT, fl, opt || {}); addProp(m, img, xT * TS, baseRow * TS - img.height, { col: false, flat: true }); }
}
function npc(m, sheet, tx, ty, dir, name, talk, more) { return addNPC(m, Object.assign({ sheet, x: tx * TS + 8, y: ty * TS + 12, dir: dir || 'd', name, talk }, more || {})); }

// ================= HOME =================
defMap('home', () => {
  const m = newMap(20, 13, 'floor'); m.music = 'home'; m.title = 'Home, Bab El Oued';
  fillR(m, 0, 0, 20, 1, 'wallTop', 1); fillR(m, 0, 1, 20, 2, 'wallI', 1);
  fillR(m, 0, 12, 20, 1, 'wallTop', 1); fillR(m, 0, 0, 1, 13, 'wallTop', 1); fillR(m, 19, 0, 1, 13, 'wallTop', 1);
  fillR(m, 13, 3, 6, 9, 'kfloor'); fillR(m, 12, 1, 1, 7, 'wallTop', 1); fillR(m, 12, 1, 1, 2, 'wallI', 1);
  fillR(m, 3, 5, 8, 5, 'carpet'); fillR(m, 3, 5, 8, 1, 'carpetE');
  m.g[12][9] = 'floor'; m.solid[12][9] = 0;
  addProp(m, P.window, 5 * 16, 4, { col: false, flat: true });
  addProp(m, P.frame, 9 * 16 + 12, 10, { col: false, flat: true });
  addProp(m, P.sedari, 16, 3 * 16 - 6, { colH: 14 }); addProp(m, P.sedariV, 16, 4 * 16, { colH: 50 });
  addProp(m, P.tv, 10 * 16, 2 * 16 + 4, { colH: 10 });
  addProp(m, P.rtable, 5 * 16 + 6, 7 * 16 - 4, { colH: 8, inset: 3 });
  addProp(m, P.plant, 11 * 16 - 4, 9 * 16, { colH: 6, inset: 3 });
  addProp(m, P.fridge, 13 * 16 + 2, 2 * 16 - 4, { colH: 12 }); addProp(m, P.counter, 14 * 16 + 6, 2 * 16 + 8, { colH: 10 }); addProp(m, P.stove, 17 * 16 + 6, 2 * 16 + 6, { colH: 10 });
  addProp(m, P.door, 9 * 16 - 1, 12 * 16 - 20, { col: false, flat: true });
  STORY.homeNPCs(m);
  m.exits.push({ x: 9 * 16, y: 12 * 16 + 4, w: 16, h: 12, to: 'street', tx: 1, ty: 9, dir: 'd', cond: () => G.flags.toldBouzid, deny: STORY.homeDeny });
  return m;
});

// ================= STREET (houma) =================
defMap('street', () => {
  const m = newMap(38, 16, 'street'); m.music = 'houma'; m.title = 'Rue des Trois Horloges';
  streetRow(m, 8);
  fillR(m, 0, 8, 38, 1, 'side'); fillR(m, 0, 9, 38, 1, 'curb'); fillR(m, 0, 11, 38, 1, 'lane'); fillR(m, 0, 13, 38, 1, 'side'); fillR(m, 0, 14, 38, 2, 'side');
  for (let x = 0; x < 38; x += 4) { m.g[11][x] = 'street'; }
  placeBuildings(m, [[0, 6, 3, { door: 'home', doorX: 6, seed: 4 }], [6, 4, 3, { door: 'none', cafe: '#2d6fb7', seed: 9 }], [10, 4, 3, { door: 'arch', seed: 12, blue: '#3d8a6a' }], [14, 5, 3, { door: 'none', shop: 1, shopCol: '#3aa35b', shopX: 10, shopW: 40, seed: 17 }], [19, 6, 3, { door: 'arch', seed: 23 }], [25, 5, 3, { door: 'none', shop: 1, shopCol: '#c2324b', seed: 29, shopX: 8, shopW: 50 }], [30, 4, 3, { seed: 31, blue: '#3d8a6a' }], [34, 4, 3, { seed: 37 }]], 8);
  m.solid[7][0] = 0; m.solid[7][1] = 0; // home door
  { const pen = addProp(m, P.pen, 28, 8 * 16 - 16, { col: false, flat: true }); m.props.push({ img: P.pen, x: -999, y: -999, w: 1, h: 1, sortY: 0, col: { x: 28, y: 8 * 16, w: 48, h: 18 }, flat: true }); }
  addProp(m, P.hooves, 7 * 16 + 8, 9 * 16 + 4, { col: false, flat: true });
  for (const x of [3, 11, 19, 27, 35]) addProp(m, P.palm, x * 16 - 12, 14 * 16 - 50, { colH: 6, inset: 16 });
  for (const x of [7, 15, 23, 31]) addProp(m, P.lamp, x * 16 + 3, 14 * 16 - 38, { colH: 4, inset: 3 });
  addProp(m, P.car, 8 * 16, 12 * 16 - 10, { colH: 12 }); addProp(m, P.carBlue, 22 * 16, 12 * 16 - 10, { colH: 12 });
  addProp(m, P.table, 12 * 16 + 4, 8 * 16 + 2, { colH: 6 }); addProp(m, P.crate, 27 * 16 + 2, 8 * 16 + 2, { colH: 6 }); addProp(m, P.crate, 28 * 16 + 4, 8 * 16 + 2, { colH: 6 });
  addProp(m, P.bench, 13 * 16, 14 * 16 + 2, { colH: 6 });
  m.exits.push({ x: 0, y: 7 * 16, w: 24, h: 12, to: 'home', tx: 9, ty: 11, dir: 'u' });
  m.exits.push({ x: 37 * 16 + 8, y: 8 * 16, w: 16, h: 8 * 16, to: 'souk', tx: 1, ty: 12, dir: 'r', cond: () => G.flags.stagDone, deny: STORY.streetDeny });
  STORY.streetNPCs(m);
  return m;
});

// ================= SOUK =================
defMap('souk', () => {
  const m = newMap(36, 22, 'cob'); m.music = 'souk'; m.amb = 'crowd'; m.title = 'Souk El Djemaa';
  streetRow(m, 6);
  placeBuildings(m, [[0, 6, 2, { shop: 1, shopCol: '#e4572e', seed: 41, door: 'none' }], [6, 5, 2, { seed: 43 }], [11, 7, 2, { shop: 1, shopCol: '#8a1d4b', shopW: 60, seed: 47, door: 'none' }], [18, 5, 2, { seed: 53, blue: '#3d8a6a' }], [23, 7, 2, { shop: 1, shopCol: '#2d6fb7', shopW: 70, seed: 59, door: 'none' }], [30, 6, 2, { seed: 61 }]], 6);
  fillR(m, 13, 9, 10, 7, 'plaza');
  fillR(m, 0, 21, 36, 1, 'void', 1);
  const stalls = [[2, 8, '#e4572e', ['#ffb84a', '#ff8c2a', '#ffd35c']], [7, 8, '#2d6fb7', ['#d14b4b', '#7a1d2b', '#e8a0a0']], [25, 8, '#3aa35b', ['#5aa04a', '#9cd16a', '#3f8a3a']], [30, 8, '#c2324b', ['#c8a060', '#a8803a']],
    [2, 15, '#8a1d4b', ['#ff8c2a', '#c2602f', '#a04a2a']], [7, 15, '#ffb84a', ['#2f7a2f', '#9cd16a']], [25, 15, '#2d6fb7', ['#f4efe2', '#d8c49a']], [30, 15, '#e4572e', ['#c8a060', '#e6c45a']]];
  stalls.forEach(([x, y, c, g], i) => addProp(m, makeStall(c, g, i * 7 + 3), x * 16, y * 16 - 28, { colH: 12 }));
  addProp(m, P.fountain, 16 * 16 + 6, 11 * 16 - 10, { colH: 16, inset: 4 });
  addProp(m, P.melons, 9 * 16, 13 * 16, { colH: 8 }); addProp(m, P.crate, 6 * 16, 13 * 16 + 2, { colH: 6 });
  addProp(m, P.rope, 31 * 16 + 4, 10 * 16, { colH: 0, col: false, flat: true }); addProp(m, P.rope, 26 * 16 + 4, 10 * 16, { colH: 0, col: false, flat: true });
  for (const x of [12, 23]) addProp(m, P.palm, x * 16 - 12, 19 * 16 - 50, { colH: 6, inset: 16 });
  addProp(m, P.shoebox, 21 * 16 + 4, 18 * 16 + 4, { colH: 4 });
  m.exits.push({ x: -8, y: 6 * 16, w: 14, h: 15 * 16, to: 'street', tx: 36, ty: 11, dir: 'l' });
  m.exits.push({ x: 35 * 16 + 8, y: 6 * 16, w: 16, h: 15 * 16, to: 'port', tx: 1, ty: 10, dir: 'r', cond: () => G.flags.soukDone, deny: STORY.soukDeny });
  STORY.soukNPCs(m);
  return m;
});

// ================= PORT CAFES =================
defMap('port', () => {
  const m = newMap(36, 18, 'plaza'); m.music = 'port'; m.amb = 'sea'; m.title = 'Square by the Port';
  streetRow(m, 7);
  placeBuildings(m, [[0, 4, 3, { seed: 71 }], [4, 8, 3, { door: 'none', cafe: '#2d6fb7', seed: 73 }], [12, 5, 3, { seed: 79, blue: '#3d8a6a' }], [17, 8, 3, { door: 'none', cafe: '#c2324b', seed: 83 }], [25, 5, 3, { seed: 89 }], [30, 6, 3, { seed: 97, door: 'none', shop: 1, shopCol: '#ffb84a', shopW: 60 }]], 7);
  fillR(m, 0, 15, 36, 1, 'shore'); fillR(m, 0, 16, 36, 2, 'water', 1); m.solid[15].fill(1);
  for (const x of [5, 8]) addProp(m, P.table, x * 16, 8 * 16 + 4, { colH: 6 });
  for (const x of [18, 21]) addProp(m, P.table, x * 16, 8 * 16 + 4, { colH: 6 });
  addProp(m, P.boat, 6 * 16, 15 * 16 + 4, { col: false }); addProp(m, P.boat, 24 * 16, 15 * 16 + 8, { col: false });
  for (const x of [3, 15, 28]) addProp(m, P.lamp, x * 16 + 3, 14 * 16 - 34, { colH: 4, inset: 3 });
  addProp(m, P.palm, 13 * 16 - 12, 12 * 16 - 50, { colH: 6, inset: 16 });
  addProp(m, P.car, 31 * 16, 11 * 16, { colH: 12 }); addProp(m, P.sign, 29 * 16 + 4, 10 * 16 - 4, { colH: 4 });
  m.signs = [{ x: 29 * 16, y: 9 * 16, w: 32, h: 24, run: async () => { await say('', 'TAXI — LES SABLETTES. "Leaves when it\'s paid for."'); } }];
  m.exits.push({ x: -8, y: 7 * 16, w: 14, h: 8 * 16, to: 'souk', tx: 34, ty: 12, dir: 'l' });
  STORY.portNPCs(m);
  return m;
});

// ================= BEACH =================
defMap('beach', () => {
  const m = newMap(40, 20, 'sand'); m.music = 'beach'; m.amb = 'sea'; m.soft = 1; m.title = 'Les Sablettes';
  fillR(m, 0, 0, 40, 2, 'grass', 1); fillR(m, 0, 2, 40, 1, 'dirt');
  fillR(m, 0, 15, 40, 1, 'wetsand'); fillR(m, 0, 16, 40, 1, 'shore', 1); fillR(m, 0, 17, 40, 3, 'water', 1);
  fillR(m, 30, 10, 3, 6, 'kfloor'); fillR(m, 30, 16, 3, 3, 'kfloor', 0); // pier
  for (const x of [2, 9, 34]) addProp(m, P.palm, x * 16, 3 * 16 - 40, { colH: 6, inset: 16 });
  addProp(m, P.umbrella, 4 * 16, 9 * 16, { colH: 4, inset: 16 }); addProp(m, P.umbrella, 26 * 16, 6 * 16, { colH: 4, inset: 16 });
  addProp(m, P.goal, 21 * 16, 5 * 16 - 6, { col: false, flat: true });
  addProp(m, P.boat, 33 * 16 + 6, 16 * 16 + 2, { col: false }); addProp(m, P.boat, 25 * 16, 17 * 16 + 4, { col: false });
  addProp(m, P.fort, 34 * 16, 2 * 16 - 20, { colH: 30 }); addProp(m, P.rocks, 37 * 16, 13 * 16, { colH: 10 });
  addProp(m, P.scooter, 2 * 16, 12 * 16, { colH: 8 });
  addProp(m, P.towel, 6 * 16, 11 * 16, { col: false, flat: true }); addProp(m, P.towel2, 7 * 16 + 6, 11 * 16 + 2, { col: false, flat: true });
  addProp(m, P.towel2, 25 * 16, 8 * 16, { col: false, flat: true }); addProp(m, P.cooler, 28 * 16, 8 * 16, { colH: 6 });
  addProp(m, P.castle, 12 * 16, 13 * 16, { colH: 6 }); addProp(m, P.ball, 15 * 16, 7 * 16, { col: false });
  srand(77); for (let i = 0; i < 18; i++) addProp(m, P.shell, (rnd() * 33 | 0) * 16 + 4, (4 + rnd() * 11 | 0) * 16 + 6, { col: false, flat: true });
  for (let y = 3; y <= 15; y++) m.solid[y][35] = 1; // rocky cliff: the fort rocks are reachable only by boat
  for (const y of [3, 6, 9, 12]) addProp(m, P.rocks, 34 * 16 - 8, y * 16 + 4, { col: false });
  m.exits.push({ x: -8, y: 3 * 16, w: 14, h: 12 * 16, run: async () => { await say('Yanis', 'Bouzid is out here somewhere. No going home without him.'); G.player.x += 10; } });
  STORY.beachNPCs(m);
  return m;
});

// ================= ROOFTOPS (finale) =================
defMap('roof', () => {
  const m = newMap(44, 16, 'roof'); m.music = 'zero'; m.amb = 'wind'; m.title = 'The Rooftops of Bab El Oued'; m.bgCol = '#f0a65a';
  fillR(m, 0, 0, 44, 2, 'void', 1); fillR(m, 0, 15, 44, 1, 'void', 1);
  // gaps between roofs with planks
  for (const gx of [10, 21, 32]) { fillR(m, gx, 2, 1, 13, 'void', 1); m.g[8][gx] = 'kfloor'; m.solid[8][gx] = 0; m.g[9][gx] = 'kfloor'; m.solid[9][gx] = 0; }
  addProp(m, P.laundry, 2 * 16, 2 * 16 - 6, { col: false, flat: true }); addProp(m, P.laundry, 13 * 16, 2 * 16 - 6, { col: false, flat: true }); addProp(m, P.laundry, 24 * 16, 2 * 16 - 6, { col: false, flat: true });
  addProp(m, P.dish, 7 * 16, 11 * 16, { colH: 6 }); addProp(m, P.dish, 18 * 16, 4 * 16, { colH: 6 }); addProp(m, P.dish, 29 * 16, 12 * 16, { colH: 6 });
  addProp(m, P.tank, 14 * 16, 11 * 16, { colH: 10 }); addProp(m, P.tank, 26 * 16, 3 * 16, { colH: 10 });
  addProp(m, P.lights, 34 * 16, 2 * 16, { col: false, flat: true }); addProp(m, P.podium, 38 * 16, 5 * 16, { colH: 12 });
  addProp(m, P.plant, 3 * 16, 12 * 16, { colH: 6, inset: 3 }); addProp(m, P.plant, 23 * 16, 12 * 16, { colH: 6, inset: 3 }); addProp(m, P.plant, 34 * 16, 12 * 16, { colH: 6, inset: 3 });
  for (const x of [0, 4, 11, 15, 22, 26, 33, 37, 40]) { addProp(m, P.parapet, x * 16, 2 * 16 - 6, { col: false, flat: true }); addProp(m, P.parapet, x * 16, 14 * 16 + 6, { col: false, flat: true }); }
  for (const [x, y] of [[5, 6], [6, 6], [16, 12], [29, 7], [30, 7]]) addProp(m, P.chair, x * 16, y * 16, { colH: 6, inset: 2 });
  addProp(m, P.antenna, 2 * 16, 4 * 16, { colH: 4, inset: 8 }); addProp(m, P.antenna, 30 * 16, 4 * 16, { colH: 4, inset: 8 });
  m.tint = 'rgba(40,24,90,.22)';
  m.overlay = (ox, oy) => { const t = G.t; for (let i = 0; i < 44; i++) { const x = i * 16 + 8 - ox, y = 2 * 16 - 10 - oy + Math.sin(i / 2) * 3; if (x < -8 || x > W + 8) continue; ctx.fillStyle = ['#ff3caa', '#ffd35c', '#5ad1ff', '#7cd17c'][(i + Math.floor(t / 30)) % 4]; ctx.fillRect(x, y, 3, 3); } };
  FINALE.roofNPCs(m);
  return m;
});

// ================= EID MORNING (ending) =================
defMap('eid', () => {
  const m = newMap(22, 12, 'roof'); m.music = 'win'; m.title = 'Eid morning';
  fillR(m, 0, 0, 22, 2, 'void', 1); fillR(m, 0, 11, 22, 1, 'void', 1);
  addProp(m, P.laundry, 2 * 16, 2 * 16 - 6, { col: false, flat: true }); addProp(m, P.laundry, 12 * 16, 2 * 16 - 6, { col: false, flat: true });
  for (let i = 0; i < 3; i++) addProp(m, P.rtable, (6 + i * 4) * 16, 6 * 16, { colH: 8, inset: 3 });
  return m;
});
