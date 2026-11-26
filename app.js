/* Halo — a digital wardrobe. Everything lives on-device (IndexedDB + localStorage). */
'use strict';

/* ───────────── utils ───────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDate = (iso) => iso ? new Date(iso.length === 10 ? iso + 'T12:00' : iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '—';
const fval = (f, n) => f.querySelector(`[name="${n}"]`);
const plural = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`;

/* ───────────── icons ───────────── */
const I = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  hanger: '<path d="M12 7.6a2.1 2.1 0 1 1 2.1-2.1c0 1.2-.9 1.7-2.1 2.5v1.6"/><path d="m12 9.6 8.9 6.1a1.5 1.5 0 0 1-.9 2.8H4a1.5 1.5 0 0 1-.9-2.8z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  sparkle: '<path d="M12 3c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7z"/><path d="M19 15.5c.2 1.6.8 2.2 2.5 2.5-1.7.3-2.3.9-2.5 2.5-.2-1.6-.8-2.2-2.5-2.5 1.7-.3 2.3-.9 2.5-2.5z"/>',
  shuffle: '<path d="M3 7h3c4 0 6 10 10 10h5M3 17h3c1.6 0 2.8-1.6 4-3.6M14 9.6C15 8 16 7 18 7h3"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V5m-5 5 5-5 5 5M5 20h14"/>',
  cut: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.4 20 18M8.2 15.6 20 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  play: '<path d="M7 5v14l11-7z"/>',
};
const icon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const heartIcon = (on) => `<svg viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.heart}</svg>`;
const SPARK_PATH = 'M0 -46 C4 -8 8 -4 46 0 C8 4 4 8 0 46 C-4 8 -8 4 -46 0 C-8 -4 -4 -8 0 -46Z';
const sparkSVG = (style = '') => `<svg class="spark" style="${style}" viewBox="-50 -50 100 100" aria-hidden="true"><path d="${SPARK_PATH}" fill="#fff"/></svg>`;

/* ───────────── vocab ───────────── */
const CATS = [
  { k: 'top', label: 'Tops', s: 'Top', one: 'top' },
  { k: 'bottom', label: 'Bottoms', s: 'Bottom', one: 'bottom' },
  { k: 'dress', label: 'Dresses', s: 'Dress', one: 'dress' },
  { k: 'outer', label: 'Outerwear', s: 'Outerwear', one: 'jacket' },
  { k: 'shoes', label: 'Shoes', s: 'Shoes', one: 'shoes' },
  { k: 'bag', label: 'Bags', s: 'Bag', one: 'bag' },
  { k: 'acc', label: 'Accessories', s: 'Accessory', one: 'accessory' },
];
const CAT = Object.fromEntries(CATS.map((c) => [c.k, c]));
const CAT_ORDER = ['outer', 'top', 'dress', 'bottom', 'shoes', 'bag', 'acc'];

const COLORS = [
  { k: 'black', label: 'Black', hex: '#111111', n: 1 },
  { k: 'white', label: 'White', hex: '#f4f3ef', n: 1 },
  { k: 'grey', label: 'Grey', hex: '#8b8b8b', n: 1 },
  { k: 'beige', label: 'Beige', hex: '#d6c4a4', n: 1 },
  { k: 'brown', label: 'Brown', hex: '#6e4b33', n: 1 },
  { k: 'navy', label: 'Navy', hex: '#1e2a46', n: 1 },
  { k: 'denim', label: 'Denim', hex: '#4b6b91', n: 1 },
  { k: 'olive', label: 'Olive', hex: '#6a6b3b', n: 1 },
  { k: 'blue', label: 'Blue', hex: '#2f6fd6' },
  { k: 'green', label: 'Green', hex: '#2e7d4f' },
  { k: 'red', label: 'Red', hex: '#c6302d' },
  { k: 'pink', label: 'Pink', hex: '#e58aa9' },
  { k: 'purple', label: 'Purple', hex: '#7b4fb1' },
  { k: 'yellow', label: 'Yellow', hex: '#e8c23b' },
  { k: 'orange', label: 'Orange', hex: '#e27a39' },
  { k: 'multi', label: 'Pattern', hex: 'conic-gradient(#e27a39, #e8c23b, #2e7d4f, #2f6fd6, #7b4fb1, #e27a39)' },
];
const COLOR = Object.fromEntries(COLORS.map((c) => [c.k, c]));
const OCCASIONS = ['everyday', 'work', 'evening', 'date', 'sport', 'formal', 'travel'];
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

/* ───────────── storage ───────────── */
const DB = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('halo', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('items', { keyPath: 'id' });
      r.result.createObjectStore('outfits', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req && 'result' in req ? req.result : undefined);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  };
  return {
    all: (s) => tx(s, 'readonly', (st) => st.getAll()),
    put: (s, v) => tx(s, 'readwrite', (st) => st.put(v)),
    del: (s, id) => tx(s, 'readwrite', (st) => st.delete(id)),
    clear: (s) => tx(s, 'readwrite', (st) => st.clear()),
  };
})();

const PKEY = 'halo.profile';
const loadProfile = () => { try { return { name: '', onboarded: false, hemi: 'N', ...JSON.parse(localStorage.getItem(PKEY) || '{}') }; } catch { return { name: '', onboarded: false, hemi: 'N' }; } };
const saveProfile = () => localStorage.setItem(PKEY, JSON.stringify(S.profile));

/* object URLs for image blobs */
const URLS = new Map();
const urlFor = (it) => {
  if (!it || !it.blob) return '';
  let u = URLS.get(it.id);
  if (!u || u.blob !== it.blob) { if (u) URL.revokeObjectURL(u.url); u = { blob: it.blob, url: URL.createObjectURL(it.blob) }; URLS.set(it.id, u); }
  return u.url;
};
const imgTag = (it, lazy = true) => it ? `<img src="${urlFor(it)}" alt="" class="${it.cutout ? 'cutout' : ''}" ${lazy ? 'loading="lazy"' : ''} decoding="async">` : '';

/* ───────────── state ───────────── */
const S = {
  items: [],
  outfits: [],
  profile: loadProfile(),
  view: 'home',
  overlay: null,
  wf: { cat: 'all', q: '', colors: [], season: '', occasion: '', fav: false, sort: 'new' },
  outfitsTab: 'all',
  today: null, // generated suggestion for home
};
const itemById = (id) => S.items.find((i) => i.id === id);
const outfitById = (id) => S.outfits.find((o) => o.id === id);
const outfitItems = (o) => (o.itemIds || []).map(itemById).filter(Boolean);
const currentSeason = () => {
  const m = new Date().getMonth();
  let i = m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3;
  if (S.profile.hemi === 'S') i = (i + 2) % 4;
  return SEASONS[i];
};
const sortByCat = (items) => [...items].sort((a, b) => CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat));

/* ───────────── image pipeline ───────────── */
const loadImg = (src) => new Promise((res, rej) => {
  const img = new Image();
  const url = src instanceof Blob ? URL.createObjectURL(src) : src;
  img.onload = () => { res(img); if (src instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 1000); };
  img.onerror = () => rej(new Error('Could not read that image'));
  img.src = url;
});
const canvasBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));

