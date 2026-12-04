/* Superette El Hana — application Android (prix, articles, inventaire)
   Les données viennent du PC magasin (catalogue déposé dans Google Drive) ;
   chaque changement fait ici part au magasin sous forme de petit message, comme le PC maison. */
'use strict';
const VERSION = '1.1.3';
const DEPOT = 'jebouijamel-stack/superette-el-hana';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f3 = n => (Math.round((Number(n) || 0) * 1000) / 1000).toFixed(3).replace('.', ',');
const num = s => { const v = parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const r3 = n => Math.round(n * 1000) / 1000;
const LS = { get(k, d) { try { const v = localStorage.getItem('eh_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('eh_' + k, JSON.stringify(v)); return true; } catch (e) { toast('Mémoire du téléphone pleine'); return false; } } };
const ICO = {"moon":"<path d=\"M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z\"/>","sun":"<path d=\"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41L5.99 4.58zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41l-1.06-1.06zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06z\"/>","scan": "<path d=\"M3 9V5a2 2 0 0 1 2-2h4v2H5v4H3zm12-6h4a2 2 0 0 1 2 2v4h-2V5h-4V3zM3 15h2v4h4v2H5a2 2 0 0 1-2-2v-4zm16 0h2v4a2 2 0 0 1-2 2h-4v-2h4v-4zM7 8h1.6v8H7zm2.6 0h1v8h-1zm2 0h2v8h-2zm3 0h1v8h-1zm2 0h.8v8h-.8z\"/>", "box": "<path d=\"M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-1 18H5V9h14v11zm1-13H4V4h16v3zM9 12h6v2H9z\"/>", "tag": "<path d=\"M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM13 20.01L4 11V4h7v-.01l9 9-7 7.02zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z\"/>", "home": "<path d=\"M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z\"/>", "addp": "<path d=\"M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8-2h2v-4h4v-2h-4V7h-2v4H7v2h4z\"/>", "hist": "<path d=\"M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z\"/>", "set": "<path d=\"M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z\"/>", "plus": "<path d=\"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z\"/>", "minus": "<path d=\"M19 13H5v-2h14v2z\"/>", "chev": "<path d=\"M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z\"/>", "search": "<path d=\"M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z\"/>", "sync": "<path d=\"M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z\"/>", "check": "<path d=\"M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z\"/>", "clock": "<path d=\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z\"/>", "cam": "<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z\"/>", "print": "<path d=\"M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z\"/>", "send": "<path d=\"M2.01 21 23 12 2.01 3 2 10l15 2-15 2z\"/>", "user": "<path d=\"M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\"/>", "qr": "<path d=\"M3 11h8V3H3v8zm2-6h4v4H5V5zm8-2v8h8V3h-8zm6 6h-4V5h4v4zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm13 4h2v2h-2zm-5-6h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm2 2h2v2h-2zm2-2h2v2h-2zm0-4h2v2h-2zm2 2h2v2h-2z\"/>", "x": "<path d=\"M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z\"/>", "edit": "<path d=\"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z\"/>", "down": "<path d=\"M7 10l5 5 5-5z\"/>", "del": "<path d=\"M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z\"/>"};
const ic = (n, s = 22, c = 'currentColor') => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}">${ICO[n] || ''}</svg>`;

/* ---------- outils du catalogue (mêmes règles que sur les PC) ---------- */
const PETITS = new Set(['de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'et', 'à', 'a', 'au', 'aux', 'en']), SIGLES = new Set(['pm', 'gm', 'mm', 'tm', 'xl', 'xxl', 'xs', 'bbq']);
function majNom(s) { if (typeof s !== 'string') return s; let i = 0; return s.replace(/\S+/g, w => { const lw = w.toLowerCase(), first = i++ === 0; if (SIGLES.has(lw)) return lw.toUpperCase(); if (!first && PETITS.has(lw)) return lw; const m = w.match(/^([("'«\-]*)(\p{L})/u); if (!m) return w; const k = m[1].length; return w.slice(0, k) + w[k].toLocaleUpperCase('fr') + w.slice(k + 1); }); }
const propre = t => majNom(String(t == null ? '' : t).trim().replace(/\s+/g, ' '));
const normCode = c => String(c || '').replace(/\D/g, '').replace(/^0+/, '');
const cleA = p => p.code || p.nom;                                     // clé de la fiche caisse
const idA = p => (p && p.code != null && String(p.code) !== '') ? 'c:' + p.code : (p && p.pid ? 'p:' + p.pid : 'n:' + (p && p.nom));
const nouvPid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const nouvId = () => 'tel-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
const sansAcc = c => { const n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return n.length ? n[0] : c.toLowerCase(); };
const norm = s => Array.from(String(s || '')).map(sansAcc).join('');
const toks = q => norm(q).split(/[^a-z0-9]+/).filter(Boolean);

/* ---------- état ---------- */
let CFG = LS.get('cfg', null);           // { u: adresse du relais, k: clé }
let CAT = LS.get('cat', null);           // catalogue du magasin { t, liste, extra, applique }
let OUT = LS.get('out', []);             // messages pas encore envoyés
let SENT = LS.get('sent', []);           // messages envoyés (gardés jusqu'à confirmation du magasin)
let INV = LS.get('inv', { d: Date.now(), lignes: [] });
let INVH = LS.get('invh', []);
let REC = []; try { localStorage.removeItem('eh_rec'); } catch (e) {}
let ST = LS.get('st', { ok: 0, err: '', essai: 0, catT: 0, photosH: {} });
let L = [], X = {}, IDX = [];            // vue effective (catalogue + changements en route)

function appliquer(Lin, Xin, m) {
  let Lr = Lin, Xr = Xin;
  for (const r of m.remplace || []) { const i = Lr.findIndex(x => idA(x) === r.ancien); if (i >= 0) { Lr[i] = r.p; const nk = cleA(r.p); if (r.ancienCle && r.ancienCle !== nk && Xr[r.ancienCle]) { if (!Xr[nk]) Xr[nk] = Xr[r.ancienCle]; delete Xr[r.ancienCle]; } } }
  for (const p of m.liste || []) { let i = -1; if (p.pid) i = Lr.findIndex(x => x && x.pid === p.pid); if (i < 0) { const k = idA(p); i = Lr.findIndex(x => idA(x) === k); } if (i >= 0) Lr[i] = p; else Lr.push(p); }
  for (const [k, v] of Object.entries(m.extra || {})) Xr[k] = v;
  return [Lr, Xr];
}
function recalculer() {
  const ap = new Set((CAT && CAT.applique) || []);
  let Lr = ((CAT && CAT.liste) || []).slice(), Xr = Object.assign({}, (CAT && CAT.extra) || {});
  for (const m of SENT.filter(m => !ap.has(m.id)).concat(OUT)) [Lr, Xr] = appliquer(Lr, Xr, m);
  L = Lr.filter(p => p && typeof p.nom === 'string'); X = Xr;
  IDX = L.map(p => ({ p, n: norm(p.nom), c: [p.code, ...(p.codes || []), ...((X[cleA(p)] || {}).codes || [])].filter(Boolean).map(normCode) }));
}
const ex = p => X[cleA(p)] || {};
const pv = p => Number(ex(p).pv) || 0;
const cat = p => ex(p).cat || '';
function codesOf(p) { return [...new Set([p.code, ...(p.codes || []), ...(ex(p).codes || [])].filter(Boolean))]; }
function parCode(c) { const n = normCode(c); if (!n) return null; const o = IDX.find(o => o.c.includes(n)); return o ? o.p : null; }
function conflit(codes, sauf) { for (const c of codes) { const n = normCode(c); if (!n) continue; const o = IDX.find(o => o.p !== sauf && (!sauf || idA(o.p) !== idA(sauf)) && o.c.includes(n)); if (o) return { c, o: o.p }; } return null; }
function categories() { const s = new Map(); for (const p of L) { const c = cat(p); if (c) s.set(c, (s.get(c) || 0) + 1); } return [...s.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]); }
function chercher(q, filtreCat, max) {
  const T = toks(q), n0 = normCode(q); let r = IDX;
  if (filtreCat) r = r.filter(o => cat(o.p) === filtreCat);
  if (T.length) r = r.filter(o => T.every(t => o.n.includes(t)) || (n0.length >= 4 && o.c.some(c => c.includes(n0))));
  const sc = o => { if (!T.length) return 0; let s = 0; if (o.n.startsWith(T[0])) s -= 3; for (const t of T) if (new RegExp('(^|[^a-z0-9])' + t.replace(/[^a-z0-9]/g, '')).test(o.n)) s -= 1; return s; };
  r = r.map(o => [sc(o), o]).sort((a, b) => a[0] - b[0] || a[1].p.nom.localeCompare(b[1].p.nom, 'fr')).map(x => x[1].p);
  return { total: r.length, res: max ? r.slice(0, max) : r };
}
function surligner(nom, q) {
  const T = toks(q); if (!T.length) return esc(nom);
  const n = norm(nom), on = new Array(nom.length).fill(false), chars = Array.from(nom);
  if (chars.length !== n.length) return esc(nom);
  for (const t of T) { let i = n.indexOf(t); while (i >= 0) { for (let j = i; j < i + t.length; j++) on[j] = true; i = n.indexOf(t, i + t.length); } }
  let h = '', o = false; chars.forEach((c, i) => { if (on[i] && !o) { h += '<mark>'; o = true; } if (!on[i] && o) { h += '</mark>'; o = false; } h += esc(c); }); if (o) h += '</mark>'; return h;
}

/* ---------- photos (rangées dans le téléphone) ---------- */
const PH = (() => { let db = null; const ouvrir = () => db ? Promise.resolve(db) : new Promise((ok, ko) => { const r = indexedDB.open('elhana', 1); r.onupgradeneeded = () => r.result.createObjectStore('ph'); r.onsuccess = () => { db = r.result; ok(db); }; r.onerror = () => ko(r.error); });
  const tx = (m, f) => ouvrir().then(d => new Promise((ok, ko) => { const t = d.transaction('ph', m), s = t.objectStore('ph'), r = f(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }));
  const cache = new Map();
  return { get: k => cache.has(k) ? Promise.resolve(cache.get(k)) : tx('readonly', s => s.get(k)).then(v => { if (v) { cache.set(k, v); if (cache.size > 300) cache.delete(cache.keys().next().value); } return v; }).catch(() => null),
    putMany: (o, local) => { const P = LS.get('phLoc', {}), t = Date.now(); for (const k of Object.keys(P)) if (t - P[k] > 1800e3) delete P[k];
      const ok = Object.entries(o || {}).filter(([k, v]) => typeof v === 'string' && v.startsWith('data:image/') && (local || !P[k]));
      for (const [k, v] of ok) { cache.set(k, v); if (local) P[k] = t; } LS.set('phLoc', P);
      return ok.length ? tx('readwrite', s => { for (const [k, v] of ok) s.put(v, k); }).catch(() => null) : Promise.resolve() } };
})();
function vignettes(root) { (root || document).querySelectorAll('[data-ph]').forEach(el => { const k = el.dataset.ph; el.removeAttribute('data-ph'); PH.get(k).then(v => { if (v) el.innerHTML = `<img alt="" src="${v}">`; }); }); }
const initiales = n => esc((String(n).match(/\p{L}|\d/gu) || ['?']).slice(0, 2).join('').toUpperCase());
const vign = p => `<span class="th"${p.pid ? ` data-ph="${esc(p.pid)}"` : ''}>${initiales(p.nom)}</span>`;

/* ---------- fonctions du téléphone (Capacitor) ---------- */
const CAP = window.Capacitor;
const natif = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
function plug(nom, meth, opt) {
  if (CAP && CAP.Plugins && CAP.Plugins[nom] && typeof CAP.Plugins[nom][meth] === 'function') return CAP.Plugins[nom][meth](opt || {});
  if (CAP && typeof CAP.nativePromise === 'function') return CAP.nativePromise(nom, meth, opt || {});
  return Promise.reject(new Error('indisponible'));
}
async function scanner(qr) {
  if (!natif) { const v = window.prompt(qr ? 'Contenu du QR code' : 'Code-barres'); return v ? v.trim() : null; }
  try { const a = await plug('BarcodeScanner', 'isGoogleBarcodeScannerModuleAvailable');
    if (a && a.available === false) { await plug('BarcodeScanner', 'installGoogleBarcodeScannerModule').catch(() => {}); toast('Installation du lecteur de codes-barres (une seule fois)… réessayez dans quelques secondes'); return null; } } catch (e) {}
  try { const r = await plug('BarcodeScanner', 'scan', qr ? { formats: ['QR_CODE'] } : {}); const b = r && r.barcodes && r.barcodes[0]; return b ? String(b.rawValue || b.displayValue || '').trim() : null; }
  catch (e) { const m = String(e && e.message || e); if (!/cancel/i.test(m)) toast('Lecture impossible : ' + m); return null; }
}
const CHAMPS = ['fNom', 'fCode', 'fCat', 'fAch', 'fVen', 'fMg', 'fUn', 'fCt'];
function retenirForm() { const f = {}; CHAMPS.forEach(i => { const e = $(i); if (e) f[i] = e.value; }); const k = $('fKg'); if (k) f.fKg = k.checked;
  LS.set('phc', { h: location.hash, t: Date.now(), f, codes: BROUILLON ? BROUILLON.codes : [], arr: ARR }); }
function reduireImg(url) { return new Promise(ok => { const im = new Image(); im.onload = () => { const s = Math.min(1, 300 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', 0.82); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', 0.85); ok(d); }; im.onerror = () => ok(null); im.src = url; }); }
if (natif && CAP.Plugins && CAP.Plugins.App && CAP.Plugins.App.addListener) CAP.Plugins.App.addListener('appRestoredResult', async ev => {
  if (!ev || ev.pluginId !== 'Camera' || !ev.success) return; const u = ev.data && (ev.data.dataUrl || (ev.data.base64String && 'data:image/jpeg;base64,' + ev.data.base64String)); if (!u) return;
  const c = LS.get('phc', null); if (!c || Date.now() - c.t > 900e3) return; const d = await reduireImg(u); if (!d) return;
  if (location.hash !== c.h) { location.hash = c.h; await new Promise(r => setTimeout(r, 300)); }
  route(); rendre(); if (!BROUILLON || !$('ph')) return;
  Object.entries(c.f || {}).forEach(([i, v]) => { const e = $(i); if (!e) return; if (i === 'fKg') e.checked = !!v; else { e.value = v; e.dispatchEvent(new Event('input')); } });
  const cb = $('fCatB'); if (cb && c.f && c.f.fCat) cb.querySelector('span').textContent = c.f.fCat;
  BROUILLON.codes = c.codes || BROUILLON.codes; dessCodes(); ARR = BROUILLON.arr = c.arr || ARR; const b = $('farr'); if (b) b.querySelector('span').textContent = ARR_T[ARR];
  BROUILLON.photo = d; $('ph').innerHTML = `<img alt="" src="${d}">`; LS.set('phc', null); toast('Photo récupérée — pensez à enregistrer'); });
function sourcePhoto() { return new Promise(ok => feuille(`<h3>Photo de l’article</h3><div class="t3ds">
   <button type="button" class="t3d" data-src="PHOTOS"><span class="t3d-i">${IC3D.galerie}</span><b>Galerie</b><small>Choisir une photo</small></button>
   <button type="button" class="t3d" data-src="CAMERA"><span class="t3d-i">${IC3D.camera}</span><b>Appareil photo</b><small>Prendre une photo</small></button></div>
   <button type="button" class="btn w" data-x>Annuler</button>`, b => { b.querySelectorAll('[data-src]').forEach(x => x.onclick = () => { fermer(); ok(x.dataset.src); }); b.querySelector('[data-x]').onclick = () => { fermer(); ok(null); }; })); }
async function photo() {
  const src = await sourcePhoto(); if (!src) return null;
  let url = null; retenirForm();
  if (natif) { try { const r = await plug('Camera', 'getPhoto', { quality: 80, width: 900, height: 900, resultType: 'dataUrl', source: src, correctOrientation: true, promptLabelHeader: 'Photo de l’article', promptLabelPhoto: 'Choisir dans la galerie', promptLabelPicture: 'Prendre une photo', promptLabelCancel: 'Annuler' }); url = r && r.dataUrl; } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast('Photo impossible'); return null; } }
  else { url = await new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (src === 'CAMERA') i.capture = 'environment'; i.onchange = () => { const f = i.files[0]; if (!f) return ok(null); const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }; i.click(); }); }
  LS.set('phc', null);
  if (!url) return null;
  return reduireImg(url);
}
async function partagerPdf(nom, bytes) {
  let b = ''; for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const b64 = btoa(b);
  if (!natif) { const a = document.createElement('a'); a.href = 'data:application/pdf;base64,' + b64; a.download = nom; a.click(); return; }
  const w = await plug('Filesystem', 'writeFile', { path: nom, data: b64, directory: 'CACHE' });
  await plug('Share', 'share', { title: nom, dialogTitle: 'Imprimer ou envoyer l’inventaire', files: [w.uri] }).catch(e => { if (!/cancel/i.test(String(e && e.message))) throw e; });
}

/* ---------- liaison avec le PC magasin (relais Google) ---------- */
async function relais(params, corps) {
  if (!CFG) throw new Error('téléphone non relié');
  const u = CFG.u + (corps ? '' : '?' + new URLSearchParams(Object.assign({ k: CFG.k }, params)).toString());
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000);
  try { const r = await fetch(u, corps ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ k: CFG.k }, corps)), signal: ctl.signal } : { signal: ctl.signal });
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error(/<html/i.test(t) ? 'le relais Google n’est pas accessible (vérifiez « Tout le monde » dans le déploiement)' : 'réponse illisible'); }
    if (j && j.ok === false) throw new Error(j.err === 'cle' ? 'clé refusée : reliez de nouveau le téléphone au PC' : j.err || 'erreur'); return j;
  } catch (e) { if (e.name === 'AbortError') throw new Error('pas de réponse (internet lent ?)'); throw e; } finally { clearTimeout(tm); }
}
let SYNC = null, tSync = null;
let ENCORE = false;
function synchro(force) { if (SYNC) { ENCORE = true; return SYNC; } SYNC = (async () => {
  if (!CFG) return; let chg = false;
  try {
    while (OUT.length) { const m = OUT[0]; await relais(null, { a: 'msg', msg: m }); OUT.shift(); const s = Object.assign({}, m); delete s.photos; s.envoye = Date.now(); SENT.push(s); LS.set('out', OUT); LS.set('sent', SENT.slice(-80)); chg = true; }
    const meta = await relais({ a: 'meta' });
    if (meta.cat && (force || meta.cat.t !== ST.catT || !CAT)) { const c = await relais({ a: 'cat' }); if (c && Array.isArray(c.liste) && c.liste.length) { CAT = { t: c.t, liste: c.liste, extra: c.extra || {}, applique: c.applique || [], inventaire: c.inventaire || null }; LS.set('cat', CAT); ST.catT = meta.cat.t; chg = true;
        const ap = new Set(CAT.applique), av = SENT.length; SENT = SENT.filter(m => !ap.has(m.id) || Date.now() - m.envoye < 864e5 * 3); SENT.forEach(m => { if (ap.has(m.id)) m.recu = m.recu || Date.now(); }); if (SENT.length !== av || 1) LS.set('sent', SENT); } }
    if (meta.photos && meta.photos.seaux) { let n = 0; for (const [b, h] of Object.entries(meta.photos.seaux)) { if (ST.photosH[b] === h) continue; if (n++ >= 6) break; const o = await relais({ a: 'b', b }); await PH.putMany(o || {}); ST.photosH[b] = h; LS.set('st', ST); chg = true; } if (n > 6) setTimeout(() => synchro(), 1500); }
    ST.ok = Date.now(); ST.err = '';
  } catch (e) { ST.err = String(e && e.message || e); }
  ST.essai = Date.now(); LS.set('st', ST); purgerHier();
  if (chg) recalculer(); rendre(true);
})().finally(() => { SYNC = null; if (ENCORE) { ENCORE = false; setTimeout(() => synchro(), 300); } }); return SYNC; }
function planifier() { clearInterval(tSync); tSync = setInterval(() => { if (document.visibilityState === 'visible') synchro(); }, 45000); }
$('main').addEventListener('scroll', () => { const m = $('main'); if (R.r === 'articles' && $('plusArt') && m.scrollTop + m.clientHeight > m.scrollHeight - 600) { Q.n += 100; rendre(true); } }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') synchro(); });
window.addEventListener('online', () => synchro());
function envoyer(m, lbl, details) {
  m = Object.assign({ v: 1, id: nouvId(), de: 'telephone', poste: 'TELEPHONE', t: Date.now(), liste: [], extra: {}, photos: {} }, m);
  m.lbl = lbl; m.det = details || [];
  OUT.push(m); if (!LS.set('out', OUT)) { OUT.pop(); return false; }
  if (Object.keys(m.photos).length) PH.putMany(m.photos, true);
  recalculer(); synchro(); return true;
}
function statut(m) { const ap = new Set((CAT && CAT.applique) || []); if (OUT.includes(m)) return 'at'; return ap.has(m.id) ? 'ok' : 'en'; }
const STXT = { ok: ['ok', 'check', 'Reçu au magasin'], en: ['en', 'clock', 'Envoyé, en attente du PC magasin'], at: ['at', 'clock', 'En attente d’envoi'] };
const depuis = t => { if (!t) return 'jamais'; const s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'il y a ' + Math.max(s, 1) + ' s'; if (s < 3600) return 'il y a ' + Math.round(s / 60) + ' min'; if (s < 86400) return 'il y a ' + Math.round(s / 3600) + ' h'; return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };

/* ---------- interface ---------- */
let tToast = null;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => e.classList.remove('on'), 3200); }
function feuille(html, init) { $('toast').classList.remove('on'); const s = $('sheet'), b = s.querySelector('.sh-box'); b.innerHTML = html; s.hidden = false; history.pushState({ sheet: 1 }, ''); if (init) init(b); const f = b.querySelector('[autofocus]'); if (f) setTimeout(() => { f.focus(); if (f.select) f.select(); }, 80); }
let POP_IGN = 0, ENCOURS = null;
function fermer(sansRetour) { const s = $('sheet'); if (s.hidden) return; s.hidden = true; ENCOURS = null; s.querySelector('.sh-box').innerHTML = ''; if (!sansRetour && history.state && history.state.sheet) { POP_IGN++; history.back(); } }
$('sheet').querySelector('.sh-bg').onclick = () => fermer();
function confirmer(titre, texte, oui, ok, dang) { feuille(`<h3>${esc(titre)}</h3>${texte ? `<p>${texte}</p>` : ''}<div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn grow ${dang ? 'dan' : 'ok'}" data-y>${esc(oui)}</button></div>`, b => { b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { fermer(); ok(); }; }); }

let R = { r: 'accueil', a: '' }, Q = { q: '', cat: '', cible: 'fiche', n: 60 }, BROUILLON = null, PRIX = null;
function route() { const h = (location.hash || '#accueil').slice(1); const [r, ...a] = h.split('/'); R = { r: r || 'accueil', a: decodeURIComponent(a.join('/')) }; }
function aller(h) { if (location.hash === '#' + h) rendre(); else location.hash = h; }
window.addEventListener('popstate', () => { if (POP_IGN > 0) { POP_IGN--; return; } if (!$('sheet').hidden) { CONTINU = false; fermer(true); } });
window.addEventListener('hashchange', () => { route(); rendre(); $('main').scrollTop = 0; });
function entete(titre, sous, retour, droite) {
  $('topTitle').textContent = titre; $('topSub').textContent = sous || ''; $('topBack').hidden = !retour; $('topLogo').hidden = !!retour; if (retour) $('topBack').href = '#' + retour; $('topRight').innerHTML = droite || '';
}
const ARTICLE = p => '#fiche/' + encodeURIComponent(idA(p));
const trouverId = id => L.find(p => idA(p) === id) || null;
function rendre(doux) {
  const m = $('main');
  if (doux && (document.activeElement && m.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { majEtatSync(); return; }
  if (doux && (R.r === 'fiche' || R.r === 'ajout') && $('fNom')) { majEtatSync(); return; }
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === R.r || (R.r === 'fiche' && a.dataset.r === 'articles') || (R.r === 'recherche' && a.dataset.r === 'articles')));
  $('nav').hidden = !CFG;
  const top = doux ? m.scrollTop : 0;
  if (!CFG) { ecranLiaison(m); return; }
  const E = { accueil: ecranAccueil, articles: ecranArticles, recherche: ecranRecherche, prix: ecranArticles, saisie: ecranSaisie, fiche: ecranFiche, ajout: ecranAjout, inventaire: ecranInventaire, synchro: ecranSynchro }[R.r] || ecranAccueil;
  E(m); vignettes(m); if (doux) m.scrollTop = top;
}
function majEtatSync() { const e = document.querySelector('[data-etat]'); if (e) e.outerHTML = carteEtat(); }
function carteEtat() {
  const ok = ST.ok && !ST.err, at = OUT.length;
  const t = !CAT ? 'En attente du catalogue du PC magasin' : ST.err ? 'Pas de liaison : ' + ST.err : at ? at + ' changement(s) en attente d’envoi' : 'Relié au PC magasin';
  return `<a data-etat href="#synchro" class="card it" style="padding:12px 14px"><span class="dot ${ST.err ? 'ko' : at || !CAT ? 'at' : ''}"></span><span class="tx"><span class="n" style="font-size:15px">${esc(t)}</span><span class="d">Dernier échange ${esc(depuis(ST.ok))}${CAT ? ' · ' + L.length + ' articles' : ''}</span></span>${ic('sync', 20, '#E8590C')}</a>`;
}

/* --- Liaison (premier lancement) --- */
function ecranLiaison(m) {
  entete('SUPERETTE EL HANA', 'Première utilisation');
  m.innerHTML = `<div class="pair"><div class="logo"><svg width="88" height="88" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#D9480F"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient></defs><g fill="url(#gp)"><path d="M8 40h10v18H8z"/><path d="M23 32h10v26H23z"/><path d="M38 25h10v33H38z"/></g><path d="M6 34 L20 21 L29 29 L47 11" fill="none" stroke="url(#gp)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 7 L56 4 L53 20 Z" fill="#FF8A3D"/></svg></div>
  <h2>Relier ce téléphone au PC magasin</h2>
  <div class="card" style="padding:14px"><ol><li>Sur le <b>PC magasin</b> : Paramètres → Synchronisation → <b>Téléphone Android</b> → « Relier le téléphone ».</li><li>Un <b>QR code</b> s’affiche.</li><li>Ici, touchez le bouton vert et visez le QR code.</li></ol></div>
  <button class="big vert" data-act="pair">${'<span class="i">' + ic('qr', 28, '#fff') + '</span>'}<span class="grow"><b>Scanner le QR code du PC</b><small>Une seule fois</small></span></button>
  <div id="pairMsg"></div></div>`;
}
async function relier(txt) {
  let o = null; try { o = JSON.parse(txt); } catch (e) {}
  if (!o || o.elhana !== 1 || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(o.u || '') || !o.k) { toast('Ce QR code ne vient pas du PC magasin'); return; }
  const msg = $('pairMsg'); if (msg) msg.innerHTML = '<div class="info">Connexion au PC magasin…</div>';
  const ancien = CFG; CFG = { u: o.u, k: String(o.k) };
  try { await relais({ a: 'meta' }); } catch (e) { CFG = ancien; if (msg) msg.innerHTML = `<div class="warn">Liaison impossible : ${esc(e.message)}</div>`; return; }
  LS.set('cfg', CFG); toast('Téléphone relié au PC magasin'); ST.err = ''; aller('accueil'); rendre(); synchro(true);
}

/* --- Accueil --- */
const minuit = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
function derniers(n) { const m0 = minuit(); return OUT.slice().reverse().concat(SENT.slice().reverse().filter(m => (m.envoye || m.t || 0) >= m0)).slice(0, n); }
function purgerHier() { const m0 = minuit(), ap = new Set((CAT && CAT.applique) || []), av = SENT.length; SENT = SENT.filter(m => (m.envoye || m.t || 0) >= m0 || !ap.has(m.id)); if (SENT.length !== av) LS.set('sent', SENT); }
function ligneChangement(m) { const [c, i, t] = STXT[statut(m)]; const d = (m.det || [])[0] || {};
  return `<div class="it"><span class="tx"><span class="n">${esc(m.lbl || 'Changement')}</span><span class="st ${c}">${ic(i, 14, 'currentColor', 3)}${t}</span></span>${d.av != null || d.ap != null ? `<span class="px">${d.av != null ? `<small style="text-decoration:line-through">${esc(d.av)}</small>` : ''}<b>${esc(d.ap == null ? '' : d.ap)}</b></span>` : ''}</div>`; }
/* icônes 3D de l'accueil (dégradés, reflets et ombres) */
const IC3D = {
  galerie: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece3d9"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#3d8be0"/></linearGradient><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be0a0"/><stop offset="1" stop-color="#1f9d55"/></linearGradient><linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#E8590C"/></linearGradient><filter id="g5" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#7a3a10" flood-opacity=".28"/></filter></defs>
   <ellipse cx="48" cy="88" rx="30" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#g5)"><rect x="24" y="10" width="58" height="50" rx="8" fill="url(#g4)" transform="rotate(8 53 35)"/>
   <rect x="12" y="22" width="64" height="56" rx="9" fill="url(#g1)"/><rect x="18" y="28" width="52" height="38" rx="5" fill="url(#g2)"/>
   <circle cx="56" cy="38" r="6" fill="#FFD36B"/><path d="M18 60l15-16 12 12 7-7 18 17v0a5 5 0 0 1-5 0H23a5 5 0 0 1-5-5z" fill="url(#g3)"/>
   <rect x="12" y="22" width="64" height="9" rx="9" fill="#fff" opacity=".5"/></g></svg>`,
  camera: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><radialGradient id="c2" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8ec5ff"/><stop offset=".45" stop-color="#1c4f8f"/><stop offset="1" stop-color="#0b1a2e"/></radialGradient><linearGradient id="c3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#E8590C"/></linearGradient><filter id="c5" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".3"/></filter></defs>
   <ellipse cx="48" cy="88" rx="32" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#c5)"><path d="M34 18h28l6 10H28z" fill="url(#c1)"/><rect x="10" y="26" width="76" height="54" rx="12" fill="url(#c1)"/>
   <rect x="10" y="26" width="76" height="12" rx="12" fill="#fff" opacity=".12"/><rect x="66" y="32" width="12" height="7" rx="3" fill="url(#c3)"/>
   <circle cx="48" cy="54" r="20" fill="#d9d2ca"/><circle cx="48" cy="54" r="16" fill="#2a2522"/><circle cx="48" cy="54" r="12" fill="url(#c2)"/>
   <circle cx="43" cy="49" r="4" fill="#fff" opacity=".75"/><rect x="16" y="32" width="10" height="5" rx="2.5" fill="#fff" opacity=".5"/></g></svg>`,
  produits: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="t1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset=".5" stop-color="#F0712A"/><stop offset="1" stop-color="#B8390A"/></linearGradient><linearGradient id="t2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b6b6b"/><stop offset="1" stop-color="#232323"/></linearGradient><linearGradient id="t3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="t4" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#5c2205" flood-opacity=".35"/></filter></defs>
   <ellipse cx="50" cy="88" rx="30" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#t4)"><path d="M30 14h26l30 30-26 26-30-30z" fill="url(#t2)" stroke="url(#t2)" stroke-width="7" stroke-linejoin="round" transform="translate(-2 4)"/>
   <path d="M16 24h28l32 32-26 26-34-34z" fill="url(#t1)" stroke="url(#t1)" stroke-width="8" stroke-linejoin="round"/>
   <path d="M16 24h28l14 14c-10 2-24 0-42-6z" fill="url(#t3)" opacity=".8"/>
   <circle cx="29" cy="37" r="6" fill="#fff"/><circle cx="29" cy="37" r="3.2" fill="#B8390A"/>
   <path d="M40 58l10-10M46 64l14-14" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/></g></svg>`,
  inventaire: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="i1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><linearGradient id="i2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#efe6dc"/></linearGradient><linearGradient id="i3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#C2410C"/></linearGradient><filter id="i4" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#000" flood-opacity=".35"/></filter></defs>
   <ellipse cx="48" cy="89" rx="28" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#i4)"><rect x="18" y="14" width="60" height="72" rx="10" fill="url(#i1)"/><rect x="24" y="22" width="48" height="58" rx="5" fill="url(#i2)"/>
   <rect x="34" y="8" width="28" height="14" rx="5" fill="url(#i3)"/><rect x="40" y="11" width="16" height="4" rx="2" fill="#fff" opacity=".6"/>
   <path d="M30 37l4 4 7-8M30 52l4 4 7-8M30 67l4 4 7-8" stroke="#E8590C" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M46 37h20M46 52h20M46 67h14" stroke="#9a8f86" stroke-width="3.6" stroke-linecap="round"/><rect x="18" y="14" width="60" height="10" rx="10" fill="#fff" opacity=".08"/></g></svg>`,
  saisie: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece3d9"/></linearGradient><linearGradient id="s2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#C2410C"/></linearGradient><linearGradient id="s3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/><stop offset=".5" stop-color="#ff3d00"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></linearGradient><filter id="s4" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#000" flood-opacity=".3"/></filter><filter id="s5"><feGaussianBlur stdDeviation="2"/></filter></defs>
   <ellipse cx="48" cy="88" rx="30" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#s4)"><rect x="16" y="22" width="64" height="52" rx="9" fill="url(#s1)"/>
   <g fill="#2B2B2B"><rect x="25" y="31" width="3" height="30"/><rect x="31" y="31" width="5" height="30"/><rect x="39" y="31" width="2" height="30"/><rect x="44" y="31" width="4" height="30"/><rect x="51" y="31" width="2" height="30"/><rect x="56" y="31" width="5" height="30"/><rect x="64" y="31" width="2" height="30"/><rect x="68" y="31" width="3" height="30"/></g>
   <path d="M10 18v-6a4 4 0 0 1 4-4h8M74 8h8a4 4 0 0 1 4 4v6M86 74v6a4 4 0 0 1-4 4h-8M22 84h-8a4 4 0 0 1-4-4v-6" stroke="url(#s2)" stroke-width="6" fill="none" stroke-linecap="round"/></g>
   <rect x="8" y="44" width="80" height="6" rx="3" fill="url(#s3)" filter="url(#s5)"/><rect x="12" y="46" width="72" height="2" rx="1" fill="#ff2a00"/></svg>`,
  nouveau: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="n1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC59C"/><stop offset="1" stop-color="#FF9A5C"/></linearGradient><linearGradient id="n2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0712A"/><stop offset="1" stop-color="#D9480F"/></linearGradient><linearGradient id="n3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2410C"/><stop offset="1" stop-color="#8f2f08"/></linearGradient><linearGradient id="n4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><filter id="n5" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#5c2205" flood-opacity=".35"/></filter></defs>
   <ellipse cx="46" cy="88" rx="30" ry="4.5" fill="#000" opacity=".13"/>
   <g filter="url(#n5)"><path d="M44 14l30 14-30 14-30-14z" fill="url(#n1)"/><path d="M14 28l30 14v36L14 64z" fill="url(#n2)"/><path d="M44 42l30-14v36L44 78z" fill="url(#n3)"/>
   <path d="M29 21l30 14v10l-6-3v-10L23 18z" fill="#fff" opacity=".55"/><path d="M14 28l30 14 30-14" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" fill="none"/>
   <circle cx="70" cy="68" r="15" fill="url(#n4)" stroke="#fff" stroke-width="3"/><path d="M70 61v14M63 68h14" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></g></svg>`
};
function ecranAccueil(m) {
  const sb = document.documentElement.getAttribute('data-theme') === 'dark';
  entete('SUPERETTE EL HANA', 'Gestion des produits et inventaire', '', `<a class="ib" href="#synchro" aria-label="Synchronisation">${ic('sync', 22)}</a><button class="ib" data-act="sombre" aria-label="${sb ? 'Passer en mode clair' : 'Passer en mode sombre'}">${ic(sb ? 'sun' : 'moon', 22)}</button>`);
  const n = INV.lignes.length;
  const T = (href, ico, t, d) => `<a class="t3d" href="${href}"><span class="t3d-i">${IC3D[ico]}</span><b>${t}</b><small>${d}</small></a>`;
  m.innerHTML = `<div class="t3ds">
   ${T('#articles', 'produits', 'Liste des produits', 'Consulter ou modifier')}
   ${T('#inventaire', 'inventaire', 'Inventaire', n ? n + ' produit' + (n > 1 ? 's' : '') + ' saisi' + (n > 1 ? 's' : '') : 'Tableau des résultats')}
   ${T('#saisie', 'saisie', 'Exécuter inventaire', 'Code-barres ou nom, quantité')}
   ${T('#ajout', 'nouveau', 'Nouveau produit', 'Achat et vente')}
  </div>${ST.err ? `<a href="#synchro" class="warn" style="text-decoration:none">${ic('sync', 18)}<span>Pas de liaison avec le PC magasin : ${esc(ST.err)}</span></a>` : ''}`;
}

/* --- Exécuter l'inventaire : code-barres ou nom, quantité, Valider --- */
let SAI = { p: null };
function ecranSaisie(m) {
  entete('Exécuter inventaire', 'Saisie produit par produit', 'accueil');
  const derniers = INV.lignes.slice(0, 1);
  m.innerHTML = `<div class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px">
   <div class="fld"><span>Code-barres ou nom du produit</span><div class="row" style="align-items:flex-start"><div class="ac grow"><label class="search">${ic('search', 20)}<input id="sQ" type="search" enterkeyhint="next" autocomplete="off" placeholder="Scanner ou taper…"></label><div class="ac-l" id="sAc" hidden></div></div><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scansai" aria-label="Scanner avec la caméra">${ic('cam')}</button></div></div>
   <div id="sSel"></div>
   <label class="fld gros"><span>Quantité</span><span class="in"><input id="sQte" class="nb" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0"></span></label>
   <button class="btn ok w" style="height:58px;font-size:18px" data-act="saival">${ic('check', 22, '#fff')}Valider</button></div>
  <div class="row" style="justify-content:space-between;margin-top:4px"><span class="lbl">Dernière saisie</span><a href="#inventaire" style="font-size:13px;font-weight:700">Voir le tableau (${INV.lignes.length})</a></div>
  <div class="list">${derniers.length ? derniers.map(l => { const p = ligneInvP(l); return `<div class="it"><span class="tx"><span class="n">${esc(p ? p.nom : l.nom)}</span></span><span class="px"><b>${String(l.quantite).replace('.', ',')}</b></span></div>`; }).join('') : '<div class="empty">Aucune saisie pour l’instant.</div>'}</div>`;
  const q = $('sQ'), ac = $('sAc'), qt = $('sQte');
  dessSel();
  q.addEventListener('input', () => { if (SAI.p && q.value !== SAI.p.nom) { SAI.p = null; dessSel(); } const v = q.value.trim(); if (v.length < 2 || SAI.p) { ac.hidden = true; return; }
    const r = chercher(v, '', 150); ac.innerHTML = (r.total > 1 ? `<div class="ac-n">${r.total} produit${r.total > 1 ? 's' : ''}${r.total > 150 ? ' — précisez le nom' : ''}</div>` : '') + r.res.map(p => `<button data-act="saisel" data-id="${esc(idA(p))}">${vign(p)}<span class="tx"><span class="n">${surligner(p.nom, v)}</span><span class="d">${f3(p.prix)} achat</span></span></button>`).join('') || `<div class="empty">Rien trouvé pour « ${esc(v)} »</div>`; ac.hidden = false; vignettes(ac); });
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const v = q.value.trim(); if (!v) return;
    const p = parCode(v) || (() => { const r = chercher(v, '', 2); return r.total === 1 ? r.res[0] : null; })();
    if (p) choisirSaisie(p); else if (/^\d{4,}$/.test(v)) inconnu(v); });
  qt.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); validerSaisie(); } });
  setTimeout(() => (SAI.p ? qt : q).focus(), 80);
}
function dessSel() { const el = $('sSel'); if (!el) return; const p = SAI.p;
  el.innerHTML = p ? `<div class="sel">${vign(p)}<span class="tx"><span class="n">${esc(p.nom)}</span><span class="d">Prix d’achat : <b>${f3(p.prix)}</b>${(() => { const l = INV.lignes.find(l => ligneInvP(l) === p); return l ? ' · déjà compté : <b>' + String(l.quantite).replace('.', ',') + '</b>' : ''; })()}</span></span></div>` : ''; vignettes(el); }
