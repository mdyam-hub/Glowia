'use strict';
/* ===== Accueil et rituel du jour ===== */
const today = () => dstr();

function dailyAff() {
  const all = allAffs();
  return all[hashStr(today()) % all.length];
}
function isFav(a) { return S.favs.includes(a); }
function toggleFav(a) {
  const i = S.favs.indexOf(a);
  if (i >= 0) S.favs.splice(i, 1); else S.favs.push(a);
  save();
}
function affCard(a, onChange) {
  const n = (S.affRead[today()] || 0);
  return h('div', null,
    h('div', { class: 'aff' }, '« ' + a + ' »'),
    h('div', { class: 'row', style: 'justify-content:center' },
      h('button', { class: 'btn ghost small', onclick: () => { toggleFav(a); (onChange || rerender)(); } }, isFav(a) ? '♥ Favori' : '♡ Favori'),
      h('button', { class: 'btn gold small', onclick: () => { S.affRead[today()] = n + 1; save(); (onChange || rerender)(); } },
        'Je l’ai dite' + (n ? ' (' + n + ')' : ''))));
}
function moodPicker(date = today()) {
  const m = S.mood[date];
  return h('div', { class: 'moods' }, MOODS.map((e, i) =>
    h('button', { class: m === i + 1 ? 'on' : '', onclick: () => { S.mood[date] = i + 1; save(); rerender(); } }, e)));
}
function intentionBox() {
  const i = h('input', { placeholder: 'Mon intention du jour…', value: S.intention[today()] || '' });
  i.addEventListener('change', () => { S.intention[today()] = i.value.trim(); save(); });
  return i;
}
function gratitudeBox() {
  const g = S.gratitude[today()] || ['', '', ''];
  return h('div', null, [0, 1, 2].map(k => {
    const i = h('input', { placeholder: 'Je suis reconnaissante pour…', value: g[k] || '', style: 'margin-bottom:6px' });
    i.addEventListener('change', () => {
      const cur = S.gratitude[today()] || ['', '', ''];
      cur[k] = i.value.trim(); S.gratitude[today()] = cur; save();
    });
    return i;
  }));
}
function routinesToday() {
  const done = S.habitLog[today()] || [];
  return { total: S.habits.length, done: S.habits.filter(x => done.includes(x.id)).length };
}
function habitChecks() {
  if (!S.habits.length) return h('div', { class: 'muted' }, 'Ajoute tes routines dans Profil › Mes routines.');
  const done = S.habitLog[today()] || [];
  return h('div', null, S.habits.map(x => {
    const c = h('input', { type: 'checkbox' });
    c.checked = done.includes(x.id);
    c.addEventListener('change', () => {
      const cur = S.habitLog[today()] || [];
      S.habitLog[today()] = c.checked ? [...new Set([...cur, x.id])] : cur.filter(i => i !== x.id);
      save(); rerender();
    });
    return h('label', { class: 'check', style: 'margin:0;color:var(--ink);font-size:1rem' }, c, x.name, h('span', { class: 'muted' }, ' · ' + x.when));
  }));
}
function hubGrid(items) {
  return h('div', { class: 'hub' }, items.map(([ic, t, d, fn]) =>
    h('button', { onclick: fn }, h('i', null, ic), h('b', null, t), h('span', null, d))));
}
function streakDays() {
  const days = new Set([...S.journal.map(e => e.date), ...Object.keys(S.mood), ...Object.keys(S.gratitude)]);
  let n = 0; const d = new Date();
  if (!days.has(dstr(d))) d.setDate(d.getDate() - 1);
  while (days.has(dstr(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

V.home = () => {
  const d = new Date(), name = S.settings.name;
  const hr = d.getHours();
  const hello = hr < 5 ? 'Douce nuit' : hr < 12 ? 'Bonjour' : hr < 18 ? 'Bon après-midi' : 'Bonsoir';
  const r = routinesToday();
  const goals = S.goals.filter(g => g.pct < 100).slice(0, 3);
  const aff = dailyAff();
  const mp = moonPhase(moonAge());
  return h('div', null,
    h('div', { class: 'hero' },
      h('div', { class: 'kicker' }, 'Ton espace personnel'),
      h('h1', { style: 'margin-top:4px' }, hello + (name ? ' ' + name : '')),
      h('div', { class: 'kicker', style: 'color:var(--muted)' }, d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()),
      h('p', { class: 'muted', style: 'margin:.6rem 0 0' }, 'Une nouvelle page commence aujourd’hui. Prends un moment pour toi. ✨')),
    card(h('div', { class: 'kicker', style: 'text-align:center;font-size:.7rem;letter-spacing:.14em;color:var(--gold)' }, 'TON AFFIRMATION DU JOUR'), affCard(aff.a)),
    card(h('h3', null, 'Comment te sens-tu ?'), moodPicker()),
    card(h('h3', null, 'Mon intention du jour'), intentionBox()),
    card(h('h3', null, 'Pensée positive'), h('div', { class: 'aff', style: 'font-size:1.05rem' }, INSPI[hashStr(today() + 'p') % INSPI.length]),
      h('div', { class: 'muted', style: 'text-align:center' }, mp[1] + ' ' + mp[0] + ' · ' + streakDays() + ' jour(s) de suite avec toi')),
    h('div', { class: 'row', style: 'margin-bottom:12px' },
      h('button', { class: 'btn grow', onclick: () => go('journal', { new: true }) }, '✎ Écrire'),
      h('button', { class: 'btn gold grow', onclick: () => go('chat') }, '✧ Mon confident')),
    card(h('h3', null, 'Mes objectifs'),
      goals.length ? goals.map(g => h('div', { style: 'margin:8px 0' }, h('div', { class: 'row' }, h('span', { class: 'grow' }, g.t), h('span', { class: 'muted' }, g.pct + ' %')), h('div', { class: 'bar' }, h('i', { style: 'width:' + g.pct + '%' }))))
        : h('div', { class: 'muted' }, 'Aucun objectif en cours. Ajoute-en dans Manifester › Mes objectifs.')),
    card(h('h3', null, 'Mes routines du jour'),
      r.total ? h('div', null, h('div', { class: 'muted' }, r.done + ' / ' + r.total), h('div', { class: 'bar' }, h('i', { style: 'width:' + (r.total ? r.done / r.total * 100 : 0) + '%' }))) : h('div', { class: 'muted' }, 'Pas encore de routine.'),
      h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn ghost small', onclick: () => go('ritual') }, '☼ Mon rituel du jour'))),
    hubGrid([
      ['✎', 'Mon journal', 'Mes pensées', () => go('journal')],
      ['✧', 'Manifestation', 'Mes intentions', () => go('manifest')],
      ['↗', 'Développement', 'Mon évolution', () => go('evolution')],
      ['☾', 'Spiritualité', 'Mon univers', () => go('spirit')]
    ]));
};

V.ritual = () => {
  const aff = dailyAff();
  return h('div', null,
    h('h1', null, 'Mon rituel du jour'),
    h('p', { class: 'muted' }, 'Quelques minutes, dans l’ordre que tu veux.'),
    card(h('h3', null, '1 · Respirer'), h('p', null, 'Inspire 4 secondes, expire 6 secondes, cinq fois. Relâche tes épaules.')),
    card(h('h3', null, '2 · Mon affirmation'), affCard(aff.a)),
    card(h('h3', null, '3 · Ma gratitude'), gratitudeBox()),
    card(h('h3', null, '4 · Mon intention'), intentionBox()),
    card(h('h3', null, '5 · Mon humeur'), moodPicker()),
    card(h('h3', null, '6 · Mes routines'), habitChecks()));
};