function rgb2lab(r, g, b) {
  [r, g, b] = [r, g, b].map((v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  let y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PALETTE_LAB = COLORS.filter((c) => c.hex.startsWith('#')).map((c) => ({ k: c.k, lab: rgb2lab(...hex2rgb(c.hex)) }));

function detectColor(ctx, w, h, alpha) {
  const d = ctx.getImageData(0, 0, w, h).data;
  const px = (x, y) => { const i = (y * w + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  // background estimate from the border
  let bg = [0, 0, 0], bn = 0;
  if (!alpha) {
    const step = Math.max(1, Math.floor(Math.min(w, h) / 40));
    for (let x = 0; x < w; x += step) for (const y of [1, h - 2]) { const p = px(x, y); bg[0] += p[0]; bg[1] += p[1]; bg[2] += p[2]; bn++; }
    for (let y = 0; y < h; y += step) for (const x of [1, w - 2]) { const p = px(x, y); bg[0] += p[0]; bg[1] += p[1]; bg[2] += p[2]; bn++; }
    bg = bg.map((v) => v / bn);
  }
  const bgLab = rgb2lab(...bg);
  const votes = {};
  const x0 = alpha ? 0 : Math.floor(w * 0.22), x1 = alpha ? w : Math.ceil(w * 0.78);
  const y0 = alpha ? 0 : Math.floor(h * 0.2), y1 = alpha ? h : Math.ceil(h * 0.8);
  const step = Math.max(1, Math.floor(Math.min(w, h) / 70));
  for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
    const [r, g, b, a] = px(x, y);
    if (alpha && a < 160) continue;
    const lab = rgb2lab(r, g, b);
    if (!alpha && Math.hypot(lab[0] - bgLab[0], lab[1] - bgLab[1], lab[2] - bgLab[2]) < 14) continue;
    let best = null, bd = Infinity;
    for (const c of PALETTE_LAB) {
      const dd = (lab[0] - c.lab[0]) ** 2 * 0.6 + (lab[1] - c.lab[1]) ** 2 + (lab[2] - c.lab[2]) ** 2;
      if (dd < bd) { bd = dd; best = c.k; }
    }
    votes[best] = (votes[best] || 0) + 1;
  }
  const top = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : 'black';
}

async function processPhoto(file) {
  const img = await loadImg(file);
  const max = 1100;
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const color = detectColor(ctx, c.width, c.height, false);
  const blob = await canvasBlob(c, 'image/jpeg', 0.85);
  return { blob, color };
}

let bgLib = null;
async function removeBackground(blob, onProgress) {
  if (!bgLib) bgLib = await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm');
  const out = await bgLib.removeBackground(blob, {
    output: { format: 'image/png' },
    progress: (key, cur, total) => onProgress && onProgress(key, cur, total),
  });
  const img = await loadImg(out);
  // trim transparent edges
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
    if (data[(y * c.width + x) * 4 + 3] > 20) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  if (maxX <= minX || maxY <= minY) throw new Error('Nothing found in the photo');
  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.04);
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(c.width, maxX + pad); maxY = Math.min(c.height, maxY + pad);
  const t = document.createElement('canvas');
  const s = Math.min(1, 900 / Math.max(maxX - minX, maxY - minY));
  t.width = Math.round((maxX - minX) * s); t.height = Math.round((maxY - minY) * s);
  const tctx = t.getContext('2d', { willReadFrequently: true });
  tctx.drawImage(c, minX, minY, maxX - minX, maxY - minY, 0, 0, t.width, t.height);
  const color = detectColor(tctx, t.width, t.height, true);
  let cut = await canvasBlob(t, 'image/webp', 0.9);
  if (!cut || cut.type !== 'image/webp') cut = await canvasBlob(t, 'image/png');
  return { blob: cut, color };
}

/* ───────────── data ops ───────────── */
async function saveItem(it) {
  const i = S.items.findIndex((x) => x.id === it.id);
  if (i >= 0) S.items[i] = it; else S.items.push(it);
  await DB.put('items', it);
}
async function saveOutfit(o) {
  const i = S.outfits.findIndex((x) => x.id === o.id);
  if (i >= 0) S.outfits[i] = o; else S.outfits.push(o);
  await DB.put('outfits', o);
}
async function deleteItem(id) {
  S.items = S.items.filter((i) => i.id !== id);
  await DB.del('items', id);
  const u = URLS.get(id); if (u) { URL.revokeObjectURL(u.url); URLS.delete(id); }
  for (const o of [...S.outfits]) {
    if (!o.itemIds.includes(id)) continue;
    o.itemIds = o.itemIds.filter((x) => x !== id);
    if (o.itemIds.length) await saveOutfit(o); else await deleteOutfit(o.id);
  }
}
async function deleteOutfit(id) {
  S.outfits = S.outfits.filter((o) => o.id !== id);
  await DB.del('outfits', id);
}
async function wearOutfit(o) {
  const t = todayStr();
  o.worn = o.worn || [];
  if (o.worn.includes(t)) return false;
  o.worn.push(t);
  await saveOutfit(o);
  for (const it of outfitItems(o)) { it.wearCount = (it.wearCount || 0) + 1; it.lastWorn = t; await saveItem(it); }
  return true;
}
const wornToday = () => S.outfits.find((o) => (o.worn || []).includes(todayStr()));

/* ───────────── outfit generator ───────────── */
function scoreSet(set) {
  const statements = [...new Set(set.filter((i) => !COLOR[i.color]?.n).map((i) => i.color))];
  let s = 10;
  if (statements.length === 0) s += 1.5;
  else if (statements.length === 1) s += 2.5;
  else if (statements.length === 2) s -= 2;
  else s -= 6;
  if (set.filter((i) => i.color === 'multi').length > 1) s -= 5;
  const top = set.find((i) => i.cat === 'top'), bottom = set.find((i) => i.cat === 'bottom');
  if (top && bottom && top.color === bottom.color && !['black', 'white', 'denim'].includes(top.color)) s -= 1.5;
  if (set.some((i) => i.color === 'navy') && set.some((i) => i.color === 'black') && set.length < 4) s -= 0.8;
  const wear = set.reduce((a, i) => a + (i.wearCount || 0), 0) / set.length;
  s -= Math.min(3, wear * 0.25);
  s += set.reduce((a, i) => a + (i.fav ? 0.6 : 0), 0);
  return s + Math.random() * 2.2;
}
function generate({ occasion = '', season = '', count = 3, anchor = null } = {}) {
  const fits = (it, strictOcc) => (!season || !it.seasons?.length || it.seasons.includes(season)) && (!strictOcc || !occasion || !it.occasions?.length || it.occasions.includes(occasion));
  let pool = S.items.filter((i) => fits(i, true));
  const enough = (p) => (p.some((i) => i.cat === 'top') && p.some((i) => i.cat === 'bottom')) || p.some((i) => i.cat === 'dress');
  if (!enough(pool)) pool = S.items.filter((i) => fits(i, false));
  if (!enough(pool)) pool = [...S.items];
  if (!enough(pool)) return [];
  const A = anchor ? itemById(anchor) : null;
  if (A && !pool.includes(A)) pool.push(A);
  const by = (k) => pool.filter((i) => i.cat === k);
  const tops = by('top'), bottoms = by('bottom'), dresses = by('dress'), shoes = by('shoes'), outer = by('outer'), bags = by('bag'), accs = by('acc');
  const bases = [];
  if (tops.length && bottoms.length) bases.push('tb', 'tb');
  if (dresses.length) bases.push('d');
  const cold = season === 'winter' || season === 'autumn';
  const seen = new Set();
  const out = [];
  for (let i = 0; i < 90; i++) {
    const base = pick(bases);
    const set = base === 'tb' ? [pick(tops), pick(bottoms)] : [pick(dresses)];
    if (shoes.length) set.push(pick(shoes));
    if (outer.length && Math.random() < (cold ? 0.85 : 0.22)) set.push(pick(outer));
    if (bags.length && Math.random() < 0.45) set.push(pick(bags));
    if (accs.length && Math.random() < 0.35) set.push(pick(accs));
    if (A) {
      const idx = set.findIndex((x) => x.cat === A.cat);
      if (idx >= 0) set[idx] = A;
      else if (['top', 'bottom', 'dress'].includes(A.cat)) continue;
      else set.push(A);
    }
    const key = set.map((x) => x.id).sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ids: sortByCat(set).map((x) => x.id), score: scoreSet(set) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, count).map((r) => r.ids);
}
const canGenerate = () => (S.items.some((i) => i.cat === 'top') && S.items.some((i) => i.cat === 'bottom')) || S.items.some((i) => i.cat === 'dress');

/* ───────────── shared fragments ───────────── */
function collageHTML(items, extraCls = '') {
  const list = sortByCat(items).slice(0, 6);
  if (!list.length) return `<div class="collage empty ${extraCls}">${icon('layers')}</div>`;
  return `<div class="collage n${list.length} ${extraCls}">${list.map((it) => `<div class="c">${imgTag(it, false)}</div>`).join('')}</div>`;
}
function itemTile(it, i = 0) {
  return `<button class="tile" data-a="open-item" data-id="${it.id}" style="animation-delay:${Math.min(i, 12) * 30}ms" aria-label="${esc(it.name)}">
    <div class="tile-img">${imgTag(it)}${it.fav ? `<span class="tile-fav">${heartIcon(true)}</span>` : ''}</div>
    <div class="tile-meta"><span class="tile-name">${esc(it.name)}</span>
    <span class="tile-sub"><i class="color-dot" style="background:${COLOR[it.color]?.hex || '#777'}"></i>${esc(CAT[it.cat]?.label || '')}${it.wearCount ? ` · worn ${it.wearCount}×` : ''}</span></div>
  </button>`;
}
function outfitTile(o, i = 0) {
  const n = (o.worn || []).length;
  return `<button class="tile" data-a="open-outfit" data-id="${o.id}" style="animation-delay:${Math.min(i, 12) * 30}ms" aria-label="${esc(o.name)}">
    <div style="position:relative">${collageHTML(outfitItems(o))}${o.fav ? `<span class="tile-fav">${heartIcon(true)}</span>` : ''}</div>
    <div class="tile-meta"><span class="tile-name">${esc(o.name)}</span>
    <span class="tile-sub">${o.occasion ? esc(cap(o.occasion)) + ' · ' : ''}${n ? `worn ${n}×` : 'not worn yet'}</span></div>
  </button>`;
}
const halo = (style) => `<div class="halo" style="${style}" aria-hidden="true"></div>`;

function firstOutfitCard() {
  const has = (k) => S.items.some((i) => i.cat === k);
  return `<section class="first" aria-labelledby="first-h">
    ${halo('')}${sparkSVG()}
    <p class="eyebrow">Let's begin</p>
    <h2 class="h1" id="first-h" style="margin-top:12px">Create your<br><em>first outfit.</em></h2>
    <p class="muted" style="margin-top:12px;max-width:40ch">Your wardrobe is empty — for now. Photograph three pieces you love and Halo will turn them into your first look.</p>
    <ol class="steps">
      <li class="${has('top') || has('dress') ? 'done' : ''}">Photograph a top <span class="dim">— or a dress</span></li>
      <li class="${has('bottom') || has('dress') ? 'done' : ''}">Add something for the bottom</li>
      <li class="${has('shoes') ? 'done' : ''}">Finish with shoes <span class="dim">(optional)</span></li>
      <li>Name your look</li>
    </ol>
    <button class="btn btn-primary btn-block" data-a="start-wizard">${icon('camera')} Create your first outfit</button>
  </section>`;
}

function captureBox(d, label = 'Add a photo') {
  if (d.processing) {
    return `<div class="capture"><div class="scan"><div class="stack" style="justify-items:center"><p class="eyebrow">${esc(d.processing)}</p></div></div></div>`;
  }
  if (!d.blob) {
    const touch = matchMedia('(pointer: coarse)').matches;
    return `<div class="capture" data-drop>
      ${halo('')}
      <div class="capture-inner">
        <p class="h2">${label}</p>
        <p class="muted small" style="max-width:30ch">Lay it flat or hang it against a plain wall. Good light makes everything look better.</p>
        <div class="capture-actions">
          ${touch ? `<button type="button" class="btn btn-primary" data-a="photo" data-src="camera">${icon('camera')} Take photo</button>
          <button type="button" class="btn" data-a="photo" data-src="library">${icon('image')} Library</button>`
          : `<button type="button" class="btn btn-primary" data-a="photo" data-src="library">${icon('image')} Choose a photo</button>`}
        </div>
        ${touch ? '' : '<p class="dim small">or drop an image here</p>'}
      </div>
    </div>`;
  }
  const url = d.url || (d.url = URL.createObjectURL(d.blob));
  return `<div class="preview">
    <img src="${url}" alt="Your photo" class="${d.cutout ? 'cutout' : ''}">
    ${d.bgBusy ? `<div class="scan"><div class="stack" style="justify-items:center;padding:20px"><p class="eyebrow" id="bgStatus">${esc(d.bgBusy)}</p></div></div>` : `
    <div class="preview-tools">
      <button type="button" class="btn btn-sm" data-a="photo-retake">${icon('refresh')} Retake</button>
      ${d.cutout ? `<button type="button" class="btn btn-sm" data-a="bg-undo">${icon('image')} Original</button>`
      : `<button type="button" class="btn btn-sm" data-a="bg-remove">${icon('cut')} Remove background</button>`}
    </div>`}
  </div>`;
}

function suggestName(d) {
  const c = COLOR[d.color]?.label || '';
  const k = CAT[d.cat]?.one || 'piece';
  return `${c} ${k}`.trim();
}
function itemForm(d, { fixedCat = false, compact = false } = {}) {
  const radio = (name, val, label, checked) => `<label class="chip"><input type="radio" name="${name}" value="${val}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;
  const check = (name, val, label, checked) => `<label class="chip"><input type="checkbox" name="${name}" value="${val}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;
  const more = `
    <div class="field"><span class="label" id="lbl-season">Seasons <span class="dim">· none = all year</span></span>
      <div class="chips" role="group" aria-labelledby="lbl-season">${SEASONS.map((s) => check('seasons', s, cap(s), d.seasons?.includes(s))).join('')}</div></div>
    <div class="field"><span class="label" id="lbl-occ">Occasions <span class="dim">· none = anything</span></span>
      <div class="chips" role="group" aria-labelledby="lbl-occ">${OCCASIONS.map((s) => check('occasions', s, cap(s), d.occasions?.includes(s))).join('')}</div></div>
    <div class="field"><label class="label" for="f-brand">Brand</label><input class="input" id="f-brand" name="brand" maxlength="40" value="${esc(d.brand || '')}" placeholder="Optional"></div>
    <div class="field"><label class="label" for="f-notes">Notes</label><textarea class="input" id="f-notes" name="notes" maxlength="300" placeholder="Fit, size, where it's from…">${esc(d.notes || '')}</textarea></div>`;
  return `<form id="itemForm" class="stack" style="gap:22px;margin-top:24px" autocomplete="off">
    <div class="field"><label class="label" for="f-name">Name</label>
      <input class="input" id="f-name" name="name" maxlength="60" value="${esc(d.name || '')}" placeholder="${esc(suggestName(d))}"></div>
    ${fixedCat ? `<input type="hidden" name="cat" value="${d.cat}">` : `
    <div class="field"><span class="label" id="lbl-cat">Category</span>
      <div class="chips" role="radiogroup" aria-labelledby="lbl-cat">${CATS.map((c) => radio('cat', c.k, c.s, d.cat === c.k)).join('')}</div></div>`}
    <div class="field"><span class="label" id="lbl-color">Color ${d.autoColor ? '<span class="dim">· detected</span>' : ''}</span>
      <div class="swatches" role="radiogroup" aria-labelledby="lbl-color">${COLORS.map((c) => `<label class="swatch" title="${c.label}"><input type="radio" name="color" value="${c.k}" ${d.color === c.k ? 'checked' : ''} aria-label="${c.label}"><span style="background:${c.hex}"></span></label>`).join('')}</div></div>
    ${compact ? `<details class="more"><summary>${icon('down')} More details</summary><div class="stack" style="gap:22px;margin-top:16px">${more}</div></details>` : more}
  </form>`;
}
function readItemForm() {
  const f = $('#itemForm');
  if (!f) return {};
  const fd = new FormData(f);
  return {
    name: (fd.get('name') || '').toString().trim(),
    cat: fd.get('cat') || undefined,
    color: fd.get('color') || undefined,
    seasons: fd.getAll('seasons'),
    occasions: fd.getAll('occasions'),
    brand: (fd.get('brand') ?? '').toString().trim(),
    notes: (fd.get('notes') ?? '').toString().trim(),
  };
}
function stashItemForm(d) {
  const v = readItemForm();
  for (const [k, val] of Object.entries(v)) if (val !== undefined) d[k] = val;
  if (v.color && v.color !== d._detected) d.autoColor = false;
}
async function commitDraft(d) {
  stashItemForm(d);
  const prev = d.editId ? itemById(d.editId) : null;
  const it = {
    ...(prev || { id: uid(), createdAt: new Date().toISOString(), wearCount: 0, fav: false }),
    name: d.name || suggestName(d),
    cat: d.cat || 'top',
    color: d.color || 'black',
    seasons: d.seasons || [],
    occasions: d.occasions || [],
    brand: d.brand || '',
    notes: d.notes || '',
    blob: d.blob,
    cutout: !!d.cutout,
  };
  await saveItem(it);
  if (d.url) URL.revokeObjectURL(d.url);
  return it;
}

/* ───────────── views ───────────── */
function renderTabs() {
  const t = (v, ic, label) => `<button class="tab" data-nav="${v}" ${S.view === v ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></button>`;
  $('#tabbar').innerHTML = t('home', 'home', 'Today') + t('wardrobe', 'hanger', 'Wardrobe')
    + `<button class="tab-add" data-a="add-menu" aria-label="Add"><span>${icon('plus')}</span></button>`
    + t('outfits', 'layers', 'Outfits') + t('profile', 'user', 'You');
}

function viewOnboard() {
  return `<section class="onboard">
    <img class="hero-img" src="assets/hero.webp" alt="">
    <div class="onboard-inner">
      <p class="eyebrow">Halo · digital wardrobe</p>
      <h1 class="h1">Your wardrobe,<br><em>in a new light.</em></h1>
      <p class="muted" style="max-width:40ch;margin:0">Photograph what you own. Build looks in seconds. Get styled for whatever tonight brings.</p>
      <form data-form="onboard" class="stack" style="gap:16px">
        <div class="field"><label class="label" for="ob-name">What should we call you?</label>
          <input class="input" id="ob-name" name="name" placeholder="Your first name" autocomplete="given-name" maxlength="30" value="${esc(S.profile.name)}"></div>
        <button class="btn btn-primary btn-block">Step inside ${icon('chev')}</button>
      </form>
      <p class="dim small" style="margin:0">Everything stays on this device. No account, no tracking.</p>
    </div>
  </section>`;
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function viewHome() {
  const name = S.profile.name;
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  let html = `<section class="hero">
    <img class="hero-img" src="assets/hero.webp" alt="">
    <p class="eyebrow">${esc(date)}</p>
    <h1 class="h1" style="margin-top:10px">${greeting()},<br><em>${esc(name || 'you')}.</em></h1>
    <p class="hero-sub muted">${S.items.length ? `${plural(S.items.length, 'piece')} · ${plural(S.outfits.length, 'look')} in your wardrobe` : 'A wardrobe that remembers everything you own.'}</p>
  </section>`;

  if (!S.outfits.length) {
    html += `<div class="section">${firstOutfitCard()}</div>`;
    if (S.items.length) html += recentPieces();
    return html;
  }

  // Today's look
  const worn = wornToday();
  let look = null, generated = false;
  if (worn) look = { items: outfitItems(worn), outfit: worn };
  else {
    if (!S.today || !S.today.ids.every(itemById)) {
      const g = generate({ season: currentSeason(), count: 1 });
      if (g.length) S.today = { ids: g[0], saved: null };
      else {
        const o = [...S.outfits].sort((a, b) => ((a.worn || []).slice(-1)[0] || '').localeCompare((b.worn || []).slice(-1)[0] || ''))[0];
        S.today = { ids: o.itemIds, saved: o.id };
      }
    }
    const existing = S.today.saved ? outfitById(S.today.saved) : S.outfits.find((o) => o.itemIds.slice().sort().join() === S.today.ids.slice().sort().join());
    if (existing) S.today.saved = existing.id;
    look = { items: S.today.ids.map(itemById).filter(Boolean), outfit: existing };
    generated = !existing;
  }
  html += `<section class="section" aria-labelledby="today-h">
    <div class="section-head"><h2 class="h2" id="today-h">${worn ? 'Today you wore' : 'Today\'s <em>look</em>'}</h2>
      <span class="eyebrow">${esc(cap(currentSeason()))}</span></div>
    <div class="card look">
      ${collageHTML(look.items)}
      <div class="stack">
        <p class="eyebrow">${worn ? 'Logged for today' : generated ? 'Styled for you' : 'From your looks'}</p>
        <h3 class="h2">${esc(look.outfit ? look.outfit.name : 'A fresh combination')}</h3>
        <div class="list">${sortByCat(look.items).map((it) => `<button class="list-row" data-a="open-item" data-id="${it.id}" style="min-height:52px"><span class="thumb" style="width:40px;height:40px">${imgTag(it)}</span><span class="grow">${esc(it.name)}</span>${icon('chev', 'chev')}</button>`).join('')}</div>
        <div class="row wrap" style="margin-top:6px">
          ${worn ? `<button class="btn" data-a="open-outfit" data-id="${worn.id}">View look</button>`
          : `<button class="btn btn-primary" data-a="today-wear">${icon('check')} Wear today</button>
             <button class="btn" data-a="today-shuffle" aria-label="Shuffle">${icon('shuffle')} Shuffle</button>
             ${generated ? `<button class="btn btn-ghost" data-a="today-save">${heartIcon(false)} Save</button>` : ''}`}
        </div>
      </div>
    </div>
  </section>`;

  html += `<section class="section"><div class="quick">
    <button data-a="add-item">${icon('camera')}<b>Add a piece</b><span class="dim small">Snap something new</span></button>
    <button data-a="open-style">${icon('sparkle')}<b>Style me</b><span class="dim small">Looks for any occasion</span></button>
    <button data-a="open-builder">${icon('layers')}<b>Build a look</b><span class="dim small">Mix it yourself</span></button>
  </div></section>`;

  const recentO = [...S.outfits].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  html += `<section class="section"><div class="section-head"><h2 class="h2">Your looks</h2><button class="btn btn-sm btn-ghost" data-nav="outfits">See all ${icon('chev')}</button></div>
    <div class="hscroll">${recentO.map(outfitTile).join('')}</div></section>`;

  const forgotten = S.items.filter((i) => !i.wearCount);
  if (forgotten.length && S.items.length > 3) {
    html += `<section class="section"><div class="section-head"><h2 class="h2">Waiting to be <em>worn</em></h2><span class="eyebrow">${forgotten.length}</span></div>
      <div class="hscroll">${forgotten.slice(0, 12).map(itemTile).join('')}</div></section>`;
  }
  html += recentPieces();
  return html;
}
function recentPieces() {
  const r = [...S.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12);
  if (!r.length) return '';
  return `<section class="section"><div class="section-head"><h2 class="h2">Recently added</h2><button class="btn btn-sm btn-ghost" data-nav="wardrobe">Wardrobe ${icon('chev')}</button></div>
    <div class="hscroll">${r.map(itemTile).join('')}</div></section>`;
}

function filteredItems() {
  const f = S.wf;
  const q = f.q.trim().toLowerCase();
  let list = S.items.filter((i) => (f.cat === 'all' || i.cat === f.cat)
    && (!q || `${i.name} ${i.brand} ${i.notes} ${COLOR[i.color]?.label} ${CAT[i.cat]?.label}`.toLowerCase().includes(q))
    && (!f.colors.length || f.colors.includes(i.color))
    && (!f.season || !i.seasons?.length || i.seasons.includes(f.season))
    && (!f.occasion || !i.occasions?.length || i.occasions.includes(f.occasion))
    && (!f.fav || i.fav));
  const sorts = {
    new: (a, b) => b.createdAt.localeCompare(a.createdAt),
    most: (a, b) => (b.wearCount || 0) - (a.wearCount || 0),
    least: (a, b) => (a.wearCount || 0) - (b.wearCount || 0),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(sorts[f.sort] || sorts.new);
}
const filtersActive = () => S.wf.colors.length + (S.wf.season ? 1 : 0) + (S.wf.occasion ? 1 : 0) + (S.wf.fav ? 1 : 0) + (S.wf.sort !== 'new' ? 1 : 0);

function viewWardrobe() {
  if (!S.items.length) {
    return `<div class="topbar"><h1 class="h1">Wardrobe</h1></div>
      ${S.outfits.length ? '' : firstOutfitCard()}
      <div class="empty">
        <div class="ring-mini">${halo('')}</div>
        <h2 class="h2">Nothing hanging here yet</h2>
        <p class="muted" style="max-width:34ch;margin:0">Every piece you photograph lands here — searchable, filterable, ready to style.</p>
        <button class="btn" data-a="add-item">${icon('camera')} Add a piece</button>
      </div>`;
  }
  const counts = Object.fromEntries(CATS.map((c) => [c.k, S.items.filter((i) => i.cat === c.k).length]));
  const n = filtersActive();
  return `<div class="topbar">
      <div><h1 class="h1">Wardrobe</h1><p class="eyebrow" style="margin-top:8px">${plural(S.items.length, 'piece')}</p></div>
      <div class="row">
        <button class="icon-btn ${n ? 'on' : ''}" data-a="filters" aria-label="Filters${n ? ` (${n} active)` : ''}">${icon('sliders')}</button>
        <button class="icon-btn" data-a="add-item" aria-label="Add a piece">${icon('plus')}</button>
      </div>
    </div>
    <div class="search"><label class="sr-only" for="q">Search wardrobe</label>${icon('search')}<input class="input" id="q" type="search" placeholder="Search pieces, colors, brands" value="${esc(S.wf.q)}" data-input="search"></div>
    <div class="chips scroll" style="margin-top:14px;margin-bottom:20px" role="tablist" aria-label="Category">
      <button class="chip ${S.wf.cat === 'all' ? 'on' : ''}" data-a="wf-cat" data-cat="all" role="tab" aria-selected="${S.wf.cat === 'all'}">All <span class="count">${S.items.length}</span></button>
      ${CATS.filter((c) => counts[c.k]).map((c) => `<button class="chip ${S.wf.cat === c.k ? 'on' : ''}" data-a="wf-cat" data-cat="${c.k}" role="tab" aria-selected="${S.wf.cat === c.k}">${c.label} <span class="count">${counts[c.k]}</span></button>`).join('')}
    </div>
    <div id="grid">${wardrobeGrid()}</div>`;
}
function wardrobeGrid() {
  const list = filteredItems();
  if (!list.length) return `<div class="empty"><h2 class="h2">No matches</h2><p class="muted" style="margin:0">Try a different search or clear your filters.</p><button class="btn btn-sm" data-a="wf-clear">Clear filters</button></div>`;
  return `<div class="grid items">${list.map(itemTile).join('')}</div>`;
}

function viewOutfits() {
  const head = `<div class="topbar">
      <div><h1 class="h1">Outfits</h1><p class="eyebrow" style="margin-top:8px">${plural(S.outfits.length, 'look')}</p></div>
      <div class="row">
        <button class="icon-btn" data-a="open-style" aria-label="Style me">${icon('sparkle')}</button>
        <button class="icon-btn" data-a="open-builder" aria-label="Build an outfit">${icon('plus')}</button>
      </div></div>`;
  if (!S.outfits.length) {
    if (!S.items.length) return head + firstOutfitCard();
    return head + `<div class="empty"><div class="ring-mini">${halo('')}</div><h2 class="h2">Create your <em>first outfit</em></h2>
      <p class="muted" style="max-width:34ch;margin:0">You have ${plural(S.items.length, 'piece')} ready. Put them together yourself, or let Halo style you.</p>
      <div class="row wrap" style="justify-content:center"><button class="btn btn-primary" data-a="open-builder">${icon('layers')} Build a look</button>
      ${canGenerate() ? `<button class="btn" data-a="open-style">${icon('sparkle')} Style me</button>` : ''}</div></div>`;
  }
  let list = [...S.outfits].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (S.outfitsTab === 'fav') list = list.filter((o) => o.fav);
  return head + `<div class="seg" role="tablist" style="margin-bottom:20px">
      <button class="${S.outfitsTab === 'all' ? 'on' : ''}" data-a="o-tab" data-tab="all" role="tab" aria-selected="${S.outfitsTab === 'all'}">All</button>
      <button class="${S.outfitsTab === 'fav' ? 'on' : ''}" data-a="o-tab" data-tab="fav" role="tab" aria-selected="${S.outfitsTab === 'fav'}">Favorites</button>
    </div>
    ${list.length ? `<div class="grid">${list.map(outfitTile).join('')}</div>` : `<div class="empty"><h2 class="h2">No favorites yet</h2><p class="muted" style="margin:0">Tap the heart on a look to keep it here.</p></div>`}`;
}

function viewProfile() {
  const p = S.profile;
  const wears = S.outfits.reduce((a, o) => a + (o.worn || []).length, 0);
  const most = [...S.items].sort((a, b) => (b.wearCount || 0) - (a.wearCount || 0))[0];
  const maxCat = Math.max(1, ...CATS.map((c) => S.items.filter((i) => i.cat === c.k).length));
  return `<div class="topbar"><h1 class="h1">You</h1></div>
    <section class="card" style="display:flex;align-items:center;gap:22px;padding:24px;overflow:hidden">
      <div class="avatar">${halo('')}${esc((p.name || 'H')[0].toUpperCase())}</div>
      <div class="stack" style="gap:6px;flex:1;min-width:0">
        <h2 class="h2">${esc(p.name || 'Anonymous')}</h2>
        <p class="muted small" style="margin:0">Dressing since ${fmtDate(p.since || todayStr())}</p>
        <div><button class="btn btn-sm" data-a="edit-name">${icon('edit')} Edit name</button></div>
      </div>
    </section>
    <section class="section stats">
      <div class="stat"><b>${S.items.length}</b><span>Pieces</span></div>
      <div class="stat"><b>${S.outfits.length}</b><span>Looks</span></div>
      <div class="stat"><b>${wears}</b><span>Times worn</span></div>
    </section>
    ${S.items.length ? `<section class="section card"><div class="section-head"><h3 class="h3">Wardrobe mix</h3></div>
      <div class="bars">${CATS.map((c) => { const n = S.items.filter((i) => i.cat === c.k).length; return `<div class="bar"><span class="muted">${c.label}</span><i style="--w:${(n / maxCat) * 100}%"></i><span>${n}</span></div>`; }).join('')}</div>
      ${most && most.wearCount ? `<div class="section-head" style="margin-top:24px;margin-bottom:4px"><h3 class="h3">Most worn</h3></div>
      <div class="list"><button class="list-row" data-a="open-item" data-id="${most.id}"><span class="thumb">${imgTag(most)}</span><span class="grow"><b style="font-weight:500">${esc(most.name)}</b><br><span class="dim small">worn ${most.wearCount}×</span></span>${icon('chev', 'chev')}</button></div>` : ''}
    </section>` : ''}
    <section class="section card" style="padding:8px 20px">
      <div class="list">
        <div class="list-row" style="justify-content:space-between"><span><b style="font-weight:500">Hemisphere</b><br><span class="dim small">Used to guess the season — now ${currentSeason()}</span></span>
          <div class="seg"><button class="${p.hemi === 'N' ? 'on' : ''}" data-a="hemi" data-v="N">North</button><button class="${p.hemi === 'S' ? 'on' : ''}" data-a="hemi" data-v="S">South</button></div></div>
        <button class="list-row" data-a="export">${icon('download')}<span class="grow">Export backup<br><span class="dim small">Save your wardrobe as a file</span></span>${icon('chev', 'chev')}</button>
        <button class="list-row" data-a="import">${icon('upload')}<span class="grow">Import backup<br><span class="dim small">Restore from a Halo file</span></span>${icon('chev', 'chev')}</button>
        <button class="list-row" data-a="replay">${icon('play')}<span class="grow">Replay intro</span>${icon('chev', 'chev')}</button>
        <button class="list-row" data-a="erase" style="color:#ffb4a8;border-bottom:0">${icon('trash')}<span class="grow">Erase everything</span></button>
      </div>
    </section>
    <p class="dim small" style="text-align:center;margin-top:28px">Halo keeps your wardrobe privately on this device.<br>Export a backup to move it to another one.</p>`;
}

/* ───────────── overlays ───────────── */
const head = (title, right = '', left = `<button class="icon-btn" data-a="close" aria-label="Close">${icon('x')}</button>`) =>
  `<div class="overlay-head">${left}<div class="overlay-title">${title}</div><div class="row" style="min-width:44px;justify-content:flex-end">${right}</div></div>`;

const OV = {
  wizard(o) {
    const steps = o.mode === 'dress' ? ['dress', 'shoes', 'name'] : ['top', 'bottom', 'shoes', 'name'];
    const step = steps[o.step];
    const prog = `<div class="progress" aria-hidden="true">${steps.map((_, i) => `<i class="${i <= o.step ? 'on' : ''}"></i>`).join('')}</div>`;
    const backBtn = o.step ? `<button class="icon-btn" data-a="wiz-back" aria-label="Back">${icon('back')}</button>` : `<button class="icon-btn" data-a="close" aria-label="Close">${icon('x')}</button>`;
    let body;
    if (step === 'name') {
      const items = Object.values(o.picks).map(itemById).filter(Boolean);
      body = `<p class="eyebrow">Step ${o.step + 1} of ${steps.length}</p>
        <h2 class="h1" style="margin:10px 0 24px">Name your <em>look.</em></h2>
        <div style="position:relative;max-width:340px;margin:0 auto">${halo('width:130%;height:28%;left:-15%;top:38%')}${collageHTML(items)}${sparkSVG('right:-6px;top:26%')}</div>
        <form data-form="wiz-save" class="stack" style="gap:22px;margin-top:30px" id="wizForm">
          <div class="field"><label class="label" for="w-name">Look name</label>
            <input class="input" id="w-name" name="name" maxlength="50" placeholder="${esc(pick(['Friday night', 'First light', 'Off duty', 'Sunday coffee', 'The usual, but better']))}" value="${esc(o.name || '')}"></div>
          <div class="field"><span class="label" id="w-occ">Occasion</span>
            <div class="chips" role="radiogroup" aria-labelledby="w-occ">${OCCASIONS.map((s) => `<label class="chip"><input type="radio" name="occasion" value="${s}" ${o.occasion === s ? 'checked' : ''}><span>${cap(s)}</span></label>`).join('')}</div></div>
          <div class="sticky-foot"><button class="btn btn-primary" type="submit">${icon('sparkle')} Save my first look</button></div>
        </form>`;
    } else {
      const c = CAT[step];
      const titles = { top: 'Start with a <em>top.</em>', dress: 'Start with a <em>dress.</em>', bottom: 'Now, the <em>bottom.</em>', shoes: 'Finish with <em>shoes.</em>' };
      const subs = { top: 'A tee, a shirt, a knit — something you reach for.', dress: 'One piece does the heavy lifting.', bottom: 'Jeans, trousers, a skirt — whatever pairs with it.', shoes: 'Optional, but it completes the look.' };
      const existing = S.items.filter((i) => i.cat === step);
      const d = o.draft;
      body = `<p class="eyebrow">Step ${o.step + 1} of ${steps.length}</p>
        <h2 class="h1" style="margin:10px 0 8px">${titles[step]}</h2>
        <p class="muted" style="margin:0 0 22px">${subs[step]}</p>
        ${existing.length && !d.blob ? `<p class="label" style="margin:0 0 10px">From your wardrobe</p>
          <div class="slot-row" style="margin-bottom:22px">${existing.map((it) => `<button class="pick ${o.picks[step] === it.id ? 'on' : ''}" data-a="wiz-pick" data-id="${it.id}" aria-pressed="${o.picks[step] === it.id}"><div class="tile-img">${imgTag(it)}</div><span>${esc(it.name)}</span></button>`).join('')}</div>
          ${o.picks[step] ? '' : '<p class="label" style="margin:0 0 10px">Or add a new one</p>'}` : ''}
        ${o.picks[step] && !d.blob ? '' : captureBox(d, `Photograph your ${c.one}`)}
        ${d.blob && !d.processing ? itemForm(d, { fixedCat: true, compact: true }) : ''}
        ${o.step === 0 && !d.blob ? `<p style="text-align:center;margin-top:18px"><button class="btn btn-ghost btn-sm" data-a="wiz-mode">${o.mode === 'dress' ? 'Wearing separates instead?' : 'Wearing a dress instead?'}</button></p>` : ''}
        <div class="sticky-foot">
          ${step === 'shoes' && !d.blob && !o.picks.shoes ? `<button class="btn" data-a="wiz-next">Skip</button>` : ''}
          <button class="btn btn-primary" data-a="wiz-next" ${d.blob || o.picks[step] ? '' : 'disabled'} ${d.bgBusy ? 'disabled' : ''}>Continue ${icon('chev')}</button>
        </div>`;
    }
    return `<div class="overlay-inner">${head(prog, '', backBtn)}${body}</div>`;
  },

  add(o) {
    const d = o.draft;
    const editing = !!d.editId;
    return `<div class="overlay-inner">
      ${head(editing ? 'Edit piece' : 'New piece', d.blob ? `<button class="btn btn-sm btn-primary" data-a="add-save" ${d.bgBusy ? 'disabled' : ''}>Save</button>` : '')}
      ${captureBox(d, d.cat ? `Photograph your ${CAT[d.cat].one}` : 'Add a photo')}
      ${d.blob && !d.processing ? itemForm(d) + `<div class="sticky-foot"><button class="btn btn-primary" data-a="add-save" ${d.bgBusy ? 'disabled' : ''}>${icon('check')} ${editing ? 'Save changes' : 'Add to wardrobe'}</button></div>` : ''}
    </div>`;
  },

  item(o) {
    const it = itemById(o.id);
    if (!it) return '';
    const inOutfits = S.outfits.filter((x) => x.itemIds.includes(it.id));
    return `<div class="overlay-inner">
      ${head('', `<button class="icon-btn ${it.fav ? 'on' : ''}" data-a="item-fav" aria-pressed="${!!it.fav}" aria-label="Favorite">${heartIcon(it.fav)}</button>
        <button class="icon-btn" data-a="item-edit" aria-label="Edit">${icon('edit')}</button>
        <button class="icon-btn" data-a="item-del" aria-label="Delete">${icon('trash')}</button>`, `<button class="icon-btn" data-a="close" aria-label="Back">${icon('back')}</button>`)}
      <div class="detail-img">${imgTag(it, false)}</div>
      <p class="eyebrow">${esc(CAT[it.cat]?.label)}${it.brand ? ' · ' + esc(it.brand) : ''}</p>
      <h2 class="h1" style="margin-top:8px">${esc(it.name)}</h2>
      ${it.notes ? `<p class="muted" style="margin:12px 0 0">${esc(it.notes)}</p>` : ''}
      <div class="facts">
        <div class="fact"><span class="label">Color</span><b><i class="color-dot" style="background:${COLOR[it.color]?.hex}"></i>${esc(COLOR[it.color]?.label)}</b></div>
        <div class="fact"><span class="label">Worn</span><b>${it.wearCount ? `${it.wearCount}×` : 'Not yet'}</b></div>
        <div class="fact"><span class="label">Seasons</span><b>${it.seasons?.length ? it.seasons.map(cap).join(', ') : 'All year'}</b></div>
        <div class="fact"><span class="label">Last worn</span><b>${fmtDate(it.lastWorn)}</b></div>
        <div class="fact" style="grid-column:span 2"><span class="label">Occasions</span><b>${it.occasions?.length ? it.occasions.map(cap).join(', ') : 'Anything goes'}</b></div>
      </div>
      <div class="row wrap">
        <button class="btn btn-primary" data-a="item-build">${icon('layers')} Build a look with this</button>
        ${canGenerate() ? `<button class="btn" data-a="item-style">${icon('sparkle')} Style it</button>` : ''}
      </div>
      ${inOutfits.length ? `<div class="section"><div class="section-head"><h3 class="h2">In ${plural(inOutfits.length, 'look')}</h3></div>
        <div class="hscroll">${inOutfits.map(outfitTile).join('')}</div></div>` : ''}
      <p class="dim small" style="margin-top:28px">Added ${fmtDate(it.createdAt)}</p>
    </div>`;
  },

  outfit(o) {
    const of = outfitById(o.id);
    if (!of) return '';
    const items = outfitItems(of);
    const worn = (of.worn || []).includes(todayStr());
    return `<div class="overlay-inner">
      ${head('', `<button class="icon-btn ${of.fav ? 'on' : ''}" data-a="outfit-fav" aria-pressed="${!!of.fav}" aria-label="Favorite">${heartIcon(of.fav)}</button>
        <button class="icon-btn" data-a="outfit-edit" aria-label="Edit">${icon('edit')}</button>
        <button class="icon-btn" data-a="outfit-del" aria-label="Delete">${icon('trash')}</button>`, `<button class="icon-btn" data-a="close" aria-label="Back">${icon('back')}</button>`)}
      <div style="position:relative;max-width:420px;margin:0 auto 26px">${halo('width:124%;height:26%;left:-12%;top:40%;opacity:.8')}${collageHTML(items)}${sparkSVG('right:-4px;top:30%')}</div>
      <p class="eyebrow">${of.occasion ? esc(cap(of.occasion)) : 'Look'} · ${plural(items.length, 'piece')}</p>
      <h2 class="h1" style="margin-top:8px">${esc(of.name)}</h2>
      <p class="muted" style="margin:10px 0 20px">${(of.worn || []).length ? `Worn ${(of.worn || []).length}× · last ${fmtDate(of.worn.slice(-1)[0])}` : 'Not worn yet'}</p>
      <button class="btn ${worn ? '' : 'btn-primary'} btn-block" data-a="outfit-wear" ${worn ? 'disabled' : ''}>${icon('check')} ${worn ? 'Worn today' : 'Wear today'}</button>
      <div class="section"><div class="section-head"><h3 class="h3">Pieces</h3></div>
        <div class="list">${sortByCat(items).map((it) => `<button class="list-row" data-a="open-item" data-id="${it.id}"><span class="thumb">${imgTag(it)}</span><span class="grow"><b style="font-weight:500">${esc(it.name)}</b><br><span class="dim small">${esc(CAT[it.cat]?.label)}</span></span>${icon('chev', 'chev')}</button>`).join('')}</div>
      </div>
    </div>`;
  },

  builder(o) {
    const sel = o.sel;
    const items = Object.values(sel).flat().map(itemById).filter(Boolean);
    const cats = CATS.map((c) => ({ ...c, items: S.items.filter((i) => i.cat === c.k) }));
    return `<div class="overlay-inner">
      ${head(o.editId ? 'Edit look' : 'Build a look', `<button class="btn btn-sm btn-primary" data-a="b-save" ${items.length ? '' : 'disabled'}>Save</button>`)}
      <div style="max-width:300px;margin:0 auto" id="bpreview">${collageHTML(items)}</div>
      <form id="bForm" class="stack" style="gap:20px;margin-top:24px" onsubmit="return false">
        <div class="field"><label class="label" for="b-name">Name</label><input class="input" id="b-name" name="name" maxlength="50" value="${esc(o.name || '')}" placeholder="Untitled look"></div>
        <div class="field"><span class="label" id="b-occ">Occasion</span>
          <div class="chips" role="radiogroup" aria-labelledby="b-occ">${OCCASIONS.map((s) => `<label class="chip"><input type="radio" name="occasion" value="${s}" ${o.occasion === s ? 'checked' : ''}><span>${cap(s)}</span></label>`).join('')}</div></div>
      </form>
      ${cats.map((c) => {
        const chosen = [].concat(sel[c.k] || []);
        return `<div class="slot"><div class="section-head" style="margin-bottom:10px"><span class="label">${c.label}${c.k === 'acc' ? ' <span class="dim">· pick any</span>' : ''}</span>${chosen.length ? `<span class="small muted">${chosen.length} selected</span>` : ''}</div>
          <div class="slot-row">
            ${c.items.map((it) => `<button class="pick ${chosen.includes(it.id) ? 'on' : ''}" data-a="b-toggle" data-id="${it.id}" aria-pressed="${chosen.includes(it.id)}"><div class="tile-img">${imgTag(it)}</div><span>${esc(it.name)}</span></button>`).join('')}
            <button class="pick add" data-a="b-add" data-cat="${c.k}" aria-label="Add ${c.one}"><div class="tile-img">${icon('plus')}</div><span>Add</span></button>
          </div></div>`;
      }).join('')}
      <div class="sticky-foot"><button class="btn btn-primary" data-a="b-save" ${items.length ? '' : 'disabled'}>${icon('check')} ${o.editId ? 'Save changes' : 'Save look'}</button></div>
    </div>`;
  },

  style(o) {
    const occ = o.occasion, season = o.season;
    let results = '';
    if (!canGenerate()) {
      results = `<div class="empty"><div class="ring-mini">${halo('')}</div><h3 class="h2">Halo needs a little more</h3>
        <p class="muted" style="max-width:36ch;margin:0">Add at least one top and one bottom — or a dress — and Halo can start styling you.</p>
        <button class="btn btn-primary" data-a="add-item">${icon('camera')} Add a piece</button></div>`;
    } else if (!o.results.length) {
      results = `<div class="empty"><h3 class="h2">Nothing fits that brief</h3><p class="muted" style="margin:0">Try another occasion or season.</p></div>`;
    } else {
      results = `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(150px,40vw),1fr))">${o.results.map((ids, i) => {
        const items = ids.map(itemById).filter(Boolean);
        const saved = o.saved[i];
        return `<div class="tile" style="animation-delay:${i * 80}ms">${collageHTML(items)}
          <div class="tile-meta"><span class="tile-name">${['The pick', 'Runner-up', 'Wildcard'][i] || 'Option ' + (i + 1)}</span>
          <span class="tile-sub">${items.map((x) => esc(x.name)).join(' · ')}</span></div>
          <div class="row"><button class="btn btn-sm btn-primary" data-a="st-wear" data-i="${i}">${icon('check')} Wear</button>
          <button class="btn btn-sm" data-a="st-save" data-i="${i}" ${saved ? 'disabled' : ''}>${saved ? 'Saved' : 'Save'}</button></div></div>`;
      }).join('')}</div>
      <p style="text-align:center;margin-top:26px"><button class="btn" data-a="st-shuffle">${icon('shuffle')} Shuffle</button></p>`;
    }
    return `<div class="overlay-inner wide">
      ${head('Style me')}
      <h2 class="h1" style="margin:6px 0 20px">What's the <em>occasion?</em></h2>
      <div class="chips scroll" style="margin-bottom:12px">
        <button class="chip ${!occ ? 'on' : ''}" data-a="st-occ" data-v="">Anything</button>
        ${OCCASIONS.map((s) => `<button class="chip ${occ === s ? 'on' : ''}" data-a="st-occ" data-v="${s}">${cap(s)}</button>`).join('')}
      </div>
      <div class="chips scroll" style="margin-bottom:30px">
        ${SEASONS.map((s) => `<button class="chip ${season === s ? 'on' : ''}" data-a="st-season" data-v="${s}">${icon('sun')} ${cap(s)}</button>`).join('')}
      </div>
      ${results}
    </div>`;
  },
};

/* ───────────── render ───────────── */
function render() {
  const app = $('#app');
  if (!S.profile.onboarded) {
    app.classList.add('no-tabs');
    $('#view').innerHTML = viewOnboard();
    renderOverlay();
    return;
  }
  app.classList.remove('no-tabs');
  renderTabs();
  const v = { home: viewHome, wardrobe: viewWardrobe, outfits: viewOutfits, profile: viewProfile }[S.view] || viewHome;
  $('#view').innerHTML = v();
  renderOverlay();
}
function renderGrid() { const g = $('#grid'); if (g) g.innerHTML = wardrobeGrid(); }
function renderOverlay() {
  const el = $('#overlay');
  const o = S.overlay;
  if (!o) { el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; return; }
  const scroll = el.scrollTop;
  el.innerHTML = OV[o.type](o);
  if (el.hidden) { el.hidden = false; el.scrollTop = 0; } else el.scrollTop = scroll;
  document.body.style.overflow = 'hidden';
}

/* overlays + browser back button */
function openOverlay(o) {
  if (!S.overlay) history.pushState({ ov: 1 }, '');
  S.overlay = o;
  $('#overlay').scrollTop = 0;
  renderOverlay();
}
function showOverlay(o, withBack = false) {
  if (!S.overlay) { openOverlay(o); return; }
  if (withBack) o.back = S.overlay;
  S.overlay = o;
  $('#overlay').scrollTop = 0;
  renderOverlay();
}
function closeOverlay() {
  if (!S.overlay) return;
  if (history.state && history.state.ov) history.back();
  else { S.overlay = null; render(); }
}
window.addEventListener('popstate', () => {
  if (!$('#modal').hidden) { closeModal(); }
  if (S.overlay) { S.overlay = null; render(); }
});

/* ───────────── modal / toast ───────────── */
let modalResolve = null;
function openModal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false;
  setTimeout(() => { const f = m.querySelector('input, button.btn-primary, button'); f && f.focus(); }, 30);
  return new Promise((res) => { modalResolve = res; });
}
function closeModal(val = false) {
  const m = $('#modal');
  m.hidden = true; m.innerHTML = '';
  if (modalResolve) { const r = modalResolve; modalResolve = null; r(val); }
}
function confirmBox(title, body, ok = 'Confirm', danger = false) {
  return openModal(`<h3 class="h2">${title}</h3><p class="muted" style="margin:10px 0 0">${body}</p>
    <div class="row"><button class="btn" data-a="modal-cancel">Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-a="modal-ok">${ok}</button></div>`);
}
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2400);
}

function celebrate(outfit) {
  const el = document.createElement('div');
  el.className = 'celebrate';
  el.innerHTML = `<div style="display:grid;gap:34px;justify-items:center;max-width:460px">
    <div class="stage">${halo('')}${collageHTML(outfitItems(outfit))}${sparkSVG()}</div>
    <div class="stack" style="justify-items:center">
      <p class="eyebrow">Look saved</p>
      <h2 class="h1">Your first look<br><em>is ready.</em></h2>
      <p class="muted" style="margin:0;max-width:34ch">Keep adding pieces — the more Halo knows, the better it styles you.</p>
      <button class="btn btn-primary" data-a="celebrate-close" style="margin-top:10px">Continue ${icon('chev')}</button>
    </div></div>`;
  document.body.appendChild(el);
  el.querySelector('button').focus();
}

/* ───────────── photo picking ───────────── */
let photoTarget = null;
function startPhoto(src) {
  photoTarget = S.overlay;
  const inp = src === 'camera' ? $('#pickCamera') : $('#pickLibrary');
  inp.value = '';
  inp.click();
}
async function handlePhoto(file) {
  const o = photoTarget || S.overlay;
  if (!o || !o.draft || !file) return;
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) { toast('That file isn\'t an image'); return; }
  const d = o.draft;
  stashItemForm(d);
  d.processing = 'Developing your photo';
  if (o.type === 'wizard') o.picks[stepKey(o)] = null;
  renderOverlay();
  try {
    const [{ blob, color }] = await Promise.all([processPhoto(file), new Promise((r) => setTimeout(r, 700))]);
    if (d.url) URL.revokeObjectURL(d.url);
    Object.assign(d, { blob, url: null, cutout: false, original: blob, color, _detected: color, autoColor: true, processing: null });
  } catch (e) {
    d.processing = null;
    toast('Couldn\'t read that photo — try a JPG or PNG');
  }
  if (S.overlay === o) renderOverlay();
}
const stepKey = (o) => (o.mode === 'dress' ? ['dress', 'shoes', 'name'] : ['top', 'bottom', 'shoes', 'name'])[o.step];

async function doRemoveBg() {
  const o = S.overlay; const d = o?.draft;
  if (!d || !d.blob) return;
  stashItemForm(d);
  d.bgBusy = 'Loading the cut-out tool…';
  renderOverlay();
  try {
    const res = await removeBackground(d.original || d.blob, (key, cur, total) => {
      const el = $('#bgStatus');
      if (!el) return;
      if (/fetch/.test(key) && total && cur >= total) el.textContent = 'Cutting it out…';
      else if (/fetch/.test(key) && total) el.textContent = `Downloading cut-out tool · ${Math.round((cur / total) * 100)}%`;
      else if (/compute|inference/.test(key)) el.textContent = 'Cutting it out…';
    });
    if (d.url) URL.revokeObjectURL(d.url);
    Object.assign(d, { blob: res.blob, url: null, cutout: true });
    if (d.autoColor !== false) { d.color = res.color; d._detected = res.color; d.autoColor = true; }
  } catch (e) {
    console.error(e);
    toast('Couldn\'t remove the background — kept the original');
  }
  d.bgBusy = null;
  if (S.overlay === o) renderOverlay();
}

/* ───────────── actions ───────────── */
const newDraft = (cat) => ({ cat, color: 'black', seasons: [], occasions: [] });
function startWizard() { openOverlay({ type: 'wizard', step: 0, mode: 'tb', picks: {}, draft: newDraft('top') }); }
function openBuilder(preset = {}, extra = {}) {
  const sel = {};
  for (const id of [].concat(preset.ids || [])) { const it = itemById(id); if (!it) continue; if (it.cat === 'acc') (sel.acc = sel.acc || []).push(id); else sel[it.cat] = id; }
  showOverlay({ type: 'builder', sel, name: '', occasion: '', ...extra });
}
function openStyle(extra = {}) {
  const o = { type: 'style', occasion: '', season: currentSeason(), results: [], saved: {}, ...extra };
  o.results = generate({ occasion: o.occasion, season: o.season, anchor: o.anchor });
  showOverlay(o);
}
function restyle(o) { o.results = generate({ occasion: o.occasion, season: o.season, anchor: o.anchor }); o.saved = {}; renderOverlay(); }

const lookName = (occ) => pick({
  everyday: ['Easy does it', 'Daily uniform', 'Off duty'], work: ['Nine to five', 'Desk to dinner', 'Board ready'],
  evening: ['After dark', 'Night shift', 'Low light'], date: ['First impression', 'Golden hour', 'Something sweet'],
  sport: ['In motion', 'Warm up'], formal: ['Black tie-ish', 'The occasion'], travel: ['Carry-on', 'Window seat'],
}[occ] || ['Fresh combination', 'New light', 'Halo pick', 'Just right']);

async function saveGenerated(ids, occasion = '') {
  const o = { id: uid(), name: lookName(occasion), itemIds: ids, occasion, fav: false, worn: [], createdAt: new Date().toISOString(), source: 'styled' };
  await saveOutfit(o);
  return o;
}

const actions = {
  async 'start-wizard'() { startWizard(); },
  async close() {
    const o = S.overlay;
    const back = o?.returnTo || o?.back;
    const alive = back && (back.type === 'item' ? itemById(back.id) : back.type === 'outfit' ? outfitById(back.id) : true);
    if (alive) { S.overlay = back; if (back.type === 'style') back.results = generate({ occasion: back.occasion, season: back.season, anchor: back.anchor }); renderOverlay(); } else closeOverlay();
  },
  async 'add-menu'() {
    const first = !S.outfits.length;
    openModal(`<p class="eyebrow">Create</p><h3 class="h2" style="margin:8px 0 18px">What are we making?</h3>
      <div class="list">
        ${first ? `<button class="list-row" data-a="m-go" data-go="wizard">${icon('sparkle')}<span class="grow"><b style="font-weight:500">Your first outfit</b><br><span class="dim small">A guided, three-photo start</span></span>${icon('chev', 'chev')}</button>` : ''}
        <button class="list-row" data-a="m-go" data-go="item">${icon('camera')}<span class="grow"><b style="font-weight:500">Add a piece</b><br><span class="dim small">Photograph something you own</span></span>${icon('chev', 'chev')}</button>
        <button class="list-row" data-a="m-go" data-go="builder">${icon('layers')}<span class="grow"><b style="font-weight:500">Build a look</b><br><span class="dim small">Pick pieces yourself</span></span>${icon('chev', 'chev')}</button>
        <button class="list-row" data-a="m-go" data-go="style" style="border-bottom:0">${icon('sparkle')}<span class="grow"><b style="font-weight:500">Style me</b><br><span class="dim small">Let Halo put it together</span></span>${icon('chev', 'chev')}</button>
      </div>
      <div class="row"><button class="btn" data-a="modal-cancel">Cancel</button></div>`);
  },
  async 'm-go'(el) {
    closeModal();
    const go = el.dataset.go;
    if (go === 'wizard') startWizard();
    if (go === 'item') actions['add-item']();
    if (go === 'builder') openBuilder();
    if (go === 'style') openStyle();
  },
  async 'modal-cancel'() { closeModal(false); },
  async 'modal-ok'() { closeModal(true); },
  async 'add-item'(el) { const cat = el?.dataset?.cat || (S.wf.cat !== 'all' && S.view === 'wardrobe' ? S.wf.cat : 'top'); showOverlay({ type: 'add', draft: newDraft(cat) }, true); },
  async photo(el) { startPhoto(el.dataset.src); },
  async 'photo-retake'() { const d = S.overlay.draft; stashItemForm(d); d.blob = null; d.original = null; d.cutout = false; if (d.url) URL.revokeObjectURL(d.url); d.url = null; renderOverlay(); },
  async 'bg-remove'() { doRemoveBg(); },
  async 'bg-undo'() { const d = S.overlay.draft; stashItemForm(d); if (d.url) URL.revokeObjectURL(d.url); d.blob = d.original || d.blob; d.url = null; d.cutout = false; renderOverlay(); },
  async 'add-save'() {
    const o = S.overlay;
    const it = await commitDraft(o.draft);
    if (o.returnTo) {
      const r = o.returnTo;
      if (it.cat === 'acc') (r.sel.acc = r.sel.acc || []).push(it.id);
      else { r.sel[it.cat] = it.id; if (it.cat === 'dress') { delete r.sel.top; delete r.sel.bottom; } if (it.cat === 'top' || it.cat === 'bottom') delete r.sel.dress; }
      S.overlay = r; renderOverlay();
      toast('Added to your wardrobe');
      return;
    }
    toast(o.draft.editId ? 'Saved' : 'Added to your wardrobe');
    if (o.draft.editId) { S.overlay = { type: 'item', id: it.id, back: o.back?.back }; render(); }
    else { await actions.close(); render(); }
  },

  /* wizard */
  async 'wiz-mode'() { const o = S.overlay; o.mode = o.mode === 'dress' ? 'tb' : 'dress'; o.draft = newDraft(o.mode === 'dress' ? 'dress' : 'top'); renderOverlay(); },
  async 'wiz-pick'(el) { const o = S.overlay; const k = stepKey(o); o.picks[k] = o.picks[k] === el.dataset.id ? null : el.dataset.id; renderOverlay(); },
  async 'wiz-back'() {
    const o = S.overlay;
    if (o.draft.blob) { actions['photo-retake'](); return; }
    if (stepKey(o) === 'name') { const f = $('#wizForm'); if (f) { o.name = fval(f, 'name').value; o.occasion = new FormData(f).get('occasion') || ''; } }
    o.step = Math.max(0, o.step - 1);
    o.draft = newDraft(stepKey(o));
    $('#overlay').scrollTop = 0;
    renderOverlay();
  },
  async 'wiz-next'() {
    const o = S.overlay;
    const k = stepKey(o);
    if (o.draft.blob) {
      const it = await commitDraft(o.draft);
      o.picks[k] = it.id;
    }
    o.step++;
    o.draft = newDraft(stepKey(o));
    $('#overlay').scrollTop = 0;
    renderOverlay();
  },

  /* navigation inside data */
  async 'open-item'(el) { showOverlay({ type: 'item', id: el.dataset.id }, true); },
  async 'open-outfit'(el) { showOverlay({ type: 'outfit', id: el.dataset.id }, true); },
  async 'open-builder'() { openBuilder(); },
  async 'open-style'() { openStyle(); },

  /* item */
  async 'item-fav'() { const it = itemById(S.overlay.id); it.fav = !it.fav; await saveItem(it); renderOverlay(); toast(it.fav ? 'Added to favorites' : 'Removed from favorites'); },
  async 'item-edit'() {
    const it = itemById(S.overlay.id);
    showOverlay({ type: 'add', draft: { ...it, editId: it.id, blob: it.blob, original: it.blob, url: null, seasons: [...(it.seasons || [])], occasions: [...(it.occasions || [])] } }, true);
  },
  async 'item-del'() {
    const it = itemById(S.overlay.id);
    const n = S.outfits.filter((o) => o.itemIds.includes(it.id)).length;
    if (!(await confirmBox('Remove this piece?', `“${esc(it.name)}” will be deleted from this device${n ? ` and removed from ${plural(n, 'look')}` : ''}. This can't be undone.`, 'Delete', true))) return;
    await deleteItem(it.id);
    await actions.close();
    render();
    toast('Piece removed');
  },
  async 'item-build'() { openBuilder({ ids: [S.overlay.id] }); },
  async 'item-style'() { openStyle({ anchor: S.overlay.id }); },

  /* outfit */
  async 'outfit-fav'() { const o = outfitById(S.overlay.id); o.fav = !o.fav; await saveOutfit(o); renderOverlay(); toast(o.fav ? 'Added to favorites' : 'Removed from favorites'); },
  async 'outfit-wear'() { const o = outfitById(S.overlay.id); await wearOutfit(o); renderOverlay(); toast('Logged for today — looking good'); },
  async 'outfit-edit'() { const o = outfitById(S.overlay.id); openBuilder({ ids: o.itemIds }, { editId: o.id, name: o.name, occasion: o.occasion || '' }); },
  async 'outfit-del'() {
    const o = outfitById(S.overlay.id);
    if (!(await confirmBox('Delete this look?', `“${esc(o.name)}” will be deleted. Your pieces stay in your wardrobe.`, 'Delete', true))) return;
    await deleteOutfit(o.id);
    await actions.close();
    render();
    toast('Look deleted');
  },

  /* builder */
  async 'b-toggle'(el) {
    const o = S.overlay; stashBuilder(o);
    const it = itemById(el.dataset.id);
    if (it.cat === 'acc') { const a = o.sel.acc || []; o.sel.acc = a.includes(it.id) ? a.filter((x) => x !== it.id) : [...a, it.id]; }
    else if (o.sel[it.cat] === it.id) delete o.sel[it.cat];
    else {
      o.sel[it.cat] = it.id;
      if (it.cat === 'dress') { delete o.sel.top; delete o.sel.bottom; }
      if (it.cat === 'top' || it.cat === 'bottom') delete o.sel.dress;
    }
    renderOverlay();
  },
  async 'b-add'(el) { const o = S.overlay; stashBuilder(o); S.overlay = { type: 'add', draft: newDraft(el.dataset.cat), returnTo: o }; $('#overlay').scrollTop = 0; renderOverlay(); },
  async 'b-save'() {
    const o = S.overlay; stashBuilder(o);
    const ids = sortByCat(Object.values(o.sel).flat().map(itemById).filter(Boolean)).map((i) => i.id);
    if (!ids.length) return;
    const first = !S.outfits.length;
    const prev = o.editId ? outfitById(o.editId) : null;
    const of = { ...(prev || { id: uid(), fav: false, worn: [], createdAt: new Date().toISOString() }), name: o.name || (prev?.name) || lookName(o.occasion), occasion: o.occasion || '', itemIds: ids };
    await saveOutfit(of);
    closeOverlay();
    if (first) setTimeout(() => celebrate(of), 120); else toast(prev ? 'Look updated' : 'Look saved');
  },

  /* style */
  async 'st-occ'(el) { const o = S.overlay; o.occasion = el.dataset.v; restyle(o); },
  async 'st-season'(el) { const o = S.overlay; o.season = el.dataset.v; restyle(o); },
  async 'st-shuffle'() { restyle(S.overlay); },
  async 'st-save'(el) { const o = S.overlay; const i = +el.dataset.i; const first = !S.outfits.length; const of = await saveGenerated(o.results[i], o.occasion); o.saved[i] = of.id; renderOverlay(); if (first) celebrate(of); else toast('Saved to your looks'); },
  async 'st-wear'(el) {
    const o = S.overlay; const i = +el.dataset.i;
    let of = o.saved[i] ? outfitById(o.saved[i]) : null;
    const first = !S.outfits.length;
    if (!of) { of = await saveGenerated(o.results[i], o.occasion); o.saved[i] = of.id; }
    await wearOutfit(of);
    closeOverlay();
    if (first) setTimeout(() => celebrate(of), 120); else toast('Logged for today — looking good');
  },

  /* home */
  async 'today-shuffle'() { S.today = null; const g = generate({ season: currentSeason(), count: 1 }); if (g.length) S.today = { ids: g[0], saved: null }; render(); },
  async 'today-save'() { const of = await saveGenerated(S.today.ids); S.today.saved = of.id; render(); toast('Saved to your looks'); },
  async 'today-wear'() {
    let of = S.today.saved ? outfitById(S.today.saved) : null;
    if (!of) { of = await saveGenerated(S.today.ids); S.today.saved = of.id; }
    await wearOutfit(of);
    render(); toast('Logged for today — looking good');
  },

  /* wardrobe */
  async 'wf-cat'(el) { S.wf.cat = el.dataset.cat; render(); },
  async 'wf-clear'() { S.wf = { cat: 'all', q: '', colors: [], season: '', occasion: '', fav: false, sort: 'new' }; render(); },
  async filters() {
    const f = S.wf;
    const radio = (name, val, label, on) => `<label class="chip"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    const ok = await openModal(`<h3 class="h2" style="margin-bottom:18px">Filter & sort</h3>
      <form id="filterForm" class="stack" style="gap:20px">
        <div class="field"><span class="label">Color</span><div class="swatches">${COLORS.map((c) => `<label class="swatch" title="${c.label}"><input type="checkbox" name="colors" value="${c.k}" ${f.colors.includes(c.k) ? 'checked' : ''} aria-label="${c.label}"><span style="background:${c.hex}"></span></label>`).join('')}</div></div>
        <div class="field"><span class="label">Season</span><div class="chips">${radio('season', '', 'Any', !f.season)}${SEASONS.map((s) => radio('season', s, cap(s), f.season === s)).join('')}</div></div>
        <div class="field"><span class="label">Occasion</span><div class="chips">${radio('occasion', '', 'Any', !f.occasion)}${OCCASIONS.map((s) => radio('occasion', s, cap(s), f.occasion === s)).join('')}</div></div>
        <div class="field"><span class="label">Show</span><div class="chips"><label class="chip"><input type="checkbox" name="fav" value="1" ${f.fav ? 'checked' : ''}><span>${heartIcon(false)} Favorites only</span></label></div></div>
        <div class="field"><span class="label">Sort</span><div class="chips">${[['new', 'Newest'], ['most', 'Most worn'], ['least', 'Least worn'], ['name', 'A–Z']].map(([v, l]) => radio('sort', v, l, f.sort === v)).join('')}</div></div>
      </form>
      <div class="row"><button class="btn" data-a="filters-reset">Reset</button><button class="btn btn-primary" data-a="modal-ok">Show results</button></div>`);
    if (ok === 'reset') { Object.assign(S.wf, { colors: [], season: '', occasion: '', fav: false, sort: 'new' }); render(); }
  },
  async 'filters-reset'() { closeModal('reset'); },
  async 'o-tab'(el) { S.outfitsTab = el.dataset.tab; render(); },

  /* profile */
  async 'edit-name'() {
    const ok = await openModal(`<h3 class="h2">What should we call you?</h3>
      <form data-form="name" style="margin-top:16px"><label class="sr-only" for="nm">Name</label><input class="input" id="nm" name="name" maxlength="30" value="${esc(S.profile.name)}" autocomplete="given-name"></form>
      <div class="row"><button class="btn" data-a="modal-cancel">Cancel</button><button class="btn btn-primary" data-a="name-ok">Save</button></div>`);
    if (ok) render();
  },
  async 'name-ok'() { S.profile.name = $('#nm').value.trim(); saveProfile(); closeModal(true); },
  async hemi(el) { S.profile.hemi = el.dataset.v; saveProfile(); S.today = null; render(); },
  async replay() { S.profile.onboarded = false; saveProfile(); runSplash(true); render(); },
  async export() {
    toast('Preparing backup…');
    const b2d = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
    const items = await Promise.all(S.items.map(async (it) => { const { blob, ...rest } = it; return { ...rest, img: blob ? await b2d(blob) : null }; }));
    const data = { app: 'halo', v: 1, exportedAt: new Date().toISOString(), profile: S.profile, items, outfits: S.outfits };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `halo-backup-${todayStr()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
  async import() { const i = $('#pickBackup'); i.value = ''; i.click(); },
  async erase() {
    if (!(await confirmBox('Erase everything?', `All ${plural(S.items.length, 'piece')} and ${plural(S.outfits.length, 'look')} will be permanently deleted from this device. Export a backup first if you want to keep them.`, 'Erase', true))) return;
    await DB.clear('items'); await DB.clear('outfits');
    S.items = []; S.outfits = []; S.today = null;
    S.profile = { name: '', onboarded: false, hemi: S.profile.hemi };
    saveProfile(); S.view = 'home'; location.hash = '#/home';
    render(); toast('Wardrobe erased');
  },
  async 'celebrate-close'(el) { el.closest('.celebrate').remove(); S.view = 'home'; if (location.hash !== '#/home') location.hash = '#/home'; else render(); },
};

function stashBuilder(o) {
  const f = $('#bForm'); if (!f) return;
  o.name = fval(f, 'name').value.trim();
  o.occasion = new FormData(f).get('occasion') || '';
}

async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'halo' || !Array.isArray(data.items) || !Array.isArray(data.outfits)) throw new Error('bad');
    const ok = await confirmBox('Import this backup?', `${plural(data.items.length, 'piece')} and ${plural(data.outfits.length, 'look')} will be added. Anything with the same ID is replaced.`, 'Import');
    if (!ok) return;
    for (const raw of data.items) {
      const { img, ...it } = raw;
      if (!it.id) continue;
      it.blob = img ? await (await fetch(img)).blob() : null;
      await saveItem(it);
    }
    for (const o of data.outfits) if (o.id && Array.isArray(o.itemIds)) await saveOutfit(o);
    if (data.profile?.name && !S.profile.name) { S.profile.name = data.profile.name; saveProfile(); }
    render(); toast('Backup restored');
  } catch { toast('That doesn\'t look like a Halo backup'); }
}