function choisirSaisie(p) { SAI.p = p; const q = $('sQ'), ac = $('sAc'); if (q) q.value = p.nom; if (ac) { ac.hidden = true; ac.innerHTML = ''; } dessSel(); const qt = $('sQte'); if (qt) { qt.focus(); qt.select(); } }
function inconnu(c) { confirmer('Code-barres inconnu', `Aucun produit n’a le code <b>${esc(c)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(c))); }
function validerSaisie() {
  const p = SAI.p, qt = $('sQte'); if (!p) { toast('Choisissez d’abord un produit'); const q = $('sQ'); if (q) q.focus(); return; }
  const n = num(qt.value); if (!(n > 0) || n > 1e6) { toast('Quantité invalide'); qt.focus(); return; }
  const l = INV.lignes.find(l => ligneInvP(l) === p); if (l) l.quantite = r3(l.quantite + n); else INV.lignes.unshift({ code: p.code || '', nom: p.nom, quantite: r3(n) });
  if (l) { INV.lignes.splice(INV.lignes.indexOf(l), 1); INV.lignes.unshift(l); }
  LS.set('inv', INV); toast(p.nom + ' : ' + String(l ? l.quantite : n).replace('.', ',') + ' ✓'); SAI = { p: null }; rendre();
}

/* --- Articles + Recherche --- */
function ligneArticle(p, q, actions) {
  const v = pv(p), inv = actions && Q.cible === 'inventaire';
  const corps = `${vign(p)}<span class="tx"><span class="n">${surligner(p.nom, q)}</span><span class="d">Vente : <b style="color:var(--vf)">${v ? f3(v) : 'non fixée'}</b></span></span>`;
  const lien = inv ? `<button class="row grow" data-act="invadd" data-id="${esc(idA(p))}" style="border:0;background:none;padding:0;text-align:left;min-width:0">${corps}</button>` : `<a href="${ARTICLE(p)}" class="row grow" style="text-decoration:none;color:inherit;min-width:0">${corps}</a>`;
  return `<div class="it" style="padding:8px 12px">${lien}<span class="px"><b>${f3(p.prix)}</b><small>achat</small></span>
  ${actions ? `<span style="display:flex;flex-direction:column;gap:6px"><button class="mini o" style="width:40px;height:40px" data-act="invadd" data-id="${esc(idA(p))}" aria-label="Ajouter à l’inventaire">${ic('box', 20)}</button></span>` : ''}</div>`;
}
/* carte d'article de la liste des prix (même présentation que sur le PC) */
const pluriel = (u, n) => (n > 1 && !/[sxz]$/i.test(u) ? u.replace(/^(\S+)/, '$1s') : u);
function carteArticle(p) {
  const cs = codesOf(p), ct = Number(p.carton) || 0, l = initiales(p.nom).slice(0, 1);
  return `<a class="ca" href="${ARTICLE(p)}"><span class="ca-th"${p.pid ? ` data-ph="${esc(p.pid)}"` : ''}>${l}</span>
   <span class="ca-tx"><span class="ca-n">${esc(p.nom)}</span>${ct ? `<span class="ca-ct">📦 Carton : ${ct} ${esc(pluriel(p.un || 'pièce', ct))}</span>` : ''}${cs.length ? `<span class="ca-c">${ic('scan', 20, '#E8590C')}<span>${esc(cs[0])}${cs.length > 1 ? ' (+' + (cs.length - 1) + ')' : ''}</span></span>` : ''}</span>
   <span class="ca-px">${f3(p.prix)}</span></a>`;
}
/* liste déroulante (fenêtre du bas, avec recherche) */
function choisir(titre, opts, cb) {
  feuille(`<h3>${esc(titre)}</h3>${opts.length > 8 ? '<label class="search">' + ic('search', 20) + '<input id="chQ" autocomplete="off" placeholder="Chercher…"></label>' : ''}<div class="list" id="chL" style="max-height:52vh;overflow-y:auto"></div><button class="btn w" data-x>Fermer</button>`, b => {
    const L0 = b.querySelector('#chL'), q = b.querySelector('#chQ');
    const dess = () => { const t = toks(q ? q.value : ''); L0.innerHTML = opts.filter(o => !t.length || t.every(x => norm(o.l).includes(x))).map((o, i) => `<button class="it" data-i="${opts.indexOf(o)}" style="min-height:50px${o.on ? ';background:var(--vp)' : ''}"><span class="tx"><span class="n">${esc(o.l)}</span></span>${o.n != null ? `<span class="d" style="flex:none">${o.n}</span>` : ''}${o.on ? ic('check', 20, '#C2410C') : ''}</button>`).join('') || '<div class="empty">Rien trouvé</div>'; };
    dess(); if (q) q.addEventListener('input', dess);
    L0.addEventListener('click', e => { const x = e.target.closest('[data-i]'); if (!x) return; const o = opts[+x.dataset.i]; fermer(); setTimeout(() => cb(o.v), 30); });
    b.querySelector('[data-x]').onclick = () => fermer(); });
}
const btnListe = (id, txt, act) => `<button type="button" class="dd" id="${id}" data-act="${act}"><span>${esc(txt)}</span>${ic('down', 22)}</button>`;
function ecranArticles(m) {
  entete('Liste des produits', L.length.toLocaleString('fr-FR') + ' articles');
  const cats = categories(), r = chercher('', Q.cat, Q.n);
  m.innerHTML = `<div class="row"><a class="search grow" href="#recherche">${ic('search', 20)}Chercher par nom</a><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scanfiche" aria-label="Scanner un code-barres">${ic('scan')}</button></div>
  ${btnListe('catB', (Q.cat || 'Toutes les catégories') + ' · ' + r.total.toLocaleString('fr-FR') + ' articles', 'catpick')}
  <div class="cas">${r.res.map(carteArticle).join('') || '<div class="card empty">Aucun article.</div>'}</div>
  ${r.total > r.res.length ? `<button class="more" data-act="plus" id="plusArt">Afficher plus (${r.total - r.res.length} restants)</button>` : ''}
  <a class="btn ok w" href="#ajout">${ic('plus', 22, '#fff')}Ajouter un produit</a>`;
}
function ecranRecherche(m) {
  const cible = { prix: 'Changer un prix', inventaire: 'Inventaire' }[Q.cible] || 'Articles';
  entete('Recherche par nom', cible, Q.cible === 'prix' ? 'prix' : Q.cible === 'inventaire' ? 'inventaire' : 'articles', `<button class="ib" data-act="scanfiche" aria-label="Scanner">${ic('scan')}</button>`);
  m.innerHTML = `<label class="search">${ic('search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Tapez une partie du nom…" value="${esc(Q.q)}" autofocus></label>
  <div id="res"></div>`;
  const q = $('q'), maj = () => { Q.q = q.value; resultats(); };
  q.addEventListener('input', maj);
  resultats();
  setTimeout(() => q.focus(), 60);
}
function resultats() {
  const el = $('res'); if (!el) return; const q = Q.q.trim();
  if (q.length < 2) { el.innerHTML = '<div class="info">' + ic('search', 18) + '<span><b>Recherche souple :</b> des morceaux de mots, dans n’importe quel ordre, avec ou sans accents. « cous diari » trouve tous les couscous Diari. Les résultats s’affichent dès la 2ᵉ lettre.</span></div>'; return; }
  const r = chercher(q, '', 80);
  el.innerHTML = `<div class="lbl" style="margin:4px 0 8px">${r.total} article${r.total > 1 ? 's' : ''} trouvé${r.total > 1 ? 's' : ''}</div><div class="list">${r.res.map(p => ligneArticle(p, q, true)).join('') || '<div class="empty">Rien trouvé. Essayez un autre morceau du nom.</div>'}</div>${r.total > r.res.length ? '<div class="empty">Seuls les 80 premiers sont affichés : précisez la recherche.</div>' : ''}
  ${r.total === 0 ? `<a class="btn ok w" style="margin-top:12px" href="#ajout/nom:${encodeURIComponent(propre(q))}">${ic('plus', 22, '#fff')}Créer « ${esc(propre(q))} »</a>` : ''}`;
  vignettes(el);
}

/* --- Changer un prix --- */
async function scanPour(but) {
  const c = await scanner(); if (!c) return;
  const p = parCode(c);
  if (!p) { confirmer('Code-barres inconnu', `Aucun article n’a le code <b>${esc(c)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(c))); return; }
  if (but === 'prix') aller('prix/' + encodeURIComponent(idA(p)));
  else if (but === 'inv') ajouterInv(p);
  else aller('fiche/' + encodeURIComponent(idA(p)));
}
function ecranPrix(m) {
  entete('Changer un prix', 'Scannez, tapez le nouveau prix, c’est envoyé');
  const p = R.a ? trouverId(R.a) : null;
  if (!PRIX || PRIX.id !== R.a) PRIX = { id: R.a, type: 'achat' };
  if (!p) { m.innerHTML = `<button class="big vert" data-act="scanprix"><span class="i">${ic('scan', 28, '#fff')}</span><span class="grow"><b>Scanner l’article</b><small>Visez le code-barres avec la caméra</small></span></button>
    <a class="search" href="#recherche" data-act="cible" data-c="prix">${ic('search', 20)}Pas de code-barres ? Chercher par nom</a>
    <div class="info">${ic('tag', 18)}<span>Vous pouvez changer le <b>prix d’achat</b> ou le <b>prix de vente</b>. Le PC magasin reçoit le nouveau prix en moins d’une minute.</span></div>`; return; }
  const ach = Number(p.prix) || 0, ven = pv(p), act = PRIX.type === 'achat' ? ach : ven;
  m.innerHTML = `<section class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px">
   <div class="row">${vign(p)}<div class="grow" style="min-width:0"><div style="font-weight:800;font-size:18px">${esc(p.nom)}</div><div style="font-size:13px;color:var(--s)">${esc(cat(p) || 'Sans catégorie')}${p.code ? ' · ' + esc(p.code) : ''}</div></div><a href="${ARTICLE(p)}" style="font-size:14px;font-weight:700">Fiche</a></div>
   <div class="seg"><button data-act="ptype" data-t="achat" class="${PRIX.type === 'achat' ? 'on' : ''}">Prix d’achat</button><button data-act="ptype" data-t="vente" class="${PRIX.type === 'vente' ? 'on' : ''}">Prix de vente</button></div>
   <div class="row" style="align-items:stretch"><div class="kpi w" style="flex:1"><small>PRIX ACTUEL</small><b style="font-size:21.5px;color:var(--s)">${act ? f3(act) : '—'}</b></div>
    <label class="kpi" style="flex:1.4;background:var(--w);border:2px solid var(--v)"><small style="color:var(--vf)">NOUVEAU PRIX (DT)</small><input class="nb" id="np" inputmode="decimal" autocomplete="off" value="${act ? f3(act) : ''}" style="width:100%;border:0;outline:0;background:none;font-size:27.5px;font-weight:800;color:var(--f);padding:0" autofocus></label></div>
   <div class="row" style="align-items:flex-end"><label class="fld"><span>Marge (%)</span><span class="in"><input id="pm" class="nb" inputmode="decimal" autocomplete="off" placeholder="30"></span></label><div class="fld"><span>Arrondi</span>${btnListe('parr', ARR_T[ARR], 'parr')}</div></div>
   <div class="row" style="gap:6px;margin-top:-2px">${[20, 25, 30, 35, 40].map(x => `<button class="chip" style="flex:1;padding:0 4px" data-act="pmq" data-m="${x}">${x} %</button>`).join('')}</div>
   <div class="row" style="justify-content:space-between;font-size:14px;color:var(--s)" id="pben"></div></section>
   <button class="btn ok w" style="height:58px;font-size:18px" data-act="psave">Enregistrer et envoyer au magasin</button>
   <button class="btn w" data-act="scanprix">${ic('scan', 20)}Scanner l’article suivant</button>`;
  const np = $('np'), ben = () => { const n = num(np.value), a = PRIX.type === 'achat' ? n : ach, v = PRIX.type === 'vente' ? n : ven;
    $('pben').innerHTML = PRIX.type === 'vente' ? `<span>Prix d’achat : ${f3(ach)}</span><b style="color:${v - a >= 0 ? 'var(--vf)' : 'var(--r)'}">Bénéfice : ${isFinite(v) && v ? f3(v - a) : '—'}</b>` : `<span>Prix de vente : ${ven ? f3(ven) : '—'}</span><b style="color:${ven - a >= 0 ? 'var(--vf)' : 'var(--r)'}">Bénéfice : ${ven && isFinite(a) ? f3(ven - a) : '—'}</b>`; };
  const pm = $('pm'), margeDe = () => { const n = num(np.value); if (PRIX.type === 'vente') return ach > 0 && n > 0 ? (n - ach) / ach * 100 : NaN; return n > 0 && ven > 0 ? (ven - n) / n * 100 : NaN; };
  const majM = () => { const g = margeDe(); pm.value = isFinite(g) ? String(Math.round(g * 10) / 10).replace('.', ',') : ''; };
  PRIX.marge = m => { if (!isFinite(m)) return; if (PRIX.type === 'vente') { if (!(ach > 0)) { toast('Prix d’achat inconnu : impossible de calculer avec la marge'); return; } np.value = f3(versHaut(ach * (1 + m / 100), ARR)); }
    else { if (!(ven > 0)) { toast('Prix de vente inconnu'); return; } np.value = f3(versHaut(ven / (1 + m / 100), ARR)); } ben(); };
  PRIX.arrondir = () => { const n = num(np.value); if (n > 0) { np.value = f3(versHaut(n, ARR)); ben(); majM(); } };
  pm.addEventListener('input', () => { const m = num(pm.value); if (isFinite(m)) PRIX.marge(m); });
  np.addEventListener('input', () => { ben(); majM(); }); np.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sauverPrix(); } }); ben(); majM();
}
let ARR = 0.05; const ARR_T = { 0.001: 'Aucun', 0.01: '0,010', 0.05: '0,050', 0.1: '0,100', 0.5: '0,500' };
/* arrondi gardé pour chaque produit (0,050 par défaut) */
const ARRP = LS.get('arrP', {}); const arrDe = id => (id && ARR_T[ARRP[id]]) ? ARRP[id] : 0.05;
function garderArr(id, ancien) { if (!id) return; if (ancien && ancien !== id) delete ARRP[ancien]; if (ARR === 0.05) delete ARRP[id]; else ARRP[id] = ARR; LS.set('arrP', ARRP); }
const versHaut = (v, st) => st > 0.001 ? r3(Math.ceil(r3(v) / st - 1e-9) * st) : r3(v);
function sauverPrix() {
  const p = trouverId(PRIX.id), np = $('np'); if (!p || !np) return; const n = num(np.value);
  if (!isFinite(n) || n < 0 || n > 1e6) { toast('Prix invalide'); np.focus(); return; }
  const v = r3(n);
  if (PRIX.type === 'achat') { if (v === r3(Number(p.prix) || 0)) { toast('Prix inchangé'); return; }
    const q = Object.assign({}, p, { prix: v }); envoyer({ liste: [q] }, p.nom + ' · achat', [{ av: f3(p.prix), ap: f3(v) }]); }
  else { if (v === r3(pv(p))) { toast('Prix inchangé'); return; }
    const e = Object.assign({ poids: false, codes: [], cat: '' }, ex(p), { pv: v }); envoyer({ extra: { [cleA(p)]: e } }, p.nom + ' · vente', [{ av: pv(p) ? f3(pv(p)) : '—', ap: f3(v) }]); }
  toast('Nouveau prix enregistré : ' + f3(v) + ' DT → envoyé au magasin'); rendre();
}

