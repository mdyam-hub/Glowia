'use strict';
/* ===== Manifestation ===== */
const AREAS = ['Voyages', 'Maison et déco', 'Relations', 'Carrière', 'Argent et réussite', 'Bien-être', 'Projets', 'Autre'];
const MAN = {
  vision: ['❖', 'Vision Board', 'Ma vie idéale en images'],
  m369: ['③', 'Méthode 369', '3 · 6 · 9 chaque jour'],
  m555: ['⑤', 'Méthode 55×5', '55 fois pendant 5 jours'],
  affs: ['♡', 'Mes affirmations', 'Bibliothèque et créations'],
  gratitude: ['☀', 'Gratitude', 'Noter le positif'],
  intentions: ['➳', 'Mes intentions', 'Intentions quotidiennes'],
  script: ['✎', 'Script de vie idéale', 'L’écrire comme déjà vécue'],
  wishes: ['✧', 'Mes manifestations', 'Souhaits et réalisations'],
  visual: ['◎', 'Visualisation', 'Exercices guidés'],
  goals: ['↗', 'Mes objectifs', 'Envies en actions'],
  beliefs: ['✕', 'Croyances limitantes', 'Les repérer et les transformer']
};

/* Ambiances sonores générées localement (aucun fichier, aucune connexion) */
let AC = null, ambNodes = [], speaking = false, autoT = null;
function stopAmbient() {
  ambNodes.forEach(n => { try { n.stop && n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } });
  ambNodes = [];
}
function ambient(kind) {
  stopAmbient();
  if (kind === 'off') return;
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  AC.resume();
  if (kind === 'drone') {
    [110, 164.8, 220].forEach(f => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.04;
      o.connect(g); g.connect(AC.destination); o.start(); ambNodes.push(o, g);
    });
    return;
  }
  const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = kind === 'ocean' ? last * 3.5 : w; }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = AC.createBiquadFilter(), g = AC.createGain();
  if (kind === 'rain') { f.type = 'highpass'; f.frequency.value = 1200; g.gain.value = 0.1; }
  else {
    f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = 0.5;
    const lfo = AC.createOscillator(), lg = AC.createGain();
    lfo.frequency.value = 0.1; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(g.gain); lfo.start(); ambNodes.push(lfo, lg);
  }
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(); ambNodes.push(src, f, g);
}
function stopAllAudio() {
  stopAmbient(); clearInterval(autoT);
  try { speechSynthesis.cancel(); } catch (e) { }
}
function speak(t) {
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) { toast('Voix indisponible'); }
}

function player(v) {
  let i = 0, voice = false, auto = false;
  const txt = h('div', { class: 'aff', style: 'min-height:180px;display:flex;align-items:center;justify-content:center' });
  const count = h('div', { class: 'muted', style: 'text-align:center' });
  const draw = () => { txt.textContent = v.p[i]; count.textContent = (i + 1) + ' / ' + v.p.length; if (voice) speak(v.p[i]); };
  const next = () => { if (i < v.p.length - 1) { i++; draw(); } else { toast('Visualisation terminée ✨'); clearInterval(autoT); } };
  const prev = () => { if (i > 0) { i--; draw(); } };
  const vb = h('button', { class: 'chip', onclick: () => { voice = !voice; vb.classList.toggle('on', voice); if (voice) speak(v.p[i]); else speechSynthesis.cancel(); } }, '🔊 Voix');
  const ab = h('button', { class: 'chip', onclick: () => { auto = !auto; ab.classList.toggle('on', auto); clearInterval(autoT); if (auto) autoT = setInterval(next, 22000); } }, '⏱ Auto');
  const amb = h('div', { class: 'chips' }, [['off', 'Silence'], ['ocean', 'Océan'], ['rain', 'Pluie'], ['drone', 'Drone doux']].map(([k, l]) =>
    h('button', { class: 'chip', onclick: ev => { ambient(k); amb.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); ev.currentTarget.classList.add('on'); } }, l)));
  draw();
  return h('div', null,
    h('button', { class: 'btn ghost small', style: 'margin-bottom:10px', onclick: () => { stopAllAudio(); go('manifest', 'visual'); } }, '‹ Visualisations'),
    h('h1', null, v.t),
    card(txt, count),
    h('div', { class: 'row', style: 'margin-bottom:8px' }, h('button', { class: 'btn ghost grow', onclick: prev }, '‹'), h('button', { class: 'btn gold grow', onclick: next }, 'Suivant ›')),
    h('div', { class: 'chips' }, vb, ab),
    h('label', null, 'Ambiance sonore (générée sur l’appareil)'), amb);
}

