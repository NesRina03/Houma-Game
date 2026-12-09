// ===== gfx.js : all pixel art is generated here in code (original art) =====
'use strict';
const OL = '#1d1626'; // outline
let _seed = 1;
function srand(s) { _seed = s >>> 0 || 1; }
function rnd() { _seed ^= _seed << 13; _seed ^= _seed >>> 17; _seed ^= _seed << 5; return ((_seed >>> 0) % 10000) / 10000; }

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
function R(x, c, X, Y, w, h) { x.fillStyle = c; x.fillRect(X, Y, w, h); }

// mask draw with automatic outline: fn(x,y) returns colour or null
function mk(w, h, fn, outline = OL) {
  const [c, x] = cv(w, h); const img = x.createImageData(w, h); const m = new Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = fn(i, j) || null;
  const put = (i, j, col) => { const k = (j * w + i) * 4; const n = parseInt(col.slice(1), 16); img.data[k] = n >> 16; img.data[k + 1] = (n >> 8) & 255; img.data[k + 2] = n & 255; img.data[k + 3] = 255; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const col = m[j * w + i];
    if (col) put(i, j, col);
    else if (outline) {
      const nb = (a, b) => a >= 0 && b >= 0 && a < w && b < h && m[b * w + a];
      if (nb(i - 1, j) || nb(i + 1, j) || nb(i, j - 1) || nb(i, j + 1)) put(i, j, outline);
    }
  }
  x.putImageData(img, 0, 0); return c;
}
function shade(hex, f) { // f<1 darker, >1 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

// ---------- characters ----------
const HEADS = {
  short: {
    d: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHSSSSSSSSHo..", "..oSSSSSSSSSSo..", "..oSSESSSSESSo..", "..oSSESSSSESSo..", "..oSCSSSSSSCSo..", "...oSSSSSSSSo...", "....oooooooo...."],
    u: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oSHHHHHHHHSo..", "..oSSHHHHHHSSo..", "...oSSSSSSSSo...", "....oooooooo...."],
    r: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHSSSSSo..", "..oHHHHSSSSSSo..", "..oHHHSSSSSESo..", "..oHHSSSSSSESo..", "..oHHSSSSSSSSSo.", "...oHSSSSCSSo...", "....oooooooo...."]
  },
  scarf: {
    d: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHSSSSSSHHo..", "..oHSSSSSSSSHo..", "..oHSESSSSESHo..", "..oHSESSSSESHo..", "..oHSCSSSSCSHo..", "..oHHSSSSSSHHo..", "...oHHHHHHHHo...", "....oHHHHHHo...."],
    u: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "..oHHHHHHHHHHo..", "...oHHHHHHHHo...", "....oHHHHHHo...."],
    r: ["................", ".....oooooo.....", "....oHHHHHHo....", "...oHHHHHHHHo...", "..oHHHHHHHHHHo..", "..oHHHHHHSSSHo..", "..oHHHHHSSSSSo..", "..oHHHHHSSSESo..", "..oHHHHHSSSESo..", "..oHHHHHSSSSSSo.", "..oHHHHHHSSCSo..", "...oHHHHHHHHo...", "....oHHHHHHo...."]
  }
};
function drawRows(x, rows, pal, flip) {
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < 16; i++) {
    const ch = rows[j][i]; if (ch === '.') continue; const col = pal[ch]; if (!col) continue;
    x.fillStyle = col; x.fillRect(flip ? 15 - i : i, j, 1, 1);
  }
}
// o: options {skin,hair,shirt,pants,shoes,style:'short'|'scarf',long,dress,shades,mustache,beard,cap,capCol,chain,apron,glasses,bald,kid}
function makeChar(o) {
  const [sheet, sx] = cv(16 * 3, 24 * 4);
  const pal = { o: OL, H: o.hair || '#2a1d17', S: o.skin || '#e8b98f', E: '#1d1626', C: shade(o.skin || '#e8b98f', 0.88) };
  const shirt = o.shirt || '#3aa35b', st = shade(shirt, 0.78), pants = o.pants || '#2f4a8a', shoes = o.shoes || '#f3f3f3';
  const dirs = ['d', 'u', 'l', 'r'];
  dirs.forEach((d, di) => {
    for (let f = 0; f < 3; f++) {
      const [c, x] = cv(16, 24);
      const bob = f === 0 ? 0 : 1; // body bob on step frames (body drawn 1 lower => looks like bounce)
      // ---- legs ----
      const leg = (lx, ly, lh, col) => { R(x, OL, lx - 1, ly, 4, lh + 2); };
      const legF = (lx, ly, lh, col) => { R(x, col, lx, ly, 2, lh - 1); R(x, shoes, lx, ly + lh - 1, 2, 1); };
      const top = 17 + (o.dress ? 3 : 0);
      let L = [], legLen = 4;
      if (d === 'd' || d === 'u') {
        const a = f === 1 ? -1 : 0, b = f === 2 ? -1 : 0;
        L = [[5, top, legLen + a], [9, top, legLen + b]];
      } else {
        const s = f === 0 ? 0 : (f === 1 ? 2 : -2);
        L = [[7 - s, top, legLen], [7 + s, top, legLen]];
      }
      L.forEach(l => leg(l[0], l[1], l[2]));
      L.forEach(l => legF(l[0], l[1], l[2], o.dress ? (o.legCol || pal.S) : pants));
      // ---- body ----
      const by = 11 + bob;
      if (o.dress) {
        R(x, OL, 3, by, 10, 11); R(x, shirt, 4, by + 1, 8, 9); R(x, st, 4, by + 8, 8, 2);
        if (o.apron) R(x, o.apron, 6, by + 3, 4, 7);
      } else {
        R(x, OL, 4, by, 8, 8); R(x, shirt, 5, by + 1, 6, 6); R(x, st, 5, by + 5, 6, 1);
        R(x, pants, 5, by + 6, 6, 1);
        if (o.apron) R(x, o.apron, 6, by + 2, 4, 5);
        if (o.stripe) R(x, o.stripe, 5, by + 3, 6, 1);
      }
      if (o.chain && d !== 'u') { R(x, '#ffd24a', 6, by + 2, 4, 1); R(x, '#ffd24a', 7, by + 3, 2, 1); }
      // arms
      if (d === 'd' || d === 'u') {
        const sw = f === 0 ? 0 : (f === 1 ? 1 : -1);
        R(x, OL, 2, by + 1 + sw, 3, 6); R(x, OL, 11, by + 1 - sw, 3, 6);
        R(x, shirt, 3, by + 2 + sw, 1, 3); R(x, pal.S, 3, by + 5 + sw, 1, 1);
        R(x, shirt, 12, by + 2 - sw, 1, 3); R(x, pal.S, 12, by + 5 - sw, 1, 1);
      } else {
        const sw = f === 0 ? 0 : (f === 1 ? 1 : -1);
        const ax = d === 'r' ? 7 + sw : 7 - sw;
        R(x, OL, ax - 1, by + 1, 4, 6); R(x, st, ax, by + 2, 2, 3); R(x, pal.S, ax, by + 5, 2, 1);
      }
      // ---- head ----
      const H = HEADS[o.style || 'short'];
      const rows = d === 'd' ? H.d : d === 'u' ? H.u : H.r;
      x.save(); x.translate(0, bob);
      if (o.long && (o.style || 'short') === 'short') {
        if (d === 'd') { R(x, OL, 1, 5, 3, 11); R(x, OL, 12, 5, 3, 11); R(x, pal.H, 2, 5, 1, 10); R(x, pal.H, 13, 5, 1, 10); }
        if (d === 'u') { R(x, OL, 5, 8, 6, 9); R(x, pal.H, 6, 8, 4, 8); }
        if (d === 'l' || d === 'r') { const hx = d === 'r' ? 1 : 11; R(x, OL, hx, 5, 4, 11); R(x, pal.H, hx + 1, 5, 2, 10); }
      }
      drawRows(x, rows, pal, d === 'l');
      if (o.bald && d !== 'u') { R(x, pal.S, 4, 3, 8, 3); R(x, pal.S, 5, 2, 6, 1); }
      if (o.cap) { const cc = o.capCol || '#c2324b';
        R(x, cc, 4, 2, 8, 3); R(x, cc, 3, 4, 10, 1);
        if (d === 'd') R(x, shade(cc, .7), 3, 5, 10, 1);
        if (d === 'r') R(x, shade(cc, .7), 9, 5, 6, 1);
        if (d === 'l') R(x, shade(cc, .7), 1, 5, 6, 1); }
      if (o.shades && d !== 'u') {
        if (d === 'd') { R(x, '#101018', 3, 8, 10, 2); R(x, '#5ad1ff', 4, 8, 2, 1); R(x, '#5ad1ff', 9, 8, 2, 1); }
        else { const gx = d === 'r' ? 9 : 3; R(x, '#101018', gx, 8, 4, 2); R(x, '#5ad1ff', d === 'r' ? 11 : 4, 8, 1, 1); }
      }
      if (o.glasses && d !== 'u') {
        if (d === 'd') { R(x, '#e0c050', 4, 8, 3, 1); R(x, '#e0c050', 9, 8, 3, 1); R(x, '#e0c050', 7, 8, 2, 1); }
        else R(x, '#e0c050', d === 'r' ? 10 : 3, 8, 3, 1);
      }
      if (o.mustache && d !== 'u') {
        if (d === 'd') R(x, o.mustache, 5, 10, 6, 1); else R(x, o.mustache, d === 'r' ? 10 : 2, 10, 4, 1);
      }
      if (o.beard && d !== 'u') {
        if (d === 'd') { R(x, o.beard, 4, 10, 8, 2); R(x, o.beard, 5, 12, 6, 1); R(x, '#a8574a', 7, 10, 2, 1); }
        else { const bx = d === 'r' ? 8 : 2; R(x, o.beard, bx, 10, 6, 2); }
      }
      x.restore();
      sx.drawImage(c, f * 16, di * 24);
    }
  });
  return sheet;
}