/* --- Fiche (modifier) et Ajouter --- */
function form(p, nouveau, pre) {
  const e = p ? ex(p) : {}, cats = categories(), id0 = p ? idA(p) : '';
  const garde = BROUILLON && BROUILLON.id === id0 && BROUILLON.route === location.hash ? BROUILLON : null;
  ARR = garde ? garde.arr : arrDe(id0);
  BROUILLON = { id: id0, route: location.hash, arr: ARR, photo: garde ? garde.photo : null, codes: p ? codesOf(p).filter(c => c !== p.code) : [] };
  const v = (x, d) => esc(x == null ? d || '' : x);
  const nomP = pre && pre.nom || '', codeP = pre && pre.code || '';
  return `<div class="row" style="align-items:flex-start"><button type="button" class="photo" data-act="photo" id="ph" aria-label="Photo"${p && p.pid ? ` data-ph="${esc(p.pid)}"` : ''}>${ic('cam', 26)}Photo</button>
   <div class="grow" style="display:flex;flex-direction:column;gap:6px"><label class="fld"><span>Nom</span><span class="in"><input id="fNom" autocomplete="off" autocapitalize="words" value="${v(p ? p.nom : nomP)}" placeholder="Ex. : Air Fresh Nassim"></span></label><span class="hint" id="hNom">Majuscules mises automatiquement</span></div></div>
  <label class="fld" id="lCode"><span>Code-barres</span><span class="in"><input id="fCode" inputmode="numeric" autocomplete="off" value="${v(p ? p.code : codeP)}" placeholder="Scanner ou saisir"><button type="button" class="mini b" style="width:40px;height:40px;border-radius:10px;margin-right:-6px" data-act="scancode" aria-label="Scanner">${ic('scan', 20)}</button></span></label>
  <span class="hint" id="hCode"></span>
  <div class="fld"><span>Autres codes-barres du même produit</span><div class="list" id="fCodes"></div><button type="button" class="btn w" data-act="addcode">${ic('plus', 20)}Ajouter un code-barres</button></div>
  <div class="fld"><span>Catégorie</span><input type="hidden" id="fCat" value="${v(e.cat)}">${btnListe('fCatB', e.cat || 'Choisir une catégorie', 'fcat')}</div>
  <div class="row"><label class="fld gros"><span>Prix d’achat (DT)</span><span class="in"><input class="nb" id="fAch" inputmode="decimal" autocomplete="off" value="${p && p.prix ? f3(p.prix) : ''}" placeholder="0,000"></span></label><label class="fld gros"><span>Prix de vente (DT)</span><span class="in"><input class="nb" id="fVen" inputmode="decimal" autocomplete="off" value="${e.pv ? f3(e.pv) : ''}" placeholder="0,000"></span></label></div>
  <div class="row" style="align-items:flex-end"><label class="fld"><span>Marge de bénéfice (%)</span><span class="in"><input id="fMg" class="nb" inputmode="decimal" autocomplete="off" placeholder="30"></span></label><div class="fld"><span>Arrondi</span>${btnListe('farr', ARR_T[ARR], 'farr')}</div></div>
  <div class="kpis" id="fK"></div>
  <div class="row"><label class="fld"><span>Unité</span><span class="in"><input id="fUn" autocomplete="off" value="${v(p && p.un)}" placeholder="pièce, paquet, kg…"></span></label><label class="fld"><span>Pièces par carton</span><span class="in"><input class="nb" id="fCt" inputmode="numeric" autocomplete="off" value="${p && p.carton ? esc(p.carton) : ''}" placeholder="0"></span></label></div>
  <label class="card row" style="min-height:52px;padding:0 14px;justify-content:space-between"><span style="font-weight:600">Vendu au poids (kg)</span><input type="checkbox" id="fKg" style="width:24px;height:24px;accent-color:var(--v)"${e.poids ? ' checked' : ''}></label>
  ${nouveau ? '' : '<div class="info">' + ic('box', 18) + '<span>Les suppressions d’articles se font uniquement au PC magasin.</span></div>'}`;
}
function brancherForm(m) {
  if (BROUILLON.photo) $('ph').innerHTML = `<img alt="" src="${BROUILLON.photo}">`;
  const k = () => { const a = num($('fAch').value), v = num($('fVen').value); const ok = isFinite(a) && isFinite(v) && a > 0 && v > 0;
    $('fK').innerHTML = `<div class="kpi v"><small>BÉNÉFICE</small><b>${ok ? f3(v - a) : '—'}</b></div><div class="kpi b"><small>MARGE DE BÉNÉFICE</small><b>${ok ? Math.round((v - a) / a * 1000) / 10 + ' %' : '— %'}</b></div>`.replace(/(\d)\.(\d) %/g, '$1,$2 %'); };
  const mg = $('fMg'), majMg = () => { const a = num($('fAch').value), v = num($('fVen').value); if (document.activeElement !== mg) mg.value = a > 0 && v > 0 ? String(Math.round((v - a) / a * 1000) / 10).replace('.', ',') : ''; };
  BROUILLON.marge = () => { const m = num(mg.value), a = num($('fAch').value); if (!isFinite(m) || !(a > 0)) return; $('fVen').value = f3(versHaut(a * (1 + m / 100), ARR)); k(); };
  mg.addEventListener('input', () => BROUILLON.marge());
  ['fAch', 'fVen'].forEach(i => $(i).addEventListener('input', () => { k(); majMg(); })); k(); majMg();
  const sauf = BROUILLON.id ? trouverId(BROUILLON.id) : null;
  const vc = () => { const c = $('fCode').value.trim(), h = $('hCode'); $('lCode').classList.remove('err');
    if (!c) { h.className = 'hint'; h.textContent = 'Sans code-barres, l’article est reconnu par son nom.'; return true; }
    const cf = conflit([c], sauf); if (cf) { h.className = 'hint ko'; h.innerHTML = 'Ce code-barres existe déjà : « ' + esc(cf.o.nom) + ' »'; $('lCode').classList.add('err'); return false; }
    h.className = 'hint ok'; h.innerHTML = ic('check', 14, 'currentColor', 3) + ' Code libre : aucun autre article ne l’utilise'; return true; };
  $('fCode').addEventListener('input', vc); vc(); BROUILLON.vc = vc; dessCodes();
  $('fNom').addEventListener('blur', () => { const v = propre($('fNom').value); if (v !== $('fNom').value) $('fNom').value = v; });

}
function dessCodes() {
  const el = $('fCodes'); if (!el) return; const C = BROUILLON.codes;
  el.style.display = C.length ? '' : 'none';
  el.innerHTML = C.map((c, i) => `<div class="it" style="min-height:52px;padding:6px 8px 6px 14px">${ic('scan', 20, '#E8590C')}<span class="tx"><span class="n" style="font-weight:600;font-variant-numeric:tabular-nums">${esc(c)}</span></span><button type="button" class="mini" style="background:var(--rp);color:var(--r);width:40px;height:40px" data-act="delcode" data-i="${i}" aria-label="Retirer ce code">${ic('x', 20)}</button></div>`).join('');
}
function ajouterCode() {
  feuille(`<h3>Ajouter un code-barres</h3><label class="fld"><span class="in"><input id="nCode" inputmode="numeric" autocomplete="off" placeholder="Scanner ou saisir" autofocus><button type="button" class="mini b" style="width:40px;height:40px;border-radius:10px;margin-right:-6px" id="nScan" aria-label="Scanner">${ic('scan', 20)}</button></span></label><span class="hint" id="nH"></span><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
    const q = b.querySelector('#nCode'), h = b.querySelector('#nH'), sauf = BROUILLON.id ? trouverId(BROUILLON.id) : null;
    const ok = () => { const c = q.value.trim().replace(/\s/g, ''); if (!c) { q.focus(); return; } if (!/^[\w-]{1,40}$/.test(c)) { h.className = 'hint ko'; h.textContent = 'Code-barres invalide'; return; }
      const n = normCode(c), main = $('fCode').value.trim();
      if ((main && normCode(main) === n) || BROUILLON.codes.some(x => normCode(x) === n)) { h.className = 'hint ko'; h.textContent = 'Ce code est déjà sur ce produit'; return; }
      const cf = conflit([c], sauf); if (cf) { h.className = 'hint ko'; h.innerHTML = 'Ce code-barres existe déjà : « ' + esc(cf.o.nom) + ' »'; return; }
      BROUILLON.codes.push(c); fermer(); dessCodes(); toast('Code ajouté — pensez à enregistrer'); };
    b.querySelector('#nScan').onclick = async () => { const c = await scanner(); if (c) { q.value = c; ok(); } };
    b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); });
}
function lireForm() {
  const nom = propre($('fNom').value), code = $('fCode').value.trim().replace(/\s/g, ''), a = num($('fAch').value), v = num($('fVen').value);
  if (!nom) { toast('Le nom est obligatoire'); $('fNom').focus(); return null; }
  if (code && !/^[\w-]{1,40}$/.test(code)) { toast('Code-barres invalide'); $('fCode').focus(); return null; }
  if (!BROUILLON.vc()) { toast('Ce code-barres est déjà utilisé par un autre article'); $('fCode').focus(); return null; }
  if (code && BROUILLON.codes.some(x => normCode(x) === normCode(code))) BROUILLON.codes = BROUILLON.codes.filter(x => normCode(x) !== normCode(code));
  { const cf = conflit(BROUILLON.codes, BROUILLON.id ? trouverId(BROUILLON.id) : null); if (cf) { toast('Le code ' + cf.c + ' est déjà utilisé par « ' + cf.o.nom + ' »'); return null; } }
  if ($('fAch').value.trim() && !(isFinite(a) && a >= 0)) { toast('Prix d’achat invalide'); $('fAch').focus(); return null; }
  if ($('fVen').value.trim() && !(isFinite(v) && v >= 0)) { toast('Prix de vente invalide'); $('fVen').focus(); return null; }
  const ct = parseInt($('fCt').value, 10);
  return { nom, code, prix: isFinite(a) ? r3(a) : 0, pv: isFinite(v) ? r3(v) : 0, cat: $('fCat').value, un: $('fUn').value.trim(), carton: ct > 0 ? ct : 0, poids: $('fKg').checked };
}
function ecranFiche(m) {
  const p = trouverId(R.a);
  if (!p) { entete('Article', '', 'articles'); m.innerHTML = '<div class="empty">Article introuvable (peut-être modifié au magasin).</div><a class="btn w" href="#articles">Retour aux articles</a>'; return; }
  entete('Modifier l’article', p.nom, 'articles');
  m.innerHTML = form(p, false) + `<div class="row"><a class="btn grow" href="#articles">Annuler</a><button class="btn ok" style="flex:1.6" data-act="fsave">Enregistrer et envoyer</button></div>`;
  brancherForm(m);
}
function ecranAjout(m) {
  entete('Ajouter un produit', 'Nouveau dans le catalogue');
  const pre = {}; if (R.a.startsWith('code:')) pre.code = R.a.slice(5); if (R.a.startsWith('nom:')) pre.nom = R.a.slice(4);
  m.innerHTML = form(null, true, pre) + `<div class="row"><button class="btn grow" data-act="vider">Vider les champs</button><button class="btn ok" style="flex:1.3" data-act="asave">Ajouter</button></div>`;
  brancherForm(m);
}
function sauverArticle(nouveau) {
  const F = lireForm(); if (!F) return;
  const old = nouveau ? null : trouverId(BROUILLON.id); if (!nouveau && !old) { toast('Article introuvable'); return; }
  const base = old ? Object.assign({}, old) : { code: '', nom: '', prix: 0, codes: [] };
  const p = Object.assign(base, { nom: F.nom, code: F.code, prix: F.prix }); const garde = new Set(BROUILLON.codes); p.codes = BROUILLON.codes.slice();
  if (F.un) p.un = F.un; else delete p.un; if (F.carton) p.carton = F.carton; else delete p.carton;
  const photos = {}; if (BROUILLON.photo) { if (!p.pid) p.pid = nouvPid(); photos[p.pid] = BROUILLON.photo; }
  if (nouveau && !F.code && L.some(q => !q.code && q.nom === F.nom)) { toast('Un article sans code-barres porte déjà ce nom'); return; }
  if (!nouveau && !F.code && L.some(q => q !== old && !q.code && q.nom === F.nom)) { toast('Un autre article sans code-barres porte déjà ce nom'); return; }
  const e0 = old ? ex(old) : {}, e = Object.assign({ poids: false, codes: [] }, e0, { cat: F.cat || e0.cat || '', poids: F.poids, pv: F.pv }); e.codes = (Array.isArray(e0.codes) ? e0.codes : []).filter(c => garde.has(c)); if (!e.codes.length && !e0.codes) e.codes = [];
  const msg = { extra: { [cleA(p)]: e }, photos };
  if (old && (idA(old) !== idA(p) || cleA(old) !== cleA(p))) msg.remplace = [{ ancien: idA(old), ancienCle: cleA(old), p }]; else msg.liste = [p];
  if (old && JSON.stringify(old) === JSON.stringify(p) && JSON.stringify(e0) === JSON.stringify(e) && !BROUILLON.photo) { toast('Aucun changement'); return; }
  const det = old ? [{ av: old.nom !== p.nom ? old.nom : null, ap: F.pv ? f3(F.pv) + ' DT' : '' }] : [{ ap: F.pv ? f3(F.pv) + ' DT' : 'nouveau' }];
  if (!envoyer(msg, (nouveau ? 'Nouveau : ' : '') + p.nom, det)) return;
  garderArr(idA(p), old ? idA(old) : ''); BROUILLON = null;
  toast(nouveau ? '« ' + p.nom + ' » ajouté → envoyé au magasin' : 'Article enregistré → envoyé au magasin');
  if (nouveau) { aller('ajout'); rendre(); } else { history.replaceState(null, '', '#fiche/' + encodeURIComponent(idA(p))); route(); rendre(); }
}

/* --- Inventaire --- */
let ONGLET = 'cours';
const prixInv = p => Number(p && p.prix) || 0;
function ligneInvP(l) { return (l.code && parCode(l.code)) || L.find(p => !p.code && p.nom === l.nom) || L.find(p => p.nom === l.nom) || null; }
let CONTINU = false;
function ajouterInv(p, apres) {
  const l0 = INV.lignes.find(l => ligneInvP(l) === p);
  feuille(`<h3>${esc(p.nom)}</h3><p style="color:var(--s);font-size:14px">${l0 ? 'Déjà compté : <b>' + l0.quantite + '</b>. Quantité à ajouter :' : 'Quantité comptée :'}</p>
   <div class="row"><button class="btn" style="width:64px;height:64px" data-d="-1" aria-label="Moins">${ic('minus', 24)}</button><input class="qty" id="qq" inputmode="decimal" value="1" autofocus><button class="btn" style="width:64px;height:64px" data-d="1" aria-label="Plus">${ic('plus', 24)}</button></div>
   <div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
    const q = b.querySelector('#qq'); b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { const n = Math.max(0, (num(q.value) || 0) + Number(x.dataset.d)); q.value = String(n).replace('.', ','); });
    const ok = () => { const n = num(q.value); if (!(n > 0) || n > 1e6) { toast('Quantité invalide'); return; } const l = INV.lignes.find(l => ligneInvP(l) === p); if (l) l.quantite = r3(l.quantite + n); else INV.lignes.unshift({ code: p.code || '', nom: p.nom, quantite: r3(n) }); LS.set('inv', INV); fermer(); toast(p.nom + ' : ' + String(l ? l.quantite : n).replace('.', ',')); if (R.r === 'inventaire') rendre(true); if (apres) apres(); };
    b.querySelector('[data-x]').onclick = () => { CONTINU = false; fermer(); }; b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    ENCOURS = { ok: () => { const n = num(q.value); if (n > 0 && n <= 1e6) ok(); else fermer(); } }; });
}
async function boucleCamera() {
  const c = await scanner(); if (!c || R.r !== 'inventaire') { CONTINU = false; return; }
  const p = parCode(c);
  if (!p) { CONTINU = false; confirmer('Code-barres inconnu', `Aucun article n’a le code <b>${esc(c)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(c))); return; }
  ajouterInv(p, () => { if (CONTINU && R.r === 'inventaire') setTimeout(boucleCamera, 350); });
}
function scanDouchette(code) {
  if (R.r === 'saisie') { const p = parCode(code); if (p) choisirSaisie(p); else inconnu(code); return; }
  if (ENCOURS) ENCOURS.ok();                 // valide l'article précédent avec la quantité tapée
  const p = parCode(code);
  if (!p) { setTimeout(() => confirmer('Code-barres inconnu', `Aucun article n’a le code <b>${esc(code)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(code))), 60); return; }
  setTimeout(() => ajouterInv(p), 60);
}
/* douchette (lecteur Bluetooth / USB) : les chiffres arrivent très vite puis « Entrée » */
const KB = { b: '', t: 0, t0: 0 };
document.addEventListener('keydown', e => {
  if ((R.r !== 'inventaire' && R.r !== 'saisie') || !CFG) return;
  const now = performance.now();
  if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey) { if (now - KB.t > 80) { KB.b = ''; KB.t0 = now; } KB.b += e.key; KB.t = now; return; }
  if (e.key === 'Enter' || e.key === 'Tab') {
    const code = KB.b.trim(), vite = code.length >= 6 && now - KB.t < 150 && (KB.t - KB.t0) / Math.max(1, code.length - 1) < 45; KB.b = '';
    if (!vite || !/^[\w-]+$/.test(code)) return;
    e.preventDefault(); e.stopPropagation();
    const a = document.activeElement; if (a && a.tagName === 'INPUT' && a.value.endsWith(code)) { a.value = a.value.slice(0, -code.length); a.dispatchEvent(new Event('input')); }
    scanDouchette(code);
  }
}, true);
function ecranInventaire(m) {
  entete('Inventaire', 'Comptage du ' + new Date(INV.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }));
  const tabs = `<div class="seg"><button data-act="onglet" data-o="cours" class="${ONGLET === 'cours' ? 'on' : ''}">Comptage en cours</button><button data-act="onglet" data-o="anciens" class="${ONGLET === 'anciens' ? 'on' : ''}">Anciens inventaires</button></div>`;
  ONGLET = 'cours';
  if (ONGLET === 'anciens') { m.innerHTML = tabs + `<div class="list">${INVH.length ? INVH.slice().reverse().map((h, i) => `<button class="it" data-act="invh" data-i="${INVH.length - 1 - i}"><span class="tx"><span class="n">${new Date(h.d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><span class="d">${h.lignes.length} ligne(s) · ${f3(h.valeur)} DT · envoyé au magasin</span></span>${ic('print', 20, '#E8590C')}</button>`).join('') : '<div class="empty">Aucun inventaire terminé pour l’instant.</div>'}</div>`; return; }
  let val = 0; const rows = INV.lignes.map((l, i) => { const p = ligneInvP(l), px = prixInv(p), t = px * l.quantite; val += t;
    return `<tr data-act="iligne" data-i="${i}"><td><b>${esc(p ? p.nom : l.nom)}</b></td><td class="c">${String(l.quantite).replace('.', ',')}</td><td class="r">${f3(px)}</td><td class="r"><b>${f3(t)}</b></td></tr>`; });
  m.innerHTML = `<a class="btn pri w" style="height:54px" href="#saisie">${ic('scan', 22, '#fff')}Exécuter l’inventaire (saisie)</a>
  <div class="kpis"><div class="kpi noir"><small>Valeur totale</small><b>${f3(val)}</b></div></div>
  ${rows.length ? `<div class="card" style="overflow:hidden"><table class="tbl"><colgroup><col><col style="width:13%"><col style="width:19%"><col style="width:22%"></colgroup><thead><tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead><tbody>${rows.join('')}</tbody><tfoot><tr><td colspan="3">TOTAL</td><td class="r">${f3(val)}</td></tr></tfoot></table></div>
  <div class="empty" style="padding:4px 8px;font-size:13px">Un article modifié (nom, prix) se met à jour ici aussitôt.</div>
  <div class="row"><button class="btn grow" data-act="invpdf">${ic('print', 20)}PDF à imprimer</button><button class="btn ok" style="flex:1.2" data-act="invfin">${ic('send', 20, '#fff')}Envoyer au PC</button></div>` : '<div class="card empty">Tapez le nom d’un article ou scannez son code-barres pour commencer à compter.</div>'}
  <div class="row"><button class="btn grow" data-act="invrecv">${ic('sync', 20)}Recevoir l’inventaire du PC</button></div>${rows.length ? '<button class="more" style="color:var(--r)" data-act="invvide">Vider le comptage</button>' : ''}
  <div class="empty" style="padding:0 8px;font-size:12.5px">Rien ne part ni n’arrive tout seul : l’inventaire est échangé avec le PC seulement quand vous touchez ces boutons.</div>`;
}
function lignesPdf(lignes) { return lignes.map(l => { const p = ligneInvP(l), px = prixInv(p); return { nom: p ? p.nom : l.nom, q: l.quantite, px, t: px * l.quantite }; }); }
async function pdfInventaire(lignes, d) {
  if (!window.PDFLib) { toast('Module PDF absent'); return; }
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib, doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const ok = s => Array.from(String(s)).map(c => { try { F.encodeText(c); return c; } catch (e) { const n = c.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { F.encodeText(n); return n; } catch (x) { return '?'; } } }).join('');
  const W = 595.28, H = 841.89, M = 36, cw = W - 2 * M, col = [0.07, 0.49, 0.12, 0.15, 0.17].map(x => x * cw), xs = col.reduce((a, w, i) => (a.push((a[i - 1] || M) + (i ? col[i - 1] : 0)), a), []);
  const R = lignesPdf(lignes), tot = R.reduce((s, r) => s + r.t, 0); let pg, y, n = 0;
  const fit = (t, f, sz, w) => { t = ok(t); if (f.widthOfTextAtSize(t, sz) <= w) return t; while (t.length > 1 && f.widthOfTextAtSize(t + '…', sz) > w) t = t.slice(0, -1); return t + '…'; };
  const cell = (t, i, f, sz, al) => { const w = col[i] - 8, s = fit(t, f, sz, w), tw = f.widthOfTextAtSize(s, sz), x = al === 'c' ? xs[i] + (col[i] - tw) / 2 : al === 'r' ? xs[i] + col[i] - 4 - tw : xs[i] + 4; pg.drawText(s, { x, y, size: sz, font: f, color: rgb(0.13, 0.21, 0.29) }); };
  const page = () => { pg = doc.addPage([W, H]); y = H - M; n++;
    if (n === 1) { pg.drawText('SUPERETTE EL HANA', { x: M, y: y - 14, size: 16, font: FB, color: rgb(0.06, 0.16, 0.27) }); pg.drawText(ok('Inventaire du ' + new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })), { x: M, y: y - 32, size: 11, font: F, color: rgb(0.37, 0.44, 0.51) }); y -= 52; }
    pg.drawRectangle({ x: M, y: y - 20, width: cw, height: 22, color: rgb(0.06, 0.16, 0.27) });
    ['N°', 'Article', 'Quantité', 'Prix', 'Total'].forEach((t, i) => { const s = ok(t), tw = FB.widthOfTextAtSize(s, 10); pg.drawText(s, { x: xs[i] + (col[i] - tw) / 2, y: y - 13, size: 10, font: FB, color: rgb(1, 1, 1) }); }); y -= 22; };
  page();
  R.forEach((r, i) => { if (y < M + 40) page(); y -= 17; if (i % 2) pg.drawRectangle({ x: M, y: y - 5, width: cw, height: 17, color: rgb(0.95, 0.96, 0.97) });
    cell(String(i + 1), 0, F, 9.5, 'c'); cell(r.nom, 1, F, 9.5); cell(String(r.q).replace('.', ','), 2, F, 9.5, 'c'); cell(f3(r.px), 3, F, 9.5, 'r'); cell(f3(r.t), 4, F, 9.5, 'r'); });
  if (y < M + 40) page(); y -= 26; pg.drawLine({ start: { x: M, y: y + 16 }, end: { x: M + cw, y: y + 16 }, thickness: 1, color: rgb(0.06, 0.16, 0.27) });
  cell('TOTAL', 1, FB, 11); cell(f3(tot) + ' DT', 4, FB, 11, 'r');
  const pages = doc.getPages(); pages.forEach((p, i) => p.drawText(ok('Page ' + (i + 1) + ' / ' + pages.length), { x: W - M - 60, y: 18, size: 8, font: F, color: rgb(0.5, 0.55, 0.6) }));
  const bytes = await doc.save();
  await partagerPdf('Inventaire_' + new Date(d).toISOString().slice(0, 10) + '.pdf', bytes);
}
let ATT_INV = null;
function recevoirInvPC() {
  if (!CFG) return;
  const id = nouvId(); if (!envoyer({ id, demande: 'inventaire' }, 'Demande de l’inventaire du PC', [])) return;
  ATT_INV = { id, t: Date.now() }; let fini = false;
  feuille(`<h3>Inventaire du PC magasin</h3><p>Demande envoyée. En attente de la réponse du PC magasin… <b id="attS">0 s</b></p><div class="info">${ic('clock', 18)}<span>Le PC magasin doit être allumé avec l’application ouverte. La réponse arrive en général en moins d’une minute.</span></div><button class="btn w" data-x>Annuler</button>`, b => { b.querySelector('[data-x]').onclick = () => { fini = true; ATT_INV = null; fermer(); }; });
  const t0 = Date.now(), tour = async () => { if (fini || !ATT_INV) return; const s = $('attS'); if (s) s.textContent = Math.round((Date.now() - t0) / 1000) + ' s';
    await synchro(true); const I = CAT && CAT.inventaire;
    if (I && I.pour === ATT_INV.id) { fini = true; ATT_INV = null; fermer(); setTimeout(() => proposerInvPC(I), 120); return; }
    if (Date.now() - t0 > 4 * 60e3) { fini = true; ATT_INV = null; fermer(); toast('Pas de réponse du PC magasin : vérifiez qu’il est allumé'); return; }
    setTimeout(tour, 8000); };
  setTimeout(tour, 3000);
}
function proposerInvPC(I) {
  const L = (I.lignes || []).filter(l => l && l.quantite > 0);
  if (!L.length) { confirmer('Inventaire du PC vide', 'L’inventaire du PC magasin ne contient aucune ligne.', 'OK', () => {}); return; }
  feuille(`<h3>Inventaire du PC magasin</h3><p><b>${L.length}</b> ligne(s) reçue(s). Que voulez-vous faire ?</p>
   <button class="btn pri w" data-r>Remplacer mon comptage</button>${INV.lignes.length ? '<button class="btn w" data-a>Ajouter à mon comptage</button>' : ''}<button class="btn w" data-x>Annuler</button>`, b => {
    const pose = rempl => { if (rempl) INV = { d: Date.now(), lignes: [] }; for (const l of L) { const p = ligneInvP(l), cd = p ? (p.code || '') : (l.code || ''), nom = p ? p.nom : l.nom; const e = INV.lignes.find(z => p ? ligneInvP(z) === p : (!z.code && z.nom === nom)); if (e) e.quantite = r3(e.quantite + Number(l.quantite)); else INV.lignes.push({ code: cd, nom, quantite: r3(Number(l.quantite)) }); } LS.set('inv', INV); fermer(); toast(L.length + ' ligne(s) reçue(s) du PC'); ONGLET = 'cours'; if (R.r === 'inventaire') rendre(); else aller('inventaire'); };
    b.querySelector('[data-r]').onclick = () => pose(true); const a = b.querySelector('[data-a]'); if (a) a.onclick = () => pose(false); b.querySelector('[data-x]').onclick = () => fermer(); });
}
function finirInventaire() {
  const n = INV.lignes.length; if (!n) return;
  confirmer('Envoyer l’inventaire au PC ?', `Les <b>${n}</b> ligne(s) comptées partent au PC magasin. Le PC vous demandera de les <b>ajouter</b> à son inventaire (rien n’est ajouté sans votre accord). Le comptage est ensuite rangé dans « Anciens inventaires ».`, 'Envoyer au PC', () => {
    const val = INV.lignes.reduce((s, l) => s + prixInv(ligneInvP(l)) * l.quantite, 0);
    if (!envoyer({ inventaire: { d: INV.d, lignes: INV.lignes.map(l => ({ code: l.code, nom: l.nom, quantite: l.quantite })) } }, 'Inventaire · ' + n + ' ligne(s)', [{ ap: f3(val) + ' DT' }])) return;
    INVH.push({ d: INV.d, fin: Date.now(), lignes: INV.lignes, valeur: val }); INVH = INVH.slice(-30); LS.set('invh', INVH); INV = { d: Date.now(), lignes: [] }; LS.set('inv', INV);
    toast('Inventaire envoyé au PC magasin'); rendre(); });
}

