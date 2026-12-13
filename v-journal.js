'use strict';
/* ===== Journal : libre, confidences, émotionnel, lettres, souvenirs, archives ===== */
const SECS = {
  libre: ['✎', 'Journal libre', 'Écrire tout ce que je veux'],
  confidence: ['♡', 'Mes confidences', 'Pensées et émotions'],
  emotion: ['☁', 'Journal émotionnel', 'Humeur et ressentis'],
  lettre: ['✉', 'Lettres jamais envoyées', 'Écrire sans transmettre'],
  souvenir: ['❖', 'Mes souvenirs', 'Photos et moments'],
  archives: ['▤', 'Mes archives', 'Retrouver mes écrits']
};

function moodCalendar() {
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + UI.monthOff);
  const y = base.getFullYear(), m = base.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => h('div', { class: 'h' }, x));
  for (let i = 0; i < first; i++) cells.push(h('div', { style: 'visibility:hidden' }));
  for (let d = 1; d <= days; d++) {
    const k = y + '-' + pad(m + 1) + '-' + pad(d), v = S.mood[k];
    cells.push(h('div', { style: v ? 'background:' + MOODCOL[v - 1] + ';color:#1c1a17;border-color:transparent' : '', title: v ? MOODS[v - 1] : '' }, d));
  }
  const label = base.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return h('div', null,
    h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:8px' },
      h('button', { class: 'btn ghost small', onclick: () => { UI.monthOff--; rerender(); } }, '‹'),
      h('b', null, label),
      h('button', { class: 'btn ghost small', onclick: () => { UI.monthOff++; rerender(); } }, '›')),
    h('div', { class: 'month' }, cells));
}

function entryCard(e, onChange) {
  let open = false;
  const box = h('div', { class: 'card entry' });
  const draw = () => {
    const long = e.text.length > 320;
    box.replaceChildren(
      h('div', { class: 'meta' }, h('span', null, fmt(e.date)), h('span', null, (e.mood ? MOODS[e.mood - 1] + ' ' : '') + (e.cat || ''))),
      e.to ? h('b', null, 'À ' + e.to) : null,
      h('p', null, open || !long ? e.text : e.text.slice(0, 320) + '…'),
      long ? h('button', { class: 'btn ghost small', onclick: () => { open = !open; draw(); } }, open ? 'Réduire' : 'Lire la suite') : null,
      e.img ? h('img', { src: e.img, alt: '' }) : null,
      e.audio ? h('audio', { controls: true, src: e.audio }) : null,
      h('div', { class: 'row', style: 'margin-top:8px' },
        h('button', { class: 'btn ghost small', onclick: () => go('journal', { edit: e.id }) }, 'Modifier'),
        h('button', { class: 'btn danger small', onclick: () => { if (confirm('Supprimer cette page ?')) { S.journal = S.journal.filter(x => x.id !== e.id); save(); onChange(); } } }, 'Supprimer')));
  };
  draw();
  return box;
}

let rec = null;
async function toggleRec(btn, st, prev) {
  if (rec) { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream), chunks = [];
    mr.ondataavailable = ev => chunks.push(ev.data);
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      st.audio = await blobToDataURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }));
      prev.replaceChildren(h('audio', { controls: true, src: st.audio }));
      btn.textContent = '🎙 Réenregistrer'; rec = null;
    };
    mr.start(); rec = mr; btn.textContent = '⏹ Arrêter';
  } catch (err) { toast('Micro indisponible'); }
}

function journalEditor(arg) {
  const old = arg.edit ? S.journal.find(e => e.id === arg.edit) : null;
  const st = Object.assign({ kind: arg.kind || 'libre', date: today(), cat: 'Pensées libres', mood: 0, text: '', to: '', img: '', audio: '' }, old || {});
  const kindSel = h('select', null, ['libre', 'confidence', 'emotion', 'lettre', 'souvenir'].map(k => h('option', { value: k }, SECS[k][1])));
  kindSel.value = st.kind;
  const catSel = h('select', null, CATS.map(c => h('option', null, c))); catSel.value = st.cat;
  const dateI = h('input', { type: 'date', value: st.date });
  const toI = h('input', { placeholder: 'À qui écris-tu ?', value: st.to });
  const ta = h('textarea', { placeholder: 'Écris librement… personne d’autre que toi ne lira cela.', style: 'min-height:200px' }); ta.value = st.text;
  const moodRow = h('div', { class: 'moods' });
  const drawMood = () => moodRow.replaceChildren(...MOODS.map((e, i) => h('button', { class: st.mood === i + 1 ? 'on' : '', onclick: () => { st.mood = st.mood === i + 1 ? 0 : i + 1; drawMood(); } }, e)));
  drawMood();
  const imgPrev = h('div'), audPrev = h('div');
  if (st.img) imgPrev.append(h('img', { src: st.img, style: 'max-width:100%;border-radius:12px' }));
  if (st.audio) audPrev.append(h('audio', { controls: true, src: st.audio }));
  const file = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  file.addEventListener('change', async () => {
    if (!file.files[0]) return;
    try { st.img = await readImg(file.files[0]); imgPrev.replaceChildren(h('img', { src: st.img, style: 'max-width:100%;border-radius:12px' })); } catch (e) { toast('Image illisible'); }
  });
  const recBtn = h('button', { class: 'btn ghost small', onclick: () => toggleRec(recBtn, st, audPrev) }, st.audio ? '🎙 Réenregistrer' : '🎙 Note vocale');
  const toWrap = field('Destinataire (ne sera jamais envoyé)', toI);
  const sync = () => { toWrap.style.display = kindSel.value === 'lettre' ? '' : 'none'; };
  kindSel.addEventListener('change', sync); sync();
  return h('div', null,
    back('journal'),
    h('h1', null, old ? 'Modifier la page' : 'Nouvelle page'),
    card(field('Rubrique', kindSel), field('Date', dateI), field('Catégorie', catSel), toWrap,
      field('Mon humeur', moodRow), field('Mon texte', ta),
      h('div', { class: 'row', style: 'margin-top:10px' },
        h('button', { class: 'btn ghost small', onclick: () => file.click() }, '📷 Photo'), recBtn, file),
      imgPrev, audPrev),
    h('div', { class: 'row' },
      h('button', { class: 'btn gold grow', onclick: () => {
        if (!ta.value.trim() && !st.img && !st.audio) { toast('Écris quelque chose d’abord'); return; }
        const e = { id: old ? old.id : uid(), kind: kindSel.value, date: dateI.value || today(), cat: catSel.value, mood: st.mood, text: ta.value.trim(), to: kindSel.value === 'lettre' ? toI.value.trim() : '', img: st.img, audio: st.audio, ts: old ? old.ts : Date.now() };
        if (old) S.journal[S.journal.indexOf(old)] = e; else S.journal.push(e);
        if (e.mood && !S.mood[e.date]) S.mood[e.date] = e.mood;
        save(); toast('Page enregistrée'); go('journal', { sec: e.kind });
      } }, 'Enregistrer'),
      h('button', { class: 'btn ghost', onclick: () => go('journal', old ? { sec: old.kind } : undefined) }, 'Annuler')));
}