/* ───────────── events ───────────── */
document.addEventListener('click', async (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) {
    if (!$('#modal').hidden) closeModal();
    const v = nav.dataset.nav;
    if (S.overlay) { S.overlay = null; if (history.state?.ov) history.replaceState(null, ''); }
    if (location.hash === '#/' + v) { render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else location.hash = '#/' + v;
    return;
  }
  const el = e.target.closest('[data-a]');
  if (!el) {
    if (e.target.id === 'modal') closeModal(false);
    return;
  }
  const fn = actions[el.dataset.a];
  if (fn) { e.preventDefault(); try { await fn(el); } catch (err) { console.error(err); toast('Something went wrong — try again'); } }
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  if (kind === 'onboard') {
    S.profile.name = fval(f, 'name').value.trim();
    S.profile.onboarded = true;
    S.profile.since = S.profile.since || todayStr();
    saveProfile();
    S.view = 'home';
    if (location.hash !== '#/home') history.replaceState(null, '', '#/home');
    render();
    window.scrollTo(0, 0);
  }
  if (kind === 'wiz-save') {
    const o = S.overlay;
    const fd = new FormData(f);
    const occasion = fd.get('occasion') || '';
    const ids = sortByCat(Object.values(o.picks).map(itemById).filter(Boolean)).map((i) => i.id);
    const of = { id: uid(), name: (fd.get('name') || '').toString().trim() || fval(f, 'name').placeholder, occasion, itemIds: ids, fav: true, worn: [], createdAt: new Date().toISOString() };
    await saveOutfit(of);
    closeOverlay();
    setTimeout(() => celebrate(of), 120);
  }
  if (kind === 'name') actions['name-ok']();
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'search') { S.wf.q = e.target.value; renderGrid(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'pickCamera' || e.target.id === 'pickLibrary') handlePhoto(e.target.files[0]);
  if (e.target.id === 'pickBackup' && e.target.files[0]) importBackup(e.target.files[0]);
  if (e.target.closest('#filterForm')) {
    const fd = new FormData($('#filterForm'));
    Object.assign(S.wf, { colors: fd.getAll('colors'), season: fd.get('season') || '', occasion: fd.get('occasion') || '', fav: !!fd.get('fav'), sort: fd.get('sort') || 'new' });
    render();
  }
  // user picked a color by hand: stop showing "detected"
  if (e.target.name === 'color' && e.target.closest('#itemForm') && S.overlay?.draft) S.overlay.draft.autoColor = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const c = $('.celebrate'); if (c) { c.querySelector('[data-a="celebrate-close"]').click(); return; }
  if (!$('#modal').hidden) { closeModal(false); return; }
  if (S.overlay) closeOverlay();
});
// drag & drop photos onto the capture box
document.addEventListener('dragover', (e) => { if (e.target.closest('[data-drop]')) { e.preventDefault(); e.target.closest('[data-drop]').style.borderColor = '#fff'; } });
document.addEventListener('dragleave', (e) => { const z = e.target.closest('[data-drop]'); if (z) z.style.borderColor = ''; });
document.addEventListener('drop', (e) => {
  const z = e.target.closest('[data-drop]');
  if (!z) return;
  e.preventDefault();
  photoTarget = S.overlay;
  handlePhoto(e.dataTransfer.files[0]);
});
document.addEventListener('paste', (e) => {
  if (!S.overlay?.draft || S.overlay.draft.blob) return;
  const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
  if (f) { photoTarget = S.overlay; handlePhoto(f); }
});

