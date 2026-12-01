/* Superette El Hana — application Android (prix, articles, inventaire)
   Les données viennent du PC magasin (catalogue déposé dans Google Drive) ;
   chaque changement fait ici part au magasin sous forme de petit message, comme le PC maison. */
'use strict';
const VERSION = '1.0.0';
const DEPOT = 'jebouijamel-stack/superette-el-hana';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f3 = n => (Math.round((Number(n) || 0) * 1000) / 1000).toFixed(3).replace('.', ',');
const num = s => { const v = parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const r3 = n => Math.round(n * 1000) / 1000;
const LS = { get(k, d) { try { const v = localStorage.getItem('eh_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('eh_' + k, JSON.stringify(v)); return true; } catch (e) { toast('Mémoire du téléphone pleine'); return false; } } };
const ICO = {
  scan: '<path d="M3 7V4h3"/><path d="M18 4h3v3"/><path d="M21 17v3h-3"/><path d="M6 20H3v-3"/><path d="M7 8v8"/><path d="M10 8v8"/><path d="M13 8v8"/><path d="M17 8v8"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>', minus: '<path d="M5 12h14"/>', chev: '<path d="M9 5l7 7-7 7"/>',
  box: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>', tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', sync: '<path d="M20 11a8 8 0 0 0-14-5l-2 2"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14 5l2-2"/><path d="M20 20v-4h-4"/>',
  check: '<path d="M5 12l5 5 9-10"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>', send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', qr: '<path d="M4 4h6v6H4z"/><path d="M14 4h6v6h-6z"/><path d="M4 14h6v6H4z"/><path d="M14 14h2v2h-2z"/><path d="M18 18h2v2h-2z"/><path d="M14 18h2"/><path d="M18 14h2"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>'
};
const ic = (n, s = 22, c = 'currentColor', w = 2) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICO[n] || ''}</svg>`;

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
let REC = LS.get('rec', []);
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
    putMany: o => tx('readwrite', s => { for (const [k, v] of Object.entries(o)) if (typeof v === 'string' && v.startsWith('data:image/')) { s.put(v, k); cache.delete(k); } }).catch(() => null) };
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
async function photo() {
  let url = null;
  if (natif) { try { const r = await plug('Camera', 'getPhoto', { quality: 80, width: 900, height: 900, resultType: 'dataUrl', source: 'PROMPT', correctOrientation: true, promptLabelHeader: 'Photo de l’article', promptLabelPhoto: 'Choisir dans la galerie', promptLabelPicture: 'Prendre une photo', promptLabelCancel: 'Annuler' }); url = r && r.dataUrl; } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast('Photo impossible'); return null; } }
  else { url = await new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { const f = i.files[0]; if (!f) return ok(null); const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }; i.click(); }); }
  if (!url) return null;
  return new Promise(ok => { const im = new Image(); im.onload = () => { const s = Math.min(1, 300 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', 0.82); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', 0.85); ok(d); }; im.onerror = () => ok(null); im.src = url; });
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
function synchro(force) { if (SYNC) return SYNC; SYNC = (async () => {
  if (!CFG) return; let chg = false;
  try {
    while (OUT.length) { const m = OUT[0]; await relais(null, { a: 'msg', msg: m }); OUT.shift(); const s = Object.assign({}, m); delete s.photos; s.envoye = Date.now(); SENT.push(s); LS.set('out', OUT); LS.set('sent', SENT.slice(-80)); chg = true; }
    const meta = await relais({ a: 'meta' });
    if (meta.cat && (force || meta.cat.t !== ST.catT || !CAT)) { const c = await relais({ a: 'cat' }); if (c && Array.isArray(c.liste) && c.liste.length) { CAT = { t: c.t, liste: c.liste, extra: c.extra || {}, applique: c.applique || [] }; LS.set('cat', CAT); ST.catT = meta.cat.t; chg = true;
        const ap = new Set(CAT.applique), av = SENT.length; SENT = SENT.filter(m => !ap.has(m.id) || Date.now() - m.envoye < 864e5 * 3); SENT.forEach(m => { if (ap.has(m.id)) m.recu = m.recu || Date.now(); }); if (SENT.length !== av || 1) LS.set('sent', SENT); } }
    if (meta.photos && meta.photos.seaux) { let n = 0; for (const [b, h] of Object.entries(meta.photos.seaux)) { if (ST.photosH[b] === h) continue; if (n++ >= 6) break; const o = await relais({ a: 'b', b }); await PH.putMany(o || {}); ST.photosH[b] = h; LS.set('st', ST); chg = true; } if (n > 6) setTimeout(() => synchro(), 1500); }
    ST.ok = Date.now(); ST.err = '';
  } catch (e) { ST.err = String(e && e.message || e); }
  ST.essai = Date.now(); LS.set('st', ST);
  if (chg) recalculer(); rendre(true);
})().finally(() => { SYNC = null; }); return SYNC; }
function planifier() { clearInterval(tSync); tSync = setInterval(() => { if (document.visibilityState === 'visible') synchro(); }, 45000); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') synchro(); });
window.addEventListener('online', () => synchro());
function envoyer(m, lbl, details) {
  m = Object.assign({ v: 1, id: nouvId(), de: 'telephone', poste: 'TELEPHONE', t: Date.now(), liste: [], extra: {}, photos: {} }, m);
  m.lbl = lbl; m.det = details || [];
  OUT.push(m); if (!LS.set('out', OUT)) { OUT.pop(); return false; }
  if (Object.keys(m.photos).length) PH.putMany(m.photos);
  recalculer(); synchro(); return true;
}
function statut(m) { const ap = new Set((CAT && CAT.applique) || []); if (OUT.includes(m)) return 'at'; return ap.has(m.id) ? 'ok' : 'en'; }
const STXT = { ok: ['ok', 'check', 'Reçu au magasin'], en: ['en', 'clock', 'Envoyé, en attente du PC magasin'], at: ['at', 'clock', 'En attente d’envoi'] };
const depuis = t => { if (!t) return 'jamais'; const s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'il y a ' + Math.max(s, 1) + ' s'; if (s < 3600) return 'il y a ' + Math.round(s / 60) + ' min'; if (s < 86400) return 'il y a ' + Math.round(s / 3600) + ' h'; return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };

/* ---------- interface ---------- */
let tToast = null;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => e.classList.remove('on'), 3200); }
function feuille(html, init) { const s = $('sheet'), b = s.querySelector('.sh-box'); b.innerHTML = html; s.hidden = false; history.pushState({ sheet: 1 }, ''); if (init) init(b); const f = b.querySelector('[autofocus]'); if (f) setTimeout(() => { f.focus(); if (f.select) f.select(); }, 80); }
function fermer(sansRetour) { const s = $('sheet'); if (s.hidden) return; s.hidden = true; s.querySelector('.sh-box').innerHTML = ''; if (!sansRetour && history.state && history.state.sheet) history.back(); }
$('sheet').querySelector('.sh-bg').onclick = () => fermer();
function confirmer(titre, texte, oui, ok, dang) { feuille(`<h3>${esc(titre)}</h3>${texte ? `<p>${texte}</p>` : ''}<div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn grow ${dang ? 'dan' : 'ok'}" data-y>${esc(oui)}</button></div>`, b => { b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { fermer(); ok(); }; }); }

let R = { r: 'accueil', a: '' }, Q = { q: '', cat: '', cible: 'fiche', n: 60 }, BROUILLON = null, PRIX = null;
function route() { const h = (location.hash || '#accueil').slice(1); const [r, ...a] = h.split('/'); R = { r: r || 'accueil', a: decodeURIComponent(a.join('/')) }; }
function aller(h) { if (location.hash === '#' + h) rendre(); else location.hash = h; }
window.addEventListener('popstate', () => { if (!$('sheet').hidden) fermer(true); });
window.addEventListener('hashchange', () => { route(); rendre(); $('main').scrollTop = 0; });
function entete(titre, sous, retour, droite) {
  $('topTitle').textContent = titre; $('topSub').textContent = sous || ''; $('topBack').hidden = !retour; $('topLogo').hidden = !!retour; if (retour) $('topBack').href = '#' + retour; $('topRight').innerHTML = droite || '';
}
const ARTICLE = p => '#fiche/' + encodeURIComponent(idA(p));
const trouverId = id => L.find(p => idA(p) === id) || null;
function rendre(doux) {
  const m = $('main');
  if (doux && (document.activeElement && m.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { majEtatSync(); return; }
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === R.r || (R.r === 'fiche' && a.dataset.r === 'articles') || (R.r === 'recherche' && a.dataset.r === 'articles')));
  $('nav').hidden = !CFG;
  const top = doux ? m.scrollTop : 0;
  if (!CFG) { ecranLiaison(m); return; }
  const E = { accueil: ecranAccueil, articles: ecranArticles, recherche: ecranRecherche, prix: ecranPrix, fiche: ecranFiche, ajout: ecranAjout, inventaire: ecranInventaire, synchro: ecranSynchro }[R.r] || ecranAccueil;
  E(m); vignettes(m); if (doux) m.scrollTop = top;
}
function majEtatSync() { const e = document.querySelector('[data-etat]'); if (e) e.outerHTML = carteEtat(); }
function carteEtat() {
  const ok = ST.ok && !ST.err, at = OUT.length;
  const t = !CAT ? 'En attente du catalogue du PC magasin' : ST.err ? 'Pas de liaison : ' + ST.err : at ? at + ' changement(s) en attente d’envoi' : 'Relié au PC magasin';
  return `<a data-etat href="#synchro" class="card it" style="padding:12px 14px"><span class="dot ${ST.err ? 'ko' : at || !CAT ? 'at' : ''}"></span><span class="tx"><span class="n" style="font-size:14px">${esc(t)}</span><span class="d">Dernier échange ${esc(depuis(ST.ok))}${CAT ? ' · ' + L.length + ' articles' : ''}</span></span>${ic('sync', 20, '#2a6b9a')}</a>`;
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
function derniers(n) { return OUT.slice().reverse().concat(SENT.slice().reverse()).slice(0, n); }
function ligneChangement(m) { const [c, i, t] = STXT[statut(m)]; const d = (m.det || [])[0] || {};
  return `<div class="it"><span class="tx"><span class="n">${esc(m.lbl || 'Changement')}</span><span class="st ${c}">${ic(i, 14, 'currentColor', 3)}${t}</span></span>${d.av != null || d.ap != null ? `<span class="px">${d.av != null ? `<small style="text-decoration:line-through">${esc(d.av)}</small>` : ''}<b>${esc(d.ap == null ? '' : d.ap)}</b></span>` : ''}</div>`; }
function ecranAccueil(m) {
  entete('SUPERETTE EL HANA', 'Gestion des prix et des articles');
  const ch = derniers(4);
  m.innerHTML = `<a class="search" href="#recherche">${ic('search', 20)}Chercher parmi ${L.length.toLocaleString('fr-FR')} articles (nom)</a>
  <a class="big vert" href="#prix"><span class="i">${ic('scan', 28, '#fff')}</span><span class="grow"><b>Changer un prix</b><small>Scanner l’article avec la caméra</small></span>${ic('chev', 22, '#fff')}</a>
  <div class="row"><a class="sm bleu" href="#ajout"><span class="i">${ic('plus', 24, '#fff')}</span>Ajouter un produit</a><a class="sm orange" href="#inventaire"><span class="i">${ic('box', 24, '#fff')}</span>Inventaire</a></div>
  <div class="row" style="justify-content:space-between;margin-top:4px"><span class="lbl">Mes derniers changements</span>${ch.length ? '<a href="#synchro" style="font-size:13px;font-weight:700">Tout voir</a>' : ''}</div>
  <div class="list">${ch.length ? ch.map(ligneChangement).join('') : '<div class="empty">Aucun changement pour l’instant. Les prix et articles que vous changez ici partent tout seuls au PC magasin.</div>'}</div>
  ${carteEtat()}`;
}

/* --- Articles + Recherche --- */
function ligneArticle(p, q, actions) {
  const v = pv(p);
  return `<div class="it" style="padding:8px 12px"><a href="${ARTICLE(p)}" class="row grow" style="text-decoration:none;color:inherit;min-width:0">${vign(p)}<span class="tx"><span class="n">${surligner(p.nom, q)}</span><span class="d">${esc(cat(p) || 'Sans catégorie')}${p.code ? ' · ' + esc(p.code) : ''}</span><span class="d">Achat <b style="color:var(--f)">${f3(p.prix)}</b>${v ? '' : ' · vente non fixée'}</span></span></a>
  ${actions ? `<a class="mini v" href="#prix/${encodeURIComponent(idA(p))}" aria-label="Changer le prix">${ic('tag', 20)}</a><button class="mini o" data-act="invadd" data-id="${esc(idA(p))}" aria-label="Ajouter à l’inventaire">${ic('box', 20)}</button>` : `<span class="px"><b>${v ? f3(v) : '—'}</b><small>DT vente</small></span>`}</div>`;
}
function ecranArticles(m) {
  entete('Articles et prix', L.length.toLocaleString('fr-FR') + ' articles');
  const cats = categories(), r = chercher('', Q.cat, Q.n);
  m.innerHTML = `<div class="row"><a class="search grow" href="#recherche">${ic('search', 20)}Chercher par nom</a><button class="mini b" style="width:50px;height:50px;border-radius:14px" data-act="scanfiche" aria-label="Scanner un code-barres">${ic('scan')}</button></div>
  <div class="chips">${[''].concat(cats).map(c => `<button class="chip${c === Q.cat ? ' on' : ''}" data-act="cat" data-c="${esc(c)}">${c ? esc(c) : 'Tous · ' + L.length.toLocaleString('fr-FR')}</button>`).join('')}</div>
  <div class="list">${r.res.map(p => ligneArticle(p, '', false)).join('') || '<div class="empty">Aucun article.</div>'}</div>
  ${r.total > r.res.length ? `<button class="more" data-act="plus">Afficher plus (${r.total - r.res.length} restants)</button>` : ''}
  <a class="btn ok w" href="#ajout">${ic('plus', 22, '#fff')}Ajouter un produit</a>`;
}
function ecranRecherche(m) {
  const cible = { prix: 'Changer un prix', inventaire: 'Inventaire' }[Q.cible] || 'Articles';
  entete('Recherche par nom', cible, Q.cible === 'prix' ? 'prix' : Q.cible === 'inventaire' ? 'inventaire' : 'articles', `<button class="ib" data-act="scanfiche" aria-label="Scanner">${ic('scan')}</button>`);
  m.innerHTML = `<label class="search">${ic('search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Tapez une partie du nom…" value="${esc(Q.q)}" autofocus></label>
  <div class="chips" id="rec">${REC.map(x => `<button class="chip" data-act="rec" data-q="${esc(x)}">${ic('clock', 14, '#5f7083')} ${esc(x)}</button>`).join('')}</div>
  <div id="res"></div>`;
  const q = $('q'), maj = () => { Q.q = q.value; resultats(); };
  q.addEventListener('input', maj); q.addEventListener('change', () => { const v = q.value.trim(); if (v.length >= 2) { REC = [v].concat(REC.filter(x => x !== v)).slice(0, 6); LS.set('rec', REC); } });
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
  if (!PRIX || PRIX.id !== R.a) PRIX = { id: R.a, type: 'vente' };
  if (!p) { m.innerHTML = `<button class="big vert" data-act="scanprix"><span class="i">${ic('scan', 28, '#fff')}</span><span class="grow"><b>Scanner l’article</b><small>Visez le code-barres avec la caméra</small></span></button>
    <a class="search" href="#recherche" data-act="cible" data-c="prix">${ic('search', 20)}Pas de code-barres ? Chercher par nom</a>
    <div class="info">${ic('tag', 18)}<span>Vous pouvez changer le <b>prix d’achat</b> ou le <b>prix de vente</b>. Le PC magasin reçoit le nouveau prix en moins d’une minute.</span></div>`; return; }
  const ach = Number(p.prix) || 0, ven = pv(p), act = PRIX.type === 'achat' ? ach : ven;
  m.innerHTML = `<section class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px">
   <div class="row">${vign(p)}<div class="grow" style="min-width:0"><div style="font-weight:800;font-size:17px">${esc(p.nom)}</div><div style="font-size:12px;color:var(--s)">${esc(cat(p) || 'Sans catégorie')}${p.code ? ' · ' + esc(p.code) : ''}</div></div><a href="${ARTICLE(p)}" style="font-size:13px;font-weight:700">Fiche</a></div>
   <div class="seg"><button data-act="ptype" data-t="achat" class="${PRIX.type === 'achat' ? 'on' : ''}">Prix d’achat</button><button data-act="ptype" data-t="vente" class="${PRIX.type === 'vente' ? 'on' : ''}">Prix de vente</button></div>
   <div class="row" style="align-items:stretch"><div class="kpi w" style="flex:1"><small>PRIX ACTUEL</small><b style="font-size:20px;color:var(--s)">${act ? f3(act) : '—'}</b></div>
    <label class="kpi" style="flex:1.4;background:#fff;border:2px solid var(--v)"><small style="color:var(--vf)">NOUVEAU PRIX (DT)</small><input id="np" inputmode="decimal" autocomplete="off" value="${act ? f3(act) : ''}" style="width:100%;border:0;outline:0;background:none;font-size:26px;font-weight:800;color:var(--f);padding:0" autofocus></label></div>
   <div class="row">${['-0.1', '+0.1', '+0.5'].map(d => `<button class="btn grow" style="height:48px;color:var(--f);font-weight:800" data-act="pdelta" data-d="${d}">${d.replace('.', ',').replace('-', '− ').replace('+', '+ ')}00</button>`).join('')}</div>
   <div class="row" style="justify-content:space-between;font-size:13px;color:var(--s)" id="pben"></div></section>
   <button class="btn ok w" style="height:58px;font-size:17px" data-act="psave">Enregistrer et envoyer au magasin</button>
   <button class="btn w" data-act="scanprix">${ic('scan', 20)}Scanner l’article suivant</button>`;
  const np = $('np'), ben = () => { const n = num(np.value), a = PRIX.type === 'achat' ? n : ach, v = PRIX.type === 'vente' ? n : ven;
    $('pben').innerHTML = PRIX.type === 'vente' ? `<span>Prix d’achat : ${f3(ach)} DT</span><b style="color:${v - a >= 0 ? 'var(--vf)' : 'var(--r)'}">Bénéfice : ${isFinite(v) && v ? f3(v - a) : '—'} DT</b>` : `<span>Prix de vente : ${ven ? f3(ven) : '—'} DT</span><b style="color:${ven - a >= 0 ? 'var(--vf)' : 'var(--r)'}">Bénéfice : ${ven && isFinite(a) ? f3(ven - a) : '—'} DT</b>`; };
  np.addEventListener('input', ben); np.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sauverPrix(); } }); ben();
}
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
  const e = p ? ex(p) : {}, cats = categories();
  BROUILLON = { id: p ? idA(p) : '', photo: null };
  const v = (x, d) => esc(x == null ? d || '' : x);
  const nomP = pre && pre.nom || '', codeP = pre && pre.code || '';
  return `<div class="row" style="align-items:flex-start"><button type="button" class="photo" data-act="photo" id="ph" aria-label="Photo"${p && p.pid ? ` data-ph="${esc(p.pid)}"` : ''}>${ic('cam', 26)}Photo</button>
   <div class="grow" style="display:flex;flex-direction:column;gap:6px"><label class="fld"><span>Nom</span><span class="in"><input id="fNom" autocomplete="off" autocapitalize="words" value="${v(p ? p.nom : nomP)}" placeholder="Ex. : Air Fresh Nassim"></span></label><span class="hint" id="hNom">Majuscules mises automatiquement</span></div></div>
  <label class="fld" id="lCode"><span>Code-barres</span><span class="in"><input id="fCode" inputmode="numeric" autocomplete="off" value="${v(p ? p.code : codeP)}" placeholder="Scanner ou saisir"><button type="button" class="mini b" style="width:40px;height:40px;border-radius:10px;margin-right:-6px" data-act="scancode" aria-label="Scanner">${ic('scan', 20)}</button></span></label>
  <span class="hint" id="hCode"></span>
  <label class="fld"><span>Catégorie</span><span class="in"><select id="fCat"><option value="">Choisir une catégorie</option>${cats.map(c => `<option${c === e.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}<option value="__n">+ Nouvelle catégorie…</option></select></span></label>
  <div class="row"><label class="fld gros"><span>Prix d’achat (DT)</span><span class="in"><input id="fAch" inputmode="decimal" autocomplete="off" value="${p && p.prix ? f3(p.prix) : ''}" placeholder="0,000"></span></label><label class="fld gros"><span>Prix de vente (DT)</span><span class="in"><input id="fVen" inputmode="decimal" autocomplete="off" value="${e.pv ? f3(e.pv) : ''}" placeholder="0,000"></span></label></div>
  <div class="kpis" id="fK"></div>
  <div class="row"><label class="fld"><span>Unité</span><span class="in"><input id="fUn" autocomplete="off" value="${v(p && p.un)}" placeholder="pièce, paquet, kg…"></span></label><label class="fld"><span>Pièces par carton</span><span class="in"><input id="fCt" inputmode="numeric" autocomplete="off" value="${p && p.carton ? esc(p.carton) : ''}" placeholder="0"></span></label></div>
  <label class="card row" style="min-height:52px;padding:0 14px;justify-content:space-between"><span style="font-weight:600">Vendu au poids (kg)</span><input type="checkbox" id="fKg" style="width:24px;height:24px;accent-color:var(--v)"${e.poids ? ' checked' : ''}></label>
  ${nouveau ? '' : '<div class="info">' + ic('box', 18) + '<span>Les suppressions d’articles se font uniquement au PC magasin.</span></div>'}`;
}
function brancherForm(m) {
  const k = () => { const a = num($('fAch').value), v = num($('fVen').value); const ok = isFinite(a) && isFinite(v) && a > 0 && v > 0;
    $('fK').innerHTML = `<div class="kpi v"><small>BÉNÉFICE</small><b>${ok ? f3(v - a) : '—'} DT</b></div><div class="kpi b"><small>MARGE ACHAT</small><b>${ok ? Math.round((v - a) / a * 1000) / 10 + ' %' : '— %'}</b></div><div class="kpi b"><small>MARGE VENTE</small><b>${ok ? Math.round((v - a) / v * 1000) / 10 + ' %' : '— %'}</b></div>`.replace(/(\d)\.(\d) %/g, '$1,$2 %'); };
  ['fAch', 'fVen'].forEach(i => $(i).addEventListener('input', k)); k();
  const sauf = BROUILLON.id ? trouverId(BROUILLON.id) : null;
  const vc = () => { const c = $('fCode').value.trim(), h = $('hCode'); $('lCode').classList.remove('err');
    if (!c) { h.className = 'hint'; h.textContent = 'Sans code-barres, l’article est reconnu par son nom.'; return true; }
    const cf = conflit([c], sauf); if (cf) { h.className = 'hint ko'; h.innerHTML = 'Ce code-barres existe déjà : « ' + esc(cf.o.nom) + ' »'; $('lCode').classList.add('err'); return false; }
    h.className = 'hint ok'; h.innerHTML = ic('check', 14, 'currentColor', 3) + ' Code libre : aucun autre article ne l’utilise'; return true; };
  $('fCode').addEventListener('input', vc); vc(); BROUILLON.vc = vc;
  $('fNom').addEventListener('blur', () => { const v = propre($('fNom').value); if (v !== $('fNom').value) $('fNom').value = v; });
  $('fCat').addEventListener('change', () => { if ($('fCat').value !== '__n') return; feuille(`<h3>Nouvelle catégorie</h3><label class="fld"><span class="in"><input id="nc" autocomplete="off" autofocus placeholder="Ex. : Épices"></span></label><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
    b.querySelector('[data-x]').onclick = () => { fermer(); $('fCat').value = ''; }; b.querySelector('[data-y]').onclick = () => { const v = String($('nc').value || '').trim().replace(/\s+/g, ' '); if (!v) return; const o = document.createElement('option'); o.textContent = v; $('fCat').insertBefore(o, $('fCat').lastElementChild); $('fCat').value = v; fermer(); }; }); });
}
function lireForm() {
  const nom = propre($('fNom').value), code = $('fCode').value.trim().replace(/\s/g, ''), a = num($('fAch').value), v = num($('fVen').value);
  if (!nom) { toast('Le nom est obligatoire'); $('fNom').focus(); return null; }
  if (code && !/^[\w-]{1,40}$/.test(code)) { toast('Code-barres invalide'); $('fCode').focus(); return null; }
  if (!BROUILLON.vc()) { toast('Ce code-barres est déjà utilisé par un autre article'); $('fCode').focus(); return null; }
  if ($('fAch').value.trim() && !(isFinite(a) && a >= 0)) { toast('Prix d’achat invalide'); $('fAch').focus(); return null; }
  if ($('fVen').value.trim() && !(isFinite(v) && v >= 0)) { toast('Prix de vente invalide'); $('fVen').focus(); return null; }
  const ct = parseInt($('fCt').value, 10);
  return { nom, code, prix: isFinite(a) ? r3(a) : 0, pv: isFinite(v) ? r3(v) : 0, cat: $('fCat').value === '__n' ? '' : $('fCat').value, un: $('fUn').value.trim(), carton: ct > 0 ? ct : 0, poids: $('fKg').checked };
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
  const p = Object.assign(base, { nom: F.nom, code: F.code, prix: F.prix }); if (!Array.isArray(p.codes)) p.codes = [];
  if (F.un) p.un = F.un; else delete p.un; if (F.carton) p.carton = F.carton; else delete p.carton;
  const photos = {}; if (BROUILLON.photo) { if (!p.pid) p.pid = nouvPid(); photos[p.pid] = BROUILLON.photo; }
  if (nouveau && !F.code && L.some(q => !q.code && q.nom === F.nom)) { toast('Un article sans code-barres porte déjà ce nom'); return; }
  if (!nouveau && !F.code && L.some(q => q !== old && !q.code && q.nom === F.nom)) { toast('Un autre article sans code-barres porte déjà ce nom'); return; }
  const e0 = old ? ex(old) : {}, e = Object.assign({ poids: false, codes: [] }, e0, { cat: F.cat || e0.cat || '', poids: F.poids, pv: F.pv });
  const msg = { extra: { [cleA(p)]: e }, photos };
  if (old && (idA(old) !== idA(p) || cleA(old) !== cleA(p))) msg.remplace = [{ ancien: idA(old), ancienCle: cleA(old), p }]; else msg.liste = [p];
  if (old && JSON.stringify(old) === JSON.stringify(p) && JSON.stringify(e0) === JSON.stringify(e) && !BROUILLON.photo) { toast('Aucun changement'); return; }
  const det = old ? [{ av: old.nom !== p.nom ? old.nom : null, ap: F.pv ? f3(F.pv) + ' DT' : '' }] : [{ ap: F.pv ? f3(F.pv) + ' DT' : 'nouveau' }];
  if (!envoyer(msg, (nouveau ? 'Nouveau : ' : '') + p.nom, det)) return;
  toast(nouveau ? '« ' + p.nom + ' » ajouté → envoyé au magasin' : 'Article enregistré → envoyé au magasin');
  if (nouveau) { aller('ajout'); rendre(); } else { history.replaceState(null, '', '#fiche/' + encodeURIComponent(idA(p))); route(); rendre(); }
}