// ---------- the sheep, Bouzid ----------
function makeSheep() {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    frames.push(mk(24, 18, (x, y) => {
      // legs
      const legs = f === 0 ? [5, 9, 14, 18] : [6, 8, 15, 17];
      if (y >= 13 && y <= 16) for (const l of legs) if (x === l || x === l + 1) return y === 16 ? '#2a2020' : '#4a3a36';
      // body wool blob
      const blobs = [[8, 8, 5], [12, 7, 5.5], [15, 9, 4.5], [6, 10, 4], [11, 10.5, 5]];
      for (const b of blobs) { const dx = x - b[0], dy = y - b[1]; if (dx * dx + dy * dy < b[2] * b[2]) {
        const sh = (x + y * 3) % 7 === 0 ? '#e9e2cf' : (y > 11 ? '#ddd3bb' : '#fbf7ea'); return sh; } }
      // head
      const hx = x - 20, hy = y - 7; if (hx * hx / 6 + hy * hy / 10 < 1.6) { if (x === 21 && y === 6) return '#ffffff'; if (x === 21 && y === 7) return '#111'; if (y >= 10 && x >= 21) return '#6b5248'; return '#5a433b'; }
      if ((x === 17 || x === 18) && y >= 4 && y <= 5) return '#7a5a50'; // ear
      if (x === 16 && y >= 8 && y <= 11) return '#d83a3a'; // red ribbon
      if (x === 16 && y === 12) return '#ffd24a'; // bell
      if (x === 2 && y >= 7 && y <= 9) return '#fbf7ea'; // tail
      return null;
    }));
  }
  return frames;
}