/* --- Synchronisation --- */
function ecranSynchro(m) {
  entete('Synchro', 'Liaison avec le PC magasin', 'accueil');
  const nbPh = Object.keys(ST.photosH || {}).length, ch = derniers(30);
  m.innerHTML = `<section class="card" style="padding:14px"><div class="row"><span class="mini v" style="width:44px;height:44px">${ic('sync', 24)}</span><div class="grow"><div style="font-weight:800;font-size:17px">Synchronisation</div><div style="font-size:13px;font-weight:700;color:${ST.err ? 'var(--r)' : 'var(--vf)'}">${ST.err ? esc(ST.err) : CAT ? 'À jour · ' + esc(depuis(ST.ok)) : 'En attente du catalogue'}</div></div></div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px"><div class="kpi w"><small>ARTICLES</small><b>${L.length.toLocaleString('fr-FR')}</b></div><div class="kpi w"><small>PHOTOS</small><b>${nbPh}/32 paquets</b></div><div class="kpi w"><small>EN ATTENTE</small><b>${OUT.length}</b></div></div>
   <button class="btn pri w" style="margin-top:12px" data-act="syncnow">Synchroniser maintenant</button></section>
  <div class="lbl">Changements d’aujourd’hui</div><div class="list">${ch.length ? ch.map(ligneChangement).join('') : '<div class="empty">Aucun changement aujourd’hui. L’historique s’efface chaque nuit à minuit.</div>'}</div>
  <div class="list"><div class="it"><span class="mini v">${ic('user', 20)}</span><span class="tx"><span class="n">Relais Google</span><span class="d" style="word-break:break-all">${esc((CFG.u || '').replace(/^https:\/\/script\.google\.com\/macros\/s\//, '…/').slice(0, 40))}…</span></span></div>
   <button class="it" data-act="relier"><span class="mini o">${ic('qr', 20)}</span><span class="tx"><span class="n">Relier de nouveau</span><span class="d">Scanner un nouveau QR code du PC magasin</span></span></button>
   <button class="it" data-act="theme"><span class="mini v">${ic('moon', 20)}</span><span class="tx"><span class="n">Affichage : ${{ auto: 'automatique (comme le téléphone)', light: 'mode clair', dark: 'mode sombre' }[THEME]}</span><span class="d">Mode clair ou mode sombre</span></span>${ic('chev', 20)}</button>
   <button class="it" data-act="majchk"><span class="mini v">${ic('check', 20)}</span><span class="tx"><span class="n">Version ${VERSION}</span><span class="d">Rechercher une mise à jour</span></span></button></div>`;
}