/* --- Inventaire --- */
let ONGLET = 'cours';
const prixInv = p => Number(p && p.prix) || 0;
function ligneInvP(l) { return (l.code && parCode(l.code)) || L.find(p => !p.code && p.nom === l.nom) || L.find(p => p.nom === l.nom) || null; }
function ajouterInv(p) {
  const l0 = INV.lignes.find(l => p.code ? l.code === p.code : (!l.code && l.nom === p.nom));
  feuille(`<h3>${esc(p.nom)}</h3><p style="color:var(--s);font-size:13px">${l0 ? 'Déjà compté : <b>' + l0.quantite + '</b>. Quantité à ajouter :' : 'Quantité comptée :'}</p>
   <div class="row"><button class="btn" style="width:64px;height:64px" data-d="-1" aria-label="Moins">${ic('minus', 24)}</button><input class="qty" id="qq" inputmode="decimal" value="1" autofocus><button class="btn" style="width:64px;height:64px" data-d="1" aria-label="Plus">${ic('plus', 24)}</button></div>
   <div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Ajouter</button></div>`, b => {
    const q = b.querySelector('#qq'); b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { const n = Math.max(0, (num(q.value) || 0) + Number(x.dataset.d)); q.value = String(n).replace('.', ','); });
    const ok = () => { const n = num(q.value); if (!(n > 0) || n > 1e6) { toast('Quantité invalide'); return; } const l = INV.lignes.find(l => p.code ? l.code === p.code : (!l.code && l.nom === p.nom)); if (l) l.quantite = r3(l.quantite + n); else INV.lignes.unshift({ code: p.code || '', nom: p.nom, quantite: r3(n) }); LS.set('inv', INV); fermer(); toast(p.nom + ' : ' + String(l ? l.quantite : n).replace('.', ',')); if (R.r === 'inventaire') rendre(); };
    b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = ok; q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); });
}
function ecranInventaire(m) {
  entete('Inventaire', 'Comptage du ' + new Date(INV.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }));
  const tabs = `<div class="seg"><button data-act="onglet" data-o="cours" class="${ONGLET === 'cours' ? 'on' : ''}">Comptage en cours</button><button data-act="onglet" data-o="anciens" class="${ONGLET === 'anciens' ? 'on' : ''}">Anciens inventaires</button></div>`;
  if (ONGLET === 'anciens') { m.innerHTML = tabs + `<div class="list">${INVH.length ? INVH.slice().reverse().map((h, i) => `<button class="it" data-act="invh" data-i="${INVH.length - 1 - i}"><span class="tx"><span class="n">${new Date(h.d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><span class="d">${h.lignes.length} ligne(s) · ${f3(h.valeur)} DT · envoyé au magasin</span></span>${ic('print', 20, '#2a6b9a')}</button>`).join('') : '<div class="empty">Aucun inventaire terminé pour l’instant.</div>'}</div>`; return; }
  let val = 0; const rows = INV.lignes.map((l, i) => { const p = ligneInvP(l), px = prixInv(p), t = px * l.quantite; val += t;
    return `<div class="it"><span class="tx"><span class="n">${esc(p ? p.nom : l.nom)}</span><span class="d">${f3(px)} DT · total ${f3(t)} DT</span></span><span class="step"><button data-act="iq" data-i="${i}" data-d="-1" aria-label="Moins">${ic('minus', 18)}</button><button class="q" data-act="iqe" data-i="${i}" aria-label="Modifier la quantité">${String(l.quantite).replace('.', ',')}</button><button data-act="iq" data-i="${i}" data-d="1" aria-label="Plus">${ic('plus', 18)}</button></span></div>`; });
  m.innerHTML = tabs + `<div class="row"><button class="btn pri grow" style="height:56px" data-act="scaninv">${ic('scan', 22, '#fff')}Scanner</button><a class="btn grow" style="height:56px;color:var(--f);font-weight:800" href="#recherche" data-act="cible" data-c="inventaire">${ic('search', 22)}Par nom</a></div>
  <div class="kpis"><div class="kpi w"><small>ARTICLES COMPTÉS</small><b style="font-size:20px">${INV.lignes.length}</b></div><div class="kpi w"><small>VALEUR TOTALE (ACHAT)</small><b style="font-size:20px;color:var(--f)">${f3(val)} DT</b></div></div>
  <div class="list">${rows.join('') || '<div class="empty">Scannez un article ou cherchez-le par son nom pour commencer à compter.</div>'}${rows.length ? '<div class="empty" style="padding:12px;font-size:12px">Un article modifié se met à jour ici aussitôt. À la fin, l’inventaire est envoyé au PC magasin (les quantités s’ajoutent à son inventaire).</div>' : ''}</div>
  ${rows.length ? `<div class="row"><button class="btn grow" data-act="invpdf">${ic('print', 20)}PDF à imprimer</button><button class="btn ok" style="flex:1.2" data-act="invfin">Terminer l’inventaire</button></div><button class="more" style="color:var(--r)" data-act="invvide">Vider le comptage</button>` : ''}`;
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
function finirInventaire() {
  const n = INV.lignes.length; if (!n) return;
  confirmer('Terminer l’inventaire ?', `Les <b>${n}</b> ligne(s) comptées partent au PC magasin et <b>s’ajoutent</b> à son inventaire. Le comptage est ensuite rangé dans « Anciens inventaires ».`, 'Envoyer au magasin', () => {
    const val = INV.lignes.reduce((s, l) => s + prixInv(ligneInvP(l)) * l.quantite, 0);
    if (!envoyer({ inventaire: { d: INV.d, lignes: INV.lignes.map(l => ({ code: l.code, nom: l.nom, quantite: l.quantite })) } }, 'Inventaire · ' + n + ' ligne(s)', [{ ap: f3(val) + ' DT' }])) return;
    INVH.push({ d: INV.d, fin: Date.now(), lignes: INV.lignes, valeur: val }); INVH = INVH.slice(-30); LS.set('invh', INVH); INV = { d: Date.now(), lignes: [] }; LS.set('inv', INV);
    toast('Inventaire envoyé au PC magasin'); rendre(); });
}

/* --- Synchronisation --- */
function ecranSynchro(m) {
  entete('Synchro', 'Liaison avec le PC magasin', 'accueil');
  const nbPh = Object.keys(ST.photosH || {}).length, ch = derniers(30);
  m.innerHTML = `<section class="card" style="padding:14px"><div class="row"><span class="mini v" style="width:44px;height:44px">${ic('sync', 24)}</span><div class="grow"><div style="font-weight:800;font-size:16px">Synchronisation</div><div style="font-size:12px;font-weight:700;color:${ST.err ? 'var(--r)' : 'var(--vf)'}">${ST.err ? esc(ST.err) : CAT ? 'À jour · ' + esc(depuis(ST.ok)) : 'En attente du catalogue'}</div></div></div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px"><div class="kpi w"><small>ARTICLES</small><b>${L.length.toLocaleString('fr-FR')}</b></div><div class="kpi w"><small>PHOTOS</small><b>${nbPh}/32 paquets</b></div><div class="kpi w"><small>EN ATTENTE</small><b>${OUT.length}</b></div></div>
   <button class="btn pri w" style="margin-top:12px" data-act="syncnow">Synchroniser maintenant</button></section>
  <div class="lbl">Historique des changements</div><div class="list">${ch.length ? ch.map(ligneChangement).join('') : '<div class="empty">Aucun changement envoyé.</div>'}</div>
  <div class="list"><div class="it"><span class="mini v">${ic('user', 20)}</span><span class="tx"><span class="n">Relais Google</span><span class="d" style="word-break:break-all">${esc((CFG.u || '').replace(/^https:\/\/script\.google\.com\/macros\/s\//, '…/').slice(0, 40))}…</span></span></div>
   <button class="it" data-act="relier"><span class="mini o">${ic('qr', 20)}</span><span class="tx"><span class="n">Relier de nouveau</span><span class="d">Scanner un nouveau QR code du PC magasin</span></span></button>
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
    cat: () => { Q.cat = t.dataset.c; Q.n = 60; rendre(); },
    plus: () => { Q.n += 100; rendre(true); },
    rec: () => { const q = $('q'); q.value = t.dataset.q; Q.q = q.value; resultats(); },
    scanfiche: () => scanPour(Q.cible === 'prix' && R.r === 'recherche' ? 'prix' : Q.cible === 'inventaire' && R.r === 'recherche' ? 'inv' : 'fiche'),
    scanprix: () => scanPour('prix'),
    scaninv: () => scanPour('inv'),
    invadd: () => { const p = trouverId(t.dataset.id); if (p) ajouterInv(p); },
    ptype: () => { PRIX.type = t.dataset.t; rendre(); },
    pdelta: () => { const np = $('np'), n = (num(np.value) || 0) + Number(t.dataset.d); np.value = f3(Math.max(0, n)); np.dispatchEvent(new Event('input')); },
    psave: sauverPrix,
    scancode: async () => { const c = await scanner(); if (c) { $('fCode').value = c; $('fCode').dispatchEvent(new Event('input')); } },
    photo: async () => { const d = await photo(); if (d) { BROUILLON.photo = d; $('ph').innerHTML = `<img alt="" src="${d}">`; } },
    vider: () => { BROUILLON = null; aller('ajout'); rendre(); toast('Champs vidés'); },
    asave: () => sauverArticle(true), fsave: () => sauverArticle(false),
    onglet: () => { ONGLET = t.dataset.o; rendre(); },
    iq: () => { if (!I) return; const n = r3(I.quantite + Number(t.dataset.d)); if (n <= 0) { confirmer('Retirer la ligne ?', esc(I.nom), 'Retirer', () => { INV.lignes.splice(+t.dataset.i, 1); LS.set('inv', INV); rendre(true); }, true); return; } I.quantite = n; LS.set('inv', INV); rendre(true); },
    iqe: () => { if (!I) return; feuille(`<h3>${esc(I.nom)}</h3><input class="qty" id="qe" inputmode="decimal" value="${String(I.quantite).replace('.', ',')}" autofocus><div class="row"><button class="btn grow" data-x>Annuler</button><button class="btn ok grow" data-y>Valider</button></div>`, b => { b.querySelector('[data-x]').onclick = () => fermer(); b.querySelector('[data-y]').onclick = () => { const n = num($('qe').value); if (!(n >= 0) || n > 1e6) { toast('Quantité invalide'); return; } if (n === 0) INV.lignes.splice(+t.dataset.i, 1); else I.quantite = r3(n); LS.set('inv', INV); fermer(); rendre(true); }; }); },
    invpdf: () => pdfInventaire(INV.lignes, INV.d).catch(err => toast('PDF impossible : ' + err.message)),
    invh: () => { const h = INVH[+t.dataset.i]; if (h) pdfInventaire(h.lignes, h.d).catch(err => toast('PDF impossible : ' + err.message)); },
    invfin: finirInventaire,
    invvide: () => confirmer('Vider le comptage ?', 'Les quantités comptées sur ce téléphone seront effacées (rien n’est envoyé au magasin).', 'Vider', () => { INV = { d: Date.now(), lignes: [] }; LS.set('inv', INV); rendre(); }, true),
    syncnow: async () => { toast('Synchronisation…'); await synchro(true); toast(ST.err ? 'Échec : ' + ST.err : 'À jour'); },
    majchk: () => verifierMaj(true)
  }[a] || (() => {}))();
});
document.addEventListener('click', e => { const a = e.target.closest('a[href="#recherche"]'); if (a && !a.dataset.act) Q.cible = R.r === 'prix' ? 'prix' : R.r === 'inventaire' ? 'inventaire' : 'fiche'; }, true);

/* ---------- démarrage ---------- */
if (natif) { plug('StatusBar', 'setBackgroundColor', { color: '#0f2a44' }).catch(() => {}); plug('StatusBar', 'setStyle', { style: 'DARK' }).catch(() => {}); }
route(); recalculer(); rendre(); planifier();
if (CFG) synchro();
setTimeout(() => { const t = LS.get('majT', 0); if (Date.now() - t > 6 * 3600e3) { LS.set('majT', Date.now()); verifierMaj(false); } }, 4000);
window.__eh = { get L() { return L; }, get X() { return X; }, get OUT() { return OUT; }, get SENT() { return SENT; }, get INV() { return INV; }, synchro, chercher, relier, recalculer };