// ---------- small creatures ----------
function makeCat(col) { return [0, 1].map(f => mk(14, 10, (x, y) => {
  if (y <= 2 && (x === 9 || x === 12)) return col; if (y >= 2 && y <= 5 && x >= 9 && x <= 13) { if (y === 4 && (x === 10 || x === 12)) return '#2a2'; return col; }
  if (y >= 4 && y <= 7 && x >= 2 && x <= 10) return y === 7 ? shade(col, .8) : col;
  if (y >= 8 && y <= 9 && (x === 3 || x === 9 || x === (f ? 5 : 4) || x === (f ? 8 : 7))) return shade(col, .7);
  if (x <= 2 && y >= 1 && y <= 4 + f) return col; return null; })); }
function makePigeon() { return [0, 1].map(f => mk(10, 8, (x, y) => {
  if (y >= 1 && y <= 3 && x >= 6 && x <= 8) { if (x === 7 && y === 2) return '#ffb000'; return '#7d86a8'; }
  if (x === 9 && y === 2) return '#e0a050';
  if (y >= 3 && y <= 6 && x >= 1 && x <= 7) return (y === 4 && f) ? '#4d5680' : (x < 3 ? '#5c6590' : '#9aa1bf');
  if (y === 7 && (x === 4 || x === 6)) return '#d06a6a'; return null; })); }

