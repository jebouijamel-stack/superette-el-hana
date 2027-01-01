/* Superette El Hana — application Android (prix, articles, inventaire)
   Les données viennent du PC magasin (catalogue déposé dans Google Drive) ;
   chaque changement fait ici part au magasin sous forme de petit message, comme le PC maison. */
'use strict';
const VERSION = '1.8.1';
const DEPOT = 'jebouijamel-stack/superette-el-hana';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f3 = n => (Math.round((Number(n) || 0) * 1000) / 1000).toFixed(3).replace('.', ',');
const num = s => { const v = parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const r3 = n => Math.round(n * 1000) / 1000;
const LS = { get(k, d) { try { const v = localStorage.getItem('eh_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('eh_' + k, JSON.stringify(v)); return true; } catch (e) { toast('Mémoire du téléphone pleine'); return false; } } };
const ICO = {"moon":"<path d=\"M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z\"/>","sun":"<path d=\"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41L5.99 4.58zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41l-1.06-1.06zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06z\"/>","scan":"<path d=\"M3 9V5a2 2 0 0 1 2-2h4v2H5v4H3zm12-6h4a2 2 0 0 1 2 2v4h-2V5h-4V3zM3 15h2v4h4v2H5a2 2 0 0 1-2-2v-4zm16 0h2v4a2 2 0 0 1-2 2h-4v-2h4v-4zM7 8h1.6v8H7zm2.6 0h1v8h-1zm2 0h2v8h-2zm3 0h1v8h-1zm2 0h.8v8h-.8z\"/>","box":"<path d=\"M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-1 18H5V9h14v11zm1-13H4V4h16v3zM9 12h6v2H9z\"/>","tag":"<path d=\"M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM13 20.01L4 11V4h7v-.01l9 9-7 7.02zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z\"/>","home":"<path d=\"M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z\"/>","addp":"<path d=\"M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8-2h2v-4h4v-2h-4V7h-2v4H7v2h4z\"/>","hist":"<path d=\"M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z\"/>","set":"<path d=\"M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z\"/>","plus":"<path d=\"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z\"/>","minus":"<path d=\"M19 13H5v-2h14v2z\"/>","chev":"<path d=\"M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z\"/>","search":"<path d=\"M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z\"/>","sync":"<path d=\"M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z\"/>","check":"<path d=\"M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z\"/>","clock":"<path d=\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z\"/>","cam":"<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z\"/>","print":"<path d=\"M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z\"/>","send":"<path d=\"M2.01 21 23 12 2.01 3 2 10l15 2-15 2z\"/>","user":"<path d=\"M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\"/>","qr":"<path d=\"M3 11h8V3H3v8zm2-6h4v4H5V5zm8-2v8h8V3h-8zm6 6h-4V5h4v4zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm13 4h2v2h-2zm-5-6h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm2 2h2v2h-2zm2-2h2v2h-2zm0-4h2v2h-2zm2 2h2v2h-2z\"/>","x":"<path d=\"M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z\"/>","edit":"<path d=\"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z\"/>","down":"<path d=\"M7 10l5 5 5-5z\"/>","del":"<path d=\"M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z\"/>","grid":"<path d=\"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z\"/>","list":"<path d=\"M4 5h3v3H4zM9 5.5h11v2H9zM4 10.5h3v3H4zM9 11h11v2H9zM4 16h3v3H4zM9 16.5h11v2H9z\"/>"};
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
/* 1.6.0 : changements des AUTRES appareils Android, lus au relais même quand le PC est éteint.
   Le PC reste la référence : dès qu'il a traité un changement, c'est son catalogue qui compte. */
let DEV = LS.get('dev', ''); if (!DEV) { DEV = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); LS.set('dev', DEV); }
let DIST = LS.get('dist', []);           // messages reçus des autres appareils (sans les photos)
let MES = LS.get('mes', []);             // identifiants de mes propres messages (pour ne pas me les renvoyer)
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
  for (const d of m.suppr || []) if (d && d.id) Lr = Lr.filter(x => !(x && (idA(x) === d.id || (d.pid && x.pid === d.pid)))); /* 1.6.1 : suppression demandée */
  return [Lr, Xr];
}
function recalculer() {
  const ap = new Set((CAT && CAT.applique) || []);
  let Lr = ((CAT && CAT.liste) || []).slice(), Xr = Object.assign({}, (CAT && CAT.extra) || {});
  /* ne pas écraser : tous les changements en route (les miens et ceux de l'autre appareil) sont appliqués dans l'ordre où ils ont été faits — le plus récent gagne, article par article */
  const mesId = new Set(SENT.map(m => m.id).concat(OUT.map(m => m.id), MES));
  const enRoute = DIST.filter(m => !ap.has(m.id) && !mesId.has(m.id)).concat(SENT.filter(m => !ap.has(m.id)), OUT).map((m, i) => [m, i]).sort((a, b) => ((+a[0].t || 0) - (+b[0].t || 0)) || (a[1] - b[1])).map(x => x[0]);
  for (const m of enRoute) [Lr, Xr] = appliquer(Lr, Xr, m);
  const SA = new Set((CAT && CAT.supprAttente) || []); /* 1.6.1 : suppressions en attente de confirmation sur le PC : l'article reste caché */
  L = Lr.filter(p => p && typeof p.nom === 'string' && !SA.has(idA(p))); X = Xr;
  IDX = L.map(p => ({ p, n: norm(p.nom), c: [p.code, ...(p.codes || []), ...((X[cleA(p)] || {}).codes || [])].filter(Boolean).map(normCode) }));
}
const ex = p => X[cleA(p)] || {};
const pv = p => Number(ex(p).pv) || 0;
const cat = p => ex(p).cat || '';
function codesOf(p) { return [...new Set([p.code, ...(p.codes || []), ...(ex(p).codes || [])].filter(Boolean))]; }
function parCode(c) { const n = normCode(c); if (!n) return null; const o = IDX.find(o => o.c.includes(n)); return o ? o.p : null; }
function conflit(codes, sauf) { for (const c of codes) { const n = normCode(c); if (!n) continue; const o = IDX.find(o => o.p !== sauf && (!sauf || idA(o.p) !== idA(sauf)) && o.c.includes(n)); if (o) return { c, o: o.p }; } return null; }
function categories() { const s = new Map(); for (const p of L) { const c = cat(p); if (c) s.set(c, (s.get(c) || 0) + 1); } return [...s.keys()].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })); }
function chercher(q, filtreCat, max) {
  const T = toks(q), n0 = normCode(q); let r = IDX;
  if (filtreCat) r = r.filter(o => cat(o.p) === filtreCat);
  /* 1.3.2 : recherche en arabe / tounsi (dictionnaire arabe.js) */
  const AR = window.elhanaAr && window.elhanaAr.arabe(q);
  if (AR) r = r.filter(o => window.elhanaAr.ok(o.n, q));
  else if (T.length) r = r.filter(o => T.every(t => o.n.includes(t)) || (n0.length >= 4 && o.c.some(c => c.includes(n0))));
  const sc = o => { if (AR) return window.elhanaAr.rang(o.n, q); if (!T.length) return 0; let s = 0; if (o.n.startsWith(T[0])) s -= 3; for (const t of T) if (new RegExp('(^|[^a-z0-9])' + t.replace(/[^a-z0-9]/g, '')).test(o.n)) s -= 1; return s; };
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
/* 1.3.9 : boutons du widget « Raccourcis » (elhana://verif, saisie, ajout, sync) — 1.7.0 : widget « Feuille de caisse » (caisse, caisseesp, caisseach, caisseun, caissedeux) */
function depuisWidget(url) {
  const e = (/^elhana:\/\/([a-z]+)/.exec(url || '') || [])[1]; if (!e) return;
  if (e === 'verif' || e === 'saisie' || e === 'ajout') aller(e); /* 1.4.0 : Vérif. prix ouvre l'écran sans lancer la caméra */
  else if (/^caisse(esp|ach|un|deux)?$/.test(e)) { if (KXE.br && KXE.br.sale) aller('caisse'); else { KXE.vu = kxIso(new Date()); kxVa(kxVeille(KXE.vu)); }
    const c = { caisseesp: 'kxe', caisseach: 'kxa', caisseun: 'kxa0', caissedeux: 'kxa1' }[e]; if (c) setTimeout(() => { const x = $(c); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } }, 250); }
  else if (e === 'bon') aller('bon');
  else if (e === 'bonenvoi') bnImport().then(() => { aller('bon'); setTimeout(() => { if ($('sheet').hidden) bnEnvoyer(BN.l); }, 250); });
  else if (e === 'sync') { aller('synchro'); toast('Synchronisation…'); synchro(true).then(() => toast(ST.err ? 'Échec : ' + ST.err : 'À jour')); }
}
if (natif && CAP.Plugins && CAP.Plugins.App && CAP.Plugins.App.addListener) {
  CAP.Plugins.App.addListener('appUrlOpen', ev => depuisWidget(ev && ev.url));
  setTimeout(() => { try { CAP.Plugins.App.getLaunchUrl().then(r => depuisWidget(r && r.url)).catch(() => {}); } catch (e) {} }, 700);
}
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
    while (OUT.length) { const m = OUT[0]; await relais(null, { a: 'msg', msg: m }); OUT.shift(); const s = Object.assign({}, m); delete s.photos; s.envoye = Date.now(); SENT.push(s); LS.set('out', OUT); { const ap0 = new Set((CAT && CAT.applique) || []); LS.set('sent', SENT.filter((x, i, a) => !ap0.has(x.id) || i >= a.length - 80)); } chg = true; }
    const meta = await relais({ a: 'meta' });
    if (meta.cat && (force || meta.cat.t !== ST.catT || !CAT)) { const c = await relais({ a: 'cat' }); if (c && Array.isArray(c.liste) && c.liste.length) { CAT = { t: c.t, liste: c.liste, extra: c.extra || {}, applique: c.applique || [], supprAttente: Array.isArray(c.supprAttente) ? c.supprAttente : [], inventaire: c.inventaire || null }; LS.set('cat', CAT); ST.catT = meta.cat.t; chg = true;
        DIST = DIST.filter(m => !(CAT.applique || []).includes(m.id)); LS.set('dist', DIST); const ap = new Set(CAT.applique), av = SENT.length; SENT = SENT.filter(m => !ap.has(m.id) || Date.now() - m.envoye < 864e5 * 3); SENT.forEach(m => { if (ap.has(m.id)) m.recu = m.recu || Date.now(); }); if (SENT.length !== av || 1) LS.set('sent', SENT); } }
    if (meta.v >= 2) { /* 1.6.0 : changements des autres appareils */
      const r = await relais({ a: 'msgs' }), liste = (r && Array.isArray(r.msgs)) ? r.msgs : null;
      if (liste) { const ap = new Set((CAT && CAT.applique) || []), mesId = new Set(SENT.map(m => m.id).concat(OUT.map(m => m.id), MES)), deja = new Set(DIST.map(m => m.id)), ici = new Set(liste.map(x => x.id)); let n = 0, nv = 0;
        for (const x of liste.slice().sort((a, b) => a.t - b.t)) { if (ap.has(x.id) || mesId.has(x.id) || deja.has(x.id)) continue; if (n++ >= 15) { setTimeout(() => synchro(), 1500); break; }
          const m = await relais({ a: 'm', id: x.id }); if (!m || !m.id || m.app === DEV) continue;
          if (m.photos && Object.keys(m.photos).length) await PH.putMany(m.photos, true);
          const d = Object.assign({}, m); delete d.photos; d.recu = Date.now(); if (!d.t) d.t = x.t; DIST.push(d); nv++; }
        const av = DIST.length; DIST = DIST.filter(m => !ap.has(m.id) && (ici.has(m.id) || Date.now() - m.recu < 864e5 * 3));
        if (nv || DIST.length !== av) { LS.set('dist', DIST); chg = true; }
        if (nv) toast(nv + ' changement' + (nv > 1 ? 's' : '') + ' reçu' + (nv > 1 ? 's' : '') + ' de l’autre appareil'); } }
    if (meta.v >= 3) { try { await sauveAuto(); } catch (e) { /* la sauvegarde ne bloque jamais la synchro */ } }
    if (meta.photos && meta.photos.seaux) { let n = 0; for (const [b, h] of Object.entries(meta.photos.seaux)) { if (ST.photosH[b] === h) continue; if (n++ >= 6) break; const o = await relais({ a: 'b', b }); await PH.putMany(o || {}); ST.photosH[b] = h; LS.set('st', ST); chg = true; } if (n > 6) setTimeout(() => synchro(), 1500); }
    ST.ok = Date.now(); ST.err = '';
  } catch (e) { ST.err = String(e && e.message || e); }
  ST.essai = Date.now(); LS.set('st', ST); purgerHier();
  if (chg) { recalculer(); rendre(true); } else majEtatSync(); // rien de nouveau : l'écran n'est pas redessiné (synchronisation silencieuse)
})().finally(() => { SYNC = null; if (ENCORE) { ENCORE = false; setTimeout(() => synchro(), 300); } }); return SYNC; }
function planifier() { clearInterval(tSync); tSync = setInterval(() => { if (document.visibilityState === 'visible') synchro(); }, 20000); }
$('main').addEventListener('scroll', () => { const m = $('main'); if (R.r === 'articles' && $('plusArt') && m.scrollTop + m.clientHeight > m.scrollHeight - 600) { Q.n += 100; rendre(true); } }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') synchro(); });
window.addEventListener('online', () => synchro());
function envoyer(m, lbl, details) {
  m = Object.assign({ v: 1, id: nouvId(), de: 'telephone', poste: 'TELEPHONE', t: Date.now(), liste: [], extra: {}, photos: {} }, m); m.app = DEV;
  MES.push(m.id); if (MES.length > 400) MES = MES.slice(-400); LS.set('mes', MES);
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
/* une fenêtre avec un champ à saisir s'ouvre en HAUT de l'écran : le clavier ne peut pas la cacher */
function feuilleClavier() { const s = $('sheet'); if (!s || s.hidden || !window.visualViewport) return; const v = window.visualViewport, bas = Math.max(0, window.innerHeight - v.height - v.offsetTop); s.style.paddingBottom = bas > 60 ? bas + 'px' : ''; }
if (window.visualViewport) { visualViewport.addEventListener('resize', feuilleClavier); visualViewport.addEventListener('scroll', feuilleClavier); }
function feuille(html, init) { $('toast').classList.remove('on'); const s = $('sheet'), b = s.querySelector('.sh-box'); b.innerHTML = html; s.classList.toggle('haut', !!b.querySelector('input:not([type=checkbox]):not([type=radio]), textarea')); s.style.paddingBottom = ''; s.hidden = false; history.pushState({ sheet: 1 }, ''); if (init) init(b); const f = b.querySelector('[autofocus]'); if (f) setTimeout(() => { f.focus(); if (f.select) f.select(); }, 80); }
let POP_IGN = 0, ENCOURS = null;
function fermer(sansRetour) { const s = $('sheet'); if (s.hidden) return; s.hidden = true; ENCOURS = null; s.querySelector('.sh-box').innerHTML = ''; if (!sansRetour && history.state && history.state.sheet) { POP_IGN++; history.back(); } }
$('sheet').querySelector('.sh-bg').onclick = () => fermer();
function confirmer(titre, texte, oui, ok, dang) { feuille(`<h3>${esc(titre)}</h3>${texte ? `<p>${texte}</p>` : ''}<div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn grow ${dang ? 'dan' : 'ok'}" data-y>${esc(oui)}</button></div>`, b => { b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { /* 1.2.8 : attendre la fin du retour arrière avant d'aller ailleurs (sinon « Créer le produit » revenait en arrière) */ if (history.state && history.state.sheet) { addEventListener('popstate', () => setTimeout(ok, 0), { once: true }); fermer(); } else { fermer(); ok(); } }; }); }

let R = { r: 'accueil', a: '' }, Q = { q: '', cat: '', cible: 'fiche', n: 60 }, BROUILLON = null, PRIX = null;
function route() { const h = (location.hash || '#accueil').slice(1); const [r, ...a] = h.split('/'); R = { r: r || 'accueil', a: decodeURIComponent(a.join('/')) }; }
function aller(h) { if (location.hash === '#' + h) rendre(); else location.hash = h; }
window.addEventListener('popstate', () => { if (POP_IGN > 0) { POP_IGN--; return; } if (!$('sheet').hidden) { CONTINU = false; fermer(true); } });
/* 1.6.4 : en revenant d'une fiche, la liste des produits se rouvre là où on était (même position, même catégorie, même vue) */
let POS_ART = 0;
window.addEventListener('hashchange', () => { const av = R.r, m = $('main'); if (av === 'articles') POS_ART = m.scrollTop; route(); rendre();
  if (R.r === 'articles' && (av === 'fiche' || av === 'ajout') && POS_ART) { m.scrollTop = POS_ART; requestAnimationFrame(() => { m.scrollTop = POS_ART; }); } else m.scrollTop = 0; });
function entete(titre, sous, retour, droite) {
  $('topTitle').textContent = titre; $('topSub').textContent = sous || ''; $('topBack').hidden = !retour; $('topLogo').hidden = !!retour; if (retour) $('topBack').href = '#' + retour; $('topRight').innerHTML = droite || '';
}
const ARTICLE = p => '#fiche/' + encodeURIComponent(idA(p));
const trouverId = id => L.find(p => idA(p) === id) || null;
function rendre(doux, force) {
  const m = $('main');
  if (doux && !force && CFG && R.r === 'caisse') return; /* 1.7.0 : la synchronisation ne redessine pas la feuille de caisse pendant la saisie */
  if (doux && !force && (document.activeElement && m.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { majEtatSync(); return; }
  if (doux && (R.r === 'fiche' || R.r === 'ajout') && $('fNom')) { majEtatSync(); return; }
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === R.r || (R.r === 'fiche' && a.dataset.r === 'articles') || (R.r === 'recherche' && a.dataset.r === 'articles')));
  $('nav').hidden = !CFG;
  const top = doux ? m.scrollTop : 0;
  if (!CFG) { ecranLiaison(m); return; }
  const E = { accueil: ecranAccueil, articles: ecranArticles, recherche: ecranRecherche, prix: ecranArticles, saisie: ecranSaisie, fiche: ecranFiche, ajout: ecranAjout, inventaire: ecranInventaire, synchro: ecranSynchro, transferts: ecranTransferts, transfert: ecranTransfert, affiches: ecranAffiches, apercu: ecranApercu, verif: ecranVerif, vente: ecranVente, caisse: ecranCaisse, bon: ecranBon }[R.r] || ecranAccueil;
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
/* 1.3.4 : les changements pas encore appliqués par le PC restent affichés, quel que soit le jour ; ceux déjà appliqués s'effacent à minuit */
function derniers(n) { const m0 = minuit(), ap = new Set((CAT && CAT.applique) || []); return OUT.slice().reverse().concat(SENT.slice().reverse().filter(m => (m.envoye || m.t || 0) >= m0 || !ap.has(m.id))).slice(0, Math.max(n, OUT.length + SENT.filter(m => !ap.has(m.id)).length)); }
const jourCh = m => { const t = m.envoye || m.t || 0; if (!t || t >= minuit()) return ''; const h = minuit() - 864e5; return t >= h ? ' · hier' : ' · ' + new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }); };
function purgerHier() { const m0 = minuit(), ap = new Set((CAT && CAT.applique) || []), av = SENT.length; SENT = SENT.filter(m => (m.envoye || m.t || 0) >= m0 || !ap.has(m.id)); if (SENT.length !== av) LS.set('sent', SENT); }
function ligneChangement(m) { const [c, i, t] = STXT[statut(m)]; const d = (m.det || [])[0] || {};
  return `<div class="it"><span class="tx"><span class="n">${esc(m.lbl || 'Changement')}</span><span class="st ${c}">${ic(i, 14, 'currentColor', 3)}${t}${jourCh(m)}</span></span>${d.av != null || d.ap != null ? `<span class="px">${d.av != null ? `<small style="text-decoration:line-through">${esc(d.av)}</small>` : ''}<b>${esc(d.ap == null ? '' : d.ap)}</b></span>` : ''}</div>`; }
/* icônes 3D de l'accueil (dégradés, reflets et ombres) */
const IC3D = {
  bon: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="bn1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><linearGradient id="bn2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#efe4d8"/></linearGradient><linearGradient id="bn3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#D9480F"/></linearGradient><filter id="bn4" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#5c2205" flood-opacity=".32"/></filter></defs><ellipse cx="48" cy="89" rx="30" ry="4" opacity=".13"/><g filter="url(#bn4)"><rect x="14" y="10" width="58" height="70" rx="9" fill="url(#bn1)"/><rect x="20" y="16" width="46" height="58" rx="5" fill="url(#bn2)"/><g fill="#E8590C"><circle cx="28" cy="28" r="3"/><circle cx="28" cy="40" r="3"/><circle cx="28" cy="52" r="3"/></g><path d="M36 28h22M36 40h22M36 52h12" stroke="#b9ada1" stroke-width="4" stroke-linecap="round"/></g><g filter="url(#bn4)"><circle cx="70" cy="66" r="17" fill="url(#bn3)"/><path d="M62 66h12M70 59l7 7-7 7" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  caisse: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="fck1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A5C"/><stop offset="1" stop-color="#D9480F"/></linearGradient><linearGradient id="fck2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#efe4d8"/></linearGradient><linearGradient id="fck3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#E9A21B"/></linearGradient><filter id="fck5" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#5c2205" flood-opacity=".32"/></filter></defs><ellipse cx="48" cy="89" rx="30" ry="4" opacity=".13"/><g filter="url(#fck5)"><rect x="14" y="10" width="58" height="70" rx="9" fill="url(#fck1)"/><rect x="24" y="15" width="44" height="60" rx="5" fill="url(#fck2)"/><path d="M31 27h30M31 38h30M31 49h20" stroke="#c9b8a8" stroke-width="4" stroke-linecap="round"/><path d="M31 63h14" stroke="#E8590C" stroke-width="5" stroke-linecap="round"/><ellipse cx="69" cy="76" rx="17" ry="7" fill="#C27C0E"/><ellipse cx="69" cy="71" rx="17" ry="7" fill="url(#fck3)"/><ellipse cx="69" cy="65" rx="17" ry="7" fill="#C27C0E"/><ellipse cx="69" cy="60" rx="17" ry="7" fill="url(#fck3)"/></g></svg>`,
  vente: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="v1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#D9480F"/></linearGradient><linearGradient id="v2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient></defs><ellipse cx="50" cy="88" rx="32" ry="4.5" fill="#000" opacity=".14"/><path d="M8 16h12l10 44h44l10-32H26" fill="none" stroke="url(#v2)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 30h52l-8 24H34z" fill="url(#v1)"/><circle cx="36" cy="74" r="7" fill="url(#v2)"/><circle cx="68" cy="74" r="7" fill="url(#v2)"/><path d="M44 36v12M56 36v12M66 36v12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`,
  affiche: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#efe6dc"/></linearGradient><linearGradient id="a2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#D9480F"/></linearGradient><linearGradient id="a3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><filter id="a4" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#5c2205" flood-opacity=".35"/></filter></defs>
   <ellipse cx="46" cy="88" rx="30" ry="4.5" fill="#000" opacity=".14"/>
   <g filter="url(#a4)"><rect x="16" y="8" width="56" height="74" rx="7" fill="url(#a1)"/><rect x="16" y="8" width="56" height="18" rx="7" fill="url(#a3)"/><rect x="16" y="20" width="56" height="6" fill="url(#a3)"/>
   <rect x="24" y="14" width="26" height="5" rx="2.5" fill="#fff" opacity=".85"/><circle cx="44" cy="46" r="13" fill="#FDEBDD"/><rect x="38" y="38" width="12" height="16" rx="3" fill="#7aa7d9"/><rect x="40" y="35" width="8" height="4" rx="1.5" fill="#3d6fa8"/>
   <rect x="24" y="64" width="40" height="11" rx="5.5" fill="url(#a2)"/><rect x="28" y="68" width="18" height="3" rx="1.5" fill="#fff"/></g>
   <g filter="url(#a4)"><path d="M58 50h22a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H58l-9-13z" fill="url(#a2)"/><circle cx="58.5" cy="63" r="3" fill="#fff"/><rect x="65" y="59" width="15" height="3" rx="1.5" fill="#fff"/><rect x="65" y="65" width="10" height="3" rx="1.5" fill="#fff" opacity=".8"/></g></svg>`,
  transfert: `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB27E"/><stop offset="1" stop-color="#D9480F"/></linearGradient><linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient><linearGradient id="r3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be0d6"/><stop offset="1" stop-color="#0f8f86"/></linearGradient><filter id="r4" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#5c2205" flood-opacity=".35"/></filter></defs>
   <ellipse cx="48" cy="86" rx="36" ry="5" fill="#000" opacity=".14"/>
   <g filter="url(#r4)"><rect x="6" y="30" width="52" height="38" rx="6" fill="url(#r1)"/><rect x="6" y="30" width="52" height="8" rx="6" fill="#fff" opacity=".35"/>
   <path d="M58 40h16l12 14v14H58z" fill="url(#r2)"/><path d="M63 45h10l8 9H63z" fill="#8ec5ff" opacity=".85"/>
   <circle cx="22" cy="72" r="9" fill="#2a2522"/><circle cx="22" cy="72" r="4" fill="#d9d2ca"/><circle cx="70" cy="72" r="9" fill="#2a2522"/><circle cx="70" cy="72" r="4" fill="#d9d2ca"/>
   <path d="M18 49h18v-6l12 10-12 10v-6H18z" fill="#fff"/></g>
   <g filter="url(#r4)"><circle cx="78" cy="22" r="14" fill="url(#r3)"/><path d="M71 22h10v-4l6 6-6 6v-4H71z" fill="#fff"/></g></svg>`,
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
  m.innerHTML = `<a class="t3d t3d-l" href="#vente"><span class="t3d-i">${IC3D.vente}</span><span><b>Vente</b><small>Caisse du téléphone · ${VT.h.filter(v => v.t >= minuit()).length} vente(s) aujourd’hui</small></span></a><div class="t3d2"><a class="t3d t3d-l" href="#caisse"><span class="t3d-i">${IC3D.caisse}</span><span><b>Feuille de caisse</b></span></a><a class="t3d t3d-l" href="#bon"><span class="t3d-i">${IC3D.bon}</span><span><b>Bon de commande</b>${BN.l.length ? `<small>${BN.l.length} article${BN.l.length > 1 ? 's' : ''}</small>` : ''}</span></a></div><div class="t3ds">
   ${T('#articles', 'produits', 'Liste des produits', 'Consulter ou modifier')}
   ${T('#inventaire', 'inventaire', 'Inventaire', n ? n + ' produit' + (n > 1 ? 's' : '') + ' saisi' + (n > 1 ? 's' : '') : 'Tableau des résultats')}
   ${T('#saisie', 'saisie', 'Exécuter inventaire', 'Code-barres ou nom, quantité')}
   ${T('#ajout', 'nouveau', 'Nouveau produit', 'Achat et vente')}
   ${T('#affiches', 'affiche', 'Affiches prix', 'Étiquettes et affiches clients')}
   ${T('#transferts', 'transfert', 'Transfert', 'Facture vers ' + esc(MAG.vers))}
  </div>${ST.err ? `<a href="#synchro" class="warn" style="text-decoration:none">${ic('sync', 18)}<span>Pas de liaison avec le PC magasin : ${esc(ST.err)}</span></a>` : ''}`;
}


/* ===================== TRANSFERT ENTRE MAGASINS =====================
   Facture au prix d'achat, de Supérette El Hana vers El Manar 2. Aucun effet sur le stock.
   Brouillon (modifiable, prix d'achat du jour) → Validé (n° TR-AAAA-NNNN, prix figés). */
const MAG = { de: 'Supérette El Hana', vers: 'El Manar 2', adr: 'El Menzah 7', tel: '93 068 673', mf: '1001410/C' };
let TR = LS.get('tr', { c: {}, l: [] }); if (!TR.c) TR.c = {}; if (!Array.isArray(TR.l)) TR.l = [];
let TRF = 'tous', TRS = { p: null };
const svTR = () => LS.set('tr', TR);
const trBy = id => TR.l.find(t => t.id === id) || null;
const trPA = l => { if (l.pa != null) return l.pa; const p = ligneInvP(l); return p ? (+p.prix || 0) : 0; };
const trTot = t => r3(t.l.reduce((s, l) => s + trPA(l) * l.q, 0));
const trArt = t => t.l.length;
const trNom = l => { const p = ligneInvP(l); return p ? p.nom : l.nom; };
const trDate = d => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const trHeure = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function trNouveau() { const t = { id: 'tr' + Date.now().toString(36), no: '', d: Date.now(), s: 'b', l: [] }; TR.l.unshift(t); svTR(); aller('transfert/' + t.id); }
function trBadge(t) { return t.s === 'v' ? '<span class="trb ok">Validé</span>' : '<span class="trb br">Brouillon</span>'; }

function ecranTransferts(m) {
  entete('Transferts', 'Factures au prix d’achat', 'accueil');
  const now = new Date(), moisV = TR.l.filter(t => t.s === 'v' && new Date(t.d).getMonth() === now.getMonth() && new Date(t.d).getFullYear() === now.getFullYear());
  const L2 = TR.l.filter(t => TRF === 'tous' || (TRF === 'b' ? t.s === 'b' : t.s === 'v'));
  const mois = now.toLocaleDateString('fr-FR', { month: 'long' });
  m.innerHTML = `<div class="kpi noir trk"><span><small>Transféré en ${mois} (prix d’achat)</small><b>${f3(moisV.reduce((s, t) => s + trTot(t), 0))}</b><small>${moisV.length} facture${moisV.length > 1 ? 's' : ''} validée${moisV.length > 1 ? 's' : ''} · ${String(r3(moisV.reduce((s, t) => s + trArt(t), 0))).replace('.', ',')} articles</small></span><span class="t3d-i">${IC3D.transfert}</span></div>
  <div class="trf">${[['tous', 'Tous'], ['b', 'Brouillons'], ['v', 'Validés']].map(([k, t]) => `<button data-act="trf" data-f="${k}" class="${TRF === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="trl">${L2.length ? L2.map(t => `<a class="card trc" href="#transfert/${t.id}"><span class="l1"><b>${t.s === 'v' ? esc(t.no) : 'Brouillon'}</b><small>${trDate(t.d)} · ${trHeure(t.d)}</small>${trBadge(t)}</span>
    <span class="l2">${esc(MAG.de)} <i>→</i> ${esc(MAG.vers)}</span><span class="l3"><small>${t.l.length} article${t.l.length > 1 ? 's' : ''}</small><b>${f3(trTot(t))}</b></span></a>`).join('') : '<div class="card empty">Aucune facture de transfert pour l’instant.</div>'}</div>
  <button class="btn pri w" style="height:56px;font-size:17px" data-act="trnew">${ic('plus', 22, '#fff')}Nouveau transfert</button>`;
}

function ecranTransfert(m) {
  const t = trBy(R.a); if (!t) { aller('transferts'); return; }
  if (t.s === 'v') return ecranFacture(m, t);
  entete('Nouveau transfert', esc(MAG.de) + ' → ' + esc(MAG.vers), 'transferts', `<button class="ib" data-act="trdel" aria-label="Supprimer le brouillon">${ic('del', 22)}</button>`);
  const tot = trTot(t);
  const rows = t.l.map((l, i) => `<tr data-act="trl" data-i="${i}"><td><b>${esc(trNom(l))}</b></td><td class="r">${String(l.q).replace('.', ',')}</td><td class="r">${f3(trPA(l))}</td><td class="r"><b>${f3(trPA(l) * l.q)}</b></td></tr>`).join('');
  m.innerHTML = `<div class="card trmag"><span><small>DE</small><b>${esc(MAG.de)}</b></span><i>→</i><span><small>VERS</small><b>${esc(MAG.vers)}</b></span></div>
  <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:10px">
   <div class="row" style="align-items:flex-start"><div class="ac grow"><label class="search">${ic('search', 20)}<input id="tQ" type="search" enterkeyhint="next" autocomplete="off" placeholder="Code-barres ou nom"></label><div class="ac-l" id="tAc" hidden></div></div><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="trscan" aria-label="Scanner avec la caméra">${ic('cam')}</button></div>
   <div id="tSel"></div>
   <div class="row"><label class="fld gros grow" style="margin:0"><span>Quantité</span><span class="in"><input id="tQte" class="nb" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="1"></span></label><button class="btn pri" style="flex:1;height:58px;align-self:flex-end" data-act="tradd">${ic('plus', 20, '#fff')}Ajouter</button></div></div>
  ${rows ? `<div class="card" style="overflow:hidden"><table class="tbl"><colgroup><col><col style="width:14%"><col style="width:21%"><col style="width:23%"></colgroup><thead><tr><th>Produit</th><th>Qté</th><th>P. achat</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="card empty">Scannez ou tapez le nom d’un produit pour l’ajouter au transfert.</div>'}
  <div class="kpi noir trk"><span><small>${t.l.length} article${t.l.length > 1 ? 's' : ''}</small><small>Total au prix d’achat</small></span><b>${f3(tot)}</b></div>
  <div class="row"><a class="btn grow" href="#transferts">Brouillon</a><button class="btn ok" style="flex:1.6" data-act="trval" ${t.l.length ? '' : 'disabled'}>${ic('check', 20, '#fff')}Valider la facture</button></div>
  <div class="empty" style="padding:0 8px;font-size:12.5px">Le brouillon est gardé automatiquement. Les prix d’achat sont figés quand vous validez. Le stock n’est pas modifié.</div>`;
  const q = $('tQ'), ac = $('tAc'), qt = $('tQte'); trDessSel();
  let tT = 0; const sugT = v => {
    const r = chercher(v, '', 150); ac.innerHTML = (r.total > 1 ? `<div class="ac-n">${r.total} produits${r.total > 150 ? ' — précisez le nom' : ''}</div>` : '') + r.res.map(p => `<button data-act="trsel" data-id="${esc(idA(p))}">${vign(p)}<span class="tx"><span class="n">${surligner(p.nom, v)}</span><span class="d">${f3(p.prix)} achat</span></span></button>`).join('') || `<div class="empty">Rien trouvé pour « ${esc(v)} »</div>`; ac.hidden = false; vignettes(ac); };
  q.addEventListener('input', () => { if (TRS.p && q.value !== TRS.p.nom) { TRS.p = null; trDessSel(); } const v = q.value.trim(); clearTimeout(tT); if (v.length < 2 || TRS.p) { ac.hidden = true; return; }
    if (/^\d+$/.test(v)) { tT = setTimeout(() => { if (q.value.trim() === v && document.activeElement === q) sugT(v); }, 350); return; } sugT(v); });
  q.addEventListener('focus', () => { if (TRS.p && q.value === TRS.p.nom) q.select(); });
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(tT); let v = q.value.trim(); if (!v) return; { const m = v.match(/\d{8,}$/); if (m && !parCode(v) && parCode(m[0])) v = m[0]; } /* code scanné collé derrière le nom */
    const p = parCode(v) || (() => { const r = chercher(v, '', 2); return r.total === 1 ? r.res[0] : null; })(); if (p) trChoisir(p); else if (/^\d{4,}$/.test(v)) toast('Code-barres inconnu : ' + v); });
  qt.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); trAjouter(); } });
  setTimeout(() => (TRS.p ? qt : q).focus(), 80);
}
function trDessSel() { const el = $('tSel'); if (!el) return; const p = TRS.p;
  el.innerHTML = p ? `<div class="sel">${vign(p)}<span class="tx"><span class="n">${esc(p.nom)}</span><span class="d">Prix d’achat : <b>${f3(p.prix)}</b></span></span></div>` : ''; vignettes(el); }
function trChoisir(p) { { const qt0 = $('tQte'); if (TRS.p && TRS.p !== p && qt0 && qt0.value.trim() !== '') trAjouter(); } TRS.p = p; const q = $('tQ'), ac = $('tAc'); if (q) q.value = p.nom; if (ac) { ac.hidden = true; ac.innerHTML = ''; } trDessSel(); const qt = $('tQte'); if (qt) { qt.focus(); qt.select(); } }
function trAjouter() {
  const t = trBy(R.a), p = TRS.p, qt = $('tQte'); if (!t || t.s !== 'b') return;
  if (!p) { toast('Choisissez d’abord un produit'); const q = $('tQ'); if (q) q.focus(); return; }
  const n = qt.value.trim() === '' ? 1 : num(qt.value); if (!(n > 0) || n > 1e6) { toast('Quantité invalide'); qt.focus(); return; }
  const l = t.l.find(z => ligneInvP(z) === p); if (l) { l.q = r3(l.q + n); t.l.splice(t.l.indexOf(l), 1); t.l.unshift(l); } else t.l.unshift({ code: p.code || '', nom: p.nom, q: r3(n) });
  t.d = Date.now(); svTR(); toast(p.nom + ' : ' + String(l ? l.q : n).replace('.', ',') + ' ✓'); TRS = { p: null }; rendre();
}
function trValider() {
  const t = trBy(R.a); if (!t || !t.l.length) return;
  confirmer('Valider la facture ?', `${t.l.length} produit(s) · total <b>${f3(trTot(t))}</b> au prix d’achat.<br>Après validation, la facture ne peut plus être modifiée.`, 'Valider', () => {
    const y = new Date().getFullYear(); TR.c[y] = (TR.c[y] || 0) + 1;
    t.no = 'TR-' + y + '-' + String(TR.c[y]).padStart(4, '0'); t.s = 'v'; t.d = Date.now();
    t.l.forEach(l => { const p = ligneInvP(l); l.pa = p ? (+p.prix || 0) : (l.pa || 0); l.nom = p ? p.nom : l.nom; });
    t.tot = trTot(t); svTR(); toast('Facture ' + t.no + ' validée'); rendre(); });
}
function ecranFacture(m, t) {
  entete(t.no, 'Facture validée · ' + trDate(t.d), 'transferts');
  const rows = t.l.map((l, i) => `<tr><td class="c">${i + 1}</td><td>${esc(l.nom)}</td><td class="r">${String(l.q).replace('.', ',')}</td><td class="r">${f3(l.pa)}</td><td class="r"><b>${f3(l.pa * l.q)}</b></td></tr>`).join('');
  m.innerHTML = `<div class="trpap">
   <div class="trh"><span class="trlg"><svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><defs><linearGradient id="trlg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#D9480F"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient></defs><g fill="url(#trlg)"><path d="M8 40h10v18H8z"/><path d="M23 32h10v26H23z"/><path d="M38 25h10v33H38z"/></g><path d="M6 34 L20 21 L29 29 L47 11" fill="none" stroke="url(#trlg)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 7 L56 4 L53 20 Z" fill="#FF8A3D"/></svg></span><span><b>SUPERETTE EL HANA</b><small>${esc(MAG.adr)} · Tél. ${esc(MAG.tel)} · MF ${esc(MAG.mf)}</small></span></div>
   <div class="trt"><span><b>FACTURE DE TRANSFERT</b><small>N° ${esc(t.no)}</small></span><small>Date : ${trDate(t.d)}<br>Heure : ${trHeure(t.d)}</small></div>
   <div class="trp2"><div><small>EXPÉDITEUR</small>${esc(MAG.de)}</div><div><small>DESTINATAIRE</small>${esc(MAG.vers)}</div></div>
   <table><thead><tr><th>N°</th><th>Désignation</th><th class="r">Qté</th><th class="r">P.A. U.</th><th class="r">Montant</th></tr></thead><tbody>${rows}</tbody></table>
   <div class="trtot"><span><span>Nombre d’articles</span><b>${String(trArt(t)).replace('.', ',')}</b></span><span class="g"><b>TOTAL (prix d’achat)</b><b>${f3(t.tot != null ? t.tot : trTot(t))} DT</b></span></div>
   <p>Valorisé au prix d’achat. Document interne entre magasins — sans impact sur le stock.</p>
   <div class="trsig"><span>Signature expéditeur</span><span>Signature réceptionnaire</span></div></div>
  <div class="row"><button class="btn pri grow" style="height:56px" data-act="trpdf">${ic('print', 20, '#fff')}PDF · Partager / Imprimer</button></div>
  <button class="more" style="color:var(--r)" data-act="trdel">Supprimer cette facture</button>`;
}
async function pdfTransfert(t) {
  const AQ = [];
  if (!window.PDFLib) { toast('Module PDF absent'); return; }
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib, doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const ok = s => Array.from(String(s)).map(c => { try { F.encodeText(c); return c; } catch (e) { const n = c.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { F.encodeText(n); return n; } catch (x) { return '?'; } } }).join('');
  const W = 595.28, H = 841.89, M = 40, cw = W - 2 * M, col = [0.07, 0.47, 0.12, 0.16, 0.18].map(x => x * cw), xs = col.reduce((a, w, i) => (a.push((a[i - 1] || M) + (i ? col[i - 1] : 0)), a), []);
  const OR = rgb(0.91, 0.35, 0.05), NO = rgb(0.17, 0.17, 0.17), GR = rgb(0.45, 0.42, 0.4);
  const T = (s, x, y, sz, f, c) => pg.drawText(ok(s), { x, y, size: sz, font: f || F, color: c || NO });
  const TR_ = (s, xr, y, sz, f, c) => { const v = ok(s); T(v, xr - (f || F).widthOfTextAtSize(v, sz), y, sz, f, c); };
  const fit = (s, f, sz, w) => { s = ok(s); if (f.widthOfTextAtSize(s, sz) <= w) return s; while (s.length > 1 && f.widthOfTextAtSize(s + '…', sz) > w) s = s.slice(0, -1); return s + '…'; };
  let pg, y, n = 0;
  const entetes = () => { pg.drawRectangle({ x: M, y: y - 20, width: cw, height: 22, color: NO });
    ['N°', 'Désignation', 'Qté', 'P.A. unit.', 'Montant'].forEach((h, i) => { const s = ok(h), tw = FB.widthOfTextAtSize(s, 9.5); pg.drawText(s, { x: i === 1 ? xs[i] + 6 : xs[i] + (col[i] - tw) / 2, y: y - 13, size: 9.5, font: FB, color: rgb(1, 1, 1) }); }); y -= 22; };
  const page = () => { pg = doc.addPage([W, H]); y = H - M; n++;
    if (n === 1) {
      T('SUPERETTE EL HANA', M, y - 16, 17, FB); T(MAG.adr + '  ·  Tél. ' + MAG.tel + '  ·  MF ' + MAG.mf, M, y - 32, 9.5, F, GR);
      TR_('FACTURE DE TRANSFERT', M + cw, y - 16, 15, FB, OR); TR_('N° ' + t.no, M + cw, y - 32, 11, FB);
      TR_('Date : ' + trDate(t.d) + '   Heure : ' + trHeure(t.d), M + cw, y - 46, 9.5, F, GR);
      y -= 58; pg.drawLine({ start: { x: M, y }, end: { x: M + cw, y }, thickness: 2, color: OR }); y -= 14;
      const bw = (cw - 14) / 2;
      [[MAG.de, 'EXPÉDITEUR', MAG.adr], [MAG.vers, 'DESTINATAIRE', '']].forEach(([nm, lb, sub], i) => { const x = M + i * (bw + 14);
        pg.drawRectangle({ x, y: y - 46, width: bw, height: 46, borderColor: rgb(0.9, 0.84, 0.78), borderWidth: 1 });
        T(lb, x + 10, y - 14, 8.5, FB, OR); T(nm, x + 10, y - 30, 12, FB); if (sub) T(sub, x + 10, y - 41, 8.5, F, GR); });
      y -= 62;
    }
    entetes(); };
  page();
  t.l.forEach((l, i) => { if (y < M + 60) page(); y -= 18; if (i % 2) pg.drawRectangle({ x: M, y: y - 5, width: cw, height: 18, color: rgb(0.99, 0.96, 0.93) });
    const c = (s, k, f, al) => { if (AR_RE.test(s)) { AQ.push({ pg, t: s, x: xs[k] + 6, y, sz: 9.5, b: f === FB, col: '#2b2b2b', w: col[k] - 10, al }); return; } const w = col[k] - 10, v = fit(s, f, 9.5, w), tw = f.widthOfTextAtSize(v, 9.5), x = al === 'c' ? xs[k] + (col[k] - tw) / 2 : al === 'r' ? xs[k] + col[k] - 6 - tw : xs[k] + 6; pg.drawText(v, { x, y, size: 9.5, font: f, color: NO }); };
    c(String(i + 1), 0, F, 'c'); c(l.nom, 1, F); c(String(l.q).replace('.', ','), 2, F, 'r'); c(f3(l.pa), 3, F, 'r'); c(f3(l.pa * l.q), 4, FB, 'r'); });
  if (y < M + 170) { page(); }
  y -= 12; pg.drawLine({ start: { x: M, y }, end: { x: M + cw, y }, thickness: 1, color: NO });
  const bx = M + cw * 0.5; y -= 18; T('Nombre d’articles', bx, y, 10); TR_(String(trArt(t)).replace('.', ','), M + cw, y, 10, FB);
  y -= 26; pg.drawRectangle({ x: bx - 8, y: y - 8, width: M + cw - bx + 8, height: 24, color: rgb(0.99, 0.92, 0.87) });
  T('TOTAL (prix d’achat)', bx, y, 11.5, FB); TR_(f3(t.tot != null ? t.tot : trTot(t)) + ' DT', M + cw - 6, y, 12.5, FB);
  y -= 30; T('Valorisé au prix d’achat. Document interne entre magasins — sans impact sur le stock.', M, y, 8.5, F, GR);
  y -= 22; const sw = (cw - 20) / 2;
  ['Signature expéditeur', 'Signature réceptionnaire'].forEach((s, i) => { const x = M + i * (sw + 20); pg.drawRectangle({ x, y: y - 70, width: sw, height: 70, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.8, borderDashArray: [3, 3] }); T(s, x + 8, y - 14, 9, F, GR); });
  const pages = doc.getPages(); pages.forEach((p, i) => p.drawText(ok(t.no + '  ·  Page ' + (i + 1) + ' / ' + pages.length), { x: W - M - 140, y: 18, size: 8, font: F, color: GR }));
  await cvFile(doc, AQ); await partagerPdf('Transfert_' + t.no + '.pdf', await doc.save());
}


/* ===================== AFFICHES PRIX (clients) =====================
   A : étiquettes de rayon (24 / page) · B : affiches vedette (2 / page) · C : tableau des prix.
   Options : prix barré (promotion) et prix au kilo / au litre. */
let AFF = LS.get('aff', { f: 'A', sel: {}, barre: false, kilo: true }); if (!AFF.sel) AFF.sel = {};
let AFQ = { q: '', c: '', n: 120 };
const svAFF = () => LS.set('aff', AFF);
const AFFMT = { A: ['Étiquettes', '24 / page'], B: ['Affiches', '2 / page'], C: ['Tableau', 'liste'] };
function affUnite(p) {
  const v = pv(p); if (!(v > 0)) return null;
  if (ex(p).poids) return { t: 'Prix au kg', v };
  const m = String(p.nom).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|l|cl|ml)\b/i); if (!m) return null;
  let q = parseFloat(m[1].replace(',', '.')); const u = m[2].toLowerCase(); if (!(q > 0)) return null;
  const kg = u === 'kg' ? q : (u === 'g' || u === 'gr') ? q / 1000 : null, L_ = u === 'l' ? q : u === 'cl' ? q / 100 : u === 'ml' ? q / 1000 : null;
  const base = kg != null ? kg : L_; if (!base) return null;
  return { t: f3(v / base) + ' DT / ' + (kg != null ? 'kg' : 'L'), v: v / base, u: kg != null ? 'kg' : 'L' };
}
const affOld = id => { const s = AFF.sel[id]; return s && s.o > 0 ? s.o : 0; };
function affListe() { const q = AFQ.q.trim(); let L2 = q.length >= 1 ? chercher(q, AFQ.c, 2000).res : L.filter(p => !AFQ.c || cat(p) === AFQ.c).slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  return L2.filter(p => pv(p) > 0); }
/* 1.3.6 : les étiquettes suivent l'ordre dans lequel les produits ont été cochés (n = numéro d'ordre) */
const affNv = () => { AFF.n = (AFF.n || 0) + 1; return { n: AFF.n }; };
function affChoisis() { return L.filter(p => AFF.sel[idA(p)] && pv(p) > 0).sort((a, b) => ((AFF.sel[idA(a)].n || 0) - (AFF.sel[idA(b)].n || 0)) || (cat(a) || '').localeCompare(cat(b) || '', 'fr') || a.nom.localeCompare(b.nom, 'fr')); }
function affPages() { return affChoisis().length ? affPlan().pages.length : 0; }
/* ---------- Aperçu avant impression : feuilles telles qu'imprimées, places libres, retirer / ajouter ---------- */
function affPlanC(P) {
  const H = 841.89, rh = 30, foot = 30, bas = foot + 4, pages = []; let pg, col, y, yStart;
  const nv = () => { pg = { cols: [[], []] }; pages.push(pg); col = 0; y = H - (pages.length === 1 ? 118 : 46) - 20; yStart = y; };
  const place = h => { if (y - h < bas) { if (col === 0) { col = 1; y = yStart; } else nv(); } };
  nv(); const groups = []; P.forEach(p => { const c = cat(p) || 'Autres'; let g = groups.find(g => g.c === c); if (!g) groups.push(g = { c, l: [] }); g.l.push(p); });
  for (const g of groups) { place(22 + rh); pg.cols[col].push({ g: g.c }); y -= 24; for (const p of g.l) { place(rh); pg.cols[col].push({ p }); y -= rh; } y -= 8; }
  const libre = Math.max(0, Math.floor((y - bas) / rh)) + (col === 0 ? Math.max(0, Math.floor((yStart - bas) / rh)) : 0);
  return { pages, libre };
}
function affPlan() {
  const P = affChoisis();
  if (AFF.f === 'C') { const r = affPlanC(P); return { P, pages: r.pages, libre: P.length ? r.libre : 0, cap: null }; }
  const cap = AFF.f === 'A' ? 24 : 2, pages = []; for (let i = 0; i < P.length; i += cap) pages.push(P.slice(i, i + cap));
  return { P, pages, cap, libre: P.length ? (cap - (P.length % cap || cap)) : 0 };
}
function ecranApercu(m) {
  entete('Aperçu avant impression', 'Format ' + AFF.f + ' · ' + AFFMT[AFF.f][0], 'affiches');
  const pl = affPlan(), n = pl.P.length;
  if (!n) { m.innerHTML = '<div class="card empty">Aucun produit choisi.</div><a class="btn pri w" href="#affiches">Choisir des produits</a>'; return; }
  const o = p => AFF.barre ? affOld(idA(p)) : 0, u = p => AFF.kilo ? affUnite(p) : null;
  const x = p => `<button class="apx" data-act="aprm" data-id="${esc(idA(p))}" aria-label="Retirer ${esc(p.nom)}">×</button>`;
  const prixH = p => { const [a, b] = f3(pv(p)).split(','); return `<b class="pa">${a}<small>,${b}</small></b>`; };
  let html = '';
  pl.pages.forEach((pg, i) => {
    let inner = '';
    if (AFF.f === 'A') inner = `<div class="apA">${pg.map(p => `<div class="apa">${x(p)}<span class="ph">${vign(p)}</span><span class="nm">${esc(p.nom)}</span>${u(p) ? `<span class="un">${esc(u(p).t)}</span>` : ''}<span class="bd">${o(p) > pv(p) ? `<s>${f3(o(p))}</s>` : '<i>PRIX</i>'}${prixH(p)}</span></div>`).join('')}${Array.from({ length: pl.cap - pg.length }, () => `<a class="apa vide" href="#affiches">+</a>`).join('')}</div>`;
    else if (AFF.f === 'B') inner = `<div class="apB">${pg.map(p => `<div class="apb">${x(p)}<span class="ct">${esc(cat(p) || 'Produit')}</span><span class="nm">${esc(p.nom)}</span>${o(p) > pv(p) ? `<s>au lieu de ${f3(o(p))}</s>` : ''}${prixH(p)}${u(p) ? `<span class="un">${esc(u(p).t)}</span>` : ''}<span class="ph">${vign(p)}</span></div>`).join('')}${pg.length < 2 ? `<a class="apb vide" href="#affiches">+ Ajouter une 2ᵉ affiche</a>` : ''}</div>`;
    else inner = `<div class="apC">${i === 0 ? '<div class="hd"><b>NOS PRIX</b><small>Supérette El Hana · El Menzah 7</small></div>' : '<div class="hd mini"><b>NOS PRIX</b></div>'}<div class="cc">${pg.cols.map(c => `<div>${c.map(e => e.g ? `<div class="g">${esc(e.g)}</div>` : `<div class="r">${x(e.p)}<span class="ph">${vign(e.p)}</span><span class="nm">${esc(e.p.nom)}</span>${o(e.p) > pv(e.p) ? `<s>${f3(o(e.p))}</s>` : ''}<b>${f3(pv(e.p))}</b></div>`).join('')}</div>`).join('')}</div>${i === pl.pages.length - 1 && pl.libre ? `<a class="vide" href="#affiches">+ place pour environ ${pl.libre} produit${pl.libre > 1 ? 's' : ''}</a>` : ''}</div>`;
    html += `<div class="apg"><div class="apgh">Page ${i + 1} / ${pl.pages.length}</div><div class="apf f${AFF.f}">${inner}</div></div>`;
  });
  const msg = pl.libre ? `<b>${pl.libre} place${pl.libre > 1 ? 's' : ''} libre${pl.libre > 1 ? 's' : ''}</b> sur la dernière page — ajoutez ${pl.libre > 1 ? 'des produits' : 'un produit'} pour remplir la feuille, ou retirez-en pour économiser une page.` : '<b>Feuilles complètes</b> — aucune place perdue.';
  m.innerHTML = `<div class="card apinfo"><span>${n} produit${n > 1 ? 's' : ''} · ${pl.pages.length} page${pl.pages.length > 1 ? 's' : ''}</span><small>${msg}</small></div>
  <div class="affm">${Object.entries(AFFMT).map(([k, [t, d]]) => `<button data-act="apf" data-f="${k}" class="${AFF.f === k ? 'on' : ''}"><b class="k">${k}</b><b>${t}</b><small>${d}</small></button>`).join('')}</div>
  ${html}
  <div class="affbar row"><a class="btn grow" href="#affiches">${ic('plus', 20)}Ajouter</a><button class="btn pri" style="flex:1.6;height:56px" data-act="afpdf">${ic('print', 22, '#fff')}Imprimer</button></div>`;
  vignettes(m);
}


function ecranAffiches(m) {
  entete('Affiches prix', 'Imprimer les prix pour les clients', 'accueil');
  const cats = categories();
  m.innerHTML = `<div class="affm">${Object.entries(AFFMT).map(([k, [t, d]]) => `<button data-act="afff" data-f="${k}" class="${AFF.f === k ? 'on' : ''}"><b class="k">${k}</b><b>${t}</b><small>${d}</small></button>`).join('')}</div>
  <div class="affo"><label><input type="checkbox" id="afB" ${AFF.barre ? 'checked' : ''}><span>Prix barré <small>(promotion)</small></span></label><label><input type="checkbox" id="afK" ${AFF.kilo ? 'checked' : ''}><span>Prix au kilo / litre</span></label></div>
  <div class="row" style="align-items:center"><div class="grow" style="min-width:0"><label class="search">${ic('search', 20)}<input id="afQ" type="search" autocomplete="off" placeholder="Chercher un produit" value="${esc(AFQ.q)}"></label></div><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="afscan" aria-label="Scanner">${ic('cam')}</button></div>
  <div class="affc">${['', ...cats].map(c => `<button data-act="afcat" data-c="${esc(c)}" class="${AFQ.c === c ? 'on' : ''}">${c ? esc(c) : 'Tous'}</button>`).join('')}</div>
  <div id="afL"></div>
  <div class="affbar"><button class="btn pri w" style="height:56px;font-size:16.5px" data-act="afap">${ic('print', 22, '#fff')}<span id="afN"></span></button></div>`;
  const q = $('afQ'); q.addEventListener('input', () => { AFQ.q = q.value; AFQ.n = 120; affDess(); });
  $('afB').onchange = e => { AFF.barre = e.target.checked; svAFF(); affDess(); };
  $('afK').onchange = e => { AFF.kilo = e.target.checked; svAFF(); };
  affDess();
}
function affDess() {
  const el = $('afL'); if (!el) return; const L2 = affListe(), n = Object.keys(AFF.sel).length;
  const vis = L2.slice(0, AFQ.n);
  el.innerHTML = `<div class="affh"><span>${n} produit${n > 1 ? 's' : ''} choisi${n > 1 ? 's' : ''}</span><span><button data-act="aftout">Tout cocher</button>${n ? ' · <button data-act="afrien">Tout décocher</button>' : ''}</span></div>
   <div class="card affl">${vis.map(p => { const id = idA(p), on = !!AFF.sel[id], u = AFF.kilo ? affUnite(p) : null;
     return `<div class="afr${on ? ' on' : ''}"><label><input type="checkbox" data-act="afsel" data-id="${esc(id)}" ${on ? 'checked' : ''}>${vign(p)}<span class="tx"><span class="n">${esc(p.nom)}</span>${u ? `<span class="d">${esc(u.t)}</span>` : ''}</span><b>${f3(pv(p))}</b></label>
     ${on && AFF.barre ? `<span class="afo">Ancien prix <input class="nb" inputmode="decimal" data-old="${esc(id)}" value="${affOld(id) ? String(affOld(id)).replace('.', ',') : ''}" placeholder="—"></span>` : ''}</div>`; }).join('') || '<div class="empty">Aucun produit avec un prix de vente.</div>'}</div>
   ${L2.length > vis.length ? `<button class="more" data-act="afplus">Afficher plus (${L2.length - vis.length})</button>` : ''}`;
  vignettes(el);
  el.querySelectorAll('[data-old]').forEach(i => i.addEventListener('input', () => { const s = AFF.sel[i.dataset.old]; if (!s) return; const v = num(i.value); s.o = v > 0 ? r3(v) : 0; svAFF(); }));
  const pg = affPages(), b = $('afN'); if (b) b.textContent = n ? `Aperçu avant impression (${pg} page${pg > 1 ? 's' : ''})` : 'Cochez des produits';
}

/* ---------- PDF ---------- */
/* 1.3.7 : texte arabe dans les PDF. Les polices PDF de base n'ont pas l'arabe (« ???? ») :
   le texte qui contient de l'arabe est dessiné par le téléphone (lettres liées, droite à gauche) puis posé en image nette. */
const AR_RE = /[֐-ࣿﭐ-﷿ﹰ-﻿]/;
const cvFont = (sz, b) => (b ? '700 ' : '400 ') + sz + 'px Roboto, "Noto Sans Arabic", "Noto Naskh Arabic", Arial, sans-serif';
let CVX = null; const cvW = (t, sz, b) => { CVX = CVX || document.createElement('canvas').getContext('2d'); CVX.font = cvFont(sz, b); return CVX.measureText(t).width; };
function cvWrap(t, sz, b, w, max) { const mots = String(t).split(/\s+/).filter(Boolean), L2 = []; let cur = '';
  for (const m of mots) { const x = cur ? cur + ' ' + m : m; if (cvW(x, sz, b) <= w) cur = x; else { if (cur) L2.push(cur); cur = m; } } if (cur) L2.push(cur);
  if (L2.length > max) { L2.length = max; let l = L2[max - 1]; while (l.length > 1 && cvW(l + '…', sz, b) > w) l = l.slice(0, -1); L2[max - 1] = l + '…'; } return L2; }
const cvFit = (t, sz, b, w) => { t = String(t); if (cvW(t, sz, b) <= w) return t; while (t.length > 1 && cvW(t + '…', sz, b) > w) t = t.slice(0, -1); return t + '…'; };
async function cvDraw(doc, pg, lines, x, yBase, sz, b, col, lh, align, boxW) {
  const K = 4, asc = sz * 0.98, desc = sz * 0.4, mw = Math.max(1, ...lines.map(l => cvW(l, sz, b))), h = (lines.length - 1) * lh + asc + desc;
  const c = document.createElement('canvas'); c.width = Math.ceil((mw + 2) * K); c.height = Math.ceil(h * K); const g = c.getContext('2d');
  g.scale(K, K); g.font = cvFont(sz, b); g.fillStyle = col || '#2b2b2b'; g.textBaseline = 'alphabetic';
  lines.forEach((l, j) => g.fillText(l, align === 'r' ? mw - cvW(l, sz, b) : align === 'c' ? (mw - cvW(l, sz, b)) / 2 : 0, asc + j * lh));
  const im = await doc.embedPng(c.toDataURL('image/png')), w = c.width / K, x0 = align === 'r' ? x + (boxW || 0) - w : align === 'c' ? x + ((boxW || 0) - w) / 2 : x;
  pg.drawImage(im, { x: x0, y: yBase - desc - (lines.length - 1) * lh, width: w, height: c.height / K });
}
async function cvFile(doc, Q) { for (const q of Q) await cvDraw(doc, q.pg, [cvFit(q.t, q.sz, q.b, q.w)], q.x, q.y, q.sz, q.b, q.col, 0, q.al, q.w); }
async function affImage(doc, p, cache) {
  if (!p.pid) return null; if (cache.has(p.pid)) return cache.get(p.pid);
  const prom = (async () => { const d = await PH.get(p.pid); if (!d) return null;
    const jpg = await new Promise(ok => { const im = new Image(); im.onload = () => { const s = Math.min(1, 400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.88)); }; im.onerror = () => ok(null); im.src = d; });
    if (!jpg) return null; const bin = atob(jpg.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); try { return await doc.embedJpg(u8); } catch (e) { return null; } })();
  cache.set(p.pid, prom); return prom;
}
async function pdfAffiches() {
  const P = affChoisis(); if (!P.length) { toast('Cochez au moins un produit'); return; }
  if (!window.PDFLib) { toast('Module PDF absent'); return; }
  toast('Préparation du PDF…');
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib, doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const ok = s => Array.from(String(s)).map(c => { try { F.encodeText(c); return c; } catch (e) { const n = c.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { F.encodeText(n); return n; } catch (x) { return '?'; } } }).join('');
  const OR = rgb(0.91, 0.35, 0.05), OR2 = rgb(1, 0.54, 0.24), ORF = rgb(0.76, 0.25, 0.05), NO = rgb(0.17, 0.17, 0.17), GR = rgb(0.48, 0.44, 0.4), BL = rgb(1, 1, 1), CR = rgb(1, 0.95, 0.91), CR2 = rgb(0.99, 0.92, 0.87), BO = rgb(0.94, 0.86, 0.8);
  const W = 595.28, H = 841.89, cache = new Map(), date = new Date().toLocaleDateString('fr-FR');
  let pg;
  const T = (s, x, y, sz, f, c, o) => pg.drawText(ok(s), Object.assign({ x, y, size: sz, font: f || F, color: c || NO }, o || {}));
  const wd = (s, sz, f) => (f || F).widthOfTextAtSize(ok(s), sz);
  const TC = (s, cx, y, sz, f, c) => T(s, cx - wd(s, sz, f) / 2, y, sz, f, c);
  const TRr = (s, xr, y, sz, f, c) => T(s, xr - wd(s, sz, f), y, sz, f, c);
  const RR = (x, y, w, h, r, o) => pg.drawSvgPath(`M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`, Object.assign({ x, y: y + h }, o));
  const wrap = (s, sz, f, w, max) => { const mots = ok(s).split(/\s+/), L2 = []; let cur = '';
    for (const m of mots) { const t = cur ? cur + ' ' + m : m; if (wd(t, sz, f) <= w) cur = t; else { if (cur) L2.push(cur); cur = m; } } if (cur) L2.push(cur);
    if (L2.length > max) { L2.length = max; let l = L2[max - 1]; while (l.length > 1 && wd(l + '…', sz, f) > w) l = l.slice(0, -1); L2[max - 1] = l + '…'; } return L2; };
  const fit = (s, sz, f, w) => { s = ok(s); if (wd(s, sz, f) <= w) return s; while (s.length > 1 && wd(s + '…', sz, f) > w) s = s.slice(0, -1); return s + '…'; };
  const prix = v => { const [a, b] = f3(v).split(','); return [a, b]; };
  const img = async (p, cx, cy, mw, mh) => { const im = await affImage(doc, p, cache); if (!im) return false; const s = Math.min(mw / im.width, mh / im.height); const w = im.width * s, h = im.height * s; pg.drawImage(im, { x: cx - w / 2, y: cy - h / 2, width: w, height: h }); return true; };
  const logo = (x, y, s) => { const k = s / 64; [[8, 40, 10, 18], [23, 32, 10, 26], [38, 25, 10, 33]].forEach(([a, b, c, d]) => pg.drawRectangle({ x: x + a * k, y: y + (64 - b - d) * k, width: c * k, height: d * k, color: OR }));
    pg.drawSvgPath('M6 34 L20 21 L29 29 L47 11', { x, y: y + s, scale: k, borderColor: OR2, borderWidth: 6 * k }); pg.drawSvgPath('M40 7 L56 4 L53 20 Z', { x, y: y + s, scale: k, color: OR2 }); };
  const barre = (s, x, y, sz, c) => { T(s, x, y, sz, F, c || GR); pg.drawLine({ start: { x: x - 1, y: y + sz * 0.32 }, end: { x: x + wd(s, sz) + 1, y: y + sz * 0.32 }, thickness: Math.max(0.8, sz / 11), color: rgb(0.84, 0.2, 0.2) }); };
  const unite = p => AFF.kilo ? affUnite(p) : null;

  if (AFF.f === 'A') {                         // 24 étiquettes : 4 colonnes x 6 lignes
    const M = 22, top = 36, cols = 4, rows = 6, gap = 7, cw = (W - 2 * M - (cols - 1) * gap) / cols, ch = (H - 2 * M - top - 12 - (rows - 1) * gap) / rows;
    for (let i = 0; i < P.length; i++) {
      if (i % 24 === 0) { pg = doc.addPage([W, H]); logo(M, H - M - 24, 24); T('SUPERETTE EL HANA', M + 30, H - M - 12, 12, FB); T('Étiquettes de prix · à découper', M + 30, H - M - 23, 7.5, F, GR); TRr(date, W - M, H - M - 12, 8, F, GR); }
      const p = P[i], k = i % 24, c = k % cols, r = Math.floor(k / cols), x = M + c * (cw + gap), y = H - M - top - (r + 1) * ch - r * gap;
      RR(x, y, cw, ch, 8, { color: BL, borderColor: BO, borderWidth: 1 });
      const ih = ch * 0.42; RR(x + 3, y + ch - ih - 3, cw - 6, ih, 6, { color: CR });
      await img(p, x + cw / 2, y + ch - 3 - ih / 2, cw - 20, ih - 8);
      /* 1.3.8 : plus de nom de catégorie sur les étiquettes */
      if (AR_RE.test(p.nom)) await cvDraw(doc, pg, cvWrap(p.nom, 8, true, cw - 12, 2), x + 6, y + ch - ih - 15, 8, true, '#2b2b2b', 9.5);
      else { const nl = wrap(p.nom, 8, FB, cw - 12, 2); nl.forEach((l, j) => T(l, x + 6, y + ch - ih - 15 - j * 9.5, 8, FB)); }
      const u = unite(p); if (u) T(u.t, x + 6, y + 27, 6, F, GR);
      const bh = 21; RR(x, y, cw, bh, 8, { color: OR }); pg.drawRectangle({ x, y: y + bh - 8, width: cw, height: 8, color: OR });
      const [a, b] = prix(pv(p)), sA = 15, sB = 9, wA = wd(a, sA, FB), wB = wd(',' + b, sB, FB), wD = wd('DT', 6, FB), xr = x + cw - 6;
      T('DT', xr - wD, y + 6, 6, FB, BL); T(',' + b, xr - wD - 2 - wB, y + 6, sB, FB, BL); T(a, xr - wD - 2 - wB - wA, y + 6, sA, FB, BL);
      const o = AFF.barre ? affOld(idA(p)) : 0; if (o > pv(p)) barre(f3(o), x + 6, y + 7, 7.5, BL); else T('PRIX', x + 6, y + 7.5, 6, FB, BL);
    }
  } else if (AFF.f === 'B') {                  // 2 affiches par page
    const hh = H / 2;
    const affiche = async (p, y0) => {
      pg.drawRectangle({ x: 0, y: y0, width: W, height: hh, color: rgb(1, 0.97, 0.94) });
      pg.drawCircle({ x: W - 110, y: y0 + hh - 20, size: 190, color: OR });
      pg.drawRectangle({ x: 0, y: y0 + hh - 1, width: W, height: 1, color: rgb(1, 0.97, 0.94) });
      pg.drawSvgPath(`M0,30 L${W},0 L${W},75 L0,75 Z`, { x: 0, y: y0 + 75, color: NO });
      logo(34, y0 + hh - 52, 26); T('SUPERETTE EL HANA', 66, y0 + hh - 42, 12.5, FB, NO);
      const cc = (cat(p) || 'Produit').toUpperCase(), cw2 = wd(cc, 8.5, FB) + 18; RR(34, y0 + hh - 100, cw2, 18, 9, { color: NO }); T(cc, 43, y0 + hh - 94, 8.5, FB, BL);
      const arN = AR_RE.test(p.nom), nl = arN ? cvWrap(p.nom, 28, true, 280, 2) : wrap(p.nom, 28, FB, 280, 2);
      if (arN) await cvDraw(doc, pg, nl, 34, y0 + hh - 132, 28, true, '#2b2b2b', 31); else nl.forEach((l, j) => T(l, 34, y0 + hh - 132 - j * 31, 28, FB));
      const py = y0 + hh - 132 - nl.length * 31 - 70;
      const o = AFF.barre ? affOld(idA(p)) : 0; if (o > pv(p)) { T('au lieu de', 36, py + 76, 10, F, GR); barre(f3(o) + ' DT', 92, py + 76, 14, rgb(0.35, 0.33, 0.31)); }
      const [a, b] = prix(pv(p)); T(a, 32, py, 86, FB, OR); const wa = wd(a, 86, FB); T(',' + b, 34 + wa, py + 34, 32, FB, OR); T('DT', 36 + wa, py + 6, 18, FB, NO);
      const u = unite(p); if (u) T(u.t, 36, py - 20, 11, FB, GR);
      const cx = W - 150, cy = y0 + hh / 2 + 22; pg.drawCircle({ x: cx, y: cy - 5, size: 108, color: rgb(0.95, 0.89, 0.83) }); pg.drawCircle({ x: cx, y: cy, size: 105, color: BL });
      await img(p, cx, cy, 150, 160);
      T('Le bon prix, tous les jours', 34, y0 + 18, 10.5, FB, BL); TRr('El Menzah 7', W - 34, y0 + 18, 10.5, FB, OR2);
    };
    for (let i = 0; i < P.length; i += 2) {        // le bas d'abord : l'affiche du haut recouvre ce qui déborde
      pg = doc.addPage([W, H]); if (P[i + 1]) await affiche(P[i + 1], 0); await affiche(P[i], hh);
      if (P[i + 1]) for (let d = 10; d < W; d += 12) pg.drawLine({ start: { x: d, y: hh }, end: { x: d + 6, y: hh }, thickness: 0.8, color: rgb(0.75, 0.68, 0.62) });
    }
  } else {                                      // C : tableau des prix
    const M = 30, colW = (W - 2 * M - 24) / 2, rh = 30, foot = 30;
    const groups = []; P.forEach(p => { const c = cat(p) || 'Autres'; let g = groups.find(g => g.c === c); if (!g) groups.push(g = { c, l: [] }); g.l.push(p); });
    let col = 0, y = 0, x = M, first = true;
    const newPage = () => { pg = doc.addPage([W, H]); const hb = first ? 118 : 46;
      pg.drawRectangle({ x: 0, y: H - hb, width: W, height: hb, color: NO }); pg.drawCircle({ x: W - 40, y: H - 10, size: first ? 120 : 50, color: OR });
      if (first) { RR(M, H - 88, 56, 56, 14, { color: BL }); logo(M + 7, H - 81, 42); T('NOS PRIX', M + 72, H - 58, 26, FB, BL); T('Supérette El Hana · El Menzah 7', M + 72, H - 76, 11, F, rgb(0.85, 0.81, 0.78)); TRr('Mis à jour le ' + date, W - M, H - 104, 9.5, FB, BL); }
      else { T('NOS PRIX', M, H - 30, 16, FB, BL); TRr('Supérette El Hana', W - M - 70, H - 30, 10, F, BL); }
      pg.drawRectangle({ x: 0, y: 0, width: W, height: foot - 6, color: CR2 }); T('Prix en dinars tunisiens (DT), TTC', M, 9, 9, FB, ORF); TRr('Merci de votre visite !', W - M, 9, 9, FB, ORF);
      col = 0; x = M; y = H - hb - 20; first = false; };
    newPage(); let yStart = y;
    const place = h => { if (y - h < foot + 4) { if (col === 0) { col = 1; x = M + colW + 24; y = yStart; } else { newPage(); yStart = y; } } };
    for (const g of groups) {
      place(22 + rh); pg.drawRectangle({ x, y: y - 16, width: 4, height: 15, color: OR }); const ct = g.c.toUpperCase(); T(ct, x + 10, y - 12, 10, FB, ORF);
      pg.drawLine({ start: { x: x + 16 + wd(ct, 10, FB), y: y - 8 }, end: { x: x + colW, y: y - 8 }, thickness: 0.8, color: BO }); y -= 24;
      for (const p of g.l) { place(rh);
        RR(x, y - 26, 26, 26, 6, { color: CR }); await img(p, x + 13, y - 13, 22, 22);
        const pr = f3(pv(p)), pw = wd(pr, 10.5, FB) + 12; RR(x + colW - pw, y - 21, pw, 16, 4, { color: NO }); T(pr, x + colW - pw + 6, y - 16.5, 10.5, FB, BL);
        let xr = x + colW - pw - 6; const o = AFF.barre ? affOld(idA(p)) : 0; if (o > pv(p)) { const s = f3(o), sw = wd(s, 8.5); barre(s, xr - sw, y - 16, 8.5); xr -= sw + 8; }
        const u = unite(p); if (AR_RE.test(p.nom)) await cvDraw(doc, pg, [cvFit(p.nom, 9.5, true, xr - x - 34)], x + 32, y - (u ? 12 : 16), 9.5, true, '#2b2b2b', 0); else T(fit(p.nom, 9.5, FB, xr - x - 34), x + 32, y - (u ? 12 : 16), 9.5, FB); if (u) T(u.t, x + 32, y - 22, 6.5, F, GR);
        pg.drawLine({ start: { x, y: y - rh + 1 }, end: { x: x + colW, y: y - rh + 1 }, thickness: 0.5, color: rgb(0.95, 0.9, 0.86) }); y -= rh; }
      y -= 8;
    }
  }
  const pages = doc.getPages(); if (pages.length > 1) pages.forEach((p, i) => p.drawText(ok((i + 1) + ' / ' + pages.length), { x: W / 2 - 10, y: AFF.f === 'C' ? 30 : 8, size: 7, font: F, color: GR }));
  await partagerPdf('Prix_' + { A: 'Etiquettes', B: 'Affiches', C: 'Tableau' }[AFF.f] + '_' + new Date().toISOString().slice(0, 10) + '.pdf', await doc.save());
}

/* --- Exécuter l'inventaire : code-barres ou nom, quantité, Valider --- */
let SAI = { p: null }, SAIL = null, SAIQ = false, SAIM = LS.get('invmode', 'q');
/* 1.2.2 : inventaire rapide (modèle B) : scanner, puis toucher la quantité */
function bip(ok = true) { try { const A = window.__ac || (window.__ac = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), g = A.createGain(); o.frequency.value = ok ? 1250 : 380; g.gain.value = .12; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + (ok ? .09 : .25)); } catch (e) {} try { navigator.vibrate && navigator.vibrate(ok ? 50 : [80, 60, 80]); } catch (e) {} }
function ecranSaisie(m) { document.body.classList.remove('kpkb');
  entete('Exécuter inventaire', 'Inventaire rapide', 'accueil');
  const derniers = INV.lignes.slice(0, 5);
  m.innerHTML = `<div class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px">
   <div class="seg qk-mode"><button data-act="saimode" data-m="1" class="${SAIM === '1' ? 'on' : ''}">+1 par scan</button><button data-act="saimode" data-m="q" class="${SAIM !== '1' ? 'on' : ''}">Avec quantité</button></div>
   <div class="fld"><span>Code-barres ou nom du produit</span><div class="row" style="align-items:flex-start"><div class="ac grow"><label class="search">${ic('search', 20)}<input id="sQ" type="search" enterkeyhint="next" autocomplete="off" placeholder="Scanner ou taper…"></label><div class="ac-l" id="sAc" hidden></div></div><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scansai" aria-label="Scanner avec la caméra">${ic('cam')}</button></div></div>
   <div id="sSel"></div>
   <div id="sQk"></div>
   <div id="sAut" ${SAIQ ? '' : 'hidden'} style="display:flex;flex-direction:column;gap:12px"><label class="fld gros"><span>Autre quantité</span><span class="in"><input id="sQte" class="nb" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0"></span></label>
   <button class="btn ok w" style="height:58px;font-size:18px" data-act="saival">${ic('check', 22, '#fff')}Valider</button></div></div>
  ${(() => { const nb = INV.lignes.length, pc = INV.lignes.reduce((a, l) => a + (+l.quantite || 0), 0); return `<div class="qk-tot"><span>Articles : <b>${nb}</b></span>${SAIL ? '<button class="qk-ann" data-act="saiann">↶ Annuler</button>' : ''}<span>Pièces : <b>${String(r3(pc)).replace('.', ',')}</b></span></div>`; })()}
  <div class="row" style="justify-content:space-between;margin-top:4px"><span class="lbl">Derniers comptés</span><a href="#inventaire" style="font-size:13px;font-weight:700">Voir le tableau (${INV.lignes.length})</a></div>
  <div class="list">${derniers.length ? derniers.map(l => { const p = ligneInvP(l); return `<div class="it"><span class="tx"><span class="n">${esc(p ? p.nom : l.nom)}</span></span><span class="px"><b>${String(l.quantite).replace('.', ',')}</b></span></div>`; }).join('') : '<div class="empty">Aucune saisie pour l’instant.</div>'}</div>`;
  const q = $('sQ'), ac = $('sAc'), qt = $('sQte');
  dessSel();
  let tS = 0; const sugS = v => {
    const r = chercher(v, '', 150); ac.innerHTML = (r.total > 1 ? `<div class="ac-n">${r.total} produit${r.total > 1 ? 's' : ''}${r.total > 150 ? ' — précisez le nom' : ''}</div>` : '') + r.res.map(p => `<button data-act="saisel" data-id="${esc(idA(p))}">${vign(p)}<span class="tx"><span class="n">${surligner(p.nom, v)}</span><span class="d">${f3(p.prix)} achat</span></span></button>`).join('') || `<div class="empty">Rien trouvé pour « ${esc(v)} »</div>`; ac.hidden = false; vignettes(ac); };
  /* 1.2.3 : que des chiffres = scan en cours probable : suggestions différées, l'écran ne se fige pas pendant le scan */
  q.addEventListener('input', () => { if (SAI.p && q.value !== SAI.p.nom) { SAI.p = null; dessSel(); } const v = q.value.trim(); clearTimeout(tS); if (v.length < 2 || SAI.p) { ac.hidden = true; return; }
    if (/^\d+$/.test(v)) { tS = setTimeout(() => { if (q.value.trim() === v && document.activeElement === q) sugS(v); }, 350); return; } sugS(v); });
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(tS); const v = q.value.trim(); if (!v) return;
    const p = parCode(v) || (() => { const r = chercher(v, '', 2); return r.total === 1 ? r.res[0] : null; })();
    if (p) choisirSaisie(p, /^\d{6,}$/.test(v) ? v : ''); else if (/^\d{4,}$/.test(v)) inconnu(v); });
  qt.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault();
    const v = qt.value.trim(); if (/^\d{7,}$/.test(v)) { qt.value = ''; const p = parCode(v); if (p) choisirSaisie(p, v); else { bip(false); inconnu(v); } return; } /* code-barres scanné dans la case quantité */
    validerSaisie(); });
  setTimeout(() => { const ku = SAI.f === 'c' && $('kC') ? $('kC') : $('kU'); (SAI.p && SAIQ ? qt : SAI.p && ku ? ku : q).focus(); }, 80);
}
/* 1.2.8 : Vérificateur de prix */
let VER = { id: null };
function ecranVerif(m) {
  entete('Vérificateur de prix', 'Scanner ou chercher un article', 'accueil');
  const p = VER.id ? trouverId(VER.id) : null, f = v => v > 0 ? f3(v) : '—', vt = p ? pv(p) : 0;
  m.innerHTML = `<div class="ac ver-s"><div class="row" style="align-items:flex-start"><div class="ac grow"><label class="search">${ic('search', 20)}<input id="vQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="Nom ou code-barres…" value="${p ? esc(VER.q || '') : ''}"></label><div class="ac-l" id="vAc" hidden></div></div><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scanverif" aria-label="Scanner avec la caméra">${ic('cam')}</button></div></div>
   ${p ? `<div class="ver-ph"><div class="ver-img"${p.pid ? ` data-ph="${esc(p.pid)}"` : ''}><span>${initiales(p.nom)}</span></div><div class="ver-n">${esc(p.nom)}</div></div>`
       : `<div class="ver-ph ver-vide"><div class="ver-ic">▮▮▮</div><div>Scannez un article<br>ou tapez son nom</div></div>`}
   <div class="ver-px">${p ? `<label class="ver-b"><small>Prix d’achat ✎</small><input id="vA" class="nb" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="—" value="${+p.prix > 0 ? f3(+p.prix) : ''}"></label><label class="ver-b v"><small>Prix de vente ✎</small><input id="vV" class="nb" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="—" value="${vt > 0 ? f3(vt) : ''}"></label>`
       : `<div class="ver-b"><small>Prix d’achat</small><b>—</b></div><div class="ver-b v off"><small>Prix de vente</small><b>—</b></div>`}</div>
   ${p ? `<div class="ver-ct"><label class="ver-c"><small>Pièces par carton</small><input id="vCt" class="nb" type="text" inputmode="numeric" enterkeyhint="next" autocomplete="off" placeholder="0" value="${+p.carton > 0 ? esc(String(p.carton)) : ''}"></label><label class="ver-c"><small>Prix d’achat du carton</small><input id="vCtP" class="nb" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0,000" value="${+p.carton > 0 && +p.prix > 0 ? f3(r3(+p.prix * +p.carton)) : ''}"></label></div><div class="ver-cth" id="vCtH"></div><div class="ver-ct"><label class="ver-c"><small>Marge de bénéfice (%)</small><input id="vM" class="nb" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="30" value="${+p.prix > 0 && vt > 0 ? String(Math.round((vt - p.prix) / p.prix * 1000) / 10).replace('.', ',') : MARGE_DEF}"></label><div class="ver-c ver-bn"><small>Bénéfice</small><b id="vBn">${+p.prix > 0 && vt > 0 ? f3(vt - p.prix) : '—'}</b></div></div><div class="ver-cth" id="vMgH"></div>` : ''}
   <div class="ver-bt"><button class="btn" data-act="verclr" ${p ? '' : 'disabled'}>✕ Vider</button><button class="btn ver-mod" id="vOk" data-act="verok" ${p ? '' : 'disabled'}>${ic('check', 22, '#fff')}Valider</button></div>`;
  const q = $('vQ'), ac = $('vAc');
  let tV = 0; const sug = v => { const r = chercher(v, '', 100); ac.innerHTML = (r.total > 1 ? `<div class="ac-n">${r.total} produit${r.total > 1 ? 's' : ''}</div>` : '') + r.res.map(x => `<button data-act="versel" data-id="${esc(idA(x))}">${vign(x)}<span class="tx"><span class="n">${surligner(x.nom, v)}</span><span class="d">${pv(x) > 0 ? f3(pv(x)) + ' vente' : f3(x.prix) + ' achat'}</span></span></button>`).join('') || `<div class="empty">Rien trouvé pour « ${esc(v)} »</div>`; ac.hidden = false; vignettes(ac); };
  q.addEventListener('focus', () => q.select());
  q.addEventListener('input', () => { const v = q.value.trim(); clearTimeout(tV); if (v.length < 2) { ac.hidden = true; return; } if (/^\d+$/.test(v)) { tV = setTimeout(() => { if (q.value.trim() === v && document.activeElement === q) sug(v); }, 350); return; } sug(v); });
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(tV); const v = q.value.trim(); if (!v) return; verifCode(v); });
  if (!p) setTimeout(() => { if (R.r === 'verif' && document.activeElement !== q) q.focus(); }, 80);
  /* 1.2.9 : on touche un prix pour le modifier, puis Valider (ou ✓ du clavier) l'envoie au magasin */
  [['vA', +((p || {}).prix) || 0], ['vV', vt]].forEach(([id, v0]) => { const x = $(id); if (!x) return;
    const chg = () => { const a = $('vA'), b = $('vV'), d = s => r3(num(s.value) || 0); const ok = $('vOk'); if (ok) ok.classList.toggle('chg', d(a) !== r3(+p.prix || 0) || d(b) !== r3(vt) || (parseInt(($('vCt') || {}).value, 10) || 0) !== (parseInt(p.carton, 10) || 0)); };
    x.addEventListener('focus', () => { document.body.classList.add('kpkb'); setTimeout(() => { const r = x.closest('.ver-px'); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); x.closest('.ver-b').classList.add('ed'); x.dataset.old = x.value; x.placeholder = x.value || '—'; x.value = ''; }); /* l'ancien prix reste visible en gris ; on tape directement le nouveau */
    x.addEventListener('blur', () => { x.closest('.ver-b').classList.remove('ed'); if (!x.value.trim()) { x.value = x.dataset.old || ''; x.placeholder = '—'; } setTimeout(() => { if (!document.activeElement || !/^v(A|V|Ct|CtP|M)$/.test(document.activeElement.id)) document.body.classList.remove('kpkb'); }, 60); const n = num(x.value); if (x.value.trim() && isFinite(n) && n >= 0) x.value = f3(r3(n)); });
    x.addEventListener('input', chg);
    x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifValider(); } }); });
  /* 1.4.6 : marge de bénéfice modifiable — prix d'achat tapé → prix de vente = achat + marge (30 % par défaut), arrondi ; on peut ensuite le changer */
  let vT = !!(p && +p.prix > 0 && vt > 0), mT = false; const lireV = () => { const V = $('vV'); return num(V.value || V.dataset.old || V.placeholder); }, lireA = () => { const A = $('vA'); return num(A.value || A.dataset.old || A.placeholder); };
  const bn = () => { const B = $('vBn'); if (!B) return; const a = lireA(), v = lireV(); B.textContent = a > 0 && v > 0 ? f3(v - a) : '—'; };
  const autoV = () => { const A = $('vA'), V = $('vV'), M = $('vM'), H = $('vMgH'); if (!p || !A || !V || !M) return; if (vT) { const a1 = lireA(), v1 = lireV(); if (a1 > 0 && v1 > 0 && document.activeElement !== M) M.value = String(Math.round((v1 - a1) / a1 * 1000) / 10).replace('.', ','); bn(); return; } const a = num(A.value || A.dataset.old); if (!(a > 0)) return;
    let m = num(M.value); if (!mT) { m = MARGE_DEF; M.value = String(m); } else if (!isFinite(m)) return; /* 1.4.9 : marge effacée → le champ reste vide */
    V.value = f3(versHaut(a * (1 + m / 100), arrDe(VER.id))); V.dataset.old = V.value; if (H) H.textContent = 'Prix de vente calculé avec ' + String(m).replace('.', ',') + ' % de marge — vous pouvez le changer';
    bn(); const ok = $('vOk'); if (ok) ok.classList.add('chg'); };
  if ($('vM')) { const M = $('vM');
    $('vA').addEventListener('input', autoV);
    $('vV').addEventListener('input', e => { if (!e.isTrusted) return; vT = true; const H = $('vMgH'); if (H) H.textContent = ''; const a = lireA(), v = num($('vV').value); if (a > 0 && v > 0) M.value = String(Math.round((v - a) / a * 1000) / 10).replace('.', ','); bn(); });
    M.addEventListener('input', () => { mT = true; vT = false; autoV(); });
    M.addEventListener('focus', () => { document.body.classList.add('kpkb'); M.select(); setTimeout(() => { const r = M.closest('.ver-ct'); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); });
    M.addEventListener('blur', () => { if (!M.value.trim()) { const a = lireA(), v = lireV(); M.value = a > 0 && v > 0 ? String(Math.round((v - a) / a * 1000) / 10).replace('.', ',') : String(MARGE_DEF); mT = false; } setTimeout(() => { if (!document.activeElement || !/^v(A|V|Ct|CtP|M)$/.test(document.activeElement.id)) document.body.classList.remove('kpkb'); }, 60); });
    M.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifValider(); } }); }
  /* 1.4.4 : prix d'achat du carton → prix d'achat d'une pièce calculé tout seul */
  { const C = $('vCtP'), U = $('vCt'), A = $('vA'), H = $('vCtH'); if (C && U && A) {
    const aide = () => { const n = parseInt(U.value, 10) || 0, a = num(A.value || A.placeholder), c = num(C.value); H.textContent = n > 0 && a > 0 && C.value.trim() ? '= ' + f3(a) + ' DT la pièce (' + n + ' pièces)' : (c > 0 && !(n > 0) ? 'Indiquez les pièces par carton' : ''); };
    const ok = () => { const b = $('vOk'); if (b) b.classList.toggle('chg', r3(num(A.value || A.dataset.old || '') || 0) !== r3(+p.prix || 0) || (parseInt(U.value, 10) || 0) !== (parseInt(p.carton, 10) || 0)); };
    const calc = () => { const n = parseInt(U.value, 10) || 0, c = num(C.value); if (c > 0 && n > 0) { A.value = f3(r3(c / n)); A.dataset.old = A.value; autoV(); } aide(); ok(); };
    C.addEventListener('input', calc); U.addEventListener('input', () => { U.value = U.value.replace(/\D/g, '').slice(0, 4); if (C.value.trim()) calc(); else { aide(); ok(); } });
    A.addEventListener('input', () => { const n = parseInt(U.value, 10) || 0, a = num(A.value); if (n > 0 && a > 0) C.value = f3(r3(a * n)); aide(); });
    [U, C].forEach(x => { x.addEventListener('focus', () => { document.body.classList.add('kpkb'); x.select(); setTimeout(() => { const r = x.closest('.ver-ct'); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); });
      x.addEventListener('blur', () => { setTimeout(() => { if (!document.activeElement || !/^v(A|V|Ct|CtP|M)$/.test(document.activeElement.id)) document.body.classList.remove('kpkb'); }, 60); if (x === C) { const n = num(C.value); if (C.value.trim() && isFinite(n) && n >= 0) C.value = f3(r3(n)); } });
      x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (x === U) C.focus(); else verifValider(); } }); });
    aide(); } }
}
/* 1.4.13 : prix d'achat changé, prix de vente pas touché → on demande : garder le prix, garder la marge, ou écrire un autre prix */
let PV_OK = false;
function alertePrix(aOld, aNew, pvOld, pas, cb) { const m = (pvOld - aOld) / aOld * 100, mm = versHaut(aNew * (1 + m / 100), pas), mn = (pvOld - aNew) / aNew * 100, pc = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
  choisir('Prix d’achat changé : ' + f3(aOld) + ' → ' + f3(aNew) + ' DT', [
    { v: pvOld, l: 'Garder le prix de vente ' + f3(pvOld) + ' DT', n: 'marge ' + pc(mn) + ' %' },
    { v: mm, l: 'Garder la même marge (' + pc(m) + ' %)', n: f3(mm) + ' DT' },
    { v: -1, l: 'Écrire un autre prix de vente' }], cb); }
function verifValider() { const p = VER.id ? trouverId(VER.id) : null, a = $('vA'), b = $('vV'); if (!p || !a || !b) return;
  const lire = el => { const s = el.value.trim(); if (!s) return null; const n = num(s); return isFinite(n) && n >= 0 && n <= 1e6 ? r3(n) : NaN; };
  const na = lire(a), nv = lire(b); if (Number.isNaN(na)) { toast('Prix d’achat invalide'); a.focus(); return; } if (Number.isNaN(nv)) { toast('Prix de vente invalide'); b.focus(); return; }
  const nC = $('vCt') ? (parseInt($('vCt').value, 10) || 0) : (parseInt(p.carton, 10) || 0), cc = nC !== (parseInt(p.carton, 10) || 0);
  const ca = na !== null && na !== r3(+p.prix || 0), cv = nv !== null && nv !== r3(pv(p)); if (!ca && !cv && !cc) { toast('Aucun prix changé'); return; }
  if (ca && !cv && !PV_OK && +p.prix > 0 && pv(p) > 0) { alertePrix(r3(+p.prix), na, r3(pv(p)), arrDe(VER.id), v => { const B = $('vV'); if (!B) return; if (v < 0) { B.focus(); return; } B.value = f3(v); PV_OK = true; try { verifValider(); } finally { PV_OK = false; } }); return; }
  if (ca || cc) { const q = Object.assign({}, p, ca ? { prix: na } : {}, { carton: nC }); const det = []; if (ca) det.push({ av: f3(p.prix), ap: f3(na) }); if (cc) det.push({ ap: nC > 0 ? 'Carton de ' + nC : 'Sans carton' });
    if (!envoyer({ liste: [q] }, p.nom + (ca ? ' · achat' : ' · carton'), det)) return; }
  if (cv) { const e = Object.assign({ poids: false, codes: [], cat: '' }, ex(p), { pv: nv }); if (!envoyer({ extra: { [cleA(p)]: e } }, p.nom + ' · vente', [{ av: pv(p) ? f3(pv(p)) : '—', ap: f3(nv) }])) return; }
  bip(); toast((ca && cv ? 'Prix d’achat et de vente enregistrés' : ca ? 'Prix d’achat enregistré : ' + f3(na) : cv ? 'Prix de vente enregistré : ' + f3(nv) : 'Carton enregistré') + ' → envoyé au magasin');
  const a2 = document.activeElement; if (a2 && a2.blur) a2.blur(); document.body.classList.remove('kpkb'); VER = { id: null }; rendre(); } /* après Valider, l'écran se vide : prêt pour l'article suivant */
function verifMontrer(p, q) { VER = { id: idA(p), q: q || p.nom }; bip(); const a = document.activeElement; if (a && a.blur) a.blur(); rendre(); }
function verifCode(v) { const p = parCode(v) || (/^\d{4,}$/.test(v) ? null : (() => { const r = chercher(v, '', 2); return r.total === 1 ? r.res[0] : null; })());
  if (p) { verifMontrer(p, v); return; } if (/^\d{4,}$/.test(v)) { bip(false); VER = { id: null }; rendre(); inconnu(v); return; } /* code inconnu : l'écran se vide, puis on propose de créer */ const ac = $('vAc'); if (ac) ac.hidden = false; }
/* 1.2.5 : après le scan, un pavé s'ouvre : cartons + pièces, cumulés en quantité totale */
const kpCt = () => (SAI.p && Number(SAI.p.carton) > 1 ? Number(SAI.p.carton) : 0);
const kpTot = () => r3((Number(SAI.c) || 0) * kpCt() + (Number(SAI.u) || 0));
function dessQk() { const el = $('sQk'); if (!el) return; const p = SAI.p; { const cd = el.closest('.card'); if (cd) cd.classList.toggle('kpon', !!(p && SAIM !== '1')); } if (!p || SAIM === '1') { el.innerHTML = ''; return; }
  const ct = kpCt(), f = SAI.f || 'u', d = l => { const x = INV.lignes.find(l => ligneInvP(l) === p); return x ? +x.quantite : 0; }, deja = d(), tot = kpTot(), aff = v => String(v || '0').replace('.', ',');
  el.innerHTML = `<div class="kp">
   <div class="kp-f"><label class="${ct ? '' : 'off'}"><small>📦 Cartons${ct ? ' × ' + ct : ''}</small>${ct ? `<input id="kC" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" placeholder="0" value="${esc(SAI.c || '')}">` : '<button type="button" class="kp-def" data-act="kpdef">Définir le carton</button>'}</label><span class="kp-plus">+</span><label><small>Pièces</small><input id="kU" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" placeholder="0" value="${esc(SAI.u || '')}"></label></div>
   <div class="kp-t" id="kT"></div>
   <button class="btn ok w kp-ok" id="kOk" data-act="kpok">${ic('check', 22, '#fff')}<span>Valider</span></button></div>`;
  const maj = () => { const tt = kpTot(), dj = d(); $('kT').innerHTML = `Total : <b>${aff(tt)}</b> pièce${tt > 1 ? 's' : ''}${dj ? ` <span>· déjà compté ${aff(dj)} → <b>${aff(r3(dj + tt))}</b></span>` : ''}`; $('kOk').disabled = !(tt > 0); $('kOk').querySelector('span').textContent = 'Valider' + (tt > 0 ? ' ' + aff(tt) : ''); };
  [['kC', 'c'], ['kU', 'u']].forEach(([id, f]) => { const x = $(id); if (!x) return;
    x.addEventListener('focus', () => document.body.classList.add('kpkb')); x.addEventListener('blur', () => setTimeout(() => { if (!document.activeElement || !/^k[CU]$/.test(document.activeElement.id)) document.body.classList.remove('kpkb'); }, 50));
    x.addEventListener('input', () => { const v = x.value.replace(/[^\d]/g, ''); if (v.length > 6) return; /* 7 chiffres ou plus : c'est un code-barres qui arrive */ SAI[f] = v.slice(0, 5); maj(); });
    x.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const v = x.value.trim();
      if (/^\d{7,}$/.test(v)) { x.value = SAI[f] || ''; const p2 = parCode(v); if (p2) choisirSaisie(p2, v); else { bip(false); inconnu(v); } return; }
      if (kpTot() > 0) validerSaisie(kpTot()); }); });
  maj(); }
function dessSel() { dessQk(); const el = $('sSel'); if (!el) return; const p = SAI.p;
  el.innerHTML = p ? `<div class="sel">${vign(p)}<span class="tx"><span class="n">${esc(p.nom)}</span><span class="d">${Number(p.carton) > 1 ? 'Carton de ' + Number(p.carton) + ' · ' : 'Achat ' + f3(p.prix) + ' · '}déjà compté : <b>${(() => { const l = INV.lignes.find(l => ligneInvP(l) === p); return l ? String(l.quantite).replace('.', ',') : '0'; })()}</b></span></span></div>` : ''; vignettes(el); }
function choisirSaisie(p, code) { if (SAI.p && SAIM !== '1' && kpTot() > 0) validerSaisie(kpTot()); /* nouveau scan : la quantité tapée pour l'article précédent est enregistrée */
  SAI.p = p; SAI.code = code || ''; SAI.c = ''; SAI.u = ''; SAI.f = 'u'; SAIQ = false; if (SAIM === '1') { validerSaisie(1); return; } bip(); const q = $('sQ'), ac = $('sAc'); if (q) q.value = ''; if (ac) { ac.hidden = true; ac.innerHTML = ''; } const au = $('sAut'); if (au) au.hidden = true; dessSel(); const ku = $('kU'); if (ku && SAIM !== '1') { ku.focus(); try { ku.click(); } catch (e) {} } else if (q) q.focus(); }
function inconnu(c) { confirmer('Code-barres inconnu', `Aucun produit n’a le code <b>${esc(c)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(c))); }
function validerSaisie(nRapide) {
  const p = SAI.p, qt = $('sQte'); if (!p) { toast('Choisissez d’abord un produit'); const q = $('sQ'); if (q) q.focus(); return; }
  const n = nRapide > 0 ? nRapide : num(qt.value); if (!(n > 0) || n > 99999) { bip(false); toast('Quantité invalide'); qt.focus(); return; }
  const l = INV.lignes.find(l => ligneInvP(l) === p); SAIL = { p, n, nouv: !l }; if (l) l.quantite = r3(l.quantite + n); else INV.lignes.unshift({ code: p.code || '', nom: p.nom, quantite: r3(n) });
  if (l) { INV.lignes.splice(INV.lignes.indexOf(l), 1); INV.lignes.unshift(l); }
  LS.set('inv', INV); bip(); toast(p.nom + ' : ' + String(l ? l.quantite : n).replace('.', ',') + ' ✓'); SAI = { p: null, code: SAIM === '1' ? SAI.code : '' }; SAIQ = false; rendre();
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
const pluriel = (u, n) => (n > 1 && /^\S+ (de |d')/.test(u) ? u.replace(/^(\S+?)(?<![sxz])(?= )/i, '$1s') : n > 1 && !/[sxz]$/i.test(u) ? u.replace(/^(\S+)/, '$1s') : u);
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
/* 1.4.11 : liste « Nature » (la même que sur le PC) */
const NATURES = [['paquet'], ['sachet'], ['sac'], ['stick'], ['dosette'], ['rouleau'], ['boîte'], ['canette'], ['bocal'], ['pot'], ['barquette'], ['gobelet'], ['tube'], ['bidon'], ['bouteille'], ['vaporisateur'], ['pièce'], ['unité'], ['pack'], ['fardeau'], ['carton'], ['caisse'], ['plateau'], ['tranche'], ['kg', 'kilogramme (kg)'], ['g', 'gramme (g)'], ['brique'], ['flacon'], ['tablette'], ['barre'], ['blister'], ['plaquette'], ["boîte d'œufs"], ['paquet de cigarettes']];
const natT = u => { if (!u) return ''; const n = NATURES.find(x => x[0] === u); return n ? (n[1] || n[0]) : u; };
const btnListe = (id, txt, act) => `<button type="button" class="dd" id="${id}" data-act="${act}"><span>${esc(txt)}</span>${ic('down', 22)}</button>`;
/* 1.6.3 : affichage des produits en liste ou en grille (photos), choix gardé */
let VUE_ART = LS.get('vueArt', 'liste');
function tuileArticle(p) { const l = initiales(p.nom).slice(0, 1);
  return `<a class="ga" href="${ARTICLE(p)}"><span class="ga-ph"${p.pid ? ` data-ph="${esc(p.pid)}"` : ''}><i>${l}</i></span><span class="ga-l"><b>${esc(p.nom)}</b><small>${f3(p.prix)}</small></span></a>`; }
function ecranArticles(m) {
  entete('Liste des produits', L.length.toLocaleString('fr-FR') + ' articles');
  const cats = categories(), r = chercher('', Q.cat, Q.n), gr = VUE_ART === 'grille';
  m.innerHTML = `<div class="row"><a class="search grow" href="#recherche">${ic('search', 20)}Chercher par nom</a><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scanfiche" aria-label="Scanner un code-barres">${ic('scan')}</button></div>
  <div class="row" style="gap:10px;align-items:stretch">${btnListe('catB', (Q.cat || 'Toutes les catégories') + ' · ' + r.total.toLocaleString('fr-FR') + ' articles', 'catpick')}<span class="vue-b"><button type="button" class="${gr ? '' : 'on'}" data-act="vueliste" aria-label="Liste" aria-pressed="${!gr}">${ic('list', 22)}</button><button type="button" class="${gr ? 'on' : ''}" data-act="vuegrille" aria-label="Grille" aria-pressed="${gr}">${ic('grid', 22)}</button></span></div>
  <div class="${gr ? 'gas' : 'cas'}">${r.res.map(gr ? tuileArticle : carteArticle).join('') || '<div class="card empty">Aucun article.</div>'}</div>
  ${r.total > r.res.length ? `<button class="more" data-act="plus" id="plusArt">Afficher plus (${r.total - r.res.length} restants)</button>` : ''}
  <a class="btn ok w" href="#ajout">${ic('plus', 22, '#fff')}Ajouter un produit</a>`;
}
function ecranRecherche(m) {
  const cible = { prix: 'Changer un prix', inventaire: 'Inventaire' }[Q.cible] || 'Articles';
  entete('Recherche par nom', cible, Q.cible === 'prix' ? 'prix' : Q.cible === 'inventaire' ? 'inventaire' : 'articles', `<button class="ib" data-act="scanfiche" aria-label="Scanner">${ic('scan')}</button>`);
  m.innerHTML = `<label class="search">${ic('search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Tapez une partie du nom…" value="${esc(Q.q)}" autofocus></label>
  <div id="res"></div>`;
  const q = $('q'); let tR = 0; const maj = () => { Q.q = q.value; clearTimeout(tR); if (/^\d{4,}$/.test(q.value.trim())) tR = setTimeout(resultats, 350); else resultats(); };
  q.addEventListener('input', maj);
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const v = q.value.trim(); if (!/^\d{6,}$/.test(v)) return; e.preventDefault(); clearTimeout(tR); Q.q = parCode(v) ? '' : v; resultats(); scanOuvrir(v); }); /* 1.2.6 : code-barres + Entrée = ouvre l'article */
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
const MARGE_DEF = 30; let ARR = 0.05; const ARR_T = { 0.001: 'Aucun', 0.01: '0,010', 0.05: '0,050', 0.1: '0,100', 0.5: '0,500' };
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
  if (p && p.pid) { const B = BROUILLON; PH.get(p.pid).then(d => { if (d) B.photo0 = d; }).catch(() => {}); }
  const v = (x, d) => esc(x == null ? d || '' : x);
  const nomP = pre && pre.nom || '', codeP = pre && pre.code || '';
  return `<div class="row" style="align-items:flex-start"><button type="button" class="photo" data-act="photo" id="ph" aria-label="Photo"${p && p.pid ? ` data-ph="${esc(p.pid)}"` : ''}>${ic('cam', 26)}Photo</button>
   <div class="grow" style="display:flex;flex-direction:column;gap:6px"><label class="fld"><span>Nom</span><span class="in"><input id="fNom" enterkeyhint="next" autocomplete="off" autocapitalize="words" value="${v(p ? p.nom : nomP)}" placeholder="Ex. : Air Fresh Nassim"></span></label><span class="hint" id="hNom">Majuscules mises automatiquement</span></div></div>
  <!-- 1.4.7 : même ordre que le PC — code-barres, catégorie, puis les prix dans l’ordre du calcul -->
  <label class="fld" id="lCode"><span>Code-barres</span><span class="in"><input id="fCode" inputmode="numeric" autocomplete="off" value="${v(p ? p.code : codeP)}" placeholder="Scanner ou saisir"><button type="button" class="mini b" style="width:40px;height:40px;border-radius:10px;margin-right:-6px" data-act="scancode" aria-label="Scanner">${ic('scan', 20)}</button></span></label>
  <span class="hint" id="hCode"></span>
  <div class="fld" style="margin-top:-4px"><button type="button" class="lien-codes" id="fCodesT" data-act="tgcodes"></button><div id="fCodesB" class="codes-b" hidden><div class="list" id="fCodes"></div><button type="button" class="btn w" data-act="addcode">${ic('plus', 20)}Ajouter un code-barres</button></div></div>
  <div class="nat2"><div class="fld"><span>Catégorie</span><input type="hidden" id="fCat" value="${v(e.cat)}">${btnListe('fCatB', e.cat || 'Choisir une catégorie', 'fcat')}</div><div class="fld"><span>Nature</span><input type="hidden" id="fUn" value="${v(p && p.un)}">${btnListe('fUnB', natT(p && p.un) || 'Choisir', 'fun')}</div></div>
  <div class="px3"><label class="fld"><span>Unités/carton</span><span class="in"><input class="nb" id="fCt" inputmode="numeric" enterkeyhint="next" autocomplete="off" value="${p && p.carton ? esc(p.carton) : ''}" placeholder="0"></span></label><label class="fld"><span>Achat/carton</span><span class="in"><input class="nb" id="fCtP" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${p && p.prix > 0 && Number(p.carton) > 0 ? f3(r3(p.prix * Number(p.carton))) : ''}" placeholder="0,000"></span></label><label class="fld gros"><span>Achat/pièce</span><span class="in"><input class="nb" id="fAch" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${p && p.prix ? f3(p.prix) : ''}" placeholder="0,000"></span></label></div>
  <span class="hint" id="hCtP"></span>
  <div class="px2"><label class="fld"><span>Marge (%)</span><span class="in"><input id="fMg" class="nb" inputmode="decimal" enterkeyhint="next" autocomplete="off" placeholder="30"></span></label><div class="fld"><span>Arrondi</span>${btnListe('farr', ARR_T[ARR], 'farr')}</div><label class="fld gros"><span>Prix de vente</span><span class="in"><input class="nb" id="fVen" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${e.pv ? f3(e.pv) : ''}" placeholder="0,000"></span></label></div>
  <div class="kpis" id="fK"></div>
  <label class="card row" style="min-height:52px;padding:0 14px;justify-content:space-between"><span style="font-weight:600">Vendu au poids (kg)</span><input type="checkbox" id="fKg" style="width:24px;height:24px;accent-color:var(--v)"${e.poids ? ' checked' : ''}></label>
`;
}
function brancherForm(m) {
  if (BROUILLON.photo) $('ph').innerHTML = `<img alt="" src="${BROUILLON.photo}">`;
  const k = () => { const a = num($('fAch').value), v = num($('fVen').value); const ok = isFinite(a) && isFinite(v) && a > 0 && v > 0;
    $('fK').innerHTML = `<div class="kpi v"><small>BÉNÉFICE</small><b>${ok ? f3(v - a) : '—'}</b></div><div class="kpi b"><small>MARGE DE BÉNÉFICE</small><b>${ok ? Math.round((v - a) / a * 1000) / 10 + ' %' : '— %'}</b></div>`.replace(/(\d)\.(\d) %/g, '$1,$2 %'); };
  { /* 1.4.3 : carton */ const C = $('fCtP'), U = $('fCt'), A = $('fAch'), H = $('hCtP');
    const aide = (x, n) => { if (H) H.textContent = x > 0 && n > 0 ? '= ' + f3(x) + ' DT la pièce (' + n + ' pièces)' : (num(C.value) > 0 && !(n > 0) ? 'Indiquez les pièces par carton' : ''); };
    const calc = () => { const c = num(C.value), n = parseInt(U.value, 10); if (c > 0 && n > 0) { const x = r3(c / n); A.value = f3(x); A.dispatchEvent(new Event('input', { bubbles: true })); aide(x, n); } else aide(0, n); };
    if (C && U && A) { C.addEventListener('input', calc); U.addEventListener('input', () => { if (C.value) calc(); else aide(0, 0); });
      A.addEventListener('input', ev => { if (!ev.isTrusted) return; const n = parseInt(U.value, 10), x = num(A.value); if (n > 0 && x > 0) { C.value = f3(r3(x * n)); aide(x, n); } else if (C.value) { C.value = ''; aide(0, 0); } });
      { const n = parseInt(U.value, 10), x = num(A.value); if (C.value && n > 0 && x > 0) aide(x, n); } } }
  if (BROUILLON.id && num($('fAch').value) > 0 && num($('fVen').value) > 0) BROUILLON.venT = true; /* 1.4.13 : article existant → la marge suit, le prix de vente ne change pas tout seul */
  const mg = $('fMg'), majMg = () => { const a = num($('fAch').value), v = num($('fVen').value); if (document.activeElement !== mg) mg.value = a > 0 && v > 0 ? String(Math.round((v - a) / a * 1000) / 10).replace('.', ',') : ''; };
  BROUILLON.marge = () => { const m = num(mg.value), a = num($('fAch').value); if (!isFinite(m) || !(a > 0)) return; $('fVen').value = f3(versHaut(a * (1 + m / 100), ARR)); k(); };
  mg.addEventListener('input', () => { BROUILLON.mgT = true; BROUILLON.venT = false; BROUILLON.marge(); });
  mg.addEventListener('blur', () => { if (!mg.value.trim()) { BROUILLON.mgT = false; setTimeout(() => { if (!mg.isConnected || !$('fAch')) return; majMg(); if (!mg.value) mg.value = String(MARGE_DEF); }, 0); } });
  /* 1.4.5 : marge de 30 % par défaut — dès qu'on tape le prix d'achat, le prix de vente se calcule (modifiable ensuite) */
  $('fAch').addEventListener('input', () => { if (BROUILLON.venT) return; const a = num($('fAch').value); if (!(a > 0)) return;
    const m = BROUILLON.mgT && isFinite(num(mg.value)) ? num(mg.value) : MARGE_DEF; $('fVen').value = f3(versHaut(a * (1 + m / 100), ARR)); mg.value = String(m).replace('.', ','); });
  $('fVen').addEventListener('input', e => { if (e.isTrusted) BROUILLON.venT = true; });
  $('fAch').addEventListener('input', () => { k(); if (BROUILLON.venT) majMg(); }); $('fVen').addEventListener('input', () => { k(); majMg(); }); k(); majMg(); if (!mg.value) mg.value = String(MARGE_DEF);
  const sauf = BROUILLON.id ? trouverId(BROUILLON.id) : null;
  const vc = () => { const c = $('fCode').value.trim(), h = $('hCode'); $('lCode').classList.remove('err');
    if (!c) { h.className = 'hint'; h.textContent = 'Sans code-barres, l’article est reconnu par son nom.'; return true; }
    const cf = conflit([c], sauf); if (cf) { h.className = 'hint ko'; h.innerHTML = 'Ce code-barres existe déjà : « ' + esc(cf.o.nom) + ' »'; $('lCode').classList.add('err'); return false; }
    h.className = 'hint ok'; h.innerHTML = ic('check', 14, 'currentColor', 3) + ' Code libre : aucun autre article ne l’utilise'; return true; };
  $('fCode').addEventListener('input', vc); vc(); BROUILLON.vc = vc; dessCodes();
  $('fNom').addEventListener('blur', () => { const v = propre($('fNom').value); if (v !== $('fNom').value) $('fNom').value = v; });
  /* 1.4.2 : « Aller à » du clavier → champ suivant ; sur la marge → enregistre. Le champ touché glisse en haut de l'écran. */
  const suite = { fNom: 'fCt', fCt: 'fCtP', fCtP: 'fAch', fAch: 'fMg', fMg: 'fVen' };
  Object.keys(suite).concat('fVen').forEach(id => { const x = $(id); if (!x) return;
    x.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault();
      if (suite[id]) { const n = $(suite[id]); n.focus(); if (n.select) n.select(); }
      else { x.blur(); const b = m.querySelector('[data-act="fsave"],[data-act="asave"]'); if (b) b.click(); } }); });
  m.querySelectorAll('input:not([type=hidden]):not([type=checkbox])').forEach(x => x.addEventListener('focus', () => setTimeout(() => { const f = x.closest('.fld') || x; f.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 320)));

}
function dessCodes() {
  const el = $('fCodes'); if (!el) return; const C = BROUILLON.codes;
  { const t = $('fCodesT'), b = $('fCodesB'); if (t) { if (!C.length && b) b.hidden = true;
      t.innerHTML = C.length ? ic('scan', 16, '#E8590C') + ` + ${C.length} autre${C.length > 1 ? 's' : ''} code${C.length > 1 ? 's' : ''}-barres <b>${b && !b.hidden ? '▴' : '▾'}</b>` : ic('plus', 16, '#E8590C') + ' Ajouter un autre code-barres'; } }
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
  m.innerHTML = form(p, false) + `<button class="btn w dan" id="fDel" style="margin:6px 0 14px;background:transparent">${ic('del', 20)} Supprimer l’article</button><div class="row barre-fixe"><a class="btn grow" href="#articles">Annuler</a><button class="btn ok" style="flex:1.6" data-act="fsave">Enregistrer et envoyer</button></div>`;
  brancherForm(m);
  /* 1.6.1 : suppression depuis le téléphone → disparaît ici et sur l'autre appareil ; le PC demande confirmation (Corbeille 30 jours) */
  $('fDel').onclick = () => confirmer('Supprimer « ' + p.nom + ' » ?', 'L’article disparaît du téléphone et du H5. Le PC vous demandera de confirmer : il ira dans sa Corbeille (restaurable 30 jours). Si vous le gardez au PC, il reviendra.', 'Supprimer', () => {
    const q = trouverId(R.a); if (!q) return; envoyer({ suppr: [{ id: idA(q), pid: q.pid || '', code: q.code || '', nom: q.nom }] }, 'Suppression : ' + q.nom); BROUILLON = null; toast('« ' + q.nom + ' » supprimé — le PC demandera confirmation'); location.hash = '#articles'; }, true);
}
function ecranAjout(m) {
  entete('Ajouter un produit', 'Nouveau dans le catalogue');
  const pre = {}; if (R.a.startsWith('code:')) pre.code = R.a.slice(5); if (R.a.startsWith('nom:')) pre.nom = R.a.slice(4);
  m.innerHTML = form(null, true, pre) + `<div class="row barre-fixe"><button class="btn grow" data-act="vider">Vider les champs</button><button class="btn ok" style="flex:1.3" data-act="asave">Ajouter</button></div>`;
  brancherForm(m);
}
function sauverArticle(nouveau) {
  const F = lireForm(); if (!F) return;
  const old = nouveau ? null : trouverId(BROUILLON.id); if (!nouveau && !old) { toast('Article introuvable'); return; }
  if (old && !PV_OK && +old.prix > 0 && pv(old) > 0 && F.prix > 0 && F.prix !== r3(+old.prix) && F.pv === r3(pv(old))) { alertePrix(r3(+old.prix), F.prix, r3(pv(old)), ARR, v => { const V = $('fVen'); if (!V || !BROUILLON) return; if (v < 0) { V.focus(); V.select && V.select(); return; } V.value = f3(v); V.dispatchEvent(new Event('input', { bubbles: true })); PV_OK = true; try { sauverArticle(false); } finally { PV_OK = false; } }); return; }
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
  const photo0 = BROUILLON.photo0, arr0 = old ? arrDe(idA(old)) : null;
  if (!envoyer(msg, (nouveau ? 'Nouveau : ' : '') + p.nom, det)) return;
  const mEnv = OUT[OUT.length - 1];
  garderArr(idA(p), old ? idA(old) : ''); BROUILLON = null;
  barreAnnuler(nouveau ? '« ' + p.nom + ' » ajouté' : '« ' + p.nom + ' » enregistré', () => annulerSauv(mEnv, old, e0, p, photo0, arr0, nouveau));
  toast(nouveau ? '« ' + p.nom + ' » ajouté → envoyé au magasin' : 'Article enregistré → envoyé au magasin');
  if (nouveau) { aller('ajout'); rendre(); } else { history.replaceState(null, '', '#fiche/' + encodeURIComponent(idA(p))); route(); rendre(); }
}

/* 1.4.11 : « ↶ Annuler » pendant 10 s après l'enregistrement d'un article */
let BA_T = null;
function barreAnnuler(txt, fn) {
  let b = $('baBar'); if (!b) { b = document.createElement('div'); b.id = 'baBar'; b.className = 'ba-bar'; document.body.appendChild(b); }
  let n = 10; b.innerHTML = `<span class="ba-t">✓ ${esc(txt)}</span><button type="button" class="ba-u">↶ Annuler <small>${n}</small></button>`; b.classList.add('on');
  const fin = () => { clearInterval(BA_T); b.classList.remove('on'); };
  clearInterval(BA_T); BA_T = setInterval(() => { n--; const sm = b.querySelector('small'); if (sm) sm.textContent = n; if (n <= 0) fin(); }, 1000);
  b.querySelector('.ba-u').onclick = () => { fin(); fn(); };
}
function annulerSauv(mEnv, old, e0, p, photo0, arr0, nouveau) {
  const i = OUT.indexOf(mEnv);
  if (i >= 0) { OUT.splice(i, 1); LS.set('out', OUT); recalculer(); }  /* pas encore parti : on le retire simplement */
  else if (nouveau) { toast('Déjà reçu au magasin : supprimez-le au PC (Corbeille possible)'); return; }
  else {
    const m = { extra: { [cleA(old)]: e0 }, photos: {} };
    if (idA(old) !== idA(p) || cleA(old) !== cleA(p)) m.remplace = [{ ancien: idA(p), ancienCle: cleA(p), p: old }]; else m.liste = [old];
    if (photo0 && old.pid) m.photos[old.pid] = photo0;
    if (!envoyer(m, 'Annulation : ' + old.nom, [{ ap: 'remis comme avant' }])) { toast('Annulation impossible'); return; }
  }
  if (old && arr0 != null) { ARR = arr0; garderArr(idA(old)); }
  toast('↶ Modification annulée');
  if (nouveau) { aller('ajout'); rendre(); } else { history.replaceState(null, '', '#fiche/' + encodeURIComponent(idA(old))); route(); rendre(); }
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
function scanOuvrir(code) { /* 1.2.6 : un scan sur l'accueil, la liste ou la recherche ouvre l'article */
  const p = parCode(code); if (!p) { confirmer('Code-barres inconnu', `Aucun article n’a le code <b>${esc(code)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(code))); return true; }
  if (R.r === 'recherche' && Q.cible === 'prix') aller('prix/' + encodeURIComponent(idA(p))); else if (R.r === 'recherche' && Q.cible === 'inventaire') ajouterInv(p); else aller('fiche/' + encodeURIComponent(idA(p))); return true; }
function scanDouchette(code) {
  if (R.r === 'verif') { verifCode(code); return; }
  if (['accueil', 'articles', 'prix', 'recherche'].includes(R.r)) { scanOuvrir(code); return; }
  if (R.r === 'saisie') { const p = parCode(code); if (p) choisirSaisie(p, code); else inconnu(code); return; }
  if (R.r === 'transfert') { const p = parCode(code); if (p) trChoisir(p); else toast('Code-barres inconnu : ' + code); return; }
  if (ENCOURS) ENCOURS.ok();                 // valide l'article précédent avec la quantité tapée
  const p = parCode(code);
  if (!p) { setTimeout(() => confirmer('Code-barres inconnu', `Aucun article n’a le code <b>${esc(code)}</b>. Voulez-vous créer ce produit ?`, 'Créer le produit', () => aller('ajout/code:' + encodeURIComponent(code))), 60); return; }
  setTimeout(() => ajouterInv(p), 60);
}
/* douchette (lecteur Bluetooth / USB) : les chiffres arrivent très vite puis « Entrée » */
const KB = { b: '', t: 0, t0: 0 };
document.addEventListener('keydown', e => {
  if ((R.r !== 'inventaire' && R.r !== 'saisie' && !(R.r === 'transfert' && $('tQ')) && !['accueil', 'articles', 'prix', 'recherche', 'verif'].includes(R.r)) || !CFG) return;
  { const a = document.activeElement; if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/decimal|numeric/.test(a.getAttribute('inputmode') || '')))) { KB.b = ''; return; } } /* 1.2.3 : dans une case de recherche, la case reçoit le code entier (terminal H5 plus lent) */
  const now = performance.now();
  if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey) { if (now - KB.t > 80) { KB.b = ''; KB.t0 = now; } KB.b += e.key; KB.t = now; return; }
  if (e.key === 'Enter' || e.key === 'Tab') {
    { /* 1.2.6 : case quantité active : si le code a été coupé (appareil lent), on retrouve le code-barres entier à la fin des chiffres */
      const a = document.activeElement, v = a && a.tagName === 'INPUT' ? a.value.replace(/\s/g, '') : '';
      if (/^\d{8,}$/.test(v)) for (const n of [13, 12, 14, 8]) { if (v.length < n) continue; const c = v.slice(-n); if (parCode(c)) { KB.b = ''; e.preventDefault(); e.stopPropagation(); a.value = v.slice(0, -n); a.dispatchEvent(new Event('input')); scanDouchette(c); return; } } }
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
  const AQ = [];
  if (!window.PDFLib) { toast('Module PDF absent'); return; }
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib, doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const ok = s => Array.from(String(s)).map(c => { try { F.encodeText(c); return c; } catch (e) { const n = c.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { F.encodeText(n); return n; } catch (x) { return '?'; } } }).join('');
  const W = 595.28, H = 841.89, M = 36, cw = W - 2 * M, col = [0.07, 0.49, 0.12, 0.15, 0.17].map(x => x * cw), xs = col.reduce((a, w, i) => (a.push((a[i - 1] || M) + (i ? col[i - 1] : 0)), a), []);
  const R = lignesPdf(lignes), tot = R.reduce((s, r) => s + r.t, 0); let pg, y, n = 0;
  const fit = (t, f, sz, w) => { t = ok(t); if (f.widthOfTextAtSize(t, sz) <= w) return t; while (t.length > 1 && f.widthOfTextAtSize(t + '…', sz) > w) t = t.slice(0, -1); return t + '…'; };
  const cell = (t, i, f, sz, al) => { if (AR_RE.test(t)) { AQ.push({ pg, t, x: xs[i] + 4, y, sz, b: f === FB, col: '#22364a', w: col[i] - 8, al }); return; } const w = col[i] - 8, s = fit(t, f, sz, w), tw = f.widthOfTextAtSize(s, sz), x = al === 'c' ? xs[i] + (col[i] - tw) / 2 : al === 'r' ? xs[i] + col[i] - 4 - tw : xs[i] + 4; pg.drawText(s, { x, y, size: sz, font: f, color: rgb(0.13, 0.21, 0.29) }); };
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
  await cvFile(doc, AQ); const bytes = await doc.save();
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
  <div class="lbl">Changements en attente et d’aujourd’hui</div><div class="list">${ch.length ? ch.map(ligneChangement).join('') : '<div class="empty">Aucun changement en attente. Les changements reçus au magasin s’effacent chaque nuit à minuit.</div>'}</div>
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

/* ===================== VENTE (1.5.0) =====================
   Caisse simple du téléphone, indépendante du PC : rien n'est envoyé au magasin, le stock du PC ne change pas.
   Grille de photos → toucher = +1 (au poids : on tape les grammes) ; appui long = quantité ; PAYER → ticket, reçu, rendu. */
let VT = LS.get('vente', { n: 0, cur: [], h: [] }); if (!Array.isArray(VT.cur)) VT.cur = []; if (!Array.isArray(VT.h)) VT.h = [];
VT.h = VT.h.filter(v => v && v.t > Date.now() - 62 * 864e5); /* on garde 2 mois d'historique */
let VQ = { q: '', cat: '', s: false, n: 90 }, VT_ANNUL = null;
$('main').addEventListener('scroll', () => { if (VT_ANNUL) VT_ANNUL(); }, { passive: true });
const svVT = () => LS.set('vente', VT);
const vtTot = l => r3((l || VT.cur).reduce((s, x) => s + r3(x.pu * x.q), 0));
const vtNb = () => VT.cur.reduce((s, x) => s + (x.kg ? 1 : x.q), 0);
const vtQ = id => VT.cur.filter(x => x.id === id).reduce((s, x) => s + (x.kg ? 1 : x.q), 0);
const vtQtxt = x => x.kg ? String(Math.round(x.q * 1000)) + ' g' : String(r3(x.q)).replace('.', ',');
function vtAjout(p, q, kg) { if (!p) return; const u = pv(p); if (!(u > 0)) { toast('« ' + p.nom + ' » n’a pas de prix de vente'); return; }
  const id = idA(p), l = !kg && VT.cur.find(x => x.id === id && !x.kg);
  if (l) l.q = r3(l.q + q); else VT.cur.push({ id, nom: p.nom, pu: u, q, kg: !!kg });
  svVT(); bip(); vtMaj(); }
function vtPoids(p) { feuille(`<h3>${esc(p.nom)}</h3><p style="margin:0 0 8px;color:var(--s)">${f3(pv(p))} DT le kg</p><label class="search" style="color:var(--t)"><input id="vtG" type="text" inputmode="numeric" autocomplete="off" placeholder="Poids en grammes" autofocus style="flex:1;border:0;outline:0;font-size:20px;background:none;color:var(--t)"><b>g</b></label><div id="vtGp" style="margin:10px 2px;font-weight:700;min-height:22px"></div><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
  const I = b.querySelector('#vtG'), P = b.querySelector('#vtGp'), ok = () => { const g = parseInt(I.value, 10); if (!(g > 0)) { I.focus(); return; } fermer(); vtAjout(p, r3(g / 1000), true); };
  I.oninput = () => { I.value = I.value.replace(/\D/g, '').slice(0, 6); const g = parseInt(I.value, 10); P.textContent = g > 0 ? '= ' + f3(pv(p) * g / 1000) + ' DT' : ''; };
  I.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = ok; }); }
function vtQte(p) { if (ex(p).poids) { vtPoids(p); return; } feuille(`<h3>${esc(p.nom)}</h3><p style="margin:0 0 8px;color:var(--s)">${f3(pv(p))} DT · combien ?</p><label class="search" style="color:var(--t)"><input id="vtN" type="text" inputmode="numeric" autocomplete="off" placeholder="Quantité" autofocus style="flex:1;border:0;outline:0;font-size:20px;background:none;color:var(--t)"></label><div class="row" style="margin-top:12px"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
  const I = b.querySelector('#vtN'), ok = () => { const n = parseInt(I.value, 10); if (!(n > 0)) { I.focus(); return; } fermer(); vtAjout(p, n); };
  I.oninput = () => { I.value = I.value.replace(/\D/g, '').slice(0, 4); }; I.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = ok; }); }
function vtTouche(p) { if (ex(p).poids) vtPoids(p); else vtAjout(p, 1); }
function vtListe() { const q = VQ.q.trim(); let r = q ? chercher(q, VQ.cat, 400).res : L.filter(p => !VQ.cat || cat(p) === VQ.cat).slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  return r.filter(p => pv(p) > 0); }
function vtTuile(p) { const n = vtQ(idA(p)); return `<button class="vt-t${n ? ' on' : ''}" data-act="vtadd" data-id="${esc(idA(p))}"><span class="vt-ph"${p.pid ? ` data-ph="${esc(p.pid)}"` : ''}><i>${initiales(p.nom)}</i></span>${n ? `<span class="vt-n">${n}</span>` : ''}<span class="vt-l"><b>${esc(p.nom)}</b><small>${f3(pv(p))}${ex(p).poids ? '/kg' : ''}</small></span></button>`; }
function vtGrille() { const g = $('vtG0'); if (!g) return; VQ.dern = VQ.q.trim(); const r = vtListe(); g.innerHTML = r.length ? r.slice(0, VQ.n).map(vtTuile).join('') : '<div class="empty" style="grid-column:1/-1">Aucun article avec un prix de vente</div>';
  const plus = $('vtPlus'); if (plus) plus.style.display = r.length > VQ.n ? '' : 'none'; vignettes(g); }
function vtMaj() { const b = $('vtPay'); if (b) b.innerHTML = `<b>PAYER</b><span>${f3(vtTot())} DT</span>`; const s = $('topSub'); if (s && R.r === 'vente') s.textContent = vtNb() ? vtNb() + ' article' + (vtNb() > 1 ? 's' : '') + ' dans le ticket' : 'Vente sur ce téléphone'; vtBadges(); }
/* 1.6.2 : après un ajout on ne redessine plus toute la grille (photos comprises) : on met juste à jour les badges → réponse immédiate, même sur le H5 */
function vtBadges() { const g = $('vtG0'); if (!g) return; const q = {}; for (const x of VT.cur) if (x.id) q[x.id] = (q[x.id] || 0) + (x.kg ? 1 : x.q);
  for (const t of g.querySelectorAll('.vt-t')) { const n = q[t.dataset.id] || 0; t.classList.toggle('on', n > 0); let b = t.querySelector('.vt-n'); if (n) { if (!b) { b = document.createElement('span'); b.className = 'vt-n'; t.insertBefore(b, t.children[1] || null); } b.textContent = n; } else if (b) b.remove(); } }
function ecranVente(m) {
  entete('Ticket ' + (VT.n + 1), '', 'accueil', `<button class="ib" data-act="vtlibre" aria-label="Montant libre" style="font-weight:800;font-size:15px">123</button><button class="ib" data-act="vthist" aria-label="Ventes du jour">${ic('hist', 22)}</button>`);
  m.innerHTML = `<button class="vt-pay" id="vtPay" data-act="vtpay"></button>
  <div class="vt-bar"><button class="vt-cat" data-act="vtcat"><span>${esc(VQ.cat || 'Tous les articles')}</span>${ic('down', 22)}</button><button class="ib" data-act="vtscan" aria-label="Scanner">${ic('scan', 24)}</button><button class="ib" data-act="vtcherche" aria-label="Chercher">${ic('search', 24)}</button></div>
  ${VQ.s ? `<label class="search" style="margin-bottom:10px">${ic('search', 20)}<input id="vtQ" autocomplete="off" placeholder="Nom ou code-barres (français ou arabe)" value="${esc(VQ.q)}" style="flex:1;border:0;outline:0;background:none;font-size:16px;color:var(--t)"><button class="ib" data-act="vtqx" aria-label="Effacer">${ic('x', 20)}</button></label>` : ''}
  <div class="vt-g" id="vtG0"></div><button class="btn w" id="vtPlus" data-act="vtplus" style="margin-top:10px;display:none">Voir plus d’articles</button>
  <p style="text-align:center;color:var(--s);font-size:12.5px;margin:12px 0 4px">Ventes gardées sur ce téléphone · rien n’est envoyé au PC</p>`;
  vtMaj(); vtGrille();
  const q = $('vtQ'); let tQ = null; if (q) { q.addEventListener('input', () => { VQ.q = q.value; VQ.n = 90; clearTimeout(tQ); if (/^\d{4,}$/.test(q.value.trim())) return; /* code-barres en cours de saisie (scanner du H5) : on attend Entrée */ tQ = setTimeout(vtGrille, 180); }); q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(tQ); const v = q.value.trim(); const p = parCode(v); if (p) { vtTouche(p); q.value = VQ.q = ''; if (VQ.dern) vtGrille(); } else { const r = vtListe(); if (r.length === 1) { vtTouche(r[0]); q.value = VQ.q = ''; if (VQ.dern) vtGrille(); } } }); if (!q.value) setTimeout(() => q.focus(), 60); }
  const g = $('vtG0'); let tL = null, long = false;
  g.addEventListener('contextmenu', e => e.preventDefault());
  g.addEventListener('pointerdown', e => { const t = e.target.closest('.vt-t'); if (!t) return; long = false; clearTimeout(tL); tL = setTimeout(() => { long = true; const p = trouverId(t.dataset.id); if (p) vtQte(p); }, 550); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => g.addEventListener(k, () => clearTimeout(tL)));
  VT_ANNUL = () => clearTimeout(tL); /* 1.6.2 : un seul écouteur scroll global (avant : un de plus à chaque ouverture de Vente) */
  g.addEventListener('click', e => { if (long) { e.stopPropagation(); e.preventDefault(); long = false; } }, true);
}
function vtTicket() { if (!VT.cur.length) { toast('Le ticket est vide : touchez un article'); return; }
  feuille(`<h3>Ticket ${VT.n + 1}</h3><div class="list" id="vtL" style="max-height:46vh;overflow-y:auto"></div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;margin:12px 2px"><span style="color:var(--s);font-weight:700">Total</span><b id="vtT" style="font-size:26px;color:var(--o)"></b></div>
  <label class="search" style="color:var(--t)"><span style="font-weight:700;color:var(--s)">Reçu</span><input id="vtR" type="text" inputmode="decimal" autocomplete="off" placeholder="0,000" style="flex:1;border:0;outline:0;font-size:20px;background:none;color:var(--t);text-align:right"><b>DT</b></label>
  <div id="vtRd" style="margin:10px 2px;font-weight:800;font-size:18px;min-height:24px"></div>
  <div class="row"><button class="btn grow dan" data-z>Vider</button><button class="btn ok" style="flex:1.8" data-y>Encaisser</button></div><button class="btn w" data-c style="margin-top:10px">← Continuer la vente</button>`, b => {
    b.querySelector('[data-c]').onclick = () => fermer();
    const Lb = b.querySelector('#vtL'), T = b.querySelector('#vtT'), Ri = b.querySelector('#vtR'), Rd = b.querySelector('#vtRd');
    const rendu = () => { const t = vtTot(), r = num(Ri.value); Rd.textContent = Ri.value.trim() && isFinite(r) ? (r >= t ? 'Rendu : ' + f3(r - t) + ' DT' : 'Manque : ' + f3(t - r) + ' DT') : ''; Rd.style.color = isFinite(r) && r < t ? 'var(--r)' : 'var(--ok)'; };
    const dess = () => { if (!VT.cur.length) { fermer(); vtMaj(); return; } const sc = Lb.scrollTop; Lb.innerHTML = VT.cur.map((x, i) => `<div class="it vt-li" data-e="${i}" style="gap:8px"><span class="tx" style="flex:1;min-width:0"><span class="n" style="display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.nom)}</span><small style="color:var(--s)">${f3(x.pu)}${x.kg ? ' le kg' : ''}</small></span><label class="vt-q"><input data-q="${i}" type="text" inputmode="numeric" autocomplete="off" value="${x.kg ? Math.round(x.q * 1000) : r3(x.q)}">${x.kg ? '<small>g</small>' : ''}</label><b data-s="${i}" style="min-width:62px;text-align:right">${f3(x.pu * x.q)}</b><button class="ib" data-d="${i}" aria-label="Retirer">${ic('del', 20)}</button></div>`).join(''); T.textContent = f3(vtTot()) + ' DT'; rendu(); Lb.scrollTop = sc; };
    /* 1.5.0 : on touche la ligne → on tape la nouvelle quantité au clavier (grammes pour le poids) ; 0 retire la ligne */
    const lireQ = I => { const x = VT.cur[+I.dataset.q]; if (!x) return; const n = parseInt(I.value, 10); if (I.value.trim() === '') { I.value = x.kg ? Math.round(x.q * 1000) : r3(x.q); return; }
      if (!(n > 0)) { VT.cur.splice(+I.dataset.q, 1); svVT(); vtMaj(); dess(); return; } x.q = x.kg ? r3(n / 1000) : n; svVT(); vtMaj(); const S = Lb.querySelector(`[data-s="${I.dataset.q}"]`); if (S) S.textContent = f3(x.pu * x.q); T.textContent = f3(vtTot()) + ' DT'; rendu(); };
    Lb.addEventListener('input', e => { const I = e.target.closest('[data-q]'); if (!I) return; I.value = I.value.replace(/\D/g, '').slice(0, 6); const x = VT.cur[+I.dataset.q], n = parseInt(I.value, 10); if (x && n > 0) { const S = Lb.querySelector(`[data-s="${I.dataset.q}"]`); if (S) S.textContent = f3(x.pu * (x.kg ? n / 1000 : n)); } });
    Lb.addEventListener('change', e => { const I = e.target.closest('[data-q]'); if (I) lireQ(I); });
    Lb.addEventListener('keydown', e => { const I = e.target.closest('[data-q]'); if (I && e.key === 'Enter') { e.preventDefault(); I.blur(); } });
    Lb.addEventListener('focusin', e => { const I = e.target.closest('[data-q]'); if (I) setTimeout(() => I.select(), 0); });
    Lb.onclick = e => { const d = e.target.closest('[data-d]'); if (d) { VT.cur.splice(+d.dataset.d, 1); svVT(); vtMaj(); dess(); return; }
      const li = e.target.closest('[data-e]'); if (li && !e.target.closest('input')) { const I = li.querySelector('[data-q]'); if (I) { I.focus(); I.select(); } } };
    Ri.oninput = rendu; Ri.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); b.querySelector('[data-y]').click(); } };
    b.querySelector('[data-z]').onclick = () => { fermer(); confirmer('Vider le ticket ?', 'Les articles du ticket seront retirés.', 'Vider', () => { VT.cur = []; svVT(); vtMaj(); }, true); };
    b.querySelector('[data-y]').onclick = () => { const t = vtTot(), r = num(Ri.value); if (Ri.value.trim() && (!isFinite(r) || r < t)) { toast('Somme reçue insuffisante'); Ri.focus(); return; }
      VT.n += 1; VT.h.unshift({ no: VT.n, t: Date.now(), l: VT.cur.map(x => ({ nom: x.nom, pu: x.pu, q: x.q, kg: x.kg })), tot: t, recu: Ri.value.trim() ? r3(r) : null }); const cur0 = VT.cur; VT.cur = [];
      if (!LS.set('vente', VT)) { /* 1.6.2 : mémoire pleine → on garde l'historique le plus récent et on réessaie, sinon on ne perd pas le ticket */ VT.h = VT.h.filter(v => v.t > Date.now() - 31 * 864e5); if (!LS.set('vente', VT)) { VT.h.shift(); VT.n -= 1; VT.cur = cur0; toast('Mémoire pleine : vente NON enregistrée'); return; } }
      fermer(); bip();
      toast('Vente ' + VT.n + ' encaissée : ' + f3(t) + ' DT' + (Ri.value.trim() ? ' · rendu ' + f3(r - t) : '')); entete('Ticket ' + (VT.n + 1), '', 'accueil', $('topRight').innerHTML); vtMaj(); };
    dess(); Lb.scrollTop = Lb.scrollHeight; /* 1.5.3 : on ouvre le ticket sur les derniers articles ajoutés */ });
}
function vtLibre() { feuille(`<h3>Montant libre</h3><label class="search" style="color:var(--t)"><input id="vtM" type="text" inputmode="decimal" autocomplete="off" placeholder="0,000" autofocus style="flex:1;border:0;outline:0;font-size:22px;background:none;color:var(--t)"><b>DT</b></label><div class="row" style="margin-top:12px"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
  const I = b.querySelector('#vtM'), ok = () => { const v = num(I.value); if (!(v > 0)) { I.focus(); return; } fermer(); VT.cur.push({ id: '', nom: 'Montant libre', pu: r3(v), q: 1, kg: false }); svVT(); bip(); vtMaj(); };
  I.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = ok; }); }
function vtHist() { const m0 = minuit(), J = VT.h.filter(v => v.t >= m0), tot = r3(J.reduce((s, v) => s + v.tot, 0));
  feuille(`<h3>Ventes du jour</h3><div style="display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 10px"><span style="color:var(--s);font-weight:700">${J.length} vente${J.length > 1 ? 's' : ''}</span><b style="font-size:24px;color:var(--o)">${f3(tot)} DT</b></div>
  <div class="list" style="max-height:52vh;overflow-y:auto">${J.length ? J.map(v => `<button class="it" data-v="${v.no}"><span class="tx" style="flex:1"><span class="n" style="display:block;font-weight:700">Ticket ${v.no}</span><small style="color:var(--s)">${new Date(v.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · ${v.l.length} ligne${v.l.length > 1 ? 's' : ''}</small></span><b>${f3(v.tot)}</b></button>`).join('') : '<div class="empty">Aucune vente aujourd’hui</div>'}</div>
  <button class="btn w" data-x style="margin-top:12px">Fermer</button>`, b => { b.querySelector('[data-x]').onclick = () => fermer();
    b.querySelector('.list').onclick = e => { const t = e.target.closest('[data-v]'); if (!t) return; const v = VT.h.find(x => x.no === +t.dataset.v); if (v) { fermer(); setTimeout(() => vtDetail(v), 60); } }; }); }
function vtDetail(v) { feuille(`<h3>Ticket ${v.no} · ${new Date(v.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</h3><div class="list" style="max-height:44vh;overflow-y:auto">${v.l.map(x => `<div class="it"><span class="tx" style="flex:1;min-width:0"><span class="n" style="display:block;font-weight:700">${esc(x.nom)}</span><small style="color:var(--s)">${vtQtxt(x)} × ${f3(x.pu)}${x.kg ? ' le kg' : ''}</small></span><b>${f3(x.pu * x.q)}</b></div>`).join('')}</div>
  <div style="display:flex;justify-content:space-between;margin:12px 2px;font-weight:800"><span>Total</span><span>${f3(v.tot)} DT</span></div>${v.recu != null ? `<div style="display:flex;justify-content:space-between;margin:0 2px 12px;color:var(--s);font-weight:700"><span>Reçu ${f3(v.recu)}</span><span>Rendu ${f3(v.recu - v.tot)}</span></div>` : ''}
  <div class="row"><button class="btn grow dan" data-z>Annuler la vente</button><button class="btn grow" data-x>Retour</button></div>`, b => { b.querySelector('[data-x]').onclick = () => { fermer(); setTimeout(vtHist, 60); };
    b.querySelector('[data-z]').onclick = () => { fermer(); setTimeout(() => confirmer('Annuler le ticket ' + v.no + ' ?', 'Il sera retiré des ventes du jour (' + f3(v.tot) + ' DT).', 'Annuler la vente', () => { VT.h = VT.h.filter(x => x !== v); svVT(); toast('Ticket ' + v.no + ' annulé'); }, true), 60); }; }); }
/* 1.6.2 : scanner intégré (H5) dans la fenêtre Vente, même sans ouvrir la recherche : les chiffres tapés très vite puis Entrée = un code-barres */
let VK = '', VKt = 0;
document.addEventListener('keydown', e => { if (R.r !== 'vente' || !$('sheet').hidden) return; const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const now = Date.now(); if (now - VKt > 120) VK = ''; VKt = now;
  if (e.key === 'Enter') { const c = VK; VK = ''; if (c.length >= 4) { e.preventDefault(); const p = parCode(c); if (p) vtTouche(p); else toast('Code-barres inconnu : ' + c); } return; }
  if (e.key && e.key.length === 1 && /[0-9A-Za-z]/.test(e.key)) VK += e.key; });
document.addEventListener('click', e => { const t = e.target.closest('[data-act^="vt"]'); if (!t) return; e.preventDefault(); e.stopPropagation(); const a = t.dataset.act;
  if (a === 'vtadd') { const p = trouverId(t.dataset.id); if (p) vtTouche(p); }
  else if (a === 'vtpay') vtTicket();
  else if (a === 'vtlibre') vtLibre();
  else if (a === 'vthist') vtHist();
  else if (a === 'vtplus') { VQ.n += 90; vtGrille(); }
  else if (a === 'vtcherche') { VQ.s = !VQ.s; if (!VQ.s) VQ.q = ''; rendre(); }
  else if (a === 'vtqx') { VQ.q = ''; const q = $('vtQ'); if (q) { q.value = ''; q.focus(); } vtGrille(); }
  else if (a === 'vtcat') { const c = categories(); choisir('Catégorie', [{ v: '', l: 'Tous les articles', on: !VQ.cat }].concat(c.map(x => ({ v: x, l: x, on: x === VQ.cat }))), v => { VQ.cat = v; VQ.n = 90; rendre(); }); }
  else if (a === 'vtscan') { scanner().then(c => { if (!c) return; const p = parCode(c); if (p) vtTouche(p); else toast('Code-barres inconnu : ' + c); }); }
}, true);

/* ===================== FEUILLE DE CAISSE (1.7.0) =====================
   Gardée dans ce téléphone seulement (rien n'est envoyé au PC) : espèces, achats, présence, acomptes et salaires des 2 ouvriers.
   Montants en millimes (nombres entiers). Une journée = salaire du mois / nombre de jours du mois (28 à 31) ; le reste à payer se cumule de mois en mois. */
const KX_J = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const kxEnt = v => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
/* remet en ordre des données lues dans la mémoire ou dans une copie de sauvegarde */
function kxPropre(x) {
  x = x && typeof x === 'object' ? x : {}; const j = {}, src = x.j && typeof x.j === 'object' ? x.j : {};
  for (const k of Object.keys(src)) { const d = src[k]; if (!KX_J.test(k) || !d || typeof d !== 'object') continue; const o = Array.isArray(d.o) ? d.o : [];
    j[k] = { e: kxEnt(d.e), a: kxEnt(d.a), o: [0, 1].map(i => { const w = o[i] || {}; return { p: w.p === 1 || w.p === 0 ? w.p : null, a: kxEnt(w.a), s: kxEnt(w.s) }; }) }; }
  const O = Array.isArray(x.o) ? x.o : [];
  return { j, o: [0, 1].map(i => { const w = O[i] || {}; return { n: String(w.n || '').slice(0, 30), dep: kxEnt(w.dep), sal: (Array.isArray(w.sal) ? w.sal : []).filter(z => z && KX_J.test(z.d) && kxEnt(z.s)).map(z => ({ d: z.d, s: z.s })).sort((a, b) => (a.d < b.d ? -1 : 1)) }; }), cache: !!x.cache, cp: Number(x.cp) || 0, wid: kxEnt(x.wid) };
}
let KX = kxPropre(LS.get('caisse', null));
let KXE = { j: '', m: '', vu: '', br: null, bo: null };      // jour affiché, mois affiché, brouillon de la journée, brouillon des ouvriers
const p2 = n => String(n).padStart(2, '0');
const kxIso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const kxD = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const kxDit = (d, o) => { const t = d.toLocaleDateString('fr-FR', o); return t.charAt(0).toUpperCase() + t.slice(1); };
const kxBrut = v => { const a = Math.abs(v); return Math.floor(a / 1000) + ',' + String(a % 1000).padStart(3, '0'); };
const kxF = v => (v < 0 ? '−' : '') + kxBrut(v).replace(/\B(?=(\d{3})+,)/g, '\u00a0');
function kxLire(t) {                                          // vide → null, illisible → NaN
  t = String(t == null ? '' : t).replace(/\s/g, ''); if (!t) return null;
  if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, '');
  t = t.replace(',', '.'); if (!/^(\d{1,9}(\.\d{0,3})?|\.\d{1,3})$/.test(t)) return NaN;
  const [a, b = ''] = t.split('.'); return (Number(a) || 0) * 1000 + Number(b.padEnd(3, '0'));
}
const kxNom = i => KX.o[i].n || 'Ouvrier ' + (i + 1);
const kxSal = (i, j) => { const H = KX.o[i].sal, x = H.filter(z => z.d <= j).pop() || H[0]; return x ? x.s : 0; };
const kxNbJ = j => { const [a, m] = j.split('-').map(Number); return new Date(a, m, 0).getDate(); };
/* compte d'un ouvrier jusqu'à une date comprise ; les jours sont regroupés par salaire : un mois entier donne exactement le salaire */
function kxCompte(i, fin, J) {
  const G = {}; let n = 0, a = 0, s = 0; J = J || KX.j;
  for (const j of Object.keys(J)) { if (j > fin) continue; const w = J[j].o[i]; a += w.a; s += w.s; if (w.p === 1) { n++; const v = kxSal(i, j); if (v) { const k = v + '/' + kxNbJ(j); G[k] = (G[k] || 0) + 1; } } }
  let g = 0; for (const k of Object.keys(G)) { const [v, b] = k.split('/').map(Number); g += Math.round(v * G[k] / b); }
  return { n, g, a, s, r: KX.o[i].dep + g - a - s };
}
function kxSauve(neuf) { const av = KX; KX = neuf; if (LS.set('caisse', KX)) { kxWidget(); return true; } KX = av; return false; }
const kxCopie = () => JSON.parse(JSON.stringify(KX));
/* 1.7.2 : sauvegarde automatique, une fois par jour, de la feuille de caisse et des ventes du téléphone dans Google Drive (relais v3, 30 jours gardés) */
const NOM_APP = (() => { const m = (navigator.userAgent || '').match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/); return ((m ? m[1] : 'Android').replace(/[^\w .-]/g, '').trim().slice(0, 40) || 'Android') + ' ' + DEV.slice(-4); })();
const hache = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + t.length; };
async function sauveAuto(force) { const j = kxIso(new Date()), S = LS.get('sauveJ', {}), corps = JSON.stringify({ elhanaSauve: 1, d: Date.now(), appareil: NOM_APP, caisse: KX, vente: VT, bon: BN }), h = hache(JSON.stringify({ c: KX, v: VT, b: BN }));
  if (!force && S.h === h) return false; /* rien de changé */ if (!force && S.f === j && Date.now() - (S.t || 0) < 2 * 3600e3) return false; /* même jour : au plus toutes les 2 h (le fichier du jour est remplacé) */
  const r = await relais(null, { a: 'sauve', dev: NOM_APP, f: j, data: corps }); if (!r || !r.ok) throw new Error((r && r.err) || 'sauvegarde refusée');
  LS.set('sauveJ', { f: j, h, t: Date.now() }); if (R.r === 'caisse' && R.a === 'ouvriers') rendre(true, 1); return true; }
async function kxReprendreDrive() { let r; try { r = await relais({ a: 'sauves' }); } catch (e) { toast('Google Drive injoignable : vérifiez Internet'); return; }
  const l = (r && r.sauves) || []; if (!r || !r.ok) { toast(r && r.err === 'cle' ? 'Téléphone non relié' : 'Mettez à jour le relais Google (sauvegardes)'); return; } if (!l.length) { toast('Aucune sauvegarde dans Google Drive pour l’instant'); return; }
  choisir('Sauvegardes dans Google Drive', l.slice(0, 60).map((x, i) => ({ v: i, l: x.f.split('-').reverse().join('/') + (x.dev === NOM_APP ? ' · ce téléphone' : ' · ' + x.dev), n: Math.max(1, Math.round(x.n / 1024)) + ' Ko' })), async i => {
    const x = l[i]; let o = null; try { o = await relais({ a: 'sauve', dev: x.dev, f: x.f }); } catch (e) {}
    if (!o || o.elhanaSauve !== 1 || !o.caisse) { toast('Sauvegarde illisible'); return; }
    const n = kxPropre(o.caisse); n.wid = KX.wid; const nb = Object.keys(n.j).length, nv = (o.vente && Array.isArray(o.vente.h)) ? o.vente.h.length : 0;
    confirmer('Reprendre la sauvegarde du ' + x.f.split('-').reverse().join('/') + ' ?', `Elle contient <b>${nb} journée${nb > 1 ? 's' : ''}</b> de feuille de caisse et <b>${nv} vente${nv > 1 ? 's' : ''}</b>. Elle remplace la feuille de caisse, les ventes et le bon de commande de ce téléphone.`, 'Remplacer', () => {
      const av = KX, avV = VT, avB = BN; if (!kxSauve(n)) return; if (o.vente && Array.isArray(o.vente.h)) { VT = { n: Math.max(+o.vente.n || 0, VT.n || 0), cur: VT.cur, h: o.vente.h }; svVT(); }
      if (o.bon && typeof o.bon === 'object') bnSauve({ l: bnLignes(o.bon.l), h: (Array.isArray(o.bon.h) ? o.bon.h : []).filter(b => b && b.t && Array.isArray(b.l)).map(b => ({ t: b.t, l: bnLignes(b.l) })).slice(0, 50), wid: BN.wid });
      KXE.br = KXE.bo = null; rendre(); barreAnnuler('Sauvegarde reprise', () => { VT = avV; svVT(); bnSauve(avB); if (kxSauve(av)) { KXE.br = KXE.bo = null; if (R.r === 'caisse') rendre(); } }); }, true); }); }

/* --- brouillon de la journée --- */
function kxBr(j) { const d = KX.j[j], t = v => (v ? kxBrut(v) : ''); return { j, sale: false, e: d ? kxBrut(d.e) : '', a: d ? kxBrut(d.a) : '', o: [0, 1].map(i => (d ? { p: d.o[i].p, a: t(d.o[i].a), s: t(d.o[i].s) } : { p: null, a: '', s: '' })) }; }
function kxLu() { const b = KXE.br; return { e: kxLire(b.e), a: kxLire(b.a), o: b.o.map(w => ({ p: w.p, a: kxLire(w.a), s: kxLire(w.s) })) }; }
function kxEnreg() {                                          // true si la journée est enregistrée (ou s'il n'y a rien à garder)
  const b = KXE.br; if (!b || !b.sale) return true; const v = kxLu();
  const mal = [['kxe', v.e], ['kxa', v.a], ['kxa0', v.o[0].a], ['kxa1', v.o[1].a]].find(z => Number.isNaN(z[1]));
  if (mal) { toast('Montant invalide : écrivez par exemple 145,500'); const e = $(mal[0]); if (e) e.focus(); return false; }
  const vide = v.e == null && v.a == null && v.o.every(w => w.p == null && w.a == null && w.s == null);
  const n = kxCopie(); if (vide) { if (KX.j[b.j]) { toast('Tout est vide : pour supprimer la journée, touchez « Effacer cette journée »'); return false; } KXE.br = null; return true; }
  n.j[b.j] = { e: v.e || 0, a: v.a || 0, o: v.o.map(w => ({ p: w.p, a: w.a || 0, s: w.s || 0 })) };
  if (!kxSauve(n)) return false; KXE.br = null; return true;
}
function kxVa(j) { if (!KX_J.test(j)) { rendre(); return; } if (j !== KXE.j && !kxEnreg()) { rendre(); return; } if (j !== KXE.j) KXE.br = null; KXE.j = j; KXE.m = j.slice(0, 7); aller('caisse'); }

/* --- écrans --- */
function ecranCaisse(m) {
  const auj = kxIso(new Date());
  if (KXE.vu !== auj) { KXE.vu = auj; if (!KXE.br || !KXE.br.sale) { KXE.j = auj; KXE.m = auj.slice(0, 7); KXE.br = null; } }
  const v = R.a === 'mois' || R.a === 'ouvriers' ? R.a : '';
  entete('Feuille de caisse', v === 'mois' ? 'Totaux du mois' : v ? 'Noms, salaires et sauvegarde' : 'Espèces, achats et ouvriers', 'accueil');
  const tab = `<div class="seg kx-tab">${[['', 'Journée'], ['mois', 'Mois'], ['ouvriers', 'Ouvriers']].map(([k, t]) => `<button type="button" class="${k === v ? 'on' : ''}" data-act="kxtab" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
  m.innerHTML = tab + (v === 'mois' ? kxMois() : v ? kxOuvriers() : kxJour()); if (!v) kxTot();
}
const kxNav = (t, a, date) => `<div class="kx-nav"><button type="button" data-act="${a}" data-d="-1" aria-label="Précédent">‹</button><label><b>${esc(t)}</b>${date ? `<small>Changer la date</small><input type="date" id="kxDate" value="${date}" aria-label="Choisir une date">` : ''}</label><button type="button" data-act="${a}" data-d="1" aria-label="Suivant">›</button></div>`;
const kxCh = (id, l, v, ph) => `<label class="kx-l"><span>${l}</span><input id="${id}" data-kx type="text" inputmode="decimal" autocomplete="off" value="${esc(v)}" placeholder="${ph}"></label>`;
function kxJour() {
  if (!KXE.br || KXE.br.j !== KXE.j) KXE.br = kxBr(KXE.j); const b = KXE.br;
  return kxNav(kxDit(kxD(KXE.j), { weekday: 'long', day: 'numeric', month: 'long' }), 'kxjour', KXE.j) +
  `<div class="card kx-c">${kxCh('kxe', '1. Espèces', b.e, '0,000')}${kxCh('kxa', '2. Achats', b.a, '0,000')}</div>
  <div class="kx-t"><span>3. Total (1+2)</span><b id="kxT"></b></div>` +
  [0, 1].map(i => `<div class="card kx-c"><div class="kx-h"><b>${esc(kxNom(i))}</b><small id="kxG${i}"></small></div>
   <div class="kx-p">${[[1, 'Présent'], [0, 'Absent']].map(([k, t]) => `<button type="button" class="${b.o[i].p === k ? 'on' : ''}" data-act="kxpres" data-i="${i}" data-p="${k}" aria-pressed="${b.o[i].p === k}">${t}</button>`).join('')}</div>
   ${kxCh('kxa' + i, '4. Acompte', b.o[i].a, '0,000')}${b.o[i].s ? `<div class="kx-l"><span>Salaire payé : <b>${esc(b.o[i].s)}</b></span><button type="button" class="btn kx-x" data-act="kxspx" data-i="${i}">Annuler</button></div>` : ''}
   <div class="kx-r"><span id="kxL${i}"></span><b id="kxR${i}"></b></div>${b.o[i].s ? '' : `<button type="button" class="btn w kx-g" id="kxP${i}" data-act="kxpaye" data-i="${i}">Il a pris tout son salaire</button>`}</div>`).join('') +
  `<button type="button" class="btn pri w kx-g" data-act="kxsave">Enregistrer la journée</button>${KX.j[KXE.j] ? '<button type="button" class="btn dan w kx-g" data-act="kxdel">Effacer cette journée</button>' : ''}`;
}
function kxTot() {
  const b = KXE.br; if (!b || !$('kxT')) return; const v = kxLu();
  $('kxT').textContent = Number.isNaN(v.e) || Number.isNaN(v.a) ? '—' : kxF((v.e || 0) + (v.a || 0)) + ' DT';
  const J = Object.assign({}, KX.j, { [b.j]: { o: v.o.map(w => ({ p: w.p, a: w.a || 0, s: w.s || 0 })) } });
  for (const i of [0, 1]) { const w = v.o[i], sal = kxSal(i, b.j), un = Math.round(sal / kxNbJ(b.j)), c = kxCompte(i, b.j, J), mal = Number.isNaN(w.a) || Number.isNaN(w.s);
    $('kxG' + i).textContent = !sal ? 'Salaire à indiquer (Ouvriers)' : w.p == null ? '1 jour = ' + kxF(un) : 'Gagné ce jour : ' + (w.p ? kxF(un) : '0,000');
    $('kxL' + i).textContent = c.r < 0 && !mal ? 'Acompte en trop' : 'Reste à payer'; $('kxR' + i).textContent = mal ? '—' : kxF(Math.abs(c.r)) + ' DT'; const bp = $('kxP' + i); if (bp) bp.disabled = mal || c.r <= 0; }
}
function kxDuMois(m) {
  const js = Object.keys(KX.j).filter(j => j.startsWith(m + '-')).sort(), s = k => js.reduce((t, j) => t + KX.j[j][k], 0);
  return { js, e: s('e'), a: s('a'), o: [0, 1].map(i => { const x = kxCompte(i, m + '-00'), z = kxCompte(i, m + '-99'); return { rep: x.r, n: z.n - x.n, g: z.g - x.g, a: z.a - x.a, s: z.s - x.s, r: z.r }; }) };
}
const kxTitreMois = m => kxDit(kxD(m + '-01'), { month: 'long', year: 'numeric' });
function kxMois() {
  const D = kxDuMois(KXE.m), l = (k, v, g) => `<div class="kx-m${g ? ' g' : ''}"><span>${k}</span><b>${v}</b></div>`;
  return kxNav(kxTitreMois(KXE.m), 'kxmois') + `<div class="card kx-c">${l('Espèces', kxF(D.e))}${l('Achats', kxF(D.a))}${l('Total du mois', kxF(D.e + D.a) + ' DT', 1)}</div>` +
  D.o.map((o, i) => `<div class="card kx-c"><div class="kx-h"><b>${esc(kxNom(i))}</b><small>${o.n} jour${o.n > 1 ? 's' : ''}</small></div>${l('Report des mois précédents', kxF(o.rep))}${l('Gagné', kxF(o.g))}${l('Acomptes', kxF(-o.a))}${l('Salaire payé', kxF(-o.s))}${l(o.r < 0 ? 'Acompte en trop' : 'Reste à payer', kxF(Math.abs(o.r)) + ' DT', 1)}<button type="button" class="btn w kx-g" data-act="kxpdfs" data-i="${i}">PDF du salaire</button></div>`).join('') +
  `<div class="list">${D.js.length ? D.js.slice().reverse().map(j => { const d = KX.j[j], w = [0, 1].map(i => { const x = d.o[i], t = [x.p === 1 ? 'présent' : x.p === 0 ? 'absent' : '', x.a ? 'acompte ' + kxF(x.a) : '', x.s ? 'salaire payé ' + kxF(x.s) : ''].filter(Boolean); return t.length ? '<small>' + esc(kxNom(i)) + ' : ' + t.join(' · ') + '</small>' : ''; }).join('');
    return `<button type="button" class="kx-j" data-act="kxva" data-j="${j}"><span><b>${esc(kxDit(kxD(j), { weekday: 'short', day: 'numeric', month: 'short' }))}</b><b>${kxF(d.e + d.a)}</b></span><small>Espèces ${kxF(d.e)} · Achats ${kxF(d.a)}</small>${w}</button>`; }).join('') : '<div class="empty">Aucune journée enregistrée ce mois-ci.</div>'}</div>
  <button type="button" class="btn pri w kx-g" data-act="kxpdf">PDF du mois</button>`;
}
function kxOuvriers() {
  const auj = kxIso(new Date());
  if (!KXE.bo) KXE.bo = { sale: false, o: KX.o.map(w => ({ n: w.n, s: w.sal.length ? kxBrut(w.sal[w.sal.length - 1].s) : '', d: w.dep ? kxBrut(w.dep) : '' })) };
  return [0, 1].map(i => { const b = KXE.bo.o[i], sal = kxSal(i, auj), r = kxCompte(i, auj).r, H = KX.o[i].sal, f = H.length ? H[H.length - 1] : null;
    return `<div class="card kx-c"><div class="kx-h"><b>${esc(kxNom(i))}</b><small>${sal ? '1 jour = ' + kxF(Math.round(sal / kxNbJ(auj))) + ' DT' : ''}</small></div>
    <label class="kx-l"><span>Nom</span><input id="kxn${i}" data-kx type="text" maxlength="30" autocomplete="off" value="${esc(b.n)}" placeholder="ex. Ali"></label>
    ${kxCh('kxm' + i, 'Salaire du mois', b.s, 'ex. 1000,000')}${kxCh('kxd' + i, 'Déjà dû avant', b.d, '0,000')}
    ${f && f.d > auj ? `<p class="kx-n">${kxF(f.s)} DT à partir du ${f.d.split('-').reverse().join('/')}</p>` : ''}
    <div class="kx-r"><span>${r < 0 ? 'Acompte en trop' : 'Reste à payer'}</span><b>${kxF(Math.abs(r))} DT</b></div>
    <button type="button" class="btn w kx-g" data-act="kxpaye" data-i="${i}" ${r > 0 ? '' : 'disabled'}>Il a pris tout son salaire</button></div>`; }).join('') +
  `<button type="button" class="btn pri w kx-g" data-act="kxosave">Enregistrer les ouvriers</button>
  <div class="lbl">Sauvegarde</div><div class="card kx-c"><p class="kx-n">La feuille de caisse, les ventes et le bon de commande sont sauvegardés tout seuls dans votre Google Drive. Vous pouvez aussi envoyer une copie à la main (WhatsApp…).</p>
  <p class="kx-n"><b>☁️ Sauvegarde automatique Google Drive : ${(() => { const S = LS.get('sauveJ', {}); return S.t ? esc(kxDit(new Date(S.t), { day: 'numeric', month: 'long' })) + ' à ' + new Date(S.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'pas encore'; })()}</b> (dès qu’il y a du nouveau, au plus toutes les 2 h ; feuille de caisse, ventes et bon de commande ; 30 jours gardés)</p>
  <p class="kx-n"><b>Dernière copie envoyée à la main : ${KX.cp ? esc(kxDit(new Date(KX.cp), { day: 'numeric', month: 'long', year: 'numeric' })) : 'jamais'}</b></p>
  <button type="button" class="btn ok w kx-g" data-act="kxcopie">Envoyer une copie</button><button type="button" class="btn w kx-g" data-act="kxdrive">Reprendre depuis Google Drive</button><button type="button" class="btn w kx-g" data-act="kxrest">Reprendre une copie (fichier)</button></div>
  <div class="list"><button type="button" class="it" data-act="kxcache"><span class="tx"><span class="n">Montants sur le widget : ${KX.cache ? 'cachés' : 'affichés'}</span><span class="d">Touchez pour ${KX.cache ? 'les afficher' : 'les cacher'} sur l’écran d’accueil du téléphone</span></span></button></div>`;
}
document.addEventListener('input', e => { const x = e.target; if (!x.hasAttribute || !x.hasAttribute('data-kx')) return; const id = x.id, i = +id.slice(-1);
  if (/^kx[nmd]\d$/.test(id)) { if (!KXE.bo) return; KXE.bo.sale = true; KXE.bo.o[i][{ n: 'n', m: 's', d: 'd' }[id[2]]] = x.value; return; }
  const b = KXE.br; if (!b) return; b.sale = true; if (id === 'kxe') b.e = x.value; else if (id === 'kxa') b.a = x.value; else b.o[i][id[2]] = x.value; kxTot(); });
document.addEventListener('change', e => { if (e.target.id === 'kxDate' && e.target.value) kxVa(e.target.value); });
document.addEventListener('click', e => { const t = e.target.closest('[data-act^="kx"]'); if (!t) return; e.preventDefault(); e.stopPropagation(); const a = t.dataset.act, i = +t.dataset.i;
  if (a === 'kxtab') aller('caisse' + (t.dataset.v ? '/' + t.dataset.v : ''));
  else if (a === 'kxjour') { const d = kxD(KXE.j); d.setDate(d.getDate() + Number(t.dataset.d)); kxVa(kxIso(d)); }
  else if (a === 'kxmois') { const d = kxD(KXE.m + '-01'); d.setMonth(d.getMonth() + Number(t.dataset.d)); KXE.m = kxIso(d).slice(0, 7); rendre(); }
  else if (a === 'kxva') kxVa(t.dataset.j);
  else if (a === 'kxpres') { const w = KXE.br.o[i], p = +t.dataset.p; w.p = w.p === p ? null : p; KXE.br.sale = true; t.parentNode.querySelectorAll('button').forEach(b => { const on = w.p === +b.dataset.p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); kxTot(); }
  else if (a === 'kxsave') { if (!KXE.br.sale) { toast(KX.j[KXE.j] ? 'Journée déjà enregistrée' : 'Entrez au moins un montant ou une présence'); return; } if (kxEnreg()) { toast(KX.j[KXE.j] ? 'Journée enregistrée' : 'Rien à enregistrer'); rendre(true, 1); } }
  else if (a === 'kxdel') { const j = KXE.j, d = KX.j[j]; if (!d) return; confirmer('Effacer cette journée ?', esc(kxDit(kxD(j), { weekday: 'long', day: 'numeric', month: 'long' })) + ' — les acomptes et présences de ce jour seront aussi effacés.', 'Effacer', () => { const n = kxCopie(); delete n.j[j]; if (!kxSauve(n)) return; KXE.br = null; rendre();
    barreAnnuler('Journée effacée', () => { const r = kxCopie(); r.j[j] = d; if (kxSauve(r)) { if (KXE.br && KXE.br.j === j) KXE.br = null; if (R.r === 'caisse') rendre(); } }); }, true); }
  else if (a === 'kxpaye') { if (KXE.bo && KXE.bo.sale) { toast('Enregistrez d’abord les ouvriers'); return; } const ici = R.a !== 'ouvriers', auj = ici ? KXE.j : kxIso(new Date()); if (!kxEnreg()) { if (!ici) aller('caisse'); return; } if (ici) rendre(true, 1); const r = kxCompte(i, auj).r; if (r <= 0) { rendre(); return; }
    confirmer(kxNom(i) + ' a pris ' + kxF(r) + ' DT ?', 'Le paiement est noté au ' + auj.split('-').reverse().join('/') + ' et le reste à payer revient à 0,000. S’il prend seulement une partie, notez-la dans « Acompte ».', 'Oui, payé', () => { const n = kxCopie(), av = KX.j[auj]; if (!n.j[auj]) n.j[auj] = { e: 0, a: 0, o: [{ p: null, a: 0, s: 0 }, { p: null, a: 0, s: 0 }] }; n.j[auj].o[i].s += r; if (!kxSauve(n)) return; KXE.br = null; rendre(true, 1);
      barreAnnuler('Salaire payé noté', () => { const x = kxCopie(); if (!x.j[auj]) return; x.j[auj].o[i].s = Math.max(0, x.j[auj].o[i].s - r); if (!av && !x.j[auj].e && !x.j[auj].a && x.j[auj].o.every(w => w.p == null && !w.a && !w.s)) delete x.j[auj]; if (kxSauve(x)) { KXE.br = null; if (R.r === 'caisse') rendre(true, 1); } }); }); }
  else if (a === 'kxspx') { if (!kxEnreg()) return; rendre(true, 1); const j = KXE.j; confirmer('Annuler ce salaire payé ?', esc(kxNom(i)) + ' : ' + kxF(KX.j[j].o[i].s) + ' DT seront remis dans le reste à payer.', 'Oui, annuler', () => { const n = kxCopie(); n.j[j].o[i].s = 0; if (kxSauve(n)) { KXE.br = null; rendre(true, 1); toast('Salaire payé annulé'); } }, true); }
  else if (a === 'kxosave') kxOSauve();
  else if (a === 'kxcopie') kxEnvoyerCopie().catch(er => toast('Copie impossible : ' + (er && er.message || er)));
  else if (a === 'kxrest') kxReprendre();
  else if (a === 'kxdrive') kxReprendreDrive();
  else if (a === 'kxcache') { const n = kxCopie(); n.cache = !n.cache; if (kxSauve(n)) rendre(true, 1); }
  else if (a === 'kxpdfs') { if (kxEnreg()) pdfSalaire(i, KXE.m).catch(er => toast('PDF impossible : ' + (er && er.message || er))); else aller('caisse'); }
  else if (a === 'kxpdf') { if (kxEnreg()) pdfCaisse(KXE.m).catch(er => toast('PDF impossible : ' + (er && er.message || er))); else aller('caisse'); }
}, true);
function kxOSauve() {
  const L2 = KXE.bo.o.map(b => ({ n: b.n.trim().replace(/\s+/g, ' '), s: kxLire(b.s), d: kxLire(b.d) }));
  for (const i of [0, 1]) { const H = KX.o[i].sal; if (Number.isNaN(L2[i].s) || L2[i].s === 0 || (L2[i].s == null && H.length)) { toast('Salaire invalide : écrivez par exemple 1000,000'); $('kxm' + i).focus(); return; } if (Number.isNaN(L2[i].d)) { toast('Montant invalide : écrivez par exemple 150,000'); $('kxd' + i).focus(); return; } }
  const fin = de => { const n = kxCopie(); L2.forEach((w, i) => { const o = n.o[i], H = o.sal, u = H[H.length - 1]; o.n = w.n; o.dep = w.d || 0; if (w.s == null || (u && u.s === w.s)) return; const d = u ? de : '2000-01-01'; o.sal = H.filter(z => z.d < d).concat({ d, s: w.s }); });
    if (!kxSauve(n)) return; KXE.bo = null; toast('Ouvriers enregistrés'); rendre(true, 1); };
  const ch = [0, 1].filter(i => { const H = KX.o[i].sal; return H.length && H[H.length - 1].s !== L2[i].s; }); if (!ch.length) { fin(); return; }
  const t = new Date(), m1 = new Date(t.getFullYear(), t.getMonth(), 1, 12), m2 = new Date(t.getFullYear(), t.getMonth() + 1, 1, 12), dit = d => 'À partir du ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');
  choisir('Nouveau salaire : à partir de quand ?', [{ v: kxIso(m1), l: dit(m1) }, { v: kxIso(m2), l: dit(m2) }, { v: '2000-01-01', l: 'Depuis le début (corriger une erreur)' }], fin);
}

/* --- copie de sauvegarde (fichier à envoyer par WhatsApp, Drive…) --- */
async function kxPartager(nom, b64, mime, titre) {
  if (!natif) { const a = document.createElement('a'); a.href = 'data:' + mime + ';base64,' + b64; a.download = nom; a.click(); return true; }
  const w = await plug('Filesystem', 'writeFile', { path: nom, data: b64, directory: 'CACHE' });
  try { await plug('Share', 'share', { title: nom, dialogTitle: titre, files: [w.uri] }); return true; } catch (e) { if (/cancel/i.test(String(e && e.message))) return false; throw e; }
}
const kxB64 = o => { let b = ''; const u = o instanceof Uint8Array ? o : new TextEncoder().encode(o); for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); };
async function kxEnvoyerCopie() {
  if (!kxEnreg()) { aller('caisse'); return; }
  const n = kxCopie(); n.cp = Date.now();
  if (!await kxPartager('Caisse-ElHana-' + kxIso(new Date()) + '.json', kxB64(JSON.stringify({ elhanaCaisse: 1, d: n.cp, caisse: n })), 'application/json', 'Envoyer la copie de la feuille de caisse')) return;
  const x = kxCopie(); x.cp = n.cp; if (kxSauve(x) && R.r === 'caisse' && R.a === 'ouvriers') rendre(true, 1);
}
function kxReprendre() {
  const f = document.createElement('input'); f.type = 'file'; f.style.display = 'none'; document.body.appendChild(f);
  f.onchange = async () => { const x = f.files[0]; f.remove(); if (!x) return; let o = null; try { if (x.size < 6e6) o = JSON.parse(await x.text()); } catch (e) {}
    if (!o || o.elhanaCaisse !== 1 || !o.caisse) { toast('Ce fichier n’est pas une copie de la feuille de caisse'); return; }
    const n = kxPropre(o.caisse); n.wid = KX.wid; /* saisies du widget déjà reprises sur CE téléphone */ const nb = Object.keys(n.j).length, js = Object.keys(n.j).sort(), ici = Object.keys(KX.j).length, fr = j => j.split('-').reverse().join('/');
    confirmer('Reprendre cette copie ?', `La copie contient <b>${nb} journée${nb > 1 ? 's' : ''}</b>${nb ? ' (du ' + fr(js[0]) + ' au ' + fr(js[nb - 1]) + ')' : ''}. Elle remplace les <b>${ici}</b> journée(s) de ce téléphone.`, 'Remplacer', () => { const av = KX; if (!kxSauve(n)) return; KXE.br = KXE.bo = null; rendre(); barreAnnuler('Copie reprise', () => { if (kxSauve(av)) { KXE.br = KXE.bo = null; if (R.r === 'caisse') rendre(); } }); }, true); };
  f.addEventListener('cancel', () => f.remove()); f.click();
}

/* --- PDF (A4) : en-tête commun de la feuille de caisse, du salaire et du bon de commande --- */
async function kxFeuillePdf(titre, m, sous, droite) {
  if (!window.PDFLib) throw new Error('module PDF absent');
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib, AQ = [], doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold); let pg = doc.addPage([595.28, 841.89]);
  const M = 34, cw = 595.28 - 2 * M, OR = rgb(0.76, 0.25, 0.05), NO = rgb(0.17, 0.17, 0.17), GR = rgb(0.45, 0.42, 0.4), FO = rgb(0.99, 0.96, 0.93);
  const net = s => String(s).replace(/−/g, '-').replace(/[\u00a0\u202f]/g, ' ');
  const T = (s, x, y, sz, f, c, al, w) => { s = net(s); f = f || F; if (AR_RE.test(s)) { AQ.push({ pg, t: s, x, y, sz, b: f === FB, col: c === OR ? '#C2410C' : c === GR ? '#73695f' : '#2b2b2b', w: w || 200, al }); return; }
    s = Array.from(s).map(k => { try { F.encodeText(k); return k; } catch (e) { return '?'; } }).join(''); while (w && s.length > 1 && f.widthOfTextAtSize(s, sz) > w) s = s.slice(0, -1); const l = f.widthOfTextAtSize(s, sz); pg.drawText(s, { x: al === 'r' ? x + w - l : al === 'c' ? x + (w - l) / 2 : x, y, size: sz, font: f, color: c || NO }); };
  let y = 841.89 - M;
  T('SUPERETTE EL HANA', M, y - 14, 16, FB); T(titre, M, y - 14, 13, FB, OR, 'r', cw); T(sous == null ? 'Montants en dinars tunisiens (DT)' : sous, M, y - 29, 9, F, GR); T(droite || kxTitreMois(m), M, y - 30, 11, FB, NO, 'r', cw); y -= 40; pg.drawLine({ start: { x: M, y }, end: { x: M + cw, y }, thickness: 2, color: OR });
  return { pg, F, FB, T, M, cw, OR, NO, GR, FO, rgb, y, page: () => (pg = doc.addPage([595.28, 841.89])), fin: async (nom, dit) => { await cvFile(doc, AQ); return kxPartager(nom, kxB64(await doc.save()), 'application/pdf', dit); } };
}
/* salaire d'un ouvrier pour le mois entier : le compte et les signatures, sans la liste des jours */
async function pdfSalaire(i, m) {
  const D = kxDuMois(m), o = D.o[i], js = D.js.filter(j => { const w = KX.j[j].o[i]; return w.p != null || w.a || w.s; }); if (!js.length && !o.rep) { toast('Rien à imprimer pour ' + kxNom(i) + ' ce mois-ci'); return; }
  const P = await kxFeuillePdf('RELEVÉ DE SALAIRE', m), { pg, F, FB, T, M, cw, OR, NO, GR, FO, rgb } = P; let y = P.y;
  const finM = m + '-' + p2(kxNbJ(m + '-01')), sal = kxSal(i, finM), abs = js.filter(j => KX.j[j].o[i].p === 0).length;
  y -= 34; T(kxNom(i), M, y, 20, FB, OR, '', cw * 0.55); T('Salaire du mois : ' + (sal ? kxF(sal) + ' DT' : '-'), M, y + 2, 13, FB, NO, 'r', cw);
  y -= 20; pg.drawRectangle({ x: M, y: y - 178, width: cw, height: 178, borderColor: rgb(0.9, 0.84, 0.78), borderWidth: 1 });
  [['Jours de présence', String(o.n)], ['Jours d’absence', String(abs)], ['Report des mois précédents', kxF(o.rep)], ['Gagné ce mois', kxF(o.g)], ['Acomptes déduits', kxF(-o.a)], ['Salaire payé', kxF(-o.s)]].forEach((l, k) => { const yy = y - 21 - k * 23; if (k % 2) pg.drawRectangle({ x: M + 1, y: yy - 7.5, width: cw - 2, height: 23, color: FO }); T(l[0], M + 14, yy, 12); T(l[1], M + 14, yy, 12, FB, NO, 'r', cw - 28); });
  pg.drawRectangle({ x: M + 1, y: y - 177, width: cw - 2, height: 34, color: rgb(0.99, 0.92, 0.87) }); T(o.r < 0 ? 'ACOMPTE EN TROP' : 'RESTE À PAYER', M + 14, y - 165, 14, FB); T(kxF(Math.abs(o.r)) + ' DT', M + 14, y - 166, 17, FB, OR, 'r', cw - 28);
  y -= 196; const bw = (cw - 14) / 2; ['Signature de l’employeur', 'Signature de l’ouvrier'].forEach((s, k) => { const x = M + k * (bw + 14); pg.drawRectangle({ x, y: y - 76, width: bw, height: 76, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.8, borderDashArray: [3, 3] }); T(s, x + 10, y - 16, 10, F, GR); });
  T('Édité le ' + kxIso(new Date()).split('-').reverse().join('/'), M, 18, 8, F, GR);
  const nf = kxNom(i).normalize('NFD').replace(/[^A-Za-z0-9]+/g, '') || 'Ouvrier' + (i + 1); await P.fin('Salaire_' + nf + '_' + m + '.pdf', 'Imprimer ou envoyer le salaire');
}
async function pdfCaisse(m) {
  const D = kxDuMois(m); if (!D.js.length) { toast('Aucune journée ce mois-ci'); return; }
  const P = await kxFeuillePdf('FEUILLE DE CAISSE', m), { pg, F, FB, T, M, cw, OR, NO, FO, rgb } = P; let y = P.y;
  const col = [66, 57, 57, 61, 41, 49, 53, 41, 49, 53], ech = cw / col.reduce((a, b) => a + b, 0), W = col.map(x => x * ech), X = W.map((w, i) => M + W.slice(0, i).reduce((a, b) => a + b, 0));
  y -= 20; [0, 1].forEach(i => { const x = X[4 + 3 * i], w = W[4 + 3 * i] + W[5 + 3 * i] + W[6 + 3 * i]; pg.drawRectangle({ x: x + 1, y: y - 5, width: w - 2, height: 16, color: rgb(0.99, 0.92, 0.87) }); T(kxNom(i), x + 4, y, 9.5, FB, OR, 'c', w - 8); });
  y -= 19; pg.drawRectangle({ x: M, y: y - 5, width: cw, height: 17, color: NO }); ['Date', 'Espèces', 'Achats', 'Total', 'Présent', 'Acompte', 'Payé', 'Présent', 'Acompte', 'Payé'].forEach((h, i) => T(h, X[i] + 3, y, 8, FB, rgb(1, 1, 1), i ? 'r' : '', W[i] - 6));
  const ligne = (L2, f) => L2.forEach((s, i) => T(s, X[i] + 3, y, 8.3, i === 3 ? FB : f || F, NO, i ? 'r' : '', W[i] - 6)), z = v => (v ? kxF(v) : '-');
  D.js.forEach((j, k) => { const d = KX.j[j]; y -= 15; if (k % 2) pg.drawRectangle({ x: M, y: y - 4.5, width: cw, height: 15, color: FO }); ligne([kxDit(kxD(j), { weekday: 'short' }).slice(0, 3) + ' ' + j.slice(8) + '/' + j.slice(5, 7), kxF(d.e), kxF(d.a), kxF(d.e + d.a)].concat(...d.o.map(w => [w.p === 1 ? 'Oui' : w.p === 0 ? 'Non' : '-', z(w.a), z(w.s)]))); });
  y -= 18; pg.drawRectangle({ x: M, y: y - 5, width: cw, height: 17, color: rgb(0.99, 0.92, 0.87) }); ligne(['Total', kxF(D.e), kxF(D.a), kxF(D.e + D.a)].concat(...D.o.map(o => [o.n + ' j', z(o.a), z(o.s)])), FB);
  y -= 22; const bw = (cw - 14) / 2; D.o.forEach((o, i) => { const x = M + i * (bw + 14); pg.drawRectangle({ x, y: y - 98, width: bw, height: 98, borderColor: rgb(0.9, 0.84, 0.78), borderWidth: 1 }); T(kxNom(i), x + 10, y - 16, 11, FB, OR, '', bw - 20);
    [['Report des mois précédents', o.rep], ['Gagné (' + o.n + ' jour' + (o.n > 1 ? 's' : '') + ')', o.g], ['Acomptes', -o.a], ['Salaire payé', -o.s], [o.r < 0 ? 'ACOMPTE EN TROP' : 'RESTE À PAYER', Math.abs(o.r)]].forEach((l, k) => { const f = k === 4 ? FB : F, yy = y - 32 - k * 14.5; T(l[0], x + 10, yy, k === 4 ? 10 : 9, f); T(kxF(l[1]) + (k === 4 ? ' DT' : ''), x + 10, yy, k === 4 ? 10 : 9, FB, NO, 'r', bw - 20); }); });
  await P.fin('Caisse_' + m + '.pdf', 'Imprimer ou envoyer la feuille de caisse');
}

/* --- widget « Feuille de caisse » : le téléphone lit ce petit fichier pour l'afficher sur l'écran d'accueil --- */
let KX_W = Promise.resolve();
/* 1.7.2 : le widget remplit la journée PRÉCÉDENTE (le 01/01 → le 31/12). On lui donne le reste avant la veille,
   puis les journées notées depuis la veille, pour qu'il reste juste les jours suivants sans ouvrir l'application. */
const kxVeille = (j, n = 1) => { const v = kxD(j); v.setDate(v.getDate() - n); return kxIso(v); };
function kxEtatWidget() { const auj = kxIso(new Date()), hier = kxVeille(auj), av = kxVeille(auj, 2);
  return { jour: hier, wid: KX.wid, cache: KX.cache, o: [0, 1].map(i => ({ n: kxNom(i), avant: kxCompte(i, av).r, sal: KX.o[i].sal })),
    js: Object.keys(KX.j).filter(j => j >= hier).sort().slice(0, 40).map(j => { const d = KX.j[j], v = kxVeille(j); return { jour: j, e: d.e, a: d.a, o: d.o.map((w, i) => ({ p: w.p == null ? -1 : w.p, a: w.a || 0, s: w.s || 0, g: w.p === 1 ? kxCompte(i, j).g - kxCompte(i, v).g : -1 })) }; }) }; }
function kxWidget() { if (!natif) return; const data = JSON.stringify(kxEtatWidget());
  KX_W = KX_W.then(() => plug('Filesystem', 'writeFile', { path: 'caisse_widget.json', data, directory: 'DATA', encoding: 'utf8' })).catch(() => {}); }
/* 1.7.1 : reprend les saisies faites dans la petite fenêtre du widget. Chacune a un numéro croissant ; KX.wid est gardé
   en même temps que les montants : une saisie n'est jamais comptée deux fois, même si l'application est coupée. */
function kxReprise(txt) {
  let l = []; try { l = JSON.parse(txt).l; } catch (e) {} if (!Array.isArray(l)) return 0;
  l = l.filter(s => s && kxEnt(s.id) > KX.wid && KX_J.test(s.j) && Number.isSafeInteger(s.v) && s.v >= 0).sort((a, b) => a.id - b.id); if (!l.length) return 0;
  const n = kxCopie(), br = KXE.br && KXE.br.sale ? JSON.parse(JSON.stringify(KXE.br)) : null;
  for (const s of l) { n.wid = s.id; const i = +s.c[1], ok = i === 0 || i === 1; if (!(s.c === 'e' || s.c === 'a' || (ok && (s.c[0] === '+' || (s.c[0] === 'p' && s.v <= 1))))) continue;
    const d = n.j[s.j] || (n.j[s.j] = { e: 0, a: 0, o: [{ p: null, a: 0, s: 0 }, { p: null, a: 0, s: 0 }] }), b = br && br.j === s.j ? br : null;
    if (s.c === 'e' || s.c === 'a') { d[s.c] = s.v; if (b) b[s.c] = kxBrut(s.v); }
    else if (s.c[0] === 'p') { d.o[i].p = s.v; if (b) b.o[i].p = s.v; }
    else { d.o[i].a += s.v; if (b) b.o[i].a = kxBrut((kxLire(b.o[i].a) || 0) + s.v); } }
  if (!kxSauve(n)) return 0; KXE.br = br; if (CFG && R.r === 'caisse' && $('sheet').hidden) rendre(true, 1); return l.length;
}
async function kxImport() { if (!natif) return; try { const r = await plug('Filesystem', 'readFile', { path: 'caisse_saisies.json', directory: 'DATA', encoding: 'utf8' }); kxReprise(r && r.data); } catch (e) { /* aucune saisie */ } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') kxImport(); });
setTimeout(() => kxImport().then(kxWidget), 300);

/* ===================== BON DE COMMANDE (1.8.0) =====================
   Une seule liste en cours, sans prix, gardée dans ce téléphone ; aucun effet sur le stock. Quantités en millièmes (12 → 12000).
   Le widget ajoute ses saisies dans bon_saisies.json ; mêmes règles que BonDonnees.java. */
const BN_MAX = 99999000, BN_LIGNES = 300;
const bnNom = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 80);
const bnCle = s => bnNom(s).normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().trim();
const bnQ = v => String(v / 1000).replace('.', ',');
const bnLignes = l => { const r = []; for (const x of Array.isArray(l) ? l : []) if (x && bnCle(x.n) && Number.isSafeInteger(x.q) && x.q > 0 && r.length < BN_LIGNES) r.push({ n: bnNom(x.n), q: Math.min(BN_MAX, x.q) }); return r; };
let BN = (x => ({ l: bnLignes(x && x.l), h: (Array.isArray(x && x.h) ? x.h : []).filter(b => b && b.t && Array.isArray(b.l)).map(b => ({ t: b.t, l: bnLignes(b.l) })).slice(0, 50), wid: kxEnt(x && x.wid) }))(LS.get('bon', null));
let BNE = { n: '', q: '1' };                                   // article en cours de saisie
function bnSauve(n) { if (!LS.set('bon', n)) return false; BN = n; bnWidget(); return true; }
const bnCopie = () => JSON.parse(JSON.stringify(BN));
function bnAppliquer(l, c, n, v) {                             // c : '+' ajoute, '=' remplace (0 enlève)
  n = bnNom(n); const k = bnCle(n), i = l.findIndex(x => bnCle(x.n) === k);
  if (c === '=' && v === 0) { if (i >= 0) l.splice(i, 1); return; }
  if (!(v > 0) || !k) return;
  if (i < 0) l.push({ n, q: Math.min(BN_MAX, v) }); else l[i].q = Math.min(BN_MAX, c === '+' ? l[i].q + v : v);
}
const bnLireQ = t => { const v = kxLire(t); return v > 0 && v <= BN_MAX ? v : 0; };
const bnDate = t => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
function ecranBon(m) {
  const n = BN.l.length; entete('Bon de commande', n ? n + ' article' + (n > 1 ? 's' : '') + ' à commander' : 'Liste des articles à commander', 'accueil');
  m.innerHTML = `<div class="card bn-f"><input id="bnN" class="bn-i" autocomplete="off" enterkeyhint="next" maxlength="80" placeholder="Nom de l’article" aria-label="Nom de l’article" value="${esc(BNE.n)}"><div id="bnP"></div>
   <div class="bn-q"><button type="button" data-act="bnpas" data-d="-1" aria-label="Moins">−</button><input id="bnQ" inputmode="decimal" enterkeyhint="done" autocomplete="off" maxlength="9" aria-label="Quantité" value="${esc(BNE.q)}"><button type="button" data-act="bnpas" data-d="1" aria-label="Plus">+</button><button type="button" class="btn ok" data-act="bnadd">Ajouter</button></div></div>
  ${n ? `<div class="list">${BN.l.map((x, i) => `<button type="button" class="it" data-act="bnl" data-i="${i}"><span class="tx"><span class="n">${esc(x.n)}</span></span><b class="bn-v">${bnQ(x.q)}</b></button>`).join('')}</div>
  <div class="row"><button type="button" class="btn grow" data-act="bnfin">Terminer</button><button type="button" class="btn ok grow" data-act="bnenv">Envoyer</button></div>` : '<div class="card empty">Le bon est vide. Ajoutez ce qui manque au fur et à mesure.</div>'}
  ${BN.h.length ? `<div class="lbl">Anciens bons</div><div class="list">${BN.h.map((b, i) => `<button type="button" class="it" data-act="bnh" data-i="${i}"><span class="tx"><span class="n">${bnDate(b.t)}</span><span class="d">${b.l.length} article${b.l.length > 1 ? 's' : ''} : ${esc(b.l.slice(0, 3).map(x => x.n).join(', '))}${b.l.length > 3 ? '…' : ''}</span></span></button>`).join('')}</div>` : ''}`;
  const q = $('bnQ'), nom = $('bnN');
  nom.addEventListener('input', () => { BNE.n = nom.value; bnPropose(); }); q.addEventListener('input', () => { BNE.q = q.value; });
  nom.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); q.focus(); } });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); bnAjouter(); } });
  bnPropose();
}
function bnPropose() {
  const el = $('bnP'); if (!el) return; const t = bnNom(BNE.n), k = bnCle(t), d = k && BN.l.find(x => bnCle(x.n) === k);
  const r = k.length < 2 || BNE.ok === t ? [] : chercher(t, '', 4).res;
  el.innerHTML = r.map(p => `<button type="button" class="bn-p" data-act="bnp" data-n="${esc(p.nom)}">${surligner(p.nom, t)}</button>`).join('') + (d ? `<p class="kx-n">Déjà dans le bon : <b>${bnQ(d.q)}</b>. La quantité s’ajoute.</p>` : '');
}
function bnAjouter() {
  const v = bnLireQ($('bnQ').value), n = bnNom($('bnN').value);
  if (!bnCle(n)) { toast('Écrivez le nom de l’article'); $('bnN').focus(); return; } if (!v) { toast('Quantité invalide'); $('bnQ').focus(); return; }
  const x = bnCopie(); if (x.l.length >= BN_LIGNES && !x.l.some(z => bnCle(z.n) === bnCle(n))) { toast('Le bon est plein (' + BN_LIGNES + ' articles)'); return; }
  bnAppliquer(x.l, '+', n, v); if (!bnSauve(x)) return; BNE = { n: '', q: '1' }; rendre(true, 1); toast('Ajouté : ' + n + ' × ' + bnQ(v)); $('bnN').focus();
}
function bnModifier(i) {
  const x = BN.l[i]; if (!x) return;
  feuille(`<h3>${esc(x.n)}</h3><div style="font-size:12.5px;font-weight:700;color:var(--s);margin-bottom:-6px">Quantité</div><input class="qty" id="qe" inputmode="decimal" maxlength="9" value="${bnQ(x.q)}">
   <div class="row"><button class="btn dan" style="flex:1" data-s>${ic('del', 20)}Enlever</button><button class="btn ok" style="flex:1.4" data-y>${ic('check', 20, '#fff')}Valider</button></div><button class="btn w" data-x>Fermer</button>`, b => {
    const q = b.querySelector('#qe'); setTimeout(() => { q.focus(); q.select(); }, 80);
    const poser = v => { const n = bnCopie(), av = BN.l; bnAppliquer(n.l, '=', x.n, v); if (!bnSauve(n)) return; fermer(); rendre(true, 1); if (v) toast('Quantité enregistrée'); else barreAnnuler('Article enlevé', () => { const r = bnCopie(); r.l = av; if (bnSauve(r) && R.r === 'bon') rendre(true, 1); }); };
    const ok = () => { const v = bnLireQ(q.value); if (!v) { toast('Quantité invalide'); return; } poser(v); };
    b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); b.querySelector('[data-s]').onclick = () => poser(0); b.querySelector('[data-x]').onclick = () => fermer(); });
}
const bnTexte = (l, t) => 'BON DE COMMANDE\nSUPERETTE EL HANA\n' + bnDate(t) + '\n\n' + l.map(x => '• ' + x.n + ' : ' + bnQ(x.q)).join('\n');
/* envoi : texte (WhatsApp, SMS…) ou PDF. Pour le bon en cours (pas un ancien), proposer ensuite d'en commencer un nouveau */
function bnEnvoyer(l, t) {
  if (!l.length) { toast('Le bon est vide'); return; } const d = t || Date.now();
  feuille(`<h3>Envoyer le bon</h3><p>${l.length} article${l.length > 1 ? 's' : ''} · ${bnDate(d)}</p><button class="btn ok w" data-t>Message (WhatsApp, SMS…)</button><button class="btn w" data-p>PDF (imprimer ou envoyer)</button>${t ? '<button class="btn w" data-r>Remettre ces articles dans le bon</button><button class="btn dan w" data-s>Effacer cet ancien bon</button>' : ''}<button class="btn w" data-x>Fermer</button>`, b => {
    const faire = f => async () => { fermer(); try { if (await f() !== false && !t) setTimeout(bnFinir, 400); } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast('Envoi impossible : ' + (e && e.message || e)); } };
    b.querySelector('[data-t]').onclick = faire(async () => { const x = bnTexte(l, d); if (natif) await plug('Share', 'share', { title: 'Bon de commande', text: x, dialogTitle: 'Envoyer le bon de commande' }); else { await navigator.clipboard.writeText(x); toast('Texte du bon copié'); } });
    b.querySelector('[data-p]').onclick = faire(() => pdfBon(l, d));
    b.querySelector('[data-x]').onclick = () => fermer(); if (!t) return;
    b.querySelector('[data-r]').onclick = () => { const n = bnCopie(), av = BN.l; l.forEach(x => { if (!n.l.some(z => bnCle(z.n) === bnCle(x.n))) n.l.push({ n: x.n, q: x.q }); }); n.l = n.l.slice(0, BN_LIGNES); if (!bnSauve(n)) return; fermer(); rendre(true, 1); $('main').scrollTop = 0; barreAnnuler('Articles remis dans le bon', () => { const r = bnCopie(); r.l = av; if (bnSauve(r) && R.r === 'bon') rendre(true, 1); }); };
    b.querySelector('[data-s]').onclick = () => { const n = bnCopie(), av = BN.h; n.h = n.h.filter(z => z.t !== t); if (!bnSauve(n)) return; fermer(); rendre(true, 1); barreAnnuler('Ancien bon effacé', () => { const r = bnCopie(); r.h = av; if (bnSauve(r) && R.r === 'bon') rendre(true, 1); }); }; });
}
function bnFinir() {
  if (!BN.l.length || R.r !== 'bon' || !$('sheet').hidden) return;
  confirmer('Commencer un nouveau bon ?', 'Ce bon sera rangé dans « Anciens bons » et la liste sera vide.', 'Nouveau bon', () => { const n = bnCopie(), av = BN; n.h.unshift({ t: Date.now(), l: n.l }); n.h = n.h.slice(0, 50); n.l = []; if (!bnSauve(n)) return; rendre(true, 1); $('main').scrollTop = 0;
    barreAnnuler('Bon rangé', () => { const r = bnCopie(); r.l = av.l.concat(r.l.filter(x => !av.l.some(z => bnCle(z.n) === bnCle(x.n)))); r.h = av.h; if (bnSauve(r) && R.r === 'bon') rendre(true, 1); }); });
}
async function pdfBon(l, t) {
  const P = await kxFeuillePdf('BON DE COMMANDE', '', MAG.adr + ' · Tél. ' + MAG.tel, bnDate(t)), { F, FB, T, M, cw, NO, GR, FO, rgb } = P; let pg = P.pg, y = P.y - 30;
  const tete = () => { pg.drawRectangle({ x: M, y: y - 7, width: cw, height: 23, color: NO }); T('N°', M + 8, y, 10.5, FB, rgb(1, 1, 1)); T('Article', M + 42, y, 10.5, FB, rgb(1, 1, 1)); T('Quantité', M, y, 10.5, FB, rgb(1, 1, 1), 'r', cw - 12); };
  tete(); l.forEach((x, i) => { if (y < 70) { pg = P.page(); y = 841.89 - 50; tete(); } y -= 22; if (i % 2) pg.drawRectangle({ x: M, y: y - 6.5, width: cw, height: 22, color: FO }); T(String(i + 1), M + 8, y, 11, F, GR); T(x.n, M + 42, y, 11.5, F, NO, '', cw - 140); T(bnQ(x.q), M, y, 12.5, FB, NO, 'r', cw - 12); });
  y -= 14; pg.drawLine({ start: { x: M, y }, end: { x: M + cw, y }, thickness: 1, color: NO }); T(l.length + ' article' + (l.length > 1 ? 's' : ''), M, y - 16, 10.5, FB, NO, 'r', cw - 12);
  return P.fin('Bon_de_commande_' + kxIso(new Date(t)) + '.pdf', 'Imprimer ou envoyer le bon de commande');
}
/* --- widget --- */
let BN_W = Promise.resolve(), BN_NOMS = '';
const bnEcrire = (path, data) => { BN_W = BN_W.then(() => plug('Filesystem', 'writeFile', { path, data, directory: 'DATA', encoding: 'utf8' })).catch(() => {}); return BN_W; };
function bnWidget() { if (natif) bnEcrire('bon_widget.json', JSON.stringify({ wid: BN.wid, l: BN.l })); }
function bnNoms() { if (!natif || !L.length) return; const d = JSON.stringify(L.map(p => p.nom).sort((a, b) => a.localeCompare(b, 'fr'))); if (d !== BN_NOMS) { BN_NOMS = d; bnEcrire('bon_noms.json', d); } }
function bnReprise(txt) {
  let l = []; try { l = JSON.parse(txt).l; } catch (e) {} if (!Array.isArray(l)) return 0;
  l = l.filter(s => s && kxEnt(s.id) > BN.wid && (s.c === '+' || s.c === '=') && typeof s.n === 'string' && kxEnt(s.v) === s.v).sort((a, b) => a.id - b.id); if (!l.length) return 0;
  const n = bnCopie(); for (const s of l) { n.wid = s.id; bnAppliquer(n.l, s.c, s.n, s.v); }
  if (!bnSauve(n)) return 0; if (CFG && (R.r === 'bon' || R.r === 'accueil') && $('sheet').hidden) rendre(true, 1); return l.length;
}
async function bnImport() { if (!natif) return; try { const r = await plug('Filesystem', 'readFile', { path: 'bon_saisies.json', directory: 'DATA', encoding: 'utf8' }); bnReprise(r && r.data); } catch (e) { /* aucune saisie */ } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') bnImport(); else bnNoms(); });
setTimeout(() => bnImport().then(bnWidget).then(bnNoms), 400);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="bn"]'); if (!t) return; const a = t.dataset.act, i = +t.dataset.i;
  if (a === 'bnadd') bnAjouter();
  else if (a === 'bnpas') { const q = $('bnQ'), v = (kxLire(q.value) || 0) + t.dataset.d * 1000; if (v > 0 && v <= BN_MAX) { q.value = bnQ(v); BNE.q = q.value; } }
  else if (a === 'bnp') { BNE.n = BNE.ok = bnNom(t.dataset.n); $('bnN').value = BNE.n; bnPropose(); $('bnQ').focus(); }
  else if (a === 'bnl') bnModifier(i);
  else if (a === 'bnenv') bnEnvoyer(BN.l);
  else if (a === 'bnfin') bnFinir();
  else if (a === 'bnh') { const b = BN.h[i]; if (b) bnEnvoyer(b.l, b.t); }
});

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
    vueliste: () => { VUE_ART = 'liste'; LS.set('vueArt', VUE_ART); rendre(true); },
    vuegrille: () => { VUE_ART = 'grille'; LS.set('vueArt', VUE_ART); rendre(true); },
    rec: () => { const q = $('q'); q.value = t.dataset.q; Q.q = q.value; resultats(); },
    scanfiche: () => scanPour(Q.cible === 'prix' && R.r === 'recherche' ? 'prix' : Q.cible === 'inventaire' && R.r === 'recherche' ? 'inv' : 'fiche'),
    scanprix: () => scanPour('prix'),
    scaninv: () => { CONTINU = true; boucleCamera(); },
    scansai: async () => { const c = await scanner(); if (!c) return; const p = parCode(c); if (p) choisirSaisie(p, c); else inconnu(c); },
    saimode: () => { SAIM = t.dataset.m === '1' ? '1' : 'q'; LS.set('invmode', SAIM); SAI = { p: null }; rendre(); toast(SAIM === '1' ? 'Chaque scan ajoute 1' : 'Scannez puis touchez la quantité'); },
    saisel: () => { const p = trouverId(t.dataset.id); if (p) choisirSaisie(p); },
    saival: () => validerSaisie(),
    saiq: () => validerSaisie(num(t.dataset.n)),
    kpf: () => { SAI.f = t.dataset.f === 'c' && kpCt() ? 'c' : 'u'; dessQk(); },
    kpk: () => { const k = t.dataset.k, f = SAI.f === 'c' ? 'c' : 'u'; let v = String(SAI[f] || '');
      if (k === 'C') v = ''; else if (k === '⌫') v = v.slice(0, -1); else if (v.length < 5) v = (v === '0' ? '' : v) + k;
      SAI[f] = v; dessQk(); },
    versel: () => { const p = trouverId(t.dataset.id); if (p) verifMontrer(p, p.nom); },
    verclr: () => { VER = { id: null }; rendre(); },
    vermod: () => { if (VER.id) aller('fiche/' + encodeURIComponent(VER.id)); },
    verok: () => verifValider(),
    scanverif: async () => { const c = await scanner(); if (c) verifCode(c); },
    kpok: () => { const n = kpTot(); if (n > 0) validerSaisie(n); },
    kpdef: () => { const p = SAI.p; if (!p) return; /* 1.2.6 : définir le nombre de pièces par carton depuis l'inventaire (envoyé au PC) */
      feuille(`<h3>Carton de « ${esc(p.nom)} »</h3><p>Combien de pièces dans un carton ?</p><label class="fld gros"><span class="in"><input id="kDef" class="nb" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" placeholder="Ex. : 24"></span></label><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Enregistrer</button></div>`, b => {
        const x = b.querySelector('#kDef'), ok = () => { const n = parseInt(x.value, 10); if (!(n >= 2 && n <= 999)) { toast('Entrez un nombre entre 2 et 999'); x.focus(); return; }
          const np = Object.assign({}, p, { carton: n }); if (!envoyer({ liste: [np] }, p.nom, [{ ap: 'Carton de ' + n }])) return;
          fermer(); const p2 = trouverId(idA(p)) || np; SAI.p = p2; SAI.f = 'c'; toast('Carton de ' + n + ' enregistré → envoyé au magasin'); dessSel(); setTimeout(() => { const kc = $('kC'); if (kc) kc.focus(); }, 120); };
        b.querySelector('[data-y]').onclick = ok; b.querySelector('[data-x]').onclick = () => fermer(); x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); setTimeout(() => x.focus(), 80); }); },
    saiaut: () => { SAIQ = true; const au = $('sAut'); if (au) au.hidden = false; const qt = $('sQte'); if (qt) { qt.value = ''; qt.focus(); } },
    saiann: () => { const s = SAIL; if (!s) return; const l = INV.lignes.find(l => ligneInvP(l) === s.p); if (l) { l.quantite = r3(l.quantite - s.n); if (l.quantite <= 0 || s.nouv) { if (l.quantite <= 0) INV.lignes.splice(INV.lignes.indexOf(l), 1); } LS.set('inv', INV); toast('Annulé : ' + s.p.nom + ' −' + String(s.n).replace('.', ',')); } SAIL = null; rendre(); },
    trnew: trNouveau,
    afff: () => { AFF.f = t.dataset.f; svAFF(); rendre(true); },
    afcat: () => { AFQ.c = t.dataset.c; AFQ.n = 120; rendre(true); },
    afsel: () => { const id = t.dataset.id; if (t.checked) AFF.sel[id] = AFF.sel[id] || affNv(); else delete AFF.sel[id]; svAFF(); affDess(); },
    aftout: () => { affListe().forEach(p => { const id = idA(p); AFF.sel[id] = AFF.sel[id] || affNv(); }); svAFF(); affDess(); },
    afrien: () => { AFF.sel = {}; svAFF(); affDess(); },
    afplus: () => { AFQ.n += 120; affDess(); },
    afscan: async () => { const c = await scanner(); if (!c) return; const p = parCode(c); if (!p) { toast('Code-barres inconnu : ' + c); return; } if (!(pv(p) > 0)) { toast(p.nom + ' : pas de prix de vente'); return; } AFF.sel[idA(p)] = AFF.sel[idA(p)] || affNv(); svAFF(); AFQ.q = p.nom; const q = $('afQ'); if (q) q.value = p.nom; affDess(); toast(p.nom + ' ✓'); },
    afap: () => { if (!affChoisis().length) { toast('Cochez au moins un produit'); return; } aller('apercu'); },
    apf: () => { AFF.f = t.dataset.f; svAFF(); rendre(true); },
    aprm: () => { delete AFF.sel[t.dataset.id]; svAFF(); rendre(true); toast('Retiré de l’impression'); },
    afpdf: () => pdfAffiches().catch(err => toast('PDF impossible : ' + err.message)),
    trf: () => { TRF = t.dataset.f; rendre(); },
    trsel: () => { const p = trouverId(t.dataset.id); if (p) trChoisir(p); },
    trscan: async () => { const c = await scanner(); if (!c) return; const p = parCode(c); if (p) trChoisir(p); else toast('Code-barres inconnu : ' + c); },
    tradd: trAjouter, trval: trValider,
    trpdf: () => { const x = trBy(R.a); if (x) pdfTransfert(x).catch(err => toast('PDF impossible : ' + err.message)); },
    trdel: () => { const x = trBy(R.a); if (!x) return; confirmer(x.s === 'v' ? 'Supprimer la facture ' + x.no + ' ?' : 'Supprimer ce brouillon ?', x.s === 'v' ? 'La facture sera effacée de ce téléphone. Son numéro ne sera pas réutilisé.' : 'Les produits saisis seront effacés.', 'Supprimer', () => { TR.l = TR.l.filter(z => z !== x); svTR(); aller('transferts'); toast('Supprimé'); }, true); },
    trl: () => { const x = trBy(R.a), l = x && x.l[+t.dataset.i]; if (!l) return; feuille(`<h3>${esc(trNom(l))}</h3><p style="color:var(--s)">Prix d’achat : <b>${f3(trPA(l))}</b></p><div style="font-size:12.5px;font-weight:700;color:var(--s);margin-bottom:-6px">Quantité</div><input class="qty" id="qe" inputmode="decimal" value="${String(l.q).replace('.', ',')}">
      <div class="row"><button class="btn dan" style="flex:1" data-s>${ic('del', 20)}Supprimer</button><button class="btn ok" style="flex:1.4" data-y>${ic('check', 20, '#fff')}Valider</button></div><button class="btn w" data-x>Fermer</button>`, b => {
      const q = b.querySelector('#qe'); setTimeout(() => { q.focus(); q.select(); }, 80);
      const ok = () => { const n = num(q.value); if (!(n >= 0) || n > 1e6) { toast('Quantité invalide'); return; } if (n === 0) x.l.splice(x.l.indexOf(l), 1); else l.q = r3(n); svTR(); fermer(); rendre(true); toast('Quantité enregistrée'); };
      b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); b.querySelector('[data-x]').onclick = () => fermer();
      b.querySelector('[data-s]').onclick = () => { x.l.splice(x.l.indexOf(l), 1); svTR(); fermer(); rendre(true); toast('Ligne supprimée'); }; }); },
    invadd: () => { const p = trouverId(t.dataset.id); if (!p) return; const q = $('invQ'); if (q) { q.value = ''; const ac = $('invAc'); if (ac) { ac.hidden = true; ac.innerHTML = ''; } } ajouterInv(p); },
    ptype: () => { PRIX.type = t.dataset.t; rendre(); },
    fun: () => { const cur = $('fUn').value, l = NATURES.map(x => ({ v: x[0], l: x[1] || x[0], on: x[0] === cur })); if (cur && !NATURES.some(x => x[0] === cur)) l.unshift({ v: cur, l: cur, on: true }); l.push({ v: '', l: 'Aucune', on: !cur });
      choisir('Nature du produit', l, v => { $('fUn').value = v; $('fUnB').querySelector('span').textContent = natT(v) || 'Choisir'; }); },
    farr: () => choisir('Arrondi du prix de vente', Object.keys(ARR_T).map(Number).map(v => ({ v, l: ARR_T[v] === 'Aucun' ? 'Aucun arrondi' : 'Au ' + ARR_T[v] + ' supérieur', on: v === ARR })), v => { ARR = v; if (BROUILLON) { BROUILLON.arr = v; if (BROUILLON.id) garderArr(BROUILLON.id); } const b = $('farr'); if (b) b.querySelector('span').textContent = ARR_T[v]; const mg = $('fMg'); if (mg && mg.value.trim() && BROUILLON && BROUILLON.marge) BROUILLON.marge(); else { const fv = $('fVen'), n = num(fv.value); if (n > 0) { fv.value = f3(versHaut(n, ARR)); fv.dispatchEvent(new Event('input')); } } }),
    pmq: () => { const pm = $('pm'); if (!pm || !PRIX.marge) return; pm.value = t.dataset.m; PRIX.marge(Number(t.dataset.m)); },
    parr: () => choisir('Arrondi du prix', Object.keys(ARR_T).map(Number).map(v => ({ v, l: ARR_T[v] === 'Aucun' ? 'Aucun arrondi' : 'Au ' + ARR_T[v] + ' supérieur', on: v === ARR })), v => { ARR = v; LS.set('arr', v); const b = $('parr'); if (b) b.querySelector('span').textContent = ARR_T[v]; const pm = $('pm'), m = pm ? num(pm.value) : NaN; if (isFinite(m) && PRIX.marge) PRIX.marge(m); else if (PRIX.arrondir) PRIX.arrondir(); }),
    psave: sauverPrix,
    scancode: async () => { const c = await scanner(); if (c) { $('fCode').value = c; $('fCode').dispatchEvent(new Event('input')); } },
    photo: async () => { const d = await photo(); if (d) { BROUILLON.photo = d; $('ph').innerHTML = `<img alt="" src="${d}">`; } },
    vider: () => { BROUILLON = null; aller('ajout'); rendre(); toast('Champs vidés'); },
    addcode: ajouterCode,
    tgcodes: () => { const b = $('fCodesB'); if (!BROUILLON.codes.length) { ajouterCode(); return; } b.hidden = !b.hidden; dessCodes(); },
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

/* 1.4.8 : comme au PC — en touchant un champ de prix, de marge, de carton ou de quantité, le nombre est sélectionné : on tape directement le nouveau (pas pour les codes-barres ni la recherche) */
(function () {
  const ex = /code|rech|search|scan|cherch|^q$|^tq$/i;
  const ok = x => x && x.tagName === 'INPUT' && !x.readOnly && !x.disabled && (x.type === 'number' || ((x.type === 'text' || x.type === '' || x.type === 'tel') && /^(decimal|numeric)$/.test(x.inputMode || x.getAttribute('inputmode') || ''))) && !ex.test(x.id || '') && !ex.test(x.name || '');
  document.addEventListener('focusin', e => { const x = e.target; if (!ok(x)) return; const sel = () => { try { if (document.activeElement === x && x.value) x.select(); } catch (_) {} }; sel(); setTimeout(sel, 30); setTimeout(sel, 160); }, true);
})();
