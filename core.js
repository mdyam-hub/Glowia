'use strict';
/* ===== Glowia : noyau (état, stockage local, verrou, navigation) ===== */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) {
    const v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat(9)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(c));
  }
  return e;
}
const pad = n => String(n).padStart(2, '0');
const dstr = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fmt = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pick = a => a[Math.floor(Math.random() * a.length)];
const hashStr = t => { let x = 0; for (const c of t) x = (x * 31 + c.charCodeAt(0)) | 0; return Math.abs(x); };
const MOODS = ['😞', '😕', '😐', '🙂', '😊'];
const MOODCOL = ['#c98d84', '#d9b38c', '#d8cfae', '#b9c99b', '#8fbf93'];

/* ---------- État ---------- */
const S0 = () => ({
  v: 1,
  settings: { theme: 'dark', pin: null, salt: null, name: '', birth: '', ai: { on: false, url: '', model: '', key: '' } },
  journal: [], chats: [], mood: {}, intention: {}, gratitude: {},
  m369: { text: '', start: '', log: {} }, m555: { text: '', start: '', log: {} },
  script: '', wishes: [], goals: [], beliefs: [], favs: [], myAffs: [], affRead: {},
  vision: [], syncs: [], habits: [], habitLog: {}, challenges: {}, bilans: {}, tarotLog: {}, wins: []
});
let S = S0();
const UI = { affTheme: 'Amour de soi', visArea: 'Tous', jCat: 'Toutes', jQ: '', monthOff: 0, chatId: null };

/* ---------- Stockage local (IndexedDB) ---------- */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('glowia', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function load() {
  try {
    const db = await idb();
    return await new Promise(res => {
      const q = db.transaction('kv').objectStore('kv').get('state');
      q.onsuccess = () => res(q.result || null);
      q.onerror = () => res(null);
    });
  } catch (e) { return null; }
}
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try {
      const db = await idb();
      const t = db.transaction('kv', 'readwrite');
      t.objectStore('kv').put(JSON.parse(JSON.stringify(S)), 'state');
    } catch (e) { toast('Sauvegarde locale impossible'); }
  }, 250);
}
function adopt(data) {
  const base = S0();
  S = Object.assign(base, data || {});
  S.settings = Object.assign(base.settings, (data && data.settings) || {});
  S.settings.ai = Object.assign(base.settings.ai, (data && data.settings && data.settings.ai) || {});
  for (const k of ['m369', 'm555']) S[k] = Object.assign(S0()[k], (data && data[k]) || {});
}

/* ---------- Petits utilitaires ---------- */
function toast(msg) {
  const t = h('div', { style: 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:8px 16px;border-radius:999px;z-index:30;font-size:.9rem' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}
function readImg(file, max = 900) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), i = new Image();
    i.onload = () => {
      const k = Math.min(1, max / Math.max(i.width, i.height));
      const c = document.createElement('canvas');
      c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      res(c.toDataURL('image/jpeg', .78));
    };
    i.onerror = rej;
    i.src = u;
  });
}
function blobToDataURL(b) {
  return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
}
function field(label, input) { return h('div', null, h('label', null, label), input); }
function card(...k) { return h('div', { class: 'card' }, ...k); }
function seg(items, cur, on) {
  return h('div', { class: 'seg' }, items.map(([k, t]) => h('button', { class: k === cur ? 'on' : '', onclick: () => on(k) }, t)));
}
function chips(items, cur, on) {
  return h('div', { class: 'chips' }, items.map(t => h('button', { class: 'chip' + (t === cur ? ' on' : ''), onclick: () => on(t) }, t)));
}
function download(name, text, type = 'application/json') {
  const f = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    navigator.share({ files: [f], title: name }).catch(() => { });
    return;
  }
  const a = h('a', { href: URL.createObjectURL(f), download: name });
  document.body.append(a); a.click(); a.remove();
}