// ---------- tiles (16x16) ----------
const TILES = {};
function tile(name, fn, seed = 7) { srand(seed); const [c, x] = cv(16, 16); fn(x); TILES[name] = c; }
function noise(x, base, cols, n) { R(x, base, 0, 0, 16, 16); for (let i = 0; i < n; i++) R(x, cols[i % cols.length], (rnd() * 16) | 0, (rnd() * 16) | 0, 1, 1); }
function buildTiles() {
  tile('street', x => { noise(x, '#6c6876', ['#625e6b', '#76727f', '#5a5663'], 40); });
  tile('lane', x => { noise(x, '#6c6876', ['#625e6b', '#76727f'], 30); R(x, '#e8e4d0', 0, 7, 7, 2); });
  tile('side', x => { R(x, '#d8c7a3', 0, 0, 16, 16); R(x, '#c4b08a', 0, 15, 16, 1); R(x, '#c4b08a', 15, 0, 1, 16); R(x, '#c4b08a', 7, 0, 1, 16); R(x, '#c4b08a', 0, 7, 16, 1); R(x, '#e6d8b6', 1, 1, 2, 1); R(x, '#e6d8b6', 9, 9, 2, 1); });
  tile('curb', x => { R(x, '#d8c7a3', 0, 0, 16, 12); R(x, '#c4b08a', 7, 0, 1, 12); R(x, '#f0eee6', 0, 12, 16, 2); R(x, '#9a968e', 0, 14, 16, 2); });
  tile('cob', x => { R(x, '#8c7c6c', 0, 0, 16, 16); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const ox = (j % 2) * 2; R(x, j % 2 ? '#a89480' : '#9c8874', i * 4 + ox, j * 4, 3, 3); R(x, '#b8a48e', i * 4 + ox, j * 4, 1, 1); } });
  tile('plaza', x => { R(x, '#e3d6bb', 0, 0, 16, 16); R(x, '#cdbd9a', 0, 0, 16, 1); R(x, '#cdbd9a', 0, 0, 1, 16); R(x, '#2d6fb7', 6, 6, 4, 4); R(x, '#f4efe2', 7, 7, 2, 2); R(x, '#d6c6a3', 2, 2, 1, 1); R(x, '#d6c6a3', 12, 12, 1, 1); });
  tile('sand', x => { noise(x, '#ecd39a', ['#e0c486', '#f5e0b0', '#d8b878'], 26); }, 11);
  tile('wetsand', x => { noise(x, '#cfb27a', ['#c0a06a', '#dcc090'], 22); }, 12);
  for (let f = 0; f < 3; f++) tile('water' + f, x => { R(x, '#2a7fc0', 0, 0, 16, 16); R(x, '#3a92d2', 0, 8, 16, 8); for (let i = 0; i < 3; i++) R(x, '#9fd6ff', (i * 6 + f * 2) % 16, (i * 5 + 2) % 16, 3, 1); R(x, '#5cb0e8', (f * 5 + 8) % 16, 12, 4, 1); }, 20 + f);
  for (let f = 0; f < 3; f++) tile('shore' + f, x => { R(x, '#cfb27a', 0, 0, 16, 16); R(x, '#3a92d2', 0, 10 - f, 16, 6 + f); R(x, '#f4f9ff', 0, 9 - f, 16, 1); R(x, '#f4f9ff', (f * 4) % 16, 10 - f, 4, 1); });
  tile('grass', x => { noise(x, '#6fae4a', ['#5f9c3c', '#7fc05a', '#8ccc66'], 30); }, 5);
  tile('dirt', x => { noise(x, '#b08a5e', ['#a07a50', '#bf9a6c'], 30); }, 6);
  tile('floor', x => { R(x, '#e7d9c2', 0, 0, 16, 16); R(x, '#d3c2a6', 0, 0, 8, 8); R(x, '#d3c2a6', 8, 8, 8, 8); R(x, '#c7b496', 0, 15, 16, 1); });
  tile('kfloor', x => { R(x, '#cdb89c', 0, 0, 16, 16); R(x, '#b89f80', 0, 0, 16, 1); R(x, '#b89f80', 0, 0, 1, 16); R(x, '#b89f80', 8, 0, 1, 16); R(x, '#b89f80', 0, 8, 16, 1); });
  tile('carpet', x => { R(x, '#b52d34', 0, 0, 16, 16); R(x, '#a3242b', 0, 0, 16, 1); R(x, '#c8434a', 3, 5, 1, 1); R(x, '#c8434a', 11, 12, 1, 1); });
  tile('carpetE', x => { R(x, '#b52d34', 0, 0, 16, 16); R(x, '#e2b84a', 0, 0, 16, 2); R(x, '#8a1d24', 0, 2, 16, 1); });
  tile('wallI', x => { R(x, '#e9dcc0', 0, 0, 16, 9); R(x, '#3d79c2', 0, 9, 16, 7); R(x, '#2f63a3', 0, 9, 16, 1); R(x, '#5a91d6', 4, 12, 1, 1); R(x, '#d8caa8', 0, 0, 16, 1); });
  tile('wallTop', x => { R(x, '#4a3b55', 0, 0, 16, 16); R(x, '#5c4b6a', 0, 12, 16, 4); });
  tile('roof', x => { R(x, '#d9d3c4', 0, 0, 16, 16); R(x, '#c6bfae', 0, 0, 16, 1); R(x, '#c6bfae', 0, 0, 1, 16); R(x, '#e8e3d6', 3, 3, 2, 1); });
  tile('void', x => { R(x, '#20192b', 0, 0, 16, 16); });
}