function secHead(k) {
  return h('div', null, back('manifest'), h('h1', null, MAN[k][0] + ' ' + MAN[k][1]), h('p', { class: 'muted' }, MAN[k][2]));
}
function textInput(ph, val, on) {
  const i = h('input', { placeholder: ph, value: val || '' });
  i.addEventListener('change', () => on(i.value.trim()));
  return i;
}

/* ----- 369 ----- */
function sec369() {
  const m = S.m369, t = today(), L = m.log[t] || { a: 0, b: 0, c: 0 };
  const row = (key, label, target) => h('div', { class: 'check' },
    h('span', { class: 'grow' }, label + ' · ' + L[key] + ' / ' + target + (L[key] >= target ? ' ✓' : '')),
    h('button', { class: 'btn gold small', onclick: () => { L[key]++; m.log[t] = L; save(); rerender(); } }, '+1'));
  const full = Object.values(m.log).filter(x => x.a >= 3 && x.b >= 6 && x.c >= 9).length;
  return h('div', null, secHead('m369'),
    card(h('label', null, 'Mon affirmation / mon souhait'), textInput('Écris-le au présent…', m.text, v => { m.text = v; save(); }),
      h('div', { class: 'muted', style: 'margin-top:6px' }, 'Matin : écris-la 3 fois. Après-midi : 6 fois. Soir : 9 fois.')),
    card(h('h3', null, 'Aujourd’hui'), row('a', 'Matin', 3), row('b', 'Après-midi', 6), row('c', 'Soir', 9)),
    card(h('h3', null, 'Progression'), h('div', { class: 'muted' }, full + ' jour(s) complet(s) sur 33'), h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.min(100, full / 33 * 100) + '%' }))));
}

/* ----- 55x5 ----- */
function sec555() {
  const m = S.m555, t = today();
  const dayIdx = m.start ? Math.floor((new Date(t) - new Date(m.start)) / 86400000) + 1 : 0;
  const n = m.log[t] || 0;
  return h('div', null, secHead('m555'),
    card(h('label', null, 'Ma phrase à écrire 55 fois'), textInput('Écris-la au présent…', m.text, v => { m.text = v; save(); }),
      !m.start ? h('div', { style: 'margin-top:10px' }, h('button', { class: 'btn gold', onclick: () => { m.start = t; save(); rerender(); } }, 'Commencer aujourd’hui')) : h('div', { class: 'muted', style: 'margin-top:8px' }, 'Jour ' + Math.min(dayIdx, 5) + ' sur 5' + (dayIdx > 5 ? ' (terminé 🎉)' : ''))),
    m.start ? card(h('h3', null, 'Aujourd’hui'), h('div', { class: 'aff' }, n + ' / 55'), h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.min(100, n / 55 * 100) + '%' })),
      h('div', { class: 'row', style: 'margin-top:10px;justify-content:center' },
        h('button', { class: 'btn gold', onclick: () => { m.log[t] = Math.min(55, n + 1); save(); rerender(); } }, '+1'),
        h('button', { class: 'btn ghost', onclick: () => { m.log[t] = Math.min(55, n + 5); save(); rerender(); } }, '+5'),
        h('button', { class: 'btn danger small', onclick: () => { if (confirm('Recommencer le cycle ?')) { m.start = ''; m.log = {}; save(); rerender(); } } }, 'Recommencer'))) : null);
}

/* ----- Affirmations ----- */
function secAffs() {
  const themes = [...Object.keys(AFF), 'Les miennes', 'Favoris'];
  const t = UI.affTheme;
  let list = t === 'Favoris' ? allAffs().filter(x => S.favs.includes(x.a)) : allAffs().filter(x => x.t === t || (t === 'Les miennes' && x.own));
  const ta = h('input', { placeholder: 'Écrire ma propre affirmation…' });
  const th = h('select', null, Object.keys(AFF).map(x => h('option', null, x)));
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  return h('div', null, secHead('affs'),
    card(affCard(dailyAff().a)),
    chips(themes, t, x => { UI.affTheme = x; rerender(); }),
    list.length ? list.map(x => h('div', { class: 'card row' },
      h('span', { class: 'grow' }, x.a),
      h('button', { class: 'btn ghost small', onclick: () => { toggleFav(x.a); rerender(); } }, isFav(x.a) ? '♥' : '♡'),
      x.own ? h('button', { class: 'btn danger small', onclick: () => { S.myAffs = S.myAffs.filter(y => y.id !== x.id); save(); rerender(); } }, '×') : null))
      : h('p', { class: 'muted' }, 'Rien ici pour l’instant.'),
    card(h('h3', null, 'Créer mon affirmation'), ta, th,
      h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => {
        if (!ta.value.trim()) return;
        S.myAffs.push({ id: uid(), a: ta.value.trim(), t: th.value }); save(); toast('Affirmation ajoutée'); UI.affTheme = 'Les miennes'; rerender();
      } }, 'Ajouter'))),
    card(h('h3', null, 'Historique (7 jours)'), h('div', { class: 'bars' }, days.map(d => h('i', { title: dstr(d), style: 'height:' + Math.min(100, (S.affRead[dstr(d)] || 0) * 20 + 4) + '%' }))),
      h('div', { class: 'muted' }, 'Affirmations dites par jour')));
}