window.addEventListener('hashchange', () => {
  const v = (location.hash.match(/^#\/(\w+)/) || [])[1];
  if (v && ['home', 'wardrobe', 'outfits', 'profile'].includes(v)) {
    S.view = v;
    if (!S.overlay) { render(); window.scrollTo(0, 0); }
  }
});

/* ───────────── splash + boot ───────────── */
function runSplash(force) {
  const sp = $('#splash');
  if (force) {
    sp.classList.remove('done');
    const nodes = sp.querySelectorAll('*');
    nodes.forEach((n) => { n.style.animation = 'none'; });
    void sp.offsetWidth;
    nodes.forEach((n) => { n.style.animation = ''; });
  }
  let gone = false;
  const hide = () => { if (gone) return; gone = true; sp.classList.add('done'); };
  sp.addEventListener('click', hide, { once: true });
  setTimeout(hide, 2900);
}

async function boot() {
  runSplash();
  const v = (location.hash.match(/^#\/(\w+)/) || [])[1];
  if (v && ['home', 'wardrobe', 'outfits', 'profile'].includes(v)) S.view = v;
  try {
    const [items, outfits] = await Promise.all([DB.all('items'), DB.all('outfits')]);
    S.items = items || []; S.outfits = outfits || [];
  } catch (e) {
    console.error(e);
    toast('Storage is unavailable — private browsing?');
  }
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}
boot();