function journalList(sec) {
  const [ic, title, sub] = SECS[sec];
  const listBox = h('div');
  const draw = () => {
    let items = S.journal.filter(e => sec === 'archives' || e.kind === sec || (!e.kind && sec === 'libre'));
    if (UI.jCat !== 'Toutes') items = items.filter(e => e.cat === UI.jCat);
    const q = UI.jQ.trim().toLowerCase();
    if (q) items = items.filter(e => (e.text + ' ' + (e.to || '') + ' ' + e.cat + ' ' + e.date).toLowerCase().includes(q));
    items.sort((a, b) => (b.date + b.ts).localeCompare(a.date + a.ts));
    if (sec === 'souvenir' && !q) {
      listBox.replaceChildren(items.length ? h('div', { class: 'grid' }, items.map(e =>
        h('div', { class: 'tile' + (e.img ? ' img' : ''), onclick: () => go('journal', { edit: e.id }), style: 'cursor:pointer;min-height:150px' },
          e.img ? h('img', { src: e.img, alt: '' }) : null,
          h('div', { class: 'cap' }, fmtShort(e.date) + (e.text ? ' · ' + e.text.slice(0, 40) : ''))))) : h('p', { class: 'muted' }, 'Ajoute ta première photo souvenir.'));
      return;
    }
    listBox.replaceChildren(items.length ? items.map(e => entryCard(e, () => go('journal', { sec }))) : h('p', { class: 'muted' }, q ? 'Aucun résultat.' : 'Rien ici pour l’instant.'));
  };
  const search = h('input', { type: 'search', placeholder: 'Rechercher dans mes écrits…', value: UI.jQ });
  search.addEventListener('input', () => { UI.jQ = search.value; draw(); });
  draw();
  return h('div', null,
    back('journal'),
    h('h1', null, ic + ' ' + title), h('p', { class: 'muted' }, sub),
    sec === 'emotion' ? card(moodCalendar()) : null,
    h('div', { class: 'row', style: 'margin-bottom:10px' },
      h('button', { class: 'btn gold', onclick: () => go('journal', { new: true, kind: sec === 'archives' ? 'libre' : sec }) }, '+ Nouvelle page'),
      h('div', { class: 'grow' }, search)),
    chips(['Toutes', ...CATS], UI.jCat, t => { UI.jCat = t; rerender(); }),
    listBox);
}

V.journal = (arg = {}) => {
  if (arg.new || arg.edit) return journalEditor(arg);
  if (arg.sec) return journalList(arg.sec);
  const n = k => S.journal.filter(e => e.kind === k).length;
  return h('div', null,
    h('div', { class: 'hero' }, h('div', { class: 'kicker' }, 'Mon espace intime'), h('h1', null, 'Journal')),
    h('button', { class: 'btn gold', style: 'width:100%;margin-bottom:12px', onclick: () => go('journal', { new: true }) }, '+ Nouvelle page'),
    hubGrid([
      ...['libre', 'confidence'].map(k => [SECS[k][0], SECS[k][1], SECS[k][2] + ' · ' + n(k), () => go('journal', { sec: k })]),
      ['✧', 'Confident IA', 'Discuter avec mon confident', () => go('chat')],
      ...['emotion', 'lettre', 'souvenir'].map(k => [SECS[k][0], SECS[k][1], SECS[k][2] + ' · ' + n(k), () => go('journal', { sec: k })]),
      [SECS.archives[0], SECS.archives[1], S.journal.length + ' pages au total', () => go('journal', { sec: 'archives' })]
    ]));
};