/* --- Mises à jour de l'application (fichier APK publié sur GitHub) --- */
const plusRecent = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function verifierMaj(main) {
  try { const r = await fetch('https://api.github.com/repos/' + DEPOT + '/releases?per_page=30', { headers: { Accept: 'application/vnd.github+json' } }); const js = await r.json();
    const rel = (Array.isArray(js) ? js : []).map(x => ({ x, v: ((x.tag_name || '').match(/^android-v(\d+\.\d+\.\d+)$/) || [])[1] })).filter(o => o.v && !o.x.draft).sort((a, b) => plusRecent(a.v, b.v) ? -1 : 1)[0];
    const apk = rel && (rel.x.assets || []).find(a => /\.apk$/i.test(a.name));
    if (rel && apk && plusRecent(rel.v, VERSION)) { const b = $('maj'); b.innerHTML = `${ic('check', 18)}<span>Nouvelle version ${esc(rel.v)} disponible</span><button type="button">Installer</button>`; b.hidden = false; b.querySelector('button').onclick = () => { window.open(apk.browser_download_url, '_system'); toast('Ouvrez le fichier téléchargé pour installer la mise à jour'); }; return true; }
    if (main) toast('Vous avez la dernière version (' + VERSION + ')');
  } catch (e) { if (main) toast('Vérification impossible (internet ?)'); } return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return; const a = t.dataset.act;
  if (a === 'cible') { Q.cible = t.dataset.c; return; }
  e.preventDefault();
  const I = INV.lignes[+t.dataset.i];
  ({
    pair: async () => { const v = await scanner(true); if (v) relier(v); },
    relier: async () => { const v = await scanner(true); if (v) relier(v); },
    catpick: () => { const cs = categories(); choisir('Catégorie', [{ v: '', l: 'Toutes les catégories', n: L.length, on: !Q.cat }].concat(cs.map(c => ({ v: c, l: c, n: L.filter(p => cat(p) === c).length, on: c === Q.cat }))), v => { Q.cat = v; Q.n = 60; rendre(); $('main').scrollTop = 0; }); },
    fcat: () => { const cur = $('fCat').value, cs = categories(); choisir('Catégorie', cs.map(c => ({ v: c, l: c, on: c === cur })).concat([{ v: '__n', l: '+ Nouvelle catégorie…' }]), v => {
      const pose = x => { $('fCat').value = x; $('fCatB').querySelector('span').textContent = x || 'Choisir une catégorie'; };
      if (v !== '__n') { pose(v); return; }
      feuille(`<h3>Nouvelle catégorie</h3><label class="fld"><span class="in"><input id="nc" autocomplete="off" autofocus placeholder="Ex. : Épices"></span></label><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
        b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { const x = String($('nc').value || '').trim().replace(/\s+/g, ' '); if (!x) return; pose(x); fermer(); }; }); }); },
    iligne: () => { if (!I) return; const p = ligneInvP(I); feuille(`<h3>${esc(p ? p.nom : I.nom)}</h3><p style="color:var(--s)">Prix d’achat : <b>${f3(prixInv(p))}</b></p><div style="font-size:12.5px;font-weight:700;color:var(--s);margin-bottom:-6px">Quantité</div><input class="qty" id="qe" inputmode="decimal" value="${String(I.quantite).replace('.', ',')}">
      <div class="row"><button class="btn dan" style="flex:1" data-s>${ic('del', 20)}Supprimer</button><button class="btn ok" style="flex:1.4" data-y>${ic('check', 20, '#fff')}Valider</button></div><button class="btn w" data-x>Fermer</button>`, b => {
      const q = b.querySelector('#qe'); setTimeout(() => { q.focus(); q.select(); }, 80);
      const ok = () => { const n = num(q.value); if (!(n >= 0) || n > 1e6) { toast('Quantité invalide'); return; } if (n === 0) INV.lignes.splice(+t.dataset.i, 1); else I.quantite = r3(n); LS.set('inv', INV); fermer(); rendre(true); toast('Quantité enregistrée'); };
      b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); b.querySelector('[data-x]').onclick = () => fermer();
      b.querySelector('[data-s]').onclick = () => { b.innerHTML = `<h3>Supprimer « ${esc(p ? p.nom : I.nom)} » ?</h3><p>La ligne sera retirée de l’inventaire.</p><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn dan grow" data-y>Supprimer</button></div>`;
        b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { INV.lignes.splice(+t.dataset.i, 1); LS.set('inv', INV); fermer(); rendre(true); toast('Ligne supprimée'); }; }; }); },
    idel: () => { if (!I) return; confirmer('Annuler cette ligne ?', esc(I.nom) + ' — ' + String(I.quantite).replace('.', ',') + ' compté(s)', 'Annuler la ligne', () => { INV.lignes.splice(+t.dataset.i, 1); LS.set('inv', INV); rendre(true); }, true); },
    plus: () => { Q.n += 100; rendre(true); },
    rec: () => { const q = $('q'); q.value = t.dataset.q; Q.q = q.value; resultats(); },
    scanfiche: () => scanPour(Q.cible === 'prix' && R.r === 'recherche' ? 'prix' : Q.cible === 'inventaire' && R.r === 'recherche' ? 'inv' : 'fiche'),
    scanprix: () => scanPour('prix'),
    scaninv: () => { CONTINU = true; boucleCamera(); },
    scansai: async () => { const c = await scanner(); if (!c) return; const p = parCode(c); if (p) choisirSaisie(p); else inconnu(c); },
    saisel: () => { const p = trouverId(t.dataset.id); if (p) choisirSaisie(p); },
    saival: validerSaisie,
    invadd: () => { const p = trouverId(t.dataset.id); if (!p) return; const q = $('invQ'); if (q) { q.value = ''; const ac = $('invAc'); if (ac) { ac.hidden = true; ac.innerHTML = ''; } } ajouterInv(p); },
    ptype: () => { PRIX.type = t.dataset.t; rendre(); },
    farr: () => choisir('Arrondi du prix de vente', Object.keys(ARR_T).map(Number).map(v => ({ v, l: ARR_T[v] === 'Aucun' ? 'Aucun arrondi' : 'Au ' + ARR_T[v] + ' supérieur', on: v === ARR })), v => { ARR = v; if (BROUILLON) { BROUILLON.arr = v; if (BROUILLON.id) garderArr(BROUILLON.id); } const b = $('farr'); if (b) b.querySelector('span').textContent = ARR_T[v]; const mg = $('fMg'); if (mg && mg.value.trim() && BROUILLON && BROUILLON.marge) BROUILLON.marge(); else { const fv = $('fVen'), n = num(fv.value); if (n > 0) { fv.value = f3(versHaut(n, ARR)); fv.dispatchEvent(new Event('input')); } } }),
    pmq: () => { const pm = $('pm'); if (!pm || !PRIX.marge) return; pm.value = t.dataset.m; PRIX.marge(Number(t.dataset.m)); },
    parr: () => choisir('Arrondi du prix', Object.keys(ARR_T).map(Number).map(v => ({ v, l: ARR_T[v] === 'Aucun' ? 'Aucun arrondi' : 'Au ' + ARR_T[v] + ' supérieur', on: v === ARR })), v => { ARR = v; LS.set('arr', v); const b = $('parr'); if (b) b.querySelector('span').textContent = ARR_T[v]; const pm = $('pm'), m = pm ? num(pm.value) : NaN; if (isFinite(m) && PRIX.marge) PRIX.marge(m); else if (PRIX.arrondir) PRIX.arrondir(); }),
    psave: sauverPrix,
    scancode: async () => { const c = await scanner(); if (c) { $('fCode').value = c; $('fCode').dispatchEvent(new Event('input')); } },
    photo: async () => { const d = await photo(); if (d) { BROUILLON.photo = d; $('ph').innerHTML = `<img alt="" src="${d}">`; } },
    vider: () => { BROUILLON = null; aller('ajout'); rendre(); toast('Champs vidés'); },
    addcode: ajouterCode,
    delcode: () => { const c = BROUILLON.codes[+t.dataset.i]; if (c == null) return; confirmer('Retirer ce code-barres ?', esc(c), 'Retirer', () => { BROUILLON.codes.splice(+t.dataset.i, 1); dessCodes(); toast('Code retiré — pensez à enregistrer'); }, true); },
    asave: () => sauverArticle(true), fsave: () => sauverArticle(false),
    onglet: () => { ONGLET = t.dataset.o; rendre(); },
    iq: () => { if (!I) return; const n = r3(I.quantite + Number(t.dataset.d)); if (n <= 0) { confirmer('Retirer la ligne ?', esc(I.nom), 'Retirer', () => { INV.lignes.splice(+t.dataset.i, 1); LS.set('inv', INV); rendre(true); }, true); return; } I.quantite = n; LS.set('inv', INV); rendre(true); },
    iqe: () => { if (!I) return; feuille(`<h3>${esc(I.nom)}</h3><input class="qty" id="qe" inputmode="decimal" value="${String(I.quantite).replace('.', ',')}" autofocus><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Valider</button></div>`, b => { b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { const n = num($('qe').value); if (!(n >= 0) || n > 1e6) { toast('Quantité invalide'); return; } if (n === 0) INV.lignes.splice(+t.dataset.i, 1); else I.quantite = r3(n); LS.set('inv', INV); fermer(); rendre(true); }; }); },
    invpdf: () => pdfInventaire(INV.lignes, INV.d).catch(err => toast('PDF impossible : ' + err.message)),
    invh: () => { const h = INVH[+t.dataset.i]; if (h) pdfInventaire(h.lignes, h.d).catch(err => toast('PDF impossible : ' + err.message)); },
    invfin: finirInventaire,
    invrecv: () => { if (INV.lignes.length) confirmer('Recevoir l’inventaire du PC ?', 'Le PC magasin va envoyer son inventaire. Vous choisirez ensuite de remplacer ou de compléter votre comptage.', 'Demander au PC', recevoirInvPC); else recevoirInvPC(); },
    invvide: () => confirmer('Vider le comptage ?', 'Les quantités comptées sur ce téléphone seront effacées (rien n’est envoyé au magasin).', 'Vider', () => { INV = { d: Date.now(), lignes: [] }; LS.set('inv', INV); rendre(); }, true),
    syncnow: async () => { toast('Synchronisation…'); await synchro(true); toast(ST.err ? 'Échec : ' + ST.err : 'À jour'); },
    theme: () => choisir('Affichage', [{ v: 'light', l: 'Mode clair', on: THEME === 'light' }, { v: 'dark', l: 'Mode sombre', on: THEME === 'dark' }, { v: 'auto', l: 'Automatique (comme le téléphone)', on: THEME === 'auto' }], v => { THEME = v; LS.set('theme', v); appliquerTheme(); rendre(true); toast(v === 'dark' ? 'Mode sombre activé' : v === 'light' ? 'Mode clair activé' : 'Affichage automatique'); }),
    sombre: () => { THEME = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; LS.set('theme', THEME); appliquerTheme(); rendre(true); },
    majchk: () => verifierMaj(true)
  }[a] || (() => {}))();
});
document.addEventListener('click', e => { const a = e.target.closest('a[href="#recherche"]'); if (a && !a.dataset.act) Q.cible = R.r === 'prix' ? 'prix' : R.r === 'inventaire' ? 'inventaire' : 'fiche'; }, true);