/* ----- Gratitude / Intentions ----- */
function secGratitude() {
  const hist = Object.keys(S.gratitude).filter(d => d !== today()).sort().reverse().slice(0, 14);
  return h('div', null, secHead('gratitude'), card(h('h3', null, 'Aujourd’hui'), gratitudeBox()),
    h('h3', null, 'Mes gratitudes passées'),
    hist.length ? hist.map(d => card(h('b', null, fmt(d)), h('ul', null, (S.gratitude[d] || []).filter(Boolean).map(x => h('li', null, x))))) : h('p', { class: 'muted' }, 'Elles apparaîtront ici.'));
}
function secIntentions() {
  const hist = Object.keys(S.intention).filter(d => d !== today() && S.intention[d]).sort().reverse().slice(0, 20);
  return h('div', null, secHead('intentions'), card(h('h3', null, 'Aujourd’hui'), intentionBox()),
    h('h3', null, 'Mes intentions passées'),
    hist.length ? hist.map(d => card(h('div', { class: 'muted' }, fmt(d)), S.intention[d])) : h('p', { class: 'muted' }, 'Elles apparaîtront ici.'));
}

/* ----- Script ----- */
function secScript() {
  const ta = h('textarea', { placeholder: 'Ce matin, je me réveille dans ma maison… Je me sens…', style: 'min-height:320px' });
  ta.value = S.script;
  ta.addEventListener('change', () => { S.script = ta.value; save(); toast('Script enregistré'); });
  return h('div', null, secHead('script'),
    h('p', null, 'Écris au présent, comme si tout était déjà là : lieux, personnes, émotions, détails du quotidien.'), ta);
}

/* ----- Manifestations (souhaits) ----- */
function secWishes() {
  const w = h('input', { placeholder: 'Mon souhait…' });
  const a = h('select', null, AREAS.map(x => h('option', null, x)));
  const open = S.wishes.filter(x => !x.done), done = S.wishes.filter(x => x.done);
  const row = x => h('div', { class: 'card row' },
    h('span', { class: 'grow', style: x.done ? 'text-decoration:line-through;opacity:.7' : '' }, x.t, h('span', { class: 'muted' }, ' · ' + x.area + (x.done ? ' · réalisé le ' + fmtShort(x.done) : ''))),
    h('button', { class: 'btn ghost small', onclick: () => { x.done = x.done ? '' : today(); save(); rerender(); } }, x.done ? 'Rouvrir' : 'Manifesté ✨'),
    h('button', { class: 'btn danger small', onclick: () => { S.wishes = S.wishes.filter(y => y !== x); save(); rerender(); } }, '×'));
  return h('div', null, secHead('wishes'),
    card(w, a, h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!w.value.trim()) return; S.wishes.push({ id: uid(), t: w.value.trim(), area: a.value, done: '' }); save(); rerender(); } }, 'Ajouter'))),
    h('h3', null, 'En cours'), open.length ? open.map(row) : h('p', { class: 'muted' }, 'Aucun souhait en cours.'),
    h('h3', null, 'Déjà manifesté (' + done.length + ')'), done.length ? done.map(row) : h('p', { class: 'muted' }, 'Tes réalisations apparaîtront ici.'));
}

/* ----- Objectifs ----- */
function secGoals() {
  const g = h('input', { placeholder: 'Mon objectif…' }), s = h('input', { placeholder: 'Première petite action (optionnel)' });
  const row = x => h('div', { class: 'card' },
    h('div', { class: 'row' }, h('b', { class: 'grow' }, x.t), h('span', { class: 'muted' }, x.pct + ' %'),
      h('button', { class: 'btn danger small', onclick: () => { S.goals = S.goals.filter(y => y !== x); save(); rerender(); } }, '×')),
    x.step ? h('div', { class: 'muted' }, 'Prochaine étape : ' + x.step) : null,
    (() => {
      const r = h('input', { type: 'range', min: 0, max: 100, step: 5, value: x.pct });
      r.addEventListener('change', () => { x.pct = +r.value; if (x.pct === 100 && !x.done) { x.done = today(); toast('Objectif atteint 🎉'); S.wins.push({ id: uid(), date: today(), type: 'objectif atteint', text: x.t }); } save(); rerender(); });
      return r;
    })(),
    x.done ? h('div', { class: 'muted' }, 'Atteint le ' + fmtShort(x.done)) : null);
  return h('div', null, secHead('goals'),
    card(g, s, h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!g.value.trim()) return; S.goals.push({ id: uid(), t: g.value.trim(), step: s.value.trim(), pct: 0, done: '' }); save(); rerender(); } }, 'Ajouter'))),
    S.goals.length ? S.goals.map(row) : h('p', { class: 'muted' }, 'Transforme une envie en action concrète.'));
}