// ---------- props (multi-tile objects, drawn with their base at bottom) ----------
const P = {};
// Algiers white building facade: wT tiles wide, floors, door type
function makeBuilding(wT, floors, opt = {}) {
  srand(opt.seed || wT * 31 + floors);
  const w = wT * 16, roofH = 14, flH = 26, gH = 30, h = roofH + floors * flH + gH;
  const [c, x] = cv(w, h);
  const wall = opt.wall || '#f2eee4', wallS = shade(wall, .9), blue = opt.blue || '#2d6fb7';
  // roof terrace (seen from above)
  R(x, '#cfc8b8', 0, 0, w, roofH); R(x, '#bdb5a3', 0, roofH - 3, w, 3); R(x, '#e4dfd2', 0, 0, w, 2);
  for (let i = 8; i < w - 8; i += 22 + ((rnd() * 10) | 0)) {
    const t = rnd();
    if (t < .45) { R(x, OL, i - 1, 2, 10, 9); R(x, '#e9eef2', i, 3, 8, 7); R(x, '#b9c3cc', i + 2, 5, 4, 3); R(x, '#666', i + 4, 9, 1, 2); } // parabole dish
    else if (t < .7) { R(x, OL, i - 1, 1, 12, 10); R(x, '#4f87c9', i, 2, 10, 8); R(x, '#3a6aa6', i, 7, 10, 3); } // water tank
    else { R(x, '#888', i, 2, 1, 9); R(x, '#888', i + 18, 2, 1, 9); R(x, '#777', i, 4, 19, 1); const cl = ['#d14b4b', '#ffd35c', '#5ab0e8', '#7cd17c']; for (let k = 0; k < 3; k++) R(x, cl[(k + i) % 4], i + 2 + k * 6, 5, 4, 5); } // laundry
  }
  // facade
  R(x, wall, 0, roofH, w, h - roofH);
  R(x, wallS, 0, roofH, w, 3); R(x, '#fffdf7', 0, roofH + 3, w, 1); // cornice
  R(x, shade(wall, .82), w - 3, roofH, 3, h - roofH); // side shade
  const nWin = Math.max(1, Math.floor(w / 26));
  const gap = w / nWin;
  for (let f = 0; f < floors; f++) {
    const fy = roofH + 6 + f * flH;
    for (let i = 0; i < nWin; i++) {
      const wx = Math.round(i * gap + gap / 2 - 6);
      R(x, OL, wx - 1, fy - 1, 14, 17);
      R(x, '#1f2b44', wx, fy, 12, 15); R(x, '#2e4266', wx + 1, fy + 1, 4, 6);
      // shutters (persiennes)
      const open = rnd() < .5;
      if (open) { R(x, blue, wx - 4, fy, 3, 15); R(x, blue, wx + 13, fy, 3, 15); for (let k = 0; k < 15; k += 2) { R(x, shade(blue, .75), wx - 4, fy + k, 3, 1); R(x, shade(blue, .75), wx + 13, fy + k, 3, 1); } }
      else { R(x, blue, wx, fy, 12, 15); for (let k = 0; k < 15; k += 2) R(x, shade(blue, .75), wx, fy + k, 12, 1); R(x, shade(blue, .6), wx + 6, fy, 1, 15); }
      // balcony railing
      if (opt.balcony !== false) { R(x, '#9c958a', wx - 4, fy + 15, 20, 2); for (let k = 0; k < 20; k += 2) R(x, '#222', wx - 4 + k, fy + 9, 1, 6); R(x, '#222', wx - 4, fy + 9, 20, 1); }
      if (rnd() < .25) { R(x, '#5aa04a', wx - 3, fy + 6, 4, 3); R(x, '#c2512f', wx - 3, fy + 9, 4, 1); } // flower pot
      if (rnd() < .2) { R(x, '#ffd35c', wx + 2, fy + 10, 3, 5); R(x, '#d14b4b', wx + 6, fy + 10, 3, 5); } // hanging cloth
    }
  }
  // ground floor
  const gy = roofH + floors * flH;
  R(x, shade(wall, .93), 0, gy, w, gH); R(x, '#cbbfa6', 0, gy, w, 2);
  const door = opt.door || 'arch';
  const dx = opt.doorX != null ? opt.doorX : Math.round(w / 2 - 8);
  if (door === 'arch' || door === 'home') {
    R(x, OL, dx - 1, gy + 5, 18, gH - 5); R(x, '#5a3a2a', dx, gy + 7, 16, gH - 7); R(x, '#6e4a36', dx + 1, gy + 8, 6, gH - 9); R(x, '#6e4a36', dx + 9, gy + 8, 6, gH - 9);
    R(x, wall, dx, gy + 5, 3, 2); R(x, wall, dx + 13, gy + 5, 3, 2); R(x, '#ffd35c', dx + 7, gy + 18, 2, 2);
    if (door === 'home') { R(x, '#3aa35b', dx + 3, gy + 2, 10, 3); }
  }
  if (opt.shop) { // rolling shutter shop with sign
    const sx = opt.shopX != null ? opt.shopX : 6, sw = opt.shopW || 34;
    R(x, OL, sx - 1, gy + 3, sw + 2, gH - 3); R(x, opt.shopCol || '#c2324b', sx, gy + 4, sw, 7);
    R(x, '#3a2e2a', sx, gy + 11, sw, gH - 11); R(x, '#f3e9c8', sx + 2, gy + 13, sw - 4, gH - 15);
    for (let k = 0; k < 4; k++) R(x, ['#ffb84a', '#5aa04a', '#d14b4b', '#e8e0a0'][k], sx + 4 + k * ((sw - 8) / 4), gy + 16, 4, 5);
    R(x, '#fff', sx + 3, gy + 6, sw - 6, 1); R(x, '#fff', sx + 3, gy + 8, (sw - 6) * .6, 1);
  }
  if (opt.cafe) {
    const sx = 4, sw = w - 8;
    R(x, OL, sx - 1, gy + 1, sw + 2, 8); for (let k = 0; k < sw; k += 6) R(x, k % 12 ? '#f4efe2' : opt.cafe, sx + k, gy + 2, 6, 6);
    R(x, '#2a1f1a', sx + 4, gy + 10, sw - 8, gH - 10); R(x, '#ffcf7a', sx + 6, gy + 12, sw - 12, 8); R(x, '#a8743a', sx + 6, gy + 22, sw - 12, 4);
  }
  return c;
}
function makeStall(col, goods, seed = 3) { // market stall with awning, 3 tiles wide
  srand(seed);
  const w = 48, h = 44; const [c, x] = cv(w, h);
  R(x, OL, 3, 14, 2, 30); R(x, OL, 43, 14, 2, 30); R(x, '#8a6a4a', 4, 14, 1, 29); R(x, '#8a6a4a', 43, 14, 1, 29);
  // awning
  R(x, OL, 0, 2, 48, 15); for (let i = 0; i < 46; i += 6) { R(x, (i / 6) % 2 ? '#f4efe2' : col, 1 + i, 3, 6, 10); R(x, (i / 6) % 2 ? '#f4efe2' : col, 2 + i, 13, 4, 2); }
  R(x, shade(col, .8), 1, 3, 46, 2);
  // table
  R(x, OL, 2, 28, 44, 12); R(x, '#a87a4e', 3, 29, 42, 10); R(x, '#8a6038', 3, 35, 42, 4);
  // goods
  for (let i = 0; i < 9; i++) { const gx = 5 + i * 4.4 + rnd() * 2, gy = 24 + rnd() * 4; const g = goods[i % goods.length];
    R(x, OL, gx - 1, gy - 1, 6, 6); R(x, g, gx, gy, 4, 4); R(x, shade(g, 1.3), gx, gy, 1, 1); }
  return c;
}
function prop(name, w, h, fn) { P[name] = mk(w, h, fn); }
function buildProps() {
  // palm tree
  P.palm = (() => { const [c, x] = cv(40, 64); R(x, OL, 18, 20, 6, 44); for (let y = 20; y < 63; y++) R(x, y % 4 ? '#9a7246' : '#7e5a36', 19, y, 4, 1);
    const fr = mk(40, 26, (i, j) => { const cx = 20, cy = 12; const dx = i - cx, dy = j - cy;
      for (const a of [0, .9, 1.8, 2.6, 3.5, 4.4, 5.4]) { const ux = Math.cos(a), uy = Math.sin(a) * .55 + .25; const t = dx * ux + dy * uy; const d = Math.abs(dx * uy - dy * ux); if (t > 0 && t < 19 && d < 3.2 - t * .12) return t > 12 ? '#4f9a3c' : (d < 1 ? '#7cc25a' : '#5fae46'); }
      if (dx * dx + dy * dy < 9) return '#6a4a2a'; return null; }); x.drawImage(fr, 0, 6); return c; })();
  prop('lamp', 10, 46, (x, y) => { if (y < 7 && x >= 1 && x <= 8) return y < 2 ? '#2a2a33' : (x > 2 && x < 7 ? '#ffe9a0' : '#2a2a33'); if (x >= 4 && x <= 5 && y >= 7) return '#2a2a33'; if (y >= 42 && x >= 2 && x <= 7) return '#2a2a33'; return null; });
  prop('fountain', 52, 40, (x, y) => { const cx = 26, dx = (x - cx) / 25, dy = (y - 28) / 10;
    if (dx * dx + dy * dy < 1) { if (dx * dx + dy * dy < .65 && y < 32) return (x + y) % 5 ? '#4ea8e0' : '#a8dcff'; return y > 30 ? '#2d6fb7' : '#f0eadb'; }
    if (x >= 23 && x <= 29 && y >= 6 && y < 26) return y < 10 ? '#f0eadb' : '#d9cfb8';
    if (y < 8 && Math.abs(x - cx) < 9 && (x + y) % 3 === 0) return '#bfe6ff'; return null; });
  prop('table', 30, 22, (x, y) => { // cafe table with 2 chairs
    if (y < 7 && x >= 6 && x <= 23) return y < 2 ? '#fdfdfd' : '#e7e2d6'; if (x >= 14 && x <= 15 && y >= 7 && y < 18) return '#666';
    if (y >= 17 && y <= 19 && x >= 10 && x <= 19) return '#666';
    if ((x <= 4 || x >= 25) && y >= 4 && y <= 18) { if (y < 12) return '#c2324b'; if ((x === 1 || x === 4 || x === 25 || x === 28)) return '#7a1d2b'; } return null; });
  prop('crate', 18, 14, (x, y) => y < 4 ? (x % 4 < 2 ? '#ff8c2a' : '#ffb84a') : (y % 5 === 4 ? '#7a5a36' : '#a87a4e'));
  prop('melons', 28, 16, (x, y) => { for (const [cx, cy] of [[6, 10], [14, 9], [22, 10], [10, 4], [18, 4]]) { const dx = x - cx, dy = y - cy; if (dx * dx / 25 + dy * dy / 16 < 1) return (x + (y >> 1)) % 3 ? '#2f7a2f' : '#9cd16a'; } return null; });
  prop('car', 46, 26, (x, y) => { if (y >= 20 && ((x >= 6 && x <= 12) || (x >= 33 && x <= 39))) return '#1d1d22';
    if (y >= 3 && y <= 10 && x >= 10 && x <= 35) return (x >= 13 && x <= 32 && y >= 5) ? (x < 22 ? '#9fd0f0' : '#7ab4dc') : '#f2c230';
    if (y > 10 && y < 22 && x >= 2 && x <= 44) return y === 15 ? '#c9981a' : (x < 4 || x > 42 ? '#ffe9a0' : '#f2c230'); return null; });
  prop('carBlue', 46, 26, (x, y) => { if (y >= 20 && ((x >= 6 && x <= 12) || (x >= 33 && x <= 39))) return '#1d1d22';
    if (y >= 3 && y <= 10 && x >= 10 && x <= 35) return (x >= 13 && x <= 32 && y >= 5) ? '#9fd0f0' : '#3b5fa8';
    if (y > 10 && y < 22 && x >= 2 && x <= 44) return y === 15 ? '#2b4580' : '#3b5fa8'; return null; });
  prop('boat', 54, 22, (x, y) => { if (y >= 8 && y < 20) { const inset = (y - 8) * .5; if (x > 2 + inset && x < 52 - inset) return y < 11 ? '#f4efe2' : (y < 14 ? '#2d6fb7' : '#c2324b'); }
    if (x >= 26 && x <= 27 && y < 8) return '#7a5a36'; return null; });
  P.goal = mk(56, 34, (x, y) => { if ((x <= 2 || x >= 53 || y <= 2)) return (x === 0 || x === 55 || y === 0) ? OL : '#f4f4f4'; if (y < 33 && (x % 5 === 0 || y % 5 === 0)) return '#b8c6d2'; return null; }, null);
  prop('tank', 30, 34, (x, y) => { if (y >= 28 && (x < 4 || x > 25)) return '#555'; if (y < 28) return y < 4 ? '#7aa8de' : (x < 5 ? '#3a6aa6' : '#4f87c9'); return null; });
  prop('dish', 22, 28, (x, y) => { const dx = (x - 10) / 9, dy = (y - 9) / 8; const d = dx * dx + dy * dy;
    if (d < 1) return d > .7 ? '#aab3bd' : ((x + y) % 7 === 0 ? '#c9d0d8' : '#e9eef2');
    if (x >= 16 && x <= 20 && y === 13 - (x - 16)) return '#555'; if (x === 20 && y >= 6 && y <= 9) return '#333';
    if (x >= 9 && x <= 10 && y >= 16 && y <= 25) return '#666'; if (y >= 25 && x >= 5 && x <= 14) return '#777'; return null; });
  prop('chair', 14, 18, (x, y) => { if (y < 7 && x >= 2 && x <= 11) return (y === 0 || x === 2 || x === 11) ? '#e6e6e6' : (x % 3 ? '#fafafa' : '#dcdcdc'); if (y >= 7 && y <= 9 && x >= 1 && x <= 12) return '#f2f2f2'; if (y > 9 && (x === 2 || x === 11 || x === 4 || x === 9)) return '#d8d8d8'; return null; });
  prop('parapet', 64, 10, (x, y) => (y < 3 ? '#efe9dc' : (x % 16 === 15 ? '#bdb5a3' : '#d6cfbf')));
  prop('antenna', 20, 34, (x, y) => { if (x === 10 && y > 4) return '#666'; if ((y === 6 || y === 11 || y === 16) && x > 2 && x < 18 - (y - 6) / 2) return '#888'; if (y >= 31 && x > 6 && x < 14) return '#777'; return null; });
  prop('towel', 20, 34, (x, y) => ((Math.floor(y / 5) % 2) ? '#ffd35c' : '#2d9fb7'));
  prop('towel2', 20, 34, (x, y) => ((Math.floor(x / 5) % 2) ? '#f4efe2' : '#e0464e'));
  prop('castle', 26, 20, (x, y) => { if (y > 8 && x > 2 && x < 24) return (x + y) % 4 ? '#e0c486' : '#cfae6a'; if (y > 2 && y <= 8 && ((x > 4 && x < 9) || (x > 17 && x < 22) || (x > 10 && x < 16 && y > 0))) return '#e6cc90'; if (x === 13 && y <= 2) return '#d33'; return null; });
  prop('ball', 10, 10, (x, y) => { const d = (x - 5) ** 2 + (y - 5) ** 2; if (d < 18) return x < 5 ? (y < 5 ? '#e0464e' : '#ffd35c') : (y < 5 ? '#2d9fb7' : '#fff'); return null; });
  prop('cooler', 18, 14, (x, y) => (y < 4 ? '#f4f4f4' : (x === 0 || x === 17 ? '#1f6a9a' : '#2d8fd0')));
  prop('shell', 6, 4, (x, y) => (x + y) % 2 ? '#f6d6c8' : '#e8b4a0');
  prop('sedari', 64, 22, (x, y) => { if (y < 8) return '#3b8a5a'; if (y < 16) return (x % 16 < 1) ? '#7a1d2b' : '#c2324b'; return (x + y) % 4 ? '#2f6e48' : '#3b8a5a'; });
  prop('sedariV', 20, 56, (x, y) => { if (x > 12) return '#3b8a5a'; return (y % 16 < 1) ? '#7a1d2b' : '#c2324b'; });
  prop('tv', 24, 28, (x, y) => { if (y < 18) { if (x >= 3 && x <= 18 && y >= 3 && y <= 14) return (y % 3) ? '#7ae0ff' : '#4ab0d8'; return '#555060'; } if (y >= 18 && (x === 5 || x === 18 || x === 11)) return '#2a2a2a'; if (y === 18) return '#3a3a3a'; return null; });
  prop('rtable', 34, 18, (x, y) => { const dx = (x - 17) / 16, dy = (y - 7) / 6; if (dx * dx + dy * dy < 1) return dy < -.3 ? '#f4f4f4' : '#c8cfd6'; if ((x === 10 || x === 24) && y > 10) return '#333'; return null; });
  prop('plant', 16, 26, (x, y) => { if (y >= 17) return (x >= 4 && x <= 11) ? (y === 17 ? '#a04a2a' : '#c2602f') : null; const dx = x - 8, dy = y - 9; if (dx * dx + dy * dy * .7 < 40 && (x * 7 + y * 3) % 5) return (x + y) % 3 ? '#3f8a3a' : '#5aa04a'; return null; });
  prop('fridge', 20, 38, (x, y) => (y === 14 ? '#b8c0c8' : (x === 16 && y > 3 && y < 12) || (x === 16 && y > 17 && y < 30) ? '#8a9098' : '#f4f6f8'));
  prop('stove', 22, 26, (x, y) => { if (y < 4) return (x % 6 < 3) ? '#333' : '#555'; if (y > 8 && y < 20 && x > 3 && x < 18) return '#3a3a3a'; return '#d8dde3'; });
  prop('counter', 48, 24, (x, y) => (y < 4 ? '#e8d6b0' : (x % 16 === 0 ? '#c9c2b4' : '#f2efe8')));
  prop('scooter', 28, 20, (x, y) => { const w1 = (x - 5) ** 2 + (y - 15) ** 2 < 16, w2 = (x - 22) ** 2 + (y - 15) ** 2 < 16; if (w1 || w2) return '#222'; if (y > 7 && y < 14 && x > 4 && x < 24) return '#d63a3a'; if (x >= 21 && x <= 23 && y <= 8) return '#999'; if (y < 2 && x > 18) return '#444'; return null; });
  prop('rope', 18, 12, (x, y) => { const dx = x - 9, dy = (y - 6) * 1.4; const d = Math.sqrt(dx * dx + dy * dy); if (d > 3 && d < 8 && Math.round(d) % 2) return '#c8a060'; if (d > 3 && d < 8) return '#a8803a'; return null; });
  prop('umbrella', 40, 50, (x, y) => { if (x >= 19 && x <= 20 && y > 12) return '#eee'; const dx = (x - 20) / 19, dy = (y - 12) / 11; if (dy < 0 && dx * dx + dy * dy < 1) return (Math.floor((x + 2) / 8) % 2) ? '#f4efe2' : '#e0464e'; return null; });
  prop('stairs', 48, 32, (x, y) => (y % 8 < 2 ? '#bfb6a2' : '#e4dccb'));
  prop('podium', 60, 30, (x, y) => { if (y < 6) return (x + y) % 6 < 3 ? '#ffd35c' : '#ff8c2a'; return (x % 10 < 5) ? '#c2324b' : '#8a1d4b'; });
  prop('sign', 22, 26, (x, y) => { if (y < 14) return (y === 0 || y === 13 || x === 0 || x === 21) ? '#5a3a2a' : '#f4e2b0'; if (x >= 10 && x <= 11) return '#5a3a2a'; return null; });
  prop('bench', 40, 14, (x, y) => { if (y < 4) return '#2d6fb7'; if (y < 8) return '#3d82cc'; if ((x < 4 || x > 35) && y >= 8) return '#333'; return null; });
  prop('barrier', 16, 12, (x, y) => (y < 6 ? ((x >> 2) % 2 ? '#fff' : '#d33') : (x === 2 || x === 13 ? '#444' : null)));
  prop('laundry', 64, 30, (x, y) => { if ((x === 1 || x === 62) && y > 2) return '#777'; if (y === 3) return '#666'; if (y > 3 && y < 22) { const k = Math.floor((x - 4) / 14); if ((x - 4) % 14 < 11 && x > 3 && k < 4) { const cl = ['#b52d34', '#2f4a8a', '#3b8a5a', '#b52d34'][k]; return ((x + y) % 4 < 2) ? cl : shade(cl, .7); } } return null; });
}