/* ---------- démarrage ---------- */
let THEME = LS.get('theme', 'auto');
const mqS = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function appliquerTheme() { const d = THEME === 'dark' || (THEME === 'auto' && mqS && mqS.matches); document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
  const c = d ? '#141312' : '#2B2B2B'; const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', c);
  if (natif) { plug('StatusBar', 'setBackgroundColor', { color: c }).catch(() => {}); plug('StatusBar', 'setStyle', { style: 'DARK' }).catch(() => {}); } }
if (mqS && mqS.addEventListener) mqS.addEventListener('change', () => { if (THEME === 'auto') appliquerTheme(); });
appliquerTheme();
purgerHier(); route(); recalculer(); rendre(); planifier();
(function aMinuit() { setTimeout(() => { purgerHier(); rendre(true); aMinuit(); }, Math.max(1000, minuit() + 864e5 - Date.now() + 2000)); })();
if (CFG) synchro();
setTimeout(() => { const t = LS.get('majT', 0); if (Date.now() - t > 6 * 3600e3) { LS.set('majT', Date.now()); verifierMaj(false); } }, 4000);
window.__eh = { get L() { return L; }, get X() { return X; }, get OUT() { return OUT; }, get SENT() { return SENT; }, get INV() { return INV; }, synchro, chercher, relier, recalculer };