/* ----- Croyances limitantes ----- */
function secBeliefs() {
  const b = h('input', { placeholder: 'Ma croyance (ex. : « Je ne suis pas assez… »)' }), r = h('input', { placeholder: 'Une pensée plus juste et plus douce' });
  return h('div', null, secHead('beliefs'),
    card(h('p', { class: 'muted' }, 'Question guide : est-ce un fait, ou une pensée que je répète ?'), b, r,
      h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!b.value.trim()) return; S.beliefs.push({ id: uid(), b: b.value.trim(), r: r.value.trim() }); save(); rerender(); } }, 'Enregistrer'))),
    S.beliefs.map(x => h('div', { class: 'card' }, h('div', { class: 'muted' }, 'Ancienne croyance'), h('p', { style: 'margin:.2rem 0 .6rem' }, x.b),
      h('div', { class: 'muted' }, 'Nouvelle pensée'), h('p', { style: 'margin:.2rem 0' }, x.r || '—'),
      h('button', { class: 'btn danger small', onclick: () => { S.beliefs = S.beliefs.filter(y => y !== x); save(); rerender(); } }, 'Supprimer'))));
}

/* ----- Visualisation ----- */
function secVisual(arg) {
  if (arg && arg.play) return player(VIS.find(v => v.id === arg.play));
  return h('div', null, secHead('visual'),
    hubGrid(VIS.map(v => ['◎', v.t, v.p.length + ' étapes guidées', () => go('manifest', { sec: 'visual', play: v.id })])));
}

/* ----- Vision Board ----- */
function secVision() {
  const TYPES = ['Photo', 'Citation', 'Affirmation', 'Objectif'];
  const type = h('select', null, TYPES.map(x => h('option', null, x)));
  const area = h('select', null, AREAS.map(x => h('option', null, x)));
  const txt = h('input', { placeholder: 'Texte (citation, affirmation, légende…)' });
  let img = '';
  const file = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  const fb = h('button', { class: 'btn ghost small', onclick: () => file.click() }, '📷 Choisir une image');
  file.addEventListener('change', async () => { if (file.files[0]) { try { img = await readImg(file.files[0], 800); fb.textContent = '✓ Image prête'; } catch (e) { toast('Image illisible'); } } });
  const items = S.vision.filter(x => UI.visArea === 'Tous' || x.area === UI.visArea);
  return h('div', null, secHead('vision'),
    chips(['Tous', ...AREAS], UI.visArea, t => { UI.visArea = t; rerender(); }),
    items.length ? h('div', { class: 'grid' }, items.map(x => h('div', { class: 'tile' + (x.img ? ' img' : '') },
      x.img ? h('img', { src: x.img, alt: '' }) : null,
      h('span', { class: 'tag' }, x.type),
      h('div', { class: 'cap' }, x.text),
      h('button', { class: 'x', onclick: () => { S.vision = S.vision.filter(y => y !== x); save(); rerender(); } }, '×')))) : h('p', { class: 'muted' }, 'Ajoute des images, citations et objectifs pour construire ta vie idéale.'),
    card(h('h3', null, 'Ajouter au tableau'), field('Type', type), field('Univers', area), field('Texte', txt),
      h('div', { class: 'row', style: 'margin-top:8px' }, fb, file,
        h('button', { class: 'btn gold', onclick: () => {
          if (!txt.value.trim() && !img) return toast('Ajoute un texte ou une image');
          S.vision.push({ id: uid(), type: type.value, area: area.value, text: txt.value.trim(), img }); save(); rerender();
        } }, 'Ajouter'))));
}

const SECFN = { vision: secVision, m369: sec369, m555: sec555, affs: secAffs, gratitude: secGratitude, intentions: secIntentions, script: secScript, wishes: secWishes, visual: secVisual, goals: secGoals, beliefs: secBeliefs };

V.manifest = arg => {
  const k = typeof arg === 'string' ? arg : arg && arg.sec;
  if (k && SECFN[k]) return SECFN[k](arg);
  return h('div', null,
    h('div', { class: 'hero' }, h('div', { class: 'kicker' }, 'Créer ma réalité'), h('h1', null, 'Manifestation')),
    hubGrid(Object.keys(MAN).map(key => [MAN[key][0], MAN[key][1], MAN[key][2], () => go('manifest', key)])));
};