/* ---------- Verrou ---------- */
async function sha(t) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) { return 'f' + hashStr(t); }
}
let hiddenAt = 0;
function showLock() {
  const L = $('#lock');
  if (!S.settings.pin) { L.hidden = true; return; }
  L.hidden = false;
  const err = h('div', { class: 'err' });
  const inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', placeholder: '••••' });
  const tryit = async () => {
    const hh = await sha(S.settings.salt + inp.value);
    if (hh === S.settings.pin) { L.hidden = true; L.replaceChildren(); }
    else { err.textContent = 'Code incorrect'; inp.value = ''; }
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') tryit(); });
  L.replaceChildren(h('h1', null, 'Glowia'), h('div', { class: 'muted' }, 'Ton espace privé'), inp, err,
    h('button', { class: 'btn gold', onclick: tryit }, 'Entrer'));
  setTimeout(() => inp.focus(), 50);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (S.settings.pin && hiddenAt && Date.now() - hiddenAt > 60000) showLock();
});

/* ---------- Navigation ---------- */
const V = {};
const TABS = [['home', 'Accueil', '✦'], ['journal', 'Journal', '✎'], ['manifest', 'Manifester', '✧'], ['spirit', 'Spiritualité', '☾'], ['profile', 'Profil', '♡']];
const TABOF = { chat: 'journal', ritual: 'home', evolution: 'profile' };
let cur = 'home', curArg;
function go(name, arg) {
  cur = name; curArg = arg;
  const main = $('#view');
  main.replaceChildren(V[name](arg));
  window.scrollTo(0, 0);
  drawTabs();
}
function rerender() {
  const y = window.scrollY;
  $('#view').replaceChildren(V[cur](curArg));
  window.scrollTo(0, y);
}
function drawTabs() {
  const t = TABOF[cur] || cur;
  $('#tabs').replaceChildren(...TABS.map(([k, l, i]) =>
    h('button', { class: k === t ? 'on' : '', onclick: () => go(k) }, h('span', null, i), l)));
  const fab = $('#fab');
  if (fab) fab.hidden = (cur === 'chat');
}
/* Petites étoiles scintillantes en fond */
function mountStars() {
  const box = h('div', { id: 'stars' });
  for (let i = 0; i < 38; i++) {
    const s = 5 + Math.random() * 9;
    box.append(h('i', { style: 'left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 100) + '%;--s:' + s.toFixed(1) + 'px;--d:' + (2.5 + Math.random() * 4).toFixed(1) + 's;--l:-' + (Math.random() * 6).toFixed(1) + 's' }));
  }
  document.body.prepend(box);
}
/* Boutons flottants : confident IA et rituel du jour, accessibles partout */
function mountFab() {
  const fab = h('div', { id: 'fab' },
    h('button', { class: 'fab small-fab', title: 'Mon rituel du jour', onclick: () => go('ritual') }, '☼'),
    h('button', { class: 'fab', title: 'Mon confident', onclick: () => go('chat') }, '✧'));
  document.body.append(fab);
}
function back(to, label = '‹ Retour') {
  return h('button', { class: 'btn ghost small', style: 'margin-bottom:10px', onclick: () => go(to) }, label);
}
function applyTheme() {
  const t = S.settings.theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

/* ---------- Lune (calcul local, approximatif) ---------- */
const SYN = 29.530588853, REFNEW = Date.UTC(2000, 0, 6, 18, 14);
function moonAge(d = new Date()) {
  let a = ((d.getTime() - REFNEW) / 86400000) % SYN;
  return a < 0 ? a + SYN : a;
}
function moonPhase(a) {
  if (a < 1.85 || a > 27.68) return ['Nouvelle lune', '🌑'];
  if (a < 5.54) return ['Premier croissant', '🌒'];
  if (a < 9.23) return ['Premier quartier', '🌓'];
  if (a < 12.92) return ['Lune gibbeuse croissante', '🌔'];
  if (a < 16.61) return ['Pleine lune', '🌕'];
  if (a < 20.3) return ['Lune gibbeuse décroissante', '🌖'];
  if (a < 23.99) return ['Dernier quartier', '🌗'];
  return ['Dernier croissant', '🌘'];
}
function nextMoon(frac, from = new Date()) {
  const k = Math.ceil((from.getTime() - REFNEW) / (SYN * 86400000) - frac);
  return new Date(REFNEW + (k + frac) * SYN * 86400000);
}

/* ---------- Démarrage ---------- */
async function boot() {
  const data = await load();
  adopt(data);
  applyTheme();
  mountFab();
  mountStars();
  drawTabs();
  go('home');
  showLock();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
}
document.addEventListener('DOMContentLoaded', boot);
